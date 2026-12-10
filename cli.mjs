#!/usr/bin/env node
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {root,resolveStyle,search} from './src/catalog.mjs'
import {generate} from './src/generate.mjs'
const [cmd,...args]=process.argv.slice(2)
const print=x=>console.log(JSON.stringify(x,null,2))
const usage=[
  'Animation Kit • 92 style / 100 przykładów',
  'node cli.mjs list [słowa] [--json]',
  'node cli.mjs show AD02',
  'node cli.mjs render AD02 ../neuron [--html|--still]',
  'node cli.mjs render examples/wykres.json ../wykres',
  'node cli.mjs render examples/montaz.json ../montaz',
  'node cli.mjs config'
].join('\n')
try{
  if(!cmd||['help','-h','--help'].includes(cmd))console.log(usage)
  else if(cmd==='list'){
    const items=search(args.filter(a=>a!=='--json').join(' '))
    if(args.includes('--json'))print(items)
    else for(const item of items)console.log([item.code,item.label,item.name,item.id].join('\t'))
  }else if(cmd==='show')print(resolveStyle(args.join(' ')))
  else if(cmd==='config')print({mcpServers:{animacje:{command:process.execPath,args:[path.join(root,'mcp.mjs')]}}})
  else if(cmd==='render'){
    const [input,out,flag]=args
    if(!out||args.length>3||flag&&!['--html','--still'].includes(flag))throw Error(usage)
    const spec=/\.json$/i.test(input)?JSON.parse(readFileSync(input,'utf8')):{style:input}
    print(await generate(spec,out,flag==='--html'?'html':flag==='--still'?'png':'mp4'))
  }else throw Error(usage)
}catch(e){console.error(e.message);process.exitCode=1}
