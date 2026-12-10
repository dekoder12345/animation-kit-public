import {Gfx,type Ctx,type Env,type P,type Medium} from './core';
import {letter,G} from './drafting';
import type {Film} from './film';
// Original crank-slider illustration, orthographic front view; kinematics, not an engine.
for(const [ch,base] of [['Ó','O'],['Ś','S'],['Ć','C'],['Ń','N'],['Ź','Z']] as const)
 G[ch]={...G[base],c:[...(G[base].c??[]),[[1.5,-.6],[2.7,-1.7]]]};
G['Ł']={...G.L,l:[...(G.L.l??[]),[[.1,4.2],[3.5,2.1]]]};
G['Ż']={...G.Z,l:[...(G.Z.l??[]),[[1.9,-1.1],[2.1,-.9]]]};
G['Ę']={...G.E,c:[...(G.E.c??[]),[[3.2,5.9],[2.7,6.8],[3.4,7.2]]]};
G['Ą']={...G.A,c:[...(G.A.c??[]),[[3.5,5.9],[3,6.8],[3.7,7.2]]]};
const INK='#14245D',RED='#AD4838',PAPER='#FCF9EF',TAU=Math.PI*2,FPS=30,N=480;
const M:Medium={nib:1,taper:.12,pressure:.12,retrace:false,wobble:.5,rough:.18};
const rev=(t:number,a:number,d=.7)=>Math.max(0,Math.min(1,(t-a)/d));
const circle=(x:number,y:number,r:number,n=70):P[]=>Array.from({length:n+1},(_,i)=>[x+Math.cos(i/n*TAU)*r,y+Math.sin(i/n*TAU)*r] as P);
// Intermediate points prevent the native spline from rounding a steel rail into a capsule.
const ruled=(p:P[]):P[]=>p.flatMap((a,i)=>{
 if(i===p.length-1)return[a]; const b=p[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/14));
 return Array.from({length:n},(_,k)=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n] as P);
});
export const geometry=(seconds:number)=>{
 const r=165,L=600,cx=450,cy=537,theta=Math.PI+Math.max(0,seconds-4)*TAU/4;
 const pin:P=[cx+r*Math.cos(theta),cy+r*Math.sin(theta)];
 // |slider-pin| = L, and slider y is always cy, for all times.
 const slider:P=[pin[0]+Math.sqrt(L*L-(pin[1]-cy)**2),cy];
 return{r,L,cx,cy,theta,pin,slider};
};
const draw=(ctx:Ctx,f:number,env:Env)=>{
 const t=f/FPS,g=new Gfx(ctx,env,0,M),s=geometry(t);
 ctx.setTransform(env.scale,0,0,env.scale,0,0);ctx.fillStyle=PAPER;ctx.fillRect(0,0,1920,1080);
 const pen=(p:P[],seed:number,start=0,d=.6,w=3,opacity=.95,color=INK)=>g.pen(ruled(p),{seed,w,color,progress:rev(t,start,d),opacity,wobble:.3,boil:0,taper:.45,retrace:false});
 const txt=(str:string,x:number,y:number,cap:number,seed:number,start=0,d=.65,align:'left'|'center'|'right'='left')=>letter(g,str,x,y,{cap,color:INK,seed,w:Math.max(1.7,cap*.063),progress:start<0?1:rev(t,start,d),align});
 const arrow=(p:P[],seed:number,start:number,d=.8,color=RED)=>{
  pen(p,seed,start,d,3.1,.95,color);
  const a=p[p.length-2],z=p[p.length-1],th=Math.atan2(z[1]-a[1],z[0]-a[0]),l=20;
  pen([[z[0]-Math.cos(th-.45)*l,z[1]-Math.sin(th-.45)*l],z,[z[0]-Math.cos(th+.45)*l,z[1]-Math.sin(th+.45)*l]],seed+1,start+d-.15,.25,3.1,.95,color);
 };
 const bolt=(x:number,y:number,seed:number,start:number,r=9)=>{
  pen(circle(x,y,r,24),seed,start,.35,2.2);pen([[x-r*.55,y-r*.2],[x+r*.55,y+r*.2]],seed+1,start+.18,.25,1.8);
 };
 g.group('plain',()=>{
  txt('JEDEN OBRÓT. RUCH W DWIE STRONY.',90,60,43,1,-1);
  txt('MECHANIZM KORBOWO-SUWAKOWY',93,133,26,2,0,.8);
  // Bolted steel bed, feet, bearing plinth and guide carry the moving assemblies.
  pen([[130,788],[1370,788],[1370,825],[130,825],[130,788]],10,.2,1.1,4);
  pen([[145,829],[1358,829]],11,.5,.9,1.7,.5);
  for(let i=0;i<42;i++)pen([[146+i*29,790],[164+i*29,820]],20+i,.7+i*.018,.3,1.4,.4);
  for(const [x,y] of [[171,806],[1327,806],[390,806],[584,806]])bolt(x,y,100+x,.9,7);
  for(const x of [180,1263]){
   pen([[x,827],[x-18,851],[x+72,851],[x+54,827]],200+x,1,.6,3);
   pen([[x-25,855],[x+79,855]],201+x,1.3,.5,1.2,.35);
  }
  pen([[392,785],[409,605],[493,605],[513,785]],300,1,.8,4);
  pen([[413,778],[425,620],[480,620],[492,778]],301,1.2,.7,1.8,.5);
  for(let i=0;i<10;i++)pen([[414+i*7,768],[419+i*7,741]],310+i,1.5+i*.03,.3,1.5,.4);
  for(const y of [435,632]){
   pen([[790,y],[1370,y],[1370,y+23],[790,y+23],[790,y]],400+y,1.2,.8,3.4);
   for(let i=0;i<19;i++)pen([[823+i*29,y+2],[833+i*29,y+20]],700+y+i,1.6+i*.02,.25,1.35,.45);
   for(const x of [836,1350])bolt(x,y+11,900+y+x,1.9,6);
  }
  for(const x of [843,1319]){
   pen([[x,656],[x,786],[x+26,786],[x+26,656]],1200+x,1.6,.6,3.2);
   pen([[x+5,660],[x+21,679],[x+5,698],[x+21,717],[x+5,736],[x+21,756],[x+5,776]],1250+x,1.9,.7,1.2,.4);
  }
  for(let i=0;i<47;i++)pen([[198+i*25,s.cy],[211+i*25,s.cy]],1600+i,1.9+i*.008,.25,1.3,.27);
  // Wheel rim, five shaped spokes, ribs and shaft all share one rotation.
  const local=(x:number,y:number):P=>[s.cx+x*Math.cos(s.theta)-y*Math.sin(s.theta),s.cy+x*Math.sin(s.theta)+y*Math.cos(s.theta)];
  for(const [rad,w] of [[220,4.6],[211,2],[182,2.3],[174,1.4]] as const)pen(circle(s.cx,s.cy,rad),1700+rad,2,.8,w);
  for(let k=0;k<5;k++){
   const a=k*TAU/5,rot=(x:number,y:number)=>local(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a));
   pen([[47,-13],[76,-16],[174,-24],[178,9],[77,17],[48,13],[47,-13]].map(([x,y])=>rot(x,y)),2000+k,2.25+k*.09,.6,2.7);
   for(let j=0;j<4;j++)pen([rot(94+j*18,-13),rot(105+j*18,9)],2010+k*10+j,2.6+k*.09,.3,1.3,.43);
  }
  for(let k=0;k<28;k++){
   const a=k*TAU/28;
   pen([local(Math.cos(a)*185,Math.sin(a)*185),local(Math.cos(a+.045)*207,Math.sin(a+.045)*207)],2100+k,2.5+k*.015,.25,1.4,.5);
  }
  pen(circle(s.cx,s.cy,49),2200,2.7,.6,3.4);pen(circle(s.cx,s.cy,25),2201,2.8,.5,2.8);
  pen([[-9,-9],[9,-9],[9,9],[-9,9],[-9,-9]].map(([x,y])=>local(x,y)),2202,3,.4,2);
  const ux=Math.cos(s.theta),uy=Math.sin(s.theta),nx=-uy,ny=ux;
  const arm=(d:number,q:number):P=>[s.cx+ux*d+nx*q,s.cy+uy*d+ny*q];
  pen([arm(29,-21),arm(158,-28),arm(178,-14),arm(178,14),arm(158,28),arm(29,21)],2300,2.8,.7,3.6);
  for(let j=0;j<6;j++)pen([arm(55+j*16,-17),arm(69+j*16,17)],2310+j,3,.4,1.5,.45);
  const sx=s.slider[0],sy=s.cy;
  pen([[sx-75,461],[sx+75,461],[sx+83,475],[sx+83,618],[sx-83,618],[sx-83,475],[sx-75,461]],2400,3,.7,3.9);
  pen([[sx-67,470],[sx+66,470],[sx+71,607],[sx-71,607],[sx-67,470]],2401,3.1,.65,1.8,.55);
  for(let i=0;i<10;i++)pen([[sx-65+i*13,580],[sx-58+i*13,603]],2410+i,3.25+i*.025,.3,1.4,.42);
  for(const [dx,dy] of [[-58,-56],[58,-56],[-58,54],[58,54]])bolt(sx+dx,sy+dy,2450+dx+dy,3.3,6);
  const dx=sx-s.pin[0],dy=sy-s.pin[1],L=Math.hypot(dx,dy),u:P=[dx/L,dy/L],n:P=[-u[1],u[0]];
  const rod=(q:number,v:number):P=>[s.pin[0]+u[0]*q+n[0]*v,s.pin[1]+u[1]*q+n[1]*v];
  pen([rod(27,-16),rod(L-30,-16),rod(L-30,16),rod(27,16)],2500,3.4,.7,3.6);
  pen([rod(35,-7),rod(L-37,-7)],2501,3.5,.7,1.6,.6);
  for(let j=0;j<18;j++)pen([rod(40+j*28,0),rod(50+j*28,13)],2510+j,3.6+j*.012,.25,1.4,.42);
  for(const [i,[x,y]] of [s.pin,s.slider].entries()){
   pen(circle(x,y,30),2600+i,3.55,.55,3.2);pen(circle(x,y,16),2700+i,3.7,.4,2.1);pen([[x-7,y],[x+7,y]],2800+i,3.8,.3,2);
  }
  const arc:P[]=Array.from({length:50},(_,i)=>{const a=-Math.PI*.88+i/49*Math.PI*.65;return[s.cx+Math.cos(a)*258,s.cy+Math.sin(a)*258] as P;});
  arrow(arc,2900,4.2,1);
  const xa=s.cx+s.L-s.r,xb=s.cx+s.L+s.r,y=357;
  pen([[xa,y],[xb,y]],2910,5,.75,2,.75);
  for(const x of [xa,xb])pen([[x,y-12],[x,y+12]],2911+x,5.3,.3,2.1);
  txt('SKOK SUWAKA',1050,293,25,2920,5.1,.8,'center');
  // Annotations get their own clear column, leaders stay tied to model coordinates.
  txt('01 / KORBA',1440,277,31,3000,4.8,.7);txt('WYKONUJE OBRÓT',1440,327,24,3001,5.4,.8);
  arrow([[1423,335],[1360,337],[1286,296],[1220,266],[783,266],arm(120,0)],3002,6.1,1);
  txt('02 / KORBOWÓD',1440,478,30,3010,6.3,.75);txt('ŁĄCZY DWA PRZEGUBY',1440,527,22,3011,7,.8);
  const mid=rod(L*.63,0);arrow([[1422,550],[1365,560],[mid[0]+80,mid[1]+58],mid],3012,7.75,1);
  txt('03 / SUWAK',1440,700,31,3020,8.1,.7);txt('WRACA PO TEJ SAMEJ OSI',1440,751,21,3021,8.8,.8);
  arrow([[1421,775],[1370,776],[sx+105,sy+102],[sx+44,sy+50]],3022,9.5,.9);
  txt('POŁOŻENIE SUWAKA',95,900,23,3100,6.8,.7);pen([[95,1008],[1360,1008]],3101,7,.8,1.2,.3);
  const total=Math.min(12,Math.max(0,t-4)),points:P[]=[];
  if(total>0){for(let i=0;i<=Math.ceil(total*30);i++){
    const dt=total*i/Math.ceil(total*30),st=geometry(4+dt),q=(st.slider[0]-(s.cx+s.L-s.r))/(2*s.r);
    points.push([95+dt/12*1265,1008-q*67]);
  }pen(points,3102,7.2,.6,2.8,.92,RED);}
  txt('OBRÓT',1470,920,25,3200,10.2,.7);arrow([[1490,973],[1730,973]],3201,10.9,.7);
  txt('TAM I Z POWROTEM',1455,1005,22,3202,11.6,.9);
 });g.paper('paper',.055);
};
export const crankStudy:Film={meta:{title:'Korba i suwak — złożony rysunek AniDoodle',W:1920,H:1080,fps:FPS,bpm:60,durationFrames:N,raster:'cpu',kind:'drawing',poster:330},assets:{images:{}},shots:[{id:'build-and-run',start:0,end:N,draw}]};
