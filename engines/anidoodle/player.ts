import {renderFrame,validate,type Film} from './film';
import type {Env,Ctx} from './core';
import {G} from './drafting';

type Settings={labels:Record<string,string>,seconds:number,fps:number,focus?:[number,number]};
export async function start(film:Film,settings:Settings,data:string|null) {
  const errors=validate(film);
  if(errors.length) throw Error(errors.join(', '));
  const {W,H,durationFrames,poster}=film.meta;
  const canvas=document.querySelector<HTMLCanvasElement>('#film')!;
  canvas.width=W;canvas.height=H;
  document.title=film.meta.title;
  const ctx=canvas.getContext('2d',{willReadFrequently:true})!;
  const photo=data ? new Image() : undefined;
  if(photo && data) {photo.src=data;await photo.decode();}
  const env:Env={W,H,scale:1,cache:new Map(),image:()=>photo,root:true,canvas:(w,h)=>{
    const layer=typeof OffscreenCanvas!=='undefined' ? new OffscreenCanvas(w,h)
      : Object.assign(document.createElement('canvas'),{width:w,height:h});
    return {canvas:layer,ctx:layer.getContext('2d',{willReadFrequently:true}) as unknown as Ctx};
  }};
  for(const [a,b] of [['Ó','O'],['Ń','N'],['Ć','C'],['Ź','Z'],['Ś','S']])
    G[a]??={...G[b],l:[...(G[b].l??[]),[[1.6,-.6],[2.8,-1.7]]]};
  for(const [a,b] of [['Ę','E'],['Ą','A']])
    G[a]??={...G[b],c:[...(G[b].c??[]),[[3.2,5.9],[2.7,6.8],[3.4,7.2]]]};
  G['Ł']??={...G.L,l:[...(G.L.l??[]),[[.1,4.2],[3.5,2.1]]]};
  G['Ż']??={...G.Z,l:[...(G.Z.l??[]),[[1.9,-1.1],[2.1,-.9]]]};
  (globalThis as any).__ANIDOODLE_LABELS__=settings.labels;
  (globalThis as any).__ANIDOODLE_FOCUS__=settings.focus;
  const frames=Math.round(settings.fps*settings.seconds);
  const seek=(i:number)=>renderFrame(film,ctx,i*(durationFrames-1)/(frames-1),env);
  (window as any).still=(i:number)=>{seek(i);return canvas.toDataURL('image/png').split(',')[1];};
  seek(0);
  if(location.hash!=='#render'){
    let start=performance.now(),paused=false,last=-1,pauseAt=0;
    const toggle=()=>{if(paused) start+=performance.now()-pauseAt;else pauseAt=performance.now();paused=!paused;};
    const tick=(now:number)=>{if(!paused){const f=Math.floor(Math.max(0,now-start)*settings.fps/1000)%frames;
      if(f!==last){seek(f);last=f;}} requestAnimationFrame(tick);};
    canvas.addEventListener('click',toggle);
    window.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();toggle();}});
    requestAnimationFrame(tick);
  }
  return {frames,fps:settings.fps,width:W,height:H,poster:Math.round((poster??durationFrames/2)*(frames-1)/(durationFrames-1))};
}
