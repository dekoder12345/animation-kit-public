import {Gfx, type Ctx, type Env, type P, type Medium} from './core';
import {letter, G} from './drafting';
import type {Film} from './film';
// Original study using AniDoodle's own pen, texture, lettering and film renderer.
G['Ł']={...G.L,l:[...(G.L.l??[]),[[.1,4.2],[3.5,2.1]]]};
G['Ó']={...G.O,l:[...(G.O.l??[]),[[1.6,-.6],[2.8,-1.7]]]};
G['Ż']={...G.Z,l:[...(G.Z.l??[]),[[1.9,-1.1],[2.1,-.9]]]};
G['Ę']={...G.E,c:[...(G.E.c??[]),[[3.2,5.9],[2.7,6.8],[3.4,7.2]]]};
G['Ś']={...G.S,l:[...(G.S.l??[]),[[1.5,-.6],[2.6,-1.7]]]};
G['Ć']={...G.C,l:[...(G.C.l??[]),[[1.5,-.6],[2.6,-1.7]]]};
const INK='#25377F',PAPER='#FCF9EF';
const BIRO:Medium={nib:1,taper:.12,pressure:.12,retrace:false,wobble:.85,rough:.25};
const TAU=Math.PI*2,FPS=30,N=600;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const reveal=(t:number,a:number,d:number)=>clamp((t-a)/d);
const circle=(x:number,y:number,r:number,n=64):P[]=>Array.from({length:n+1},(_,i)=>[x+Math.cos(i/n*TAU)*r,y+Math.sin(i/n*TAU)*r] as P);
const seg=(a:P,b:P,n=18):P[]=>Array.from({length:n},(_,i)=>[a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1)] as P);
const draw=(ctx:Ctx,frame:number,env:Env)=>{
 const t=frame/FPS,g=new Gfx(ctx,env,0,BIRO);
 ctx.setTransform(env.scale,0,0,env.scale,0,0);ctx.fillStyle=PAPER;ctx.fillRect(0,0,1920,1080);
 const pen=(points:P[],seed:number,start=0,duration=.7,width=2,opacity=.9)=>g.pen(points,{seed,color:INK,w:width,opacity,progress:reveal(t,start,duration),wobble:.45,boil:0,taper:.5,retrace:false});
 g.group('plain',()=>{
  letter(g,'WAHADŁO',104,75,{cap:58,color:INK,seed:1,w:2.1});
  letter(g,'NARYSUJ. PUŚĆ. ZOBACZ.',105,163,{cap:25,color:INK,seed:2,w:1.2});
  pen([[276,244],[276,878],[228,897],[360,897]],11,.1,1.3,2.4);
  pen([[1644,244],[1644,878],[1590,897],[1720,897]],12,.45,1.3,2.4);
  pen([[255,241],[1670,241],[1670,270],[255,270],[255,241]],13,.9,1.2,2.5);
  pen([[296,270],[340,310],[340,375]],14,1.3,.55,1.6);
  pen([[1625,270],[1582,310],[1582,375]],15,1.5,.55,1.6);
  for(let i=0;i<65;i++)pen([[274+i*21,247],[286+i*21,262]],100+i,1.95+i*.012,.15,1,.28);
  for(let i=0;i<34;i++){
   pen([[281,294+i*17],[290,285+i*17]],200+i,2.2+i*.013,.15,1,.26);
   pen([[1641,294+i*17],[1650,285+i*17]],300+i,2.3+i*.013,.15,1,.26);
  }
  pen([[214,917],[1730,917]],401,2.4,.8,1,.28);
  // Same scale and gravity; ideal small-angle model theta0=.16rad (<10deg).
  // T=2pi*sqrt(L/g). See OpenStax15.4 and MIT8.01 Chapter24, facts.json.
  const cases=[{x:625,L:.75,px:255,seed:500,label:'KRÓTSZE',note:'SZYBCIEJ'},
               {x:1305,L:1.35,px:459,seed:800,label:'DŁUŻSZE',note:'WOLNIEJ'}];
  cases.forEach((p,k)=>{
   const time=Math.max(0,t-6),theta=.16*Math.cos(Math.sqrt(9.81/p.L)*time);
   const bob:P=[p.x+Math.sin(theta)*p.px,270+Math.cos(theta)*p.px];
   for(let j=0;j<Math.ceil(p.px/20);j++)pen([[p.x,278+j*20],[p.x,287+j*20]],p.seed+j,2.2+k*.1,.4,1,.13);
   const arc:P[]=Array.from({length:42},(_,i)=>{const a=-.19+i/41*.38;return[p.x+Math.sin(a)*p.px,270+Math.cos(a)*p.px] as P;});
   pen(arc,p.seed+50,4.7,.7,1.2,.35);
   pen(circle(p.x,270,7),p.seed+51,2.3+k*.1,.35,1.7);
   pen(seg([p.x,276],bob),p.seed+52,2.55+k*.15,.7,2.2);
   pen(circle(bob[0],bob[1],43),p.seed+53,3.2+k*.15,.7,2.4);
   pen(circle(bob[0]+2,bob[1]+1,39),p.seed+54,3.6+k*.15,.5,1.1,.48);
   for(let j=0;j<22;j++){
    const yy=-32+j*3,half=Math.sqrt(Math.max(0,39*39-yy*yy));
    pen([[bob[0]-half*.2,bob[1]+yy],[bob[0]+half,bob[1]+yy-5]],p.seed+100+j,4+j*.035+k*.1,.18,1,.45);
   }
   for(let j=0;j<12;j++){
    const xx=1+j*2.7,half=Math.sqrt(Math.max(0,37*37-xx*xx));
    pen([[bob[0]+xx,bob[1]-half*.2],[bob[0]+xx-6,bob[1]+half]],p.seed+150+j,4.5+j*.035+k*.1,.18,.9,.28);
   }
   letter(g,p.label,p.x,814,{cap:32,color:INK,seed:p.seed+200,align:'center',w:1.5,progress:reveal(t,5,.65)});
   letter(g,p.note,p.x,871,{cap:25,color:INK,seed:p.seed+201,align:'center',w:1.25,progress:reveal(t,6.3,.7)});
  });
  letter(g,'IM DŁUŻSZE, TYM WOLNIEJ.',960,983,{cap:34,color:INK,seed:990,align:'center',w:1.5,progress:reveal(t,11,1.2)});
 });
 g.paper('paper',.09);
};
export const pendulum:Film={meta:{title:'Wahadło — AniDoodle',W:1920,H:1080,fps:FPS,bpm:60,durationFrames:N,raster:'cpu',kind:'drawing',poster:225},assets:{images:{}},shots:[{id:'draw-and-release',start:0,end:N,draw}]};
