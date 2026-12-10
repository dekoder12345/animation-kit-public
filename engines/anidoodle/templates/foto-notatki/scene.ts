import {Gfx, type Ctx, type Env, type P, type Medium, probeRect} from './core';
import {letter, G} from './drafting';
import type {Film} from './film';

// A supplied photograph and AniDoodle's own pen/lettering, not a new house style.
G['Ł']={...G.L,l:[...(G.L.l??[]),[[.1,4.2],[3.5,2.1]]]};
G['Ó']={...G.O,l:[...(G.O.l??[]),[[1.6,-.6],[2.8,-1.7]]]};
G['Ż']={...G.Z,l:[...(G.Z.l??[]),[[1.9,-1.1],[2.1,-.9]]]};
G['Ę']={...G.E,c:[...(G.E.c??[]),[[3.2,5.9],[2.7,6.8],[3.4,7.2]]]};
G['Ś']={...G.S,l:[...(G.S.l??[]),[[1.5,-.6],[2.6,-1.7]]]};
G['Ć']={...G.C,l:[...(G.C.l??[]),[[1.5,-.6],[2.6,-1.7]]]};
const INK='#142D54',RED='#AD452E',PAPER='#FCF9EF';
const BIRO:Medium={nib:1,taper:.12,pressure:.1,retrace:false,wobble:.7,rough:.25};
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const reveal=(t:number,a:number,d:number)=>clamp((t-a)/d);
const ellipse=(x:number,y:number,rx:number,ry:number,tilt=0):P[]=>Array.from({length:70},(_,i)=>{const a=i/69*Math.PI*2,xx=Math.cos(a)*rx,yy=Math.sin(a)*ry;return[x+xx*Math.cos(tilt)-yy*Math.sin(tilt),y+xx*Math.sin(tilt)+yy*Math.cos(tilt)] as P;});
const draw=(ctx:Ctx,frame:number,env:Env)=>{
 const t=frame/30,g=new Gfx(ctx,env,0,BIRO);
 ctx.setTransform(env.scale,0,0,env.scale,0,0);
 ctx.fillStyle=PAPER;ctx.fillRect(0,0,1920,1080);
 // Texture only the paper. drawImage uses the full source and its exact original ratio.
 g.paper('paper',.08);
 const photo=env.image?.('tecza') as HTMLImageElement;
 const [fx,fy]=(globalThis as any).__ANIDOODLE_FOCUS__??[.61,.41];
 const iw=photo.naturalWidth,ih=photo.naturalHeight,sf=Math.min(900/ih,506.25/iw);
 const pw=iw*sf,ph=ih*sf,px=112+(506.25-pw)/2,py=75+(900-ph)/2,ax=px+pw*fx,ay=py+ph*fy;
 const pt=(x:number,y:number):P=>[px+(x-112)/506.25*pw,py+(y-75)/900*ph];
 ctx.drawImage(photo,px,py,pw,ph);
 probeRect(ctx,env,px,py,pw,ph,'Cała fotografia');
 const pen=(points:P[],seed:number,start:number,duration=.75,width=3.3,color=INK,opacity=.96)=>g.pen(points,{seed,w:width,color,opacity,progress:reveal(t,start,duration),wobble:.45,boil:0,taper:.45,retrace:false});
 const label=(txt:string,x:number,y:number,cap:number,seed:number,start:number,duration=1,color=INK)=>letter(g,txt,x,y,{cap,color,seed,w:Math.max(2,cap*.063),progress:reveal(t,start,duration)});
 const arrow=(points:P[],seed:number,start:number,duration=1.1,color=INK)=>{
  pen(points,seed,start,duration,3.8,color);
  const a=points[points.length-2],z=points[points.length-1],th=Math.atan2(z[1]-a[1],z[0]-a[0]),l=25;
  pen([[z[0]-Math.cos(th-.4)*l,z[1]-Math.sin(th-.4)*l],z,[z[0]-Math.cos(th+.4)*l,z[1]-Math.sin(th+.4)*l]],seed+1,start+duration-.15,.32,3.8,color);
 };
 g.group('plain',()=>{
  // The frame sits 16px outside the source, so no corner is hidden.
  pen([[px-16,py-15],[px+pw+15,py-15]],11,0,.8,2.5);
  pen([[px+pw+15,py-15],[px+pw+15,py+ph+14]],12,.2,.8,2.5);
  pen([[px+pw+15,py+ph+14],[px-16,py+ph+14]],13,.4,.8,2.5);
  pen([[px-16,py+ph+14],[px-16,py-15]],14,.6,.8,2.5);
  label('ZDJĘCIE + STRZAŁKI + DOPISKI',750,90,42,31,-1,.1);
  label('WSZYSTKO PO KOLEI.',750,160,29,32,-1,.1);
  // Main bow: focus ring and a pen tip that reaches the actual visible arc.
  pen(ellipse(ax,ay,60,78,-.32),50,1.1,1.05,3.3,RED);
  label('TU JEST GŁÓWNY ŁUK.',980,300,42,51,1.5,1.5);
  arrow([[953,363],[817,366],[662,402],[ax+62,ay-3]],60,2.7,1.15);
  pen([[978,362],[1140,369],[1375,366],[1598,368]],61,4,.8,2.9,RED);
  // Landscape line: an underline remains on the image; words remain off it.
  label('HORYZONT',1130,540,41,71,5,1.2);
  pen([pt(292,638),pt(366,632),pt(451,627),pt(544,628)],72,5.6,.9,3,RED);
  arrow([[1094,585],[917,611],[760,618],pt(550,625)],80,6.4,1.15);
  label('KRÓTKA NOTATKA,',1130,615,29,81,7.7,.7);
  label('DOKŁADNIE W TYM MIEJSCU.',1130,664,26,82,8.35,.85);
  // The weaker second arc is visible at this point in the supplied photograph.
  pen(ellipse(...pt(201,520),39,71,-.1),90,9.1,1,3.2,RED);
  label('DRUGI ŁUK',850,812,39,91,9.8,1.1);
  arrow([[806,835],[713,826],[653,738],[511,643],pt(242,538)],100,10.9,1.35);
  // One broad marker swipe reinforces the newly written third note.
  pen([[848,868],[978,871],[1130,867]],105,11.2,.3,24,RED,.18);
  label('JEDEN KADR. KILKA RZECZY DO ZAUWAŻENIA.',750,966,27,110,12.2,1.35);
  pen([[749,1011],[1160,1017],[1718,1011]],111,13.3,.85,2.6,RED);
 });
};
export const photoNotes:Film={
 meta:{title:'Fotografia i rysowane notatki — AniDoodle',W:1920,H:1080,fps:30,bpm:60,durationFrames:480,raster:'cpu',kind:'drawing',holds:[[420,480,'Odczytanie kompletu trzech adnotacji']],poster:360},
 assets:{images:{tecza:'assets/input.jpg'}},shots:[{id:'photo-and-notes',start:0,end:480,draw}]
};
