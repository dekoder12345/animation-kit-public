#!/usr/bin/env node
// Native AniDoodle drawing sources plus a local, silent HTML / MP4 adapter.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { parseArgs } from 'node:util';

const root = path.dirname(fileURLToPath(import.meta.url));
const variants = {
  mechanizm: 'crankStudy', nauka: 'neuronStudy', historia: 'storyStudy',
  proces: 'workflowStudy', foto: 'photoLab', 'wahadlo-v1': 'pendulum',
  'wahadlo-v2': 'pendulumV2', 'foto-notatki': 'photoNotes'
};
const imageKinds = {'.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
const help = [
  'node run.mjs list',
  'node run.mjs create WARIANT PROJEKT [--image PLIK] [--seconds 16] [--fps 30]',
  'node run.mjs html PROJEKT',
  'node run.mjs still PROJEKT [--frame N]',
  'node run.mjs render PROJEKT',
  'Warianty: ' + Object.keys(variants).join(', ')
].join('\n');
const clean = Object.fromEntries(['PATH','HOME','TMPDIR','TEMP','TMP','SystemRoot','LOCALAPPDATA',
  'LANG','PLAYWRIGHT_BROWSERS_PATH'].filter(key => process.env[key]).map(key => [key,process.env[key]]));
const read = p => fs.readFileSync(p, 'utf8');
const writeJSON = (p,data) => fs.writeFileSync(p,JSON.stringify(data,null,2)+'\n');
const json = val => JSON.stringify(val).replaceAll('<','\\u003c');
function checkSettings(s) {
  if (!Object.hasOwn(variants, s.variant)) throw Error('Nieznany wariant');
  if (!Number.isFinite(s.fps) || s.fps < 1 || s.fps > 120) throw Error('fps poza zakresem 1–120');
  if (!(s.seconds > 0 && s.seconds <= 3600) || !Number.isFinite(s.seconds) || Math.round(s.seconds*s.fps) < 2)
    throw Error('Wybierz czas od dwóch klatek do godziny');
  if (!s.labels || typeof s.labels !== 'object' || Array.isArray(s.labels) ||
      Object.values(s.labels).some(v => typeof v !== 'string')) throw Error('labels musi zawierać teksty');
}
function create(variant, dir, args) {
  if (!Object.hasOwn(variants, variant)) throw Error('Wybierz wariant z listy.\n' + help);
  const needsPhoto = ['foto','foto-notatki'].includes(variant);
  let suffix = '';
  if (needsPhoto) {
    suffix = path.extname(args.image || '').toLowerCase();
    if (!Object.hasOwn(imageKinds, suffix) || !args.image || !fs.statSync(args.image).isFile())
      throw Error('Ten szablon wymaga --image ze zdjęciem JPEG, PNG lub WebP.');
  } else if (args.image) throw Error('Opcja --image jest przeznaczona dla foto i foto-notatki.');
  if (fs.existsSync(dir)) throw Error('Wybierz nowy katalog projektu. Istniejący pozostawiam bez zmian.');
  const src = path.join(root,'templates',variant);
  const labels = {};
  for (const [,label] of read(path.join(src,'scene.ts')).matchAll(/['"]([A-ZĄĆĘŁŃÓŚŹŻ0-9. +/?(),:!–→%°-]{2,})['"]/gu))
    if (/[A-ZĄĆĘŁŃÓŚŹŻ]/u.test(label)) labels[label]=label;
  const settings = { variant, fps:Number(args.fps ?? 30),
    seconds:Number(args.seconds ?? ({'wahadlo-v1':20,'wahadlo-v2':22}[variant] || 16)),
    ...(needsPhoto ? { image:'assets/input'+suffix, focus:[.61,.41] } : {}), labels };
  checkSettings(settings);
  fs.mkdirSync(path.dirname(dir), { recursive:true });
  fs.mkdirSync(dir);
  fs.cpSync(path.join(root,'native'),dir,{recursive:true});
  fs.cpSync(src,dir,{recursive:true});
  fs.copyFileSync(path.join(root,'player.ts'),path.join(dir,'player.ts'));
  if (needsPhoto) {
    fs.mkdirSync(path.join(dir,'assets'));
    fs.copyFileSync(args.image,path.join(dir,settings.image));
  }
  writeJSON(path.join(dir,'settings.json'),settings);
  console.log(path.join(dir,'settings.json'));
}
async function prepare(dir) {
  const settings = JSON.parse(read(path.join(dir,'settings.json')));
  checkSettings(settings);
  let image = null;
  if (['foto','foto-notatki'].includes(settings.variant)) {
    const suffix = path.extname(settings.image).toLowerCase();
    if (!Object.hasOwn(imageKinds,suffix) || !/^assets\/input\.(png|webp|jpe?g)$/.test(settings.image))
      throw Error('Użyj lokalnego pliku assets/input.jpg, .jpeg, .png albo .webp');
    if (!Array.isArray(settings.focus) || settings.focus.length!==2 ||
        !settings.focus.every(v=> Number.isFinite(v) && v>=0 && v<=1)) throw Error('focus wymaga [x,y] z zakresu 0–1.');
    image = 'data:'+imageKinds[suffix]+';base64,'+fs.readFileSync(path.join(dir,settings.image)).toString('base64');
  }
  const { build } = await import('esbuild');
  const result = await build({absWorkingDir:dir,stdin:{contents:
    'import { '+variants[settings.variant]+' as film } from "./scene"; import { start } from "./player";'+
    'window.ready=start(film,window.settings,window.photo);',loader:'ts',resolveDir:dir},
    bundle:true,platform:'browser',target:'es2020',format:'iife',minify:true,write:false});
  const bundle = result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
  const page = [
    '<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'">',
    '<title>AniDoodle</title><style>body{margin:0;background:#181b20;display:grid;place-items:center;height:100dvh}',
    'canvas{display:block;max-width:100vw;max-height:100dvh;cursor:pointer}</style>',
    '<canvas aria-label="Animacja. Kliknięcie lub spacja wstrzymuje i wznawia odtwarzanie." id="film"></canvas>',
    '<script>window.settings='+json(settings)+';window.photo='+json(image)+';</script><script>'+bundle+'</script>',
    '<!-- AniDoodle, Copyright 2026 Alex Greenshpun. Apache 2.0. Visual adapter with modified drafting and film modules. -->',
    '<template id="licenses">'+['LICENSE','NOTICE'].map(f=>read(path.join(dir,f)).replaceAll('&','&amp;').replaceAll('<','&lt;')).join('\n')+'</template></html>'
  ].join('\n');
  const out = path.join(dir,'out');
  fs.mkdirSync(out,{recursive:true});
  const html = path.join(out,'preview.html');
  fs.writeFileSync(html,page);
  return {html,out};
}
async function output(dir,cmd,args) {
  const {html,out}=await prepare(dir);
  if (cmd==='html') return console.log(html);
  const {chromium}=await import('playwright-core');
  const chrome=process.env.CHROME || [chromium.executablePath(),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium','/usr/bin/google-chrome']
    .find(p=>fs.existsSync(p));
  const browser=await chromium.launch({headless:true,args:['--disable-accelerated-2d-canvas'],env:clean,executablePath:chrome || undefined});
  try {
    const page=await browser.newPage();
    await page.route(/^https?:/,route=>route.abort());
    await page.goto(pathToFileURL(html).href+'#render');
    const meta=await page.evaluate(()=>window.ready);
    if(!meta?.frames) throw Error('Brak poprawnej osi animacji.');
    const frame=async n=>Buffer.from(await page.evaluate(i=>window.still(i),n),'base64');
    const poster=Number(args.frame ?? meta.poster);
    if(!Number.isInteger(poster) || poster<0 || poster>=meta.frames) throw Error('Numer klatki poza osią filmu.');
    const sample=await frame(poster);
    if(!sample.equals(await frame(poster))) throw Error('Próba powtórzenia klatki wzorcowej nie powiodła się.');
    fs.writeFileSync(path.join(out,'still.png'),sample);
    if(cmd==='still') return console.log(path.join(out,'still.png'));
    const temp=path.join(out,'film.'+process.pid+'.mp4');
    const dest=path.join(out,'film.mp4');
    const ff=spawn(process.env.FFMPEG || 'ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-y',
      '-f','image2pipe','-framerate',String(meta.fps),'-c:v','png','-i','pipe:0','-an',
      '-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_trc','bt709',
      '-color_primaries','bt709','-color_range','tv','-c:v','libx264','-crf','16','-pix_fmt','yuv420p',
      '-movflags','+faststart',temp],{env:clean,stdio:['pipe','ignore','inherit']});
    const done=once(ff,'close').catch(()=>[1]);
    let pipeError;
    ff.stdin.on('error',error=>{pipeError=error;});
    try {
      for(let i=0;i<meta.frames;i++) {
        const data=await frame(i);
        if(pipeError || ff.exitCode!==null) throw pipeError || Error('FFmpeg zakończył pracę przedwcześnie');
        if(!ff.stdin.write(data)) await Promise.race([once(ff.stdin,'drain'),done.then(()=>{throw Error('Przerwany zapis do FFmpeg');})]);
      }
      ff.stdin.end();
      if((await done)[0]!==0) throw Error('Kodowanie nie powiodło się. Sprawdź dostęp do FFmpeg z libx264.');
      const info=spawnSync(process.env.FFPROBE || 'ffprobe',['-v','error','-show_entries',
        'stream=codec_type,codec_name,width,height,nb_frames,color_space,avg_frame_rate','-of','json',temp],{encoding:'utf8',env:clean});
      if(info.status!==0) throw Error('Nie udało się uruchomić ffprobe.');
      const {streams}=JSON.parse(info.stdout);
      const s=streams[0];
      if(streams.length!==1 || s.codec_type!=='video' || s.codec_name!=='h264' || s.width!==meta.width ||
         s.height!==meta.height || Number(s.nb_frames)!==meta.frames || s.color_space!=='bt709')
        throw Error('Niezgodne parametry wyrenderowanego MP4.');
      fs.renameSync(temp,dest);
      writeJSON(path.join(out,'report.json'),{...meta,stream:s,repeatablePoster:true});
      console.log(dest);
    } finally {
      if(ff.exitCode===null) ff.kill();
      if(fs.existsSync(temp)) fs.unlinkSync(temp);
    }
  } finally { await browser.close(); }
}
try {
  const {positionals:pos,values:args}=parseArgs({allowPositionals:true,options:{
    image:{type:'string'},seconds:{type:'string'},fps:{type:'string'},frame:{type:'string'},help:{type:'boolean'}}});
  const [cmd,first,second]=pos;
  if(!cmd || args.help) console.log(help);
  else if(cmd==='list') console.log(JSON.stringify(Object.keys(variants)));
  else if(cmd==='create' && pos.length===3) create(first,path.resolve(second),args);
  else if(['html','still','render'].includes(cmd) && pos.length===2) await output(path.resolve(first),cmd,args);
  else throw Error(help);
} catch(e) {
  console.error(e.message ?? e);
  process.exitCode=1;
}
