import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {execFile,spawn} from 'node:child_process'
import {promisify} from 'node:util'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {root,resolveStyle} from './catalog.mjs'
const run=promisify(execFile)
const ff=process.env.FFMPEG||'ffmpeg', probe=process.env.FFPROBE||'ffprobe'
const save=(file,object)=>writeFileSync(file,JSON.stringify(object,null,2)+'\n')
const ratio=(s)=>s.width+':'+s.height
function options(o,portrait=false) {
  const width=o.width??(portrait?1080:1920), height=o.height??(portrait?1920:1080), fps=o.fps??30
  if(![width,height].every(x=>Number.isInteger(x)&&x>=240&&x<=4096&&!(x%2)))throw Error('Wymiary muszą być parzyste, od 240 do 4096 px.')
  if(!Number.isFinite(fps)||fps<1||fps>120)throw Error('Wymagany klatkaż 1–120.')
  return {width,height,fps}
}
export function launch(){
  const executablePath=process.env.CHROME||[chromium.executablePath(),'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium','/usr/bin/google-chrome','/usr/bin/chromium-browser'].find(existsSync)
  if(!executablePath)throw Error('Ustaw CHROME na ścieżkę do lokalnego Chrome lub Chromium.')
  return chromium.launch({executablePath,headless:true,args:['--disable-accelerated-2d-canvas','--disable-background-networking','--disable-component-update','--no-first-run']})
}
export async function htmlFor(style,spec){
  const {makeHTML}=style.engine==='lemo'?await import('../engines/lemo/render.mjs'):await import('../engines/studio/render.mjs')
  return makeHTML(style.id,spec)
}
const encode=['-an','-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart']
async function verify(file,s,frames,alpha=false){
  const {stdout}=await run(probe,['-v','error','-show_entries','stream=codec_type,codec_name,width,height,nb_frames,pix_fmt,color_space,avg_frame_rate','-of','json',file])
  const {streams}=JSON.parse(stdout),[v]=streams
  if(streams.length!==1||v.codec_name!==(alpha?'prores':'h264')||v.width!==s.width||v.height!==s.height||Number(v.nb_frames)!==frames||alpha&&!v.pix_fmt.startsWith('yuva'))throw Error('Parametry eksportu są niezgodne z planem. '+stdout)
  return v
}
async function canvasExport(dir,s,mode){
  const still=mode==='png', alpha=!!s.transparent, file=path.join(dir,still?'still.png':alpha?'film.mov':'film.mp4')
  const browser=await launch()
  let encoder,closing
  try{
    const page=await browser.newPage({viewport:{width:s.width,height:s.height},offline:true})
    await page.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort())
    await page.goto(pathToFileURL(path.join(dir,'preview.html')).href)
    const frame=async t=>Buffer.from(await page.evaluate(time=>{
      window.seek(time)
      return document.querySelector('canvas').toDataURL('image/png').split(',')[1]
    },t),'base64')
    if(still){writeFileSync(file,await frame(.72*s.duration));return {file}}
    const count=Math.round(s.duration*s.fps)
    const args=alpha?['-an','-c:v','prores_ks','-profile:v','4','-pix_fmt','yuva444p10le']:['-vf','scale=out_color_matrix=bt709',...encode]
    encoder=spawn(ff,['-hide_banner','-nostdin','-loglevel','error','-f','image2pipe','-framerate',String(s.fps),'-c:v','png','-i','pipe:0',...args,file],{stdio:['pipe','ignore','pipe']})
    let err=''
    encoder.stderr.on('data',b=>err=(err+b).slice(-3000))
    encoder.stdin.on('error',()=>{})
    closing=new Promise(resolve=>{encoder.once('error',e=>resolve(e.message));encoder.once('close',n=>resolve(n===0?'':err||'FFmpeg zakończył pracę z kodem '+n))})
    for(let i=0;i<count;i++){
      const bytes=await frame(i/s.fps)
      await new Promise((ok,fail)=>encoder.stdin.write(bytes,e=>e?fail(e):ok()))
    }
    encoder.stdin.end()
    const failure=await closing
    if(failure)throw Error(failure)
    return {file,stream:await verify(file,s,count,alpha)}
  } finally {if(encoder&&encoder.exitCode===null)encoder.kill();await browser.close()}
}
async function native(dir,style,s,mode){
  const bin=path.join(root,'engines/anidoodle/run.mjs'), dest=path.join(dir,'anidoodle')
  const args=['--seconds',String(s.duration),'--fps',String(s.fps)]
  if(s.image)args.push('--image',path.resolve(s.image))
  await run(process.execPath,[bin,'create',style.variant,dest,...args])
  const f=path.join(dest,'settings.json'), settings=JSON.parse(readFileSync(f,'utf8'))
  if(s.labels){if(typeof s.labels!=='object'||Array.isArray(s.labels))throw Error('AniDoodle wymaga mapy oryginalny napis → nowy napis w labels.')
    settings.labels={...settings.labels,...s.labels}}
  if(s.focus)settings.focus=s.focus
  save(f,settings)
  await run(process.execPath,[bin,mode==='mp4'?'render':mode==='png'?'still':'html',dest])
  const preview=path.join(dest,'out/preview.html')
  const file=mode==='html'?preview:path.join(dest,mode==='mp4'?'out/film.mp4':'out/still.png')
  const result={file,preview,settings:f}
  if(mode==='mp4')result.stream=await verify(file,{width:1920,height:1080},Math.round(s.duration*s.fps))
  return result
}
async function batch(o,dir,mode){
  if(mode!=='mp4')throw Error('Sekwencje scen są eksportowane do MP4.')
  if(!Array.isArray(o.scenes)||!o.scenes.length||o.scenes.length>50)throw Error('Wymagane 1–50 scen.')
  const dims=options(o),parts=[]
  for(const [i,scene] of o.scenes.entries()){
    if(!scene?.style||scene.scenes||scene.transparent)throw Error('Każda scena wymaga stylu i pełnego tła.')
    const item=await generate({...scene,...dims},path.join(dir,'scene-'+String(i+1).padStart(2,'0')),mode)
    if(item.file.endsWith('.mov'))throw Error('Do sekwencji wybierz pełne tło.')
    parts.push(item)
  }
  const r=ratio(dims), file=path.join(dir,'film.mp4')
  const filters=parts.map((_,i)=>'['+i+':v]scale='+r+':force_original_aspect_ratio=decrease:force_divisible_by=2,pad='+r+':(ow-iw)/2:(oh-ih)/2,setsar=1,format=yuv420p,setpts=PTS-STARTPTS[v'+i+']')
  filters.push(parts.map((_,i)=>'[v'+i+']').join('')+'concat=n='+parts.length+':v=1:a=0[out]')
  await run(ff,['-v','error','-nostdin',...parts.flatMap(p=>['-i',p.file]),'-filter_complex',filters.join(';'),'-map','[out]','-r',String(dims.fps),...encode,file])
  return {file,stream:await verify(file,dims,parts.reduce((n,p)=>n+Number(p.stream.nb_frames),0)),parts}
}
export async function generate(o,output,mode='mp4'){
  if(!o||typeof o!=='object'||!['mp4','png','html'].includes(mode))throw Error('Podaj specyfikację i tryb mp4, html lub png.')
  const dir=path.resolve(output)
  if(existsSync(dir))throw Error('Folder istnieje. Wskaż nowy katalog, aby zachować poprzednią wersję.')
  const style=o.scenes?null:resolveStyle(o.style)
  mkdirSync(path.dirname(dir),{recursive:true})
  mkdirSync(dir)
  save(path.join(dir,'spec.json'),o)
  let result
  if(!style)result=await batch(o,dir,mode)
  else{
    const duration=o.duration??({'wahadlo-v1':20,'wahadlo-v2':22}[style.variant]||(style.engine==='anidoodle'?16:8))
    const s={...o,...options(o,style.format==='9:16'),duration}
    if(!Number.isFinite(duration)||duration>3600||Math.round(duration*s.fps)<2)throw Error('Scena wymaga przynajmniej 2 klatek i maksymalnie 3600 sekund.')
    if(['br01a','br04a'].includes(o.style.toLowerCase()))s.transparent=true
    if(s.transparent&&!['BR01','BR04'].includes(style.code))throw Error('Kanał alfa jest dostępny w BR01 i BR04.')
    if(style.engine==='anidoodle')result=await native(dir,style,s,mode)
    else{
      if(s.image)throw Error('Własną fotografię obsługują AD05 i AD08.')
      const preview=path.join(dir,'preview.html')
      writeFileSync(preview,await htmlFor(style,s))
      result={preview,...(mode==='html'?{file:preview}:await canvasExport(dir,s,mode))}
    }
    result.code=style.code
    result.variant=style.variant
  }
  save(path.join(dir,'result.json'),result)
  return result
}
