#!/usr/bin/env node
import {createInterface} from 'node:readline'
import {homedir} from 'node:os'
import {randomUUID} from 'node:crypto'
import {realpathSync} from 'node:fs'
import path from 'node:path'
import {search,resolveStyle} from './src/catalog.mjs'
import {generate} from './src/generate.mjs'
const output=path.resolve(process.env.ANIMATION_OUTPUT||path.join(homedir(),'Movies','Animation Kit'))
const schema=(properties,required=[])=>({type:'object',properties,required,additionalProperties:false})
const string={type:'string'},number={type:'number'}
const dimensions={width:{type:'integer'},height:{type:'integer'},fps:number}
const scene={style:{...string,description:'Kod, np. AD02, BR04, LO38.'},duration:number,title:string,subtitle:string,accent:string,
  value:{type:['string','number']},unit:string,values:{type:'array',items:number},labels:{oneOf:[{type:'array',items:string},{type:'object',additionalProperties:string}]},
  image:{...string,description:'Zdjęcie z inputs, np. kadr.jpg'},focus:{type:'array',items:number,minItems:2,maxItems:2},transparent:{type:'boolean'}}
const tools=[
  {name:'list_styles',description:'Wyszukaj style animacji. Bez query zwraca cały spis kodów.',inputSchema:schema({query:string})},
  {name:'show_style',description:'Opis, zastosowanie, kierunek animacji i przykłady wideo dla wybranego kodu.',inputSchema:schema({style:string},['style'])},
  {name:'generate_animation',description:'Utwórz lokalny plik i projekt. W spec podaj style lub tablicę scenes. Domyślnie HTML, przy kilku scenach MP4. Tryb mp4 dla BR01a i BR04a zachowuje alfę w MOV.',inputSchema:schema({
    mode:{type:'string',enum:['html','mp4','png']},
    spec:{...schema({...dimensions,...scene,scenes:{type:'array',minItems:1,maxItems:50,items:schema(scene,['style'])}}),oneOf:[{required:['style']},{required:['scenes']}]}
  },['spec'])}
]
function safeScene(s){
  if(!s||typeof s!=='object'||Array.isArray(s)||s.scenes||typeof s.style!=='string')throw Error('Każda scena wymaga kodu stylu.')
  if(!s.image)return s
  if(typeof s.image!=='string'||!/\.(png|jpe?g|webp)$/i.test(s.image)||s.image!==path.basename(s.image))throw Error('Wskaż nazwę pliku JPEG, PNG lub WebP w katalogu inputs.')
  const dir=realpathSync(path.join(output,'inputs')),image=realpathSync(path.join(dir,s.image))
  if(path.dirname(image)!==dir)throw Error('Obraz poza katalogiem inputs.')
  return {...s,image}
}
async function call(name,args){
  if(name==='list_styles')return search(args.query||'').map(({code,name,label,id,format})=>({code,name,tool:label,id,format}))
  if(name==='show_style')return resolveStyle(args.style)
  if(name!=='generate_animation')throw Error('Nieznane narzędzie.')
  const s=args.spec
  if(!s||Array.isArray(s)||typeof s!=='object'||s.scenes&&s.style)throw Error('Podaj spec z polem style lub scenes.')
  const spec=s.scenes?{...s,scenes:s.scenes.map(safeScene)}:safeScene(s)
  return generate(spec,path.join(output,randomUUID()),args.mode??(spec.scenes?'mp4':'html'))
}
const send=m=>process.stdout.write(JSON.stringify({jsonrpc:'2.0',...m})+'\n')
const fail=(id,code,message)=>send({id,error:{code,message}})
const supported=['2025-11-25','2025-06-18','2025-03-26','2024-11-05']
async function handle(line){
  let packet
  try{packet=JSON.parse(line)}catch{return fail(null,-32700,'Parse error')}
  if(!packet||packet.jsonrpc!=='2.0'||typeof packet.method!=='string')return fail(packet?.id??null,-32600,'Invalid Request')
  const {id,method,params={}}=packet
  if(id===undefined)return
  const reply=result=>send({id,result})
  if(method==='initialize')return reply({protocolVersion:supported.includes(params?.protocolVersion)?params.protocolVersion:'2025-06-18',capabilities:{tools:{listChanged:false}},serverInfo:{name:'animation-kit',version:'1.0.0'}})
  if(method==='ping')return reply({})
  if(method==='tools/list')return reply({tools})
  if(method!=='tools/call')return fail(id,-32601,'Method not found')
  if(!tools.some(t=>t.name===params?.name))return fail(id,-32602,'Unknown tool')
  try{const result=await call(params.name,params.arguments||{});reply({content:[{type:'text',text:JSON.stringify(result)}]})}
  catch(e){reply({isError:true,content:[{type:'text',text:e.message}]})}
}
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity}))if(line.trim())await handle(line)
