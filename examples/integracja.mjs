import {search, resolveStyle} from '../src/catalog.mjs'
import {generate} from '../src/generate.mjs'
console.log(search('neuron').map(x=>x.name))
console.log(resolveStyle('LO38').examples)
const output = process.argv[2]
if(output)console.log(await generate({style:'LO38',title:'Rysunek techniczny',duration:6},output,'html'))
