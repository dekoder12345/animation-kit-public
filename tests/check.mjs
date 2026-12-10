import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {generate,launch,htmlFor} from '../src/generate.mjs'
import {entries} from '../src/catalog.mjs'
const dir=mkdtempSync(path.join(tmpdir(),'animation-kit-test-'))
const browser=await launch()
try{
  const page=await browser.newPage({offline:true}), errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const hashes=new Set()
  for(const row of entries.filter(d=>d.engine!=='anidoodle')){
    await page.goto('about:blank')
    await page.setContent(await htmlFor(row,{duration:8,width:640,height:360}))
    const [first,next,back]=await page.evaluate(async()=>{
      const result=[]
      for(const t of [2,5,2]){
        window.seek(t)
        const pixels=document.querySelector('canvas').getContext('2d').getImageData(0,0,640,360).data
        let h=2166136261
        for(const n of pixels)h=Math.imul(h^n,16777619)
        result.push(h)
      }
      return result
    })
    assert.deepEqual(errors,[],row.code)
    assert.notEqual(first,next,row.code+' brak ruchu')
    assert.equal(first,back,row.code+' przewinięcie')
    hashes.add(next)
  }
  assert.equal(hashes.size,87)
  console.log('87/87 różnych scen Canvas z ruchem i powtarzalną klatką')
  const photo=await generate({style:'AN01',width:640,height:360},path.join(dir,'photo'),'png')
  for(const code of ['AD01','AD02','AD03','AD04','AD05','AD06','AD07','AD08']){
    await generate({style:code,...(['AD05','AD08'].includes(code)?{image:photo.file}:{})},path.join(dir,code),'png')
  }
  console.log('8/8 wariantów AniDoodle z podglądem HTML i PNG')
  const seq=await generate({fps:12,width:640,height:360,scenes:['LO38','AD01','BR04'].map(style=>({style,duration:1}))},path.join(dir,'sekwencja'))
  assert.equal(Number(seq.stream.nb_frames),36)
  const alpha=await generate({style:'BR01a',duration:0.5,width:360,height:640,fps:12},path.join(dir,'alpha'))
  assert.ok(alpha.stream.pix_fmt.startsWith('yuva'))
  console.log('MP4 36 klatek, ProRes 4444 z kanałem alfa')
}finally{await browser.close();rmSync(dir,{recursive:true,force:true})}
