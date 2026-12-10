import {Gfx,type Ctx,type Env,type P,type Medium} from './core';
import {letter,G} from './drafting';
import type {Film} from './film';
// Original explanatory ink drawing. Anatomy checked against NIH NICHD and NCI SEER,
// links and exact simplifications are recorded in facts.json and PLAN_QA.md.
for(const[ch,base]of[['Ó','O'],['Ś','S'],['Ć','C'],['Ń','N'],['Ź','Z']] as const)
 G[ch]={...G[base],c:[...(G[base].c??[]),[[1.5,-.6],[2.7,-1.7]]]};
G['Ł']={...G.L,l:[...(G.L.l??[]),[[.1,4.2],[3.5,2.1]]]};
G['Ż']={...G.Z,l:[...(G.Z.l??[]),[[1.9,-1.1],[2.1,-.9]]]};
G['Ę']={...G.E,c:[...(G.E.c??[]),[[3.2,5.9],[2.7,6.8],[3.4,7.2]]]};
G['Ą']={...G.A,c:[...(G.A.c??[]),[[3.5,5.9],[3,6.8],[3.7,7.2]]]};
const INK='#14245D',RED='#BD482F',PAPER='#FCF9EF';
const M:Medium={nib:1,taper:.13,pressure:.12,retrace:false,wobble:.55,rough:.2};
const TAU=Math.PI*2,FPS=30,N=480;
const rev=(t:number,a:number,d=.8)=>Math.max(0,Math.min(1,(t-a)/d));
const oval=(x:number,y:number,rx:number,ry:number,n=50):P[]=>Array.from({length:n+1},(_,i)=>[x+Math.cos(i/n*TAU)*rx,y+Math.sin(i/n*TAU)*ry] as P);
const axY=(x:number)=>520+11*Math.sin((x-665)/760*TAU);
const branches:P[][]=[
 [[480,459],[438,422],[408,365],[382,328],[352,302]],
 [[408,365],[420,312],[410,278]],[[382,328],[342,330],[309,316]],
 [[438,422],[385,417],[348,391],[296,384],[242,367]],
 [[348,391],[324,350],[288,337]],[[296,384],[260,415],[216,422]],
 [[455,490],[397,477],[346,446],[306,455],[260,450],[207,476],[154,480]],
 [[306,455],[270,485],[225,491]],[[207,476],[175,451],[142,442]],
 [[450,542],[396,542],[352,566],[302,575],[255,605],[211,609],[164,636]],
 [[302,575],[262,552],[219,552]],[[255,605],[252,645],[217,676]],
 [[473,584],[434,625],[408,676],[360,705],[316,709]],
 [[408,676],[417,721],[397,754]],[[360,705],[342,745],[314,761]],
 [[535,621],[520,666],[487,702],[478,747]],[[520,666],[548,706],[546,742]]
];
const soma:P[]=[[480,458],[499,438],[531,437],[552,450],[577,440],[607,455],[618,480],[645,495],[668,510],[688,518],[665,533],[639,548],[623,580],[598,598],[576,601],[553,625],[527,620],[506,606],[472,589],[465,565],[448,544],[456,519],[448,493],[464,477],[480,458]];
const terminals:P[][]=[
 [[1462,520],[1520,485],[1577,471],[1620,428],[1680,416],[1718,380]],
 [[1577,471],[1620,477],[1659,460],[1714,464]],
 [[1620,428],[1619,389],[1638,359]],
 [[1462,520],[1540,523],[1589,544],[1640,536],[1691,555],[1750,550]],
 [[1640,536],[1671,506],[1727,509]],
 [[1462,520],[1509,566],[1557,609],[1621,619],[1661,652],[1707,662]],
 [[1557,609],[1550,653],[1567,685]],
 [[1621,619],[1659,602],[1704,611]]
];
const draw=(ctx:Ctx,f:number,env:Env)=>{
 const t=f/FPS,g=new Gfx(ctx,env,0,M);
 ctx.setTransform(env.scale,0,0,env.scale,0,0);ctx.fillStyle=PAPER;ctx.fillRect(0,0,1920,1080);
 const pen=(p:P[],seed:number,start=0,duration=.7,w=3,color=INK,opacity=.95)=>g.pen(p,{seed,w,color,progress:rev(t,start,duration),opacity,wobble:.35,boil:0,taper:.4,retrace:false});
 const text=(s:string,x:number,y:number,cap:number,seed:number,start=-1,duration=.8,align:'left'|'center'|'right'='left',color=INK)=>letter(g,s,x,y,{cap,color,seed,w:Math.max(1.7,cap*.063),progress:start<0?1:rev(t,start,duration),align});
 const arrow=(p:P[],seed:number,start:number,dur=.7,color=INK,w=2.8)=>{
  pen(p,seed,start,dur,w,color);const a=p[p.length-2],b=p[p.length-1],th=Math.atan2(b[1]-a[1],b[0]-a[0]),r=17;
  pen([[b[0]-Math.cos(th-.45)*r,b[1]-Math.sin(th-.45)*r],b,[b[0]-Math.cos(th+.45)*r,b[1]-Math.sin(th+.45)*r]],seed+1,start+dur-.12,.2,w,color);
 };
 g.group('plain',()=>{
  text('JAK NEURON PRZEKAZUJE SYGNAŁ?',90,66,50,1);
  text('ODBIÓR. PRZETWARZANIE. PRZEKAZANIE DALEJ.',94,148,26,2,0,1.3);
  // Hand-authored asymmetric cell body, arborisation and interior contours.
  pen(soma,10,.05,1.5,4);
  branches.forEach((p,i)=>pen(p,50+i,.6+i*.09,.8,i%3===0?3.5:2.6));
  branches.forEach((p,i)=>{
   if(i%2===0){const e=p[p.length-1],prev=p[p.length-2];pen([[e[0]+10,e[1]+4],[e[0]+3,e[1]-8]],150+i,1.4+i*.06,.25,1.8);}
  });
  // Double membrane on the soma's lower-right and cytoplasmic threads.
  pen([[463,544],[480,564],[483,584],[515,599],[534,611],[555,613],[574,590],[599,586],[613,566]],190,2.2,1.1,1.5,INK,.5);
  pen([[481,487],[498,470],[517,470]],191,2.3,.7,1.5,INK,.5);
  pen(oval(548,528,45,38),192,1.7,.8,2.8);
  pen([[511,522],[520,505],[544,499],[569,506]],193,2,.6,1.2,INK,.4);
  pen(oval(552,533,12,10),194,2.15,.4,2.2);
  for(let i=0;i<15;i++){
   const a=i/15*TAU,x=550+Math.cos(a)*72,y=530+Math.sin(a)*67;
   pen([[x-8,y+5],[x+5,y-7]],210+i,2.7+i*.06,.35,1.6,INK,.48);
  }
  // One axon, continuously joined to the cell body. The sheath wraps the axon;
  // a narrow open centre leaves its signalling path legible.
  const axon:P[]=Array.from({length:80},(_,i)=>{const x=665+i/79*797;return[x,axY(x)] as P;});
  pen(axon,300,2.4,1.6,3.8);
  pen(axon.map(([x,y])=>[x,y+8] as P),301,2.7,1.4,1.4,INK,.45);
  for(let i=0;i<6;i++){
   const x=740+i*117,y=axY(x+39),s=3.45+i*.22;
   const sheath:P[]=[[x,y-14],[x+13,y-24],[x+43,y-26],[x+75,y-22],[x+91,y-13],[x+98,y],[x+90,y+17],[x+59,y+24],[x+28,y+23],[x+9,y+14],[x,y-1],[x,y-14]];
   pen(sheath,330+i,s,.8,3.3);
   pen([[x+9,y-14],[x+25,y-19],[x+47,y-19],[x+76,y-16],[x+87,y-9]],350+i,s+.2,.65,1.5,INK,.6);
   pen([[x+12,y+13],[x+28,y+18],[x+57,y+19],[x+79,y+12]],360+i,s+.3,.65,1.3,INK,.4);
   for(let j=0;j<7;j++)pen([[x+20+j*8,y-22+j*.25],[x+25+j*8,y-10+j*.2]],380+i*10+j,s+.35+j*.055,.22,1.4,INK,.55);
  }
  terminals.forEach((p,i)=>pen(p,500+i,4.25+i*.12,.9,i===0||i===3||i===5?3.2:2.3));
  const ends=terminals.map(p=>p[p.length-1]);
  ends.forEach((p,i)=>{
   pen(oval(p[0],p[1],8+i%2*2,7+i%3),530+i,5.15+i*.06,.5,2.4);
   pen([[p[0]-3,p[1]-2],[p[0]+2,p[1]+2]],550+i,5.5+i*.06,.3,1.5,INK,.6);
  });
  // Quiet, spacious caption ground: labels point to the named part.
  text('DENDRYTY',170,245,34,600,1.2,.9);
  arrow([[300,292],[319,319],[343,342]],601,2.2);
  text('CIAŁO KOMÓRKI',555,792,32,610,3.5,1,'center');
  arrow([[552,775],[555,689],[555,631]],611,4.6);
  text('JĄDRO',750,680,27,620,4.3,.8);
  arrow([[738,692],[675,650],[583,553]],621,5.2,.8);
  text('AKSON',1102,679,32,630,5.1,.7,'center');
  arrow([[1102,662],[1100,596],[1094,542]],631,5.9,.7);
  text('OSŁONKA MIELINOWA',1105,300,30,640,5.7,1,'center');
  arrow([[1100,348],[1106,409],[1123,479]],641,6.6,.8);
  text('ZAKOŃCZENIA',1635,759,28,650,6.3,.9,'center');
  arrow([[1650,740],[1640,696],[1656,650]],651,7.3,.8);
  text('KIERUNEK IMPULSU',948,850,34,660,7.1,1,'center',RED);
  arrow([[675,914],[1136,914],[1460,914]],661,8.3,1.1,RED,3.5);
  // Colour is an explanatory marker, not a literal particle or physiological timing.
  // The travelling arrow starts on the axon, not in the nucleus/dendrites.
  if(t>7.5){
   const phase=((t-7.5)%3.2)/3.2,x=680+phase*780,y=axY(x);
   const tail:P[]=Array.from({length:20},(_,i)=>{const xx=x-47+i/19*47;return[Math.max(665,xx),axY(Math.max(665,xx))] as P;});
   pen(tail,700,-1,.1,8,RED,.48);
   pen(oval(x,y,15,14),701,-1,.1,3.3,RED);
   arrow([[x-13,y-24],[x+13,y-24]],702,-1,.1,RED,3);
   const nearEnd=phase>.9?(phase-.9)/.1:0;
   if(nearEnd>0)ends.forEach((p,i)=>pen(oval(p[0],p[1],10+nearEnd*7,9+nearEnd*7),720+i,-1,.1,2.2,RED,.7));
  }
  text('UPROSZCZONY NEURON WIELOBIEGUNOWY',90,1004,22,800,8.4,1.1);
  text('SKALA I TEMPO UMOWNE',1810,1004,22,801,9.5,.9,'right');
  // Input strokes reinforce the arborisation after the labels have settled.
  arrow([[111,555],[156,552],[206,540]],810,10.5,.85,RED,2.7);
  arrow([[124,725],[169,713],[202,682]],812,11.4,.85,RED,2.7);
  pen([[169,296],[277,299],[375,296]],814,12.5,.8,2.2,RED,.55);
 });
 g.paper('paper',.055);
};
export const neuronStudy:Film={meta:{title:'Neuron — rysowany schemat naukowy',W:1920,H:1080,fps:FPS,bpm:60,durationFrames:N,raster:'cpu',kind:'drawing',poster:390},assets:{images:{}},shots:[{id:'draw-neuron-and-follow-signal',start:0,end:N,draw}]};
