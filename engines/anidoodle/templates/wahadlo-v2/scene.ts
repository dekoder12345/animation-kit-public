import {Gfx, type Ctx, type Env, type P, type Medium} from './core';
import {letter,G} from './drafting';
import type {Film} from './film';
// Original AniDoodle study, version2. All marks use native Gfx and drafted lettering.
for(const [ch,base] of [['Ó','O'],['Ś','S'],['Ć','C'],['Ń','N'],['Ź','Z']] as const)
 G[ch]={...G[base],c:[...(G[base].c??[]),[[1.5,-.6],[2.7,-1.7]]]};
G['Ł']={...G.L,l:[...(G.L.l??[]),[[.1,4.2],[3.5,2.1]]]};
G['Ż']={...G.Z,l:[...(G.Z.l??[]),[[1.9,-1.1],[2.1,-.9]]]};
G['Ę']={...G.E,c:[...(G.E.c??[]),[[3.2,5.9],[2.7,6.8],[3.4,7.2]]]};
G['Ą']={...G.A,c:[...(G.A.c??[]),[[3.5,5.9],[3,6.8],[3.7,7.2]]]};
const INK='#14245D',PAPER='#FCF9EF';
const M:Medium={nib:1,taper:.12,pressure:.13,retrace:false,wobble:.85,rough:.24};
const TAU=Math.PI*2,FPS=30,N=660,RELEASE=5.5;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const rev=(t:number,a:number,d=.8)=>clamp((t-a)/d);
const circle=(x:number,y:number,r:number,n=64):P[]=>Array.from({length:n+1},(_,i)=>[x+Math.cos(i/n*TAU)*r,y+Math.sin(i/n*TAU)*r] as P);
const line=(a:P,b:P,n=18):P[]=>Array.from({length:n},(_,i)=>[a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1)] as P);
const draw=(ctx:Ctx,f:number,env:Env)=>{
 const t=f/FPS,elapsed=Math.max(0,t-RELEASE),g=new Gfx(ctx,env,0,M);
 ctx.setTransform(env.scale,0,0,env.scale,0,0);ctx.fillStyle=PAPER;ctx.fillRect(0,0,1920,1080);
 const pen=(p:P[],seed:number,start=0,duration=.7,w=3,opacity=.94)=>g.pen(p,{seed,w,color:INK,progress:rev(t,start,duration),opacity,wobble:.45,boil:0,taper:.5,retrace:false});
 const text=(s:string,x:number,y:number,cap:number,seed:number,start=0,duration=.6,align:'left'|'center'|'right'='left')=>letter(g,s,x,y,{cap,color:INK,seed,w:Math.max(1.7,cap*.063),progress:start<0?1:rev(t,start,duration),align});
 const arrow=(a:P,b:P,seed:number,start:number,bend=0)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),c:P=[(a[0]+b[0])/2-dy/l*bend,(a[1]+b[1])/2+dx/l*bend];
  pen([a,c,b],seed,start,.8,2.6);
  const ang=Math.atan2(b[1]-c[1],b[0]-c[0]),r=16;
  pen([[b[0]-Math.cos(ang-.5)*r,b[1]-Math.sin(ang-.5)*r],b,[b[0]-Math.cos(ang+.5)*r,b[1]-Math.sin(ang+.5)*r]],seed+1,start+.67,.2,2.6);
 };
 g.group('plain',()=>{
  text('DWA WAHADŁA',90,62,54,1,-1);
  text('CO ZMIENIA DŁUGOŚĆ NICI?',93,142,27,2,-1);
  // Ink-built rig. Segments remain straight; carved wood grain and joinery are drawn separately.
  const segments:[P,P][]=[[[155,216],[1290,216]],[[155,245],[1290,245]],[[155,216],[155,245]],[[1290,216],[1290,245]],[[196,245],[196,746]],[[215,245],[215,746]],[[1233,245],[1233,746]],[[1252,245],[1252,746]],[[160,762],[252,762]],[[1197,762],[1288,762]],[[215,245],[278,305]],[[1233,245],[1170,305]]];
  segments.forEach(([a,b],i)=>pen(line(a,b),30+i,.15+i*.06,.75,3.8));
  for(let i=0;i<57;i++)pen([[171+i*19,222],[181+i*19,239]],100+i,1.15+i*.009,.2,1.45,.42);
  for(let i=0;i<27;i++){
   pen([[199,268+i*17],[210,257+i*17]],200+i,1.3+i*.012,.2,1.5,.4);
   pen([[1236,268+i*17],[1247,257+i*17]],240+i,1.4+i*.012,.2,1.5,.4);
  }
  // Fasteners, grain, feet, sketch construction lines: details give the machine weight.
  for(const [x,y] of [[205,255],[1242,255],[205,732],[1242,732]]){
   pen(circle(x,y,5),300+x+y,1.8,.4,2);
   pen([[x-3,y],[x+3,y]],350+x+y,1.9,.25,1.3);
  }
  pen([[122,773],[1318,773]],390,1.5,1.2,1.3,.24);
  // Two real small-angle pendulums: identical length scale340px/m and gravity9.81.
  const specs=[{x:470,L:.75,px:255,seed:500,index:'1',label:'KRÓTSZA NIĆ',side:-1},
               {x:990,L:1.35,px:459,seed:900,index:'2',label:'DŁUŻSZA NIĆ',side:1}];
  specs.forEach((s,k)=>{
   const theta=.16*Math.cos(Math.sqrt(9.81/s.L)*elapsed),v:P=[Math.sin(theta),Math.cos(theta)],normal:P=[v[1],-v[0]];
   const top:P=[s.x,250],b:P=[s.x+v[0]*s.px,250+v[1]*s.px];
   // Rest axis, real amplitude arc and faint endpoint studies stay fixed on the sheet.
   for(let j=0;j<Math.ceil(s.px/22);j++)pen([[s.x,258+j*22],[s.x,267+j*22]],s.seed+j,2,.4,1.1,.17);
   const path:P[]=Array.from({length:45},(_,i)=>{const a=-.16+i/44*.32;return[s.x+Math.sin(a)*s.px,250+Math.cos(a)*s.px] as P;});
   pen(path,s.seed+50,3.8,.9,2.2,.48);
   for(const a of [-.16,.16]){
    const ex=s.x+Math.sin(a)*s.px,ey=250+Math.cos(a)*s.px;
    pen(circle(ex,ey,48),s.seed+(a<0?51:52),4.1,.6,1.2,.16);
   }
   pen(circle(s.x,250,10),s.seed+60,1.9+k*.2,.45,2.7);
   pen(line(top,b),s.seed+61,2.15+k*.15,.7,3.6);
   pen(circle(b[0],b[1],48),s.seed+62,2.75+k*.12,.7,3.4);
   pen(circle(b[0]+1,b[1]+1,44),s.seed+63,3.1+k*.12,.6,1.8,.65);
   for(let j=0;j<25;j++){
    const yy=-36+j*3,half=Math.sqrt(Math.max(0,43*43-yy*yy));
    pen([[b[0]-half*.15,b[1]+yy],[b[0]+half,b[1]+yy-5]],s.seed+100+j,3.55+j*.028+k*.12,.15,1.8,.64);
   }
   for(let j=0;j<15;j++){
    const xx=j*2.7,half=Math.sqrt(Math.max(0,42*42-xx*xx));
    pen([[b[0]+xx,b[1]-half*.05],[b[0]+xx-7,b[1]+half]],s.seed+150+j,4+j*.022+k*.12,.16,1.3,.4);
   }
   // A dimension line parallels the actual string, so L follows the geometry as it moves.
   const d=s.side*85,da:P=[top[0]+normal[0]*d,top[1]+normal[1]*d],db:P=[b[0]+normal[0]*d,b[1]+normal[1]*d];
   pen(line(da,db),s.seed+200,4.4,.7,1.8,.7);
   const tick=(p:P)=>pen([[p[0]-normal[0]*10,p[1]-normal[1]*10],[p[0]+normal[0]*10,p[1]+normal[1]*10]],s.seed+201,4.6,.4,2);
   tick(da);tick(db);
   text('L',(da[0]+db[0])/2+s.side*19,(da[1]+db[1])/2,30,s.seed+202,4.65,.5,'center');
   text(s.index+'. '+s.label,s.x,803,31,s.seed+220,4.6,.8,'center');
  });
  // A large stopwatch, with a second hand driven by elapsed real seconds (one turn/60s).
  const cx=1618,cy=299,r=104;
  pen(circle(cx,cy,r),1500,.6,1,3.6);
  pen(circle(cx+1,cy+1,r-7),1501,.9,.8,1.7,.64);
  pen([[cx-16,cy-r-13],[cx-16,cy-r-30],[cx+16,cy-r-30],[cx+16,cy-r-13]],1502,1.1,.6,2.7);
  pen([[cx+r*.71,cy-r*.74],[cx+r*.85,cy-r*.9]],1503,1.2,.4,4);
  for(let i=0;i<60;i++){
   const a=i/60*TAU,l=i%5?7:15;
   pen([[cx+Math.sin(a)*(r-14),cy-Math.cos(a)*(r-14)],[cx+Math.sin(a)*(r-14-l),cy-Math.cos(a)*(r-14-l)]],1510+i,1.4+i*.007,.25,i%5?1.5:2.4,.8);
  }
  const sa=elapsed/60*TAU;
  pen([[cx,cy],[cx+Math.sin(sa)*76,cy-Math.cos(sa)*76]],1580,2.1,.6,3.1);
  pen(circle(cx,cy,5),1581,2.1,.3,2);
  text(Math.floor(elapsed).toString().padStart(2,'0')+' S',cx,cy+43,23,1582,2.3,.5,'center');
  text('OBSERWUJ RYTM',cx,437,28,1583,2.6,.7,'center');
  // Notes arrive in the order of the demonstration, anchored to the actual apparatus.
  text('PUNKT',1415,534,31,1700,3.1,.6);
  text('ZAWIESZENIA',1415,579,31,1701,3.4,.75);
  arrow([1400,562],[1005,252],1702,3.9,18);
  text('1. SZYBCIEJ',1415,695,33,1710,6.2,.75);
  pen([[1412,746],[1728,744]],1711,6.7,.65,2.3,.65);
  text('2. WOLNIEJ',1415,785,33,1720,7.3,.75);
  text('TA SAMA',1415,901,26,1730,9,.6);
  text('GRAWITACJA',1415,941,26,1731,9.3,.6);
  text('MODEL MAŁYCH WYCHYLEŃ',90,1026,20,1790,10,.8);
  // Time traces: both use angular deflection and the same horizontal time scale.
  text('ŚLAD RUCHU',90,869,22,1800,5.1,.65);
  [0,1].forEach(k=>{
   const s=specs[k],y=931+k*65;
   text(String(k+1),110,y-17,25,1810+k,5.5,.45);
   pen([[160,y],[1285,y]],1820+k,5.4,.7,1,.25);
   if(elapsed>0){
    const total=Math.min(16.5,elapsed),points:P[]=Array.from({length:Math.max(2,Math.ceil(total*22))},(_,j)=>{const st=total*j/(Math.max(2,Math.ceil(total*22))-1);return[160+st/16.5*1125,y-23*Math.cos(Math.sqrt(9.81/s.L)*st)] as P;});
    pen(points,1830+k,-1,.1,2.6,.9);
   }
  });
 });
 g.paper('paper',.065);
};
export const pendulumV2:Film={meta:{title:'Wahadło — AniDoodle v2',W:1920,H:1080,fps:FPS,bpm:60,durationFrames:N,raster:'cpu',kind:'drawing',poster:360},assets:{images:{}},shots:[{id:'draw-measure-compare',start:0,end:N,draw}]};
