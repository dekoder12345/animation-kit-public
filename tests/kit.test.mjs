import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {mkdtempSync,existsSync,readFileSync,rmSync} from 'node:fs'
import path from 'node:path'
import {entries,read,root,resolveStyle,search} from '../src/catalog.mjs'
import {generate,htmlFor} from '../src/generate.mjs'
const clips=read('catalog/clips.json')
test('Katalog i wszystkie odnośniki zgadzają się z kodami',()=>{
  assert.equal(entries.length,92)
  assert.equal(clips.length,100)
  assert.equal(new Set(clips.map(c=>c.url)).size,100)
  assert.equal(new Set(entries.map(e=>e.code)).size,92)
  assert.deepEqual(entries,read('catalog/styles.json'))
  for(const e of entries){
    assert.ok(e.examples.length>0&&e.use&&e.description&&e.direction)
    assert.equal(resolveStyle(e.key).code,e.code)
    assert.equal(resolveStyle(e.code.toLowerCase()).id,e.id)
  }
  for(const c of clips){
    const style=resolveStyle(c.code)
    assert.equal(style.code,c.styleCode)
    assert.equal(style.variant,c.variant)
    if(c.code===c.styleCode)assert.equal(c.variant,style.id)
    assert.ok(c.url.startsWith('https://github.com/dekoder12345/animation-kit-public/releases/download/v1.0.0/'+c.code+'-'))
    assert.ok(c.size>0&&c.duration>0&&c.frames>0)
  }
  assert.equal(resolveStyle('AD07').variant,'wahadlo-v2')
  assert.ok(search('wykres').some(x=>x.code==='CA01'))
  assert.ok(search('zdjecie').some(x=>x.code==='AD05'))
  assert.throws(()=>resolveStyle('ZZ13'))
})
test('HTML 87 scen ma płótno i zabezpiecza tekst użytkownika',async()=>{
  for(const row of entries.filter(r=>r.engine!=='anidoodle')){
    const html=await htmlFor(row,{title:'Żółć </script><img src=x>',width:640,height:360,duration:2})
    assert.ok(html.includes('<canvas')&&!html.includes('</script><img src=x>'),row.code)
  }
})
test('Serwer MCP obsługuje listę, wybór, render i blokuje ścieżki spoza inputs',()=>{
  const dir=mkdtempSync(path.join(tmpdir(),'kit-mcp-'))
  try{
    const calls=[['initialize',{protocolVersion:'2025-06-18'}],['notifications/initialized',{}],['tools/list',{}],
      ['tools/call',{name:'list_styles',arguments:{}}],['tools/call',{name:'show_style',arguments:{style:'AD08'}}],
      ['tools/call',{name:'generate_animation',arguments:{spec:{style:'LO38',title:'Warszawa'}}}],
      ['tools/call',{name:'generate_animation',arguments:{spec:{style:'AD05',image:'../plik.png'}}}]]
    const input=calls.map(([method,params],i)=>JSON.stringify({jsonrpc:'2.0',method,params,...(i===1?{}:{id:i})})).join('\n')+'\n'
    const child=spawnSync(process.execPath,[path.join(root,'mcp.mjs')],{input,encoding:'utf8',env:{...process.env,ANIMATION_OUTPUT:dir}})
    assert.equal(child.status,0,child.stderr)
    const a=child.stdout.trim().split('\n').map(s=>JSON.parse(s).result)
    assert.equal(a.length,6)
    assert.equal(a[0].protocolVersion,'2025-06-18')
    assert.equal(a[1].tools.length,3)
    assert.equal(JSON.parse(a[2].content[0].text).length,92)
    assert.equal(JSON.parse(a[3].content[0].text).variant,'foto-notatki')
    const html=JSON.parse(a[4].content[0].text).file
    assert.ok(html.startsWith(dir)&&existsSync(html)&&readFileSync(html,'utf8').includes('Warszawa'))
    assert.equal(a[5].isError,true)
  }finally{rmSync(dir,{recursive:true,force:true})}
})
test('Adapter natywny AniDoodle i ochrona wcześniejszego wyniku',async()=>{
  const dir=mkdtempSync(path.join(tmpdir(),'kit-ani-'))
  try{
    const out=path.join(dir,'test')
    const r=await generate({style:'AD07',duration:3},out,'html')
    assert.ok(existsSync(r.file))
    assert.equal(JSON.parse(readFileSync(r.settings)).variant,'wahadlo-v2')
    await assert.rejects(generate({style:'BR01'},out,'html'),/istnieje/)
  }finally{rmSync(dir,{recursive:true,force:true})}
})
