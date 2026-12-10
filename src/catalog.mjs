import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import path from 'node:path'
export const root=fileURLToPath(new URL('../',import.meta.url))
export function read(name){return JSON.parse(readFileSync(path.join(root,name),'utf8'))}
const ani=[
 ['mechanizm','Mechanizm korbowy','Koło, korbowód, prowadnica i wykres wspólnie pokazują przemianę ruchu.','Budowa i działanie urządzenia.','Narysuj osie i punkty podparcia. Zachowaj geometrię styku w całym cyklu.'],
 ['nauka','Budowa neuronu','Rysowanie dendrytów, aksonu i kierunku sygnału.','Biologia i wyjaśnianie budowy struktur.','Najpierw sylwetka, potem podpisy i kierunek ruchu. Zaznacz uproszczenia modelu.'],
 ['historia','Rysowana historia','Postać w pracowni zapisuje i porządkuje pomysł.','Anegdota, zmiana stanu, proces twórczy.','Niech gest bohatera otwiera następny etap opowieści.'],
 ['proces','Proces z rozgałęzieniem','Od zapytania i wyszukiwania do weryfikacji i poprawy wyniku.','Algorytmy, automatyzacja i obieg informacji.','Wyróżniaj bieżący węzeł, pokaż decyzję i znaczenie pętli.'],
 ['foto','Wyjaśnienie na zdjęciu','Całe zdjęcie, wskazanie detalu, powiększenie i dopiski piórem.','Wyjaśnianie konkretnych elementów zdjęcia.','Użyj własnego zdjęcia. Ustaw punkt focus, sprawdź strzałki i zaktualizuj szkic do tematu.']
].map(([id,name,description,use,direction])=>({tool:'anidoodle',id,name,description,use,direction,format:'16:9',source:'https://github.com/alexgreensh/anidoodle/tree/4ae27d2c281fcfd01bce87ab13dc5ad4df81a795'}))
export const groups={'anidoodle':['AD','AniDoodle'],'animate':['AN','Animate'],'claude-animation-skills':['CA','Claude Animation Skills'],'brolle':['BR','Brolle'],'lemo-opuscar':['LO','Lemo Opuscar']}
const clips=existsSync(path.join(root,'catalog/clips.json'))?read('catalog/clips.json'):[]
const data=[...ani,...read('engines/studio/styles.json'),...read('engines/lemo/styles.json').map(d=>({...d,tool:'lemo-opuscar',format:'16:9'}))]
export const entries=Object.entries(groups).flatMap(([tool,[prefix,label]])=>data.filter(d=>d.tool===tool).map((d,i)=>{
  const code=prefix+String(i+1).padStart(2,'0')
  return {...d,label,code,key:tool+'/'+d.id,engine:prefix==='AD'?'anidoodle':prefix==='LO'?'lemo':'studio',
    examples:clips.filter(c=>c.styleCode===code).map(c=>({code:c.code,url:c.url,name:c.name,duration:c.duration}))}
}))
if(entries.length!==92||new Set(entries.map(e=>e.key)).size!==92)throw Error('Niespójny katalog stylów')
const normalize=s=>String(s).toLowerCase().replaceAll('ł','l').normalize('NFKD').replace(/\p{Mark}/gu,'')
export function search(query=''){
  const words=normalize(query).split(/\s+/).filter(Boolean)
  return entries.filter(d=>{const text=normalize([d.code,d.name,d.key,d.category,d.description,d.use,d.direction,d.label,...d.examples.flatMap(x=>[x.code,x.name])].join(' '));return words.every(w=>text.includes(w))})
}
export function resolveStyle(id){
  if(!id||typeof id!=='string')throw Error('Podaj kod stylu, np. AD02')
  const l=normalize(id), c=clips.find(c=>normalize(c.code)===l)
  const d=entries.find(e=>normalize(e.code)===l||normalize(e.key)===l)||entries.find(e=>e.code===c?.styleCode)
  if(d) return {...d,variant:c?.variant||d.id}
  const alias=clips.find(x=>x.code.startsWith('AD')&&normalize(x.variant)===l)
  if(alias)return resolveStyle(alias.code)
  const found=entries.filter(e=>normalize(e.id)===l||normalize(e.name)===l)
  if(found.length!==1)throw Error('Podaj jednoznaczny kod stylu. Użyj polecenia list lub kodu z katalogu.')
  return {...found[0],variant:found[0].id}
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  writeFileSync(path.join(root,'catalog/styles.json'),JSON.stringify(entries,null,2)+'\n')
  const md=['# Katalog 92 stylów','', 'Kod z pierwszej kolumny wybiera szablon w CLI i MCP. Kliknij kod podglądu, by pobrać pojedynczy film z GitHuba. Dodatkowe numery oznaczają wersje tego samego stylu.', '']
  for(const [tool,[,label]] of Object.entries(groups)){
    const rows=entries.filter(s=>s.tool===tool)
    md.push('## '+label+' · '+rows.length,'','| Kod | Styl | Zastosowanie | Podglądy |','|---|---|---|---|')
    for(const e of rows)md.push('| '+e.code+' | '+e.name+' ('+e.id+') | '+e.use+' | '+e.examples.map(c=>'['+c.code+']('+c.url+')').join(' · ')+' |')
    md.push('')
  }
  md.push('Dema Lemo Opuscar © LemoLab, CC BY 4.0. Zmieniono rozdzielczość na 720p i usunięto audio. [Oryginały i autorzy](https://github.com/lemomo-ai/lemo-opuscar) · [źródła klipów](https://github.com/dekoder12345/animation-kit-public/blob/main/catalog/CREDITS-LemoLab.txt).','')
  writeFileSync(path.join(root,'KATALOG.md'),md.join('\n'))
}
