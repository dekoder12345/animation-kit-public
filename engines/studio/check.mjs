import { makeHTML, styles } from './render.mjs'
import {mkdtempSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {launch} from '../../src/generate.mjs'
const browser=await launch()
const dest=mkdtempSync(join(tmpdir(),'studio-contract-'))
console.log(dest)
try{
 const page=await browser.newPage({viewport:{width:900,height:900}})
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(!r.url().startsWith('about:'))errors.push(r.url())})
 for(const [i,sty] of styles.entries()){
   for(const ratio of ['native','reverse']){
    const landscape=(sty.format==='16:9')===(ratio==='native')
    const w=landscape?608:342,h=landscape?342:608;
    const html=makeHTML(sty.id,{width:w,height:h,duration:6,...(ratio==='native'?{}:{title:'Żółw i znaczek ążźć',subtitle:'<br> Życie i łąki </script>',accent:'#dc6039'})})
    await page.goto('about:blank');await page.setContent(html)
    const result=await page.evaluate(()=>{
      const imageAt=x=>{const c=window.seek(x);return c.toDataURL('image/png').split(',')[1]};
      const first=imageAt(1.1),second=imageAt(4.3),end=imageAt(6),repeat=imageAt(4.3)
      return {img:second,distinct:first!==second,deterministic:repeat===second,valid:end.length>2100}
    })
    if(!result.deterministic || !result.distinct || !result.valid)throw new Error(sty.id+' '+JSON.stringify({...result,img:undefined}))
    if(errors.length)throw new Error(sty.id+' '+JSON.stringify(errors))
    writeFileSync(join(dest,ratio+'-'+String(i).padStart(2,'0')+'.png'),Buffer.from(result.img,'base64'))
   }
 }
 console.log('PASS: 42 views, deterministic seek, motion, visual output, zero network requests')
}finally{await browser.close()}
