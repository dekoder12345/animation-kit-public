import type {Ctx,Env,P} from './core';
import type {Film} from './film';
import {kit,arc,bez,INK,RED,GREEN} from './studyKit';
// An authored workflow example, not a claim about every AI architecture.
const draw=(ctx:Ctx,f:number,env:Env)=>{
 const t=f/30,{g,pen,text,arrow,point}=kit(ctx,env,t);
 const a=bez([335,540],[385,540],[410,540],[464,540]);
 const b=bez([735,510],[805,510],[797,360],[862,360]);
 const c=bez([735,580],[800,580],[801,757],[865,757]);
 const d=bez([1152,360],[1220,360],[1200,540],[1292,540]);
 const e=bez([1152,757],[1225,757],[1210,595],[1292,595]);
 const ok=bez([1500,545],[1560,545],[1570,545],[1610,545]);
 const back=bez([1400,695],[1415,990],[680,990],[680,707]);
 const travel=(path:P[],u:number,seed:number,color=RED)=>{if(u<0||u>1)return;const p=point(path,u);pen(arc(p[0],p[1],11),seed,-1,.1,4,color);pen(arc(p[0],p[1],5),seed+1,-1,.1,3,color);};
 g.group('plain',()=>{
  text('OD PYTANIA DO WYNIKU',88,66,50,1);
  text('PRZYKŁAD PRZEPŁYWU PRACY AGENTA',92,147,25,2);
  arrow(a,10,1.4,.85);arrow(b,12,3,.9);arrow(c,14,3.8,.9);
  arrow(d,16,5.1,.9);arrow(e,18,5.8,.9);arrow(ok,20,7.5,.9,GREEN);
  arrow(back,22,8.2,1.6,RED,2.7);
  // Folded question sheet with clip and ruled notes.
  pen([[130,395],[294,395],[333,434],[333,669],[130,669],[130,395]],100,.1,1.5,3.6);
  pen([[294,395],[294,434],[333,434]],101,.7,.5,2.1);
  text('?',231,447,76,102,.9,.65,RED,'center');
  for(let j=0;j<4;j++)pen([[158,556+j*23],[296-j%2*34,556+j*23]],110+j,1+j*.12,.5,1.9);
  pen([[157,407],[157,380],[175,380],[175,425],[164,425],[164,389]],120,1.2,.65,2.4);
  text('PYTANIE',231,714,29,121,1.4,.7,INK,'center');
  // Spiral notebook with numbered tasks.
  pen([[492,390],[699,390],[716,406],[716,687],[492,687],[492,390]],200,1.8,1.2,3.3);
  pen([[505,401],[699,401],[699,672],[505,672]],201,2.2,.9,1.4);
  for(let j=0;j<7;j++)pen(arc(493,416+j*36,13,7,-Math.PI*.65,Math.PI*.75),210+j,2.2+j*.07,.45,2.3);
  for(let j=0;j<3;j++){text(String(j+1)+'.',525,433+j*75,29,230+j,2.6+j*.25,.45);pen([[569,450+j*75],[677,450+j*75]],240+j,2.9+j*.25,.4,2.4);pen([[569,467+j*75],[656,467+j*75]],250+j,3+j*.25,.4,1.3);}
  text('PLAN',604,731,29,260,3.3,.65,INK,'center');
  // Search instrument with a real lens and document beneath it.
  pen([[920,265],[1040,265],[1058,287],[1058,446],[920,446],[920,265]],300,3.6,1,2.5);
  for(let j=0;j<5;j++)pen([[940,290+j*25],[1038-j%2*22,290+j*25]],310+j,3.8+j*.08,.45,1.5);
  pen(arc(1029,342,59),320,4.2,.7,4.1);pen(arc(1029,342,51),321,4.5,.5,1.6);
  pen([[1070,386],[1123,441],[1110,455],[1057,400]],322,4.6,.6,6);
  pen([[1005,317],[1020,307],[1040,306]],323,4.8,.4,2,INK,.5);
  text('SZUKAJ',1009,491,26,324,4.8,.65,INK,'center');
  // Reference books give the second branch a different, recognisable meaning.
  const books=[{x:902,w:37,h:143},{x:944,w:48,h:177},{x:997,w:39,h:154},{x:1041,w:44,h:188}];
  books.forEach((v,j)=>{pen([[v.x,830],[v.x,830-v.h],[v.x+v.w,830-v.h],[v.x+v.w,830],[v.x,830]],350+j,4.5+j*.17,.7,2.7);pen([[v.x+7,830-v.h+16],[v.x+v.w-6,830-v.h+16]],360+j,4.8+j*.17,.35,1.5);pen([[v.x+7,810],[v.x+v.w-6,810]],370+j,5+j*.17,.35,1.5);});
  pen([[884,840],[1117,840],[1117,849],[884,849]],380,5.5,.8,3);
  text('ŹRÓDŁA',1008,881,26,381,5.7,.65,INK,'center');
  // Inspection machine, with a state-dependent gauge.
  pen([[1302,434],[1486,434],[1501,451],[1501,675],[1302,675],[1302,434]],400,6.1,1.1,3.1);
  pen(arc(1402,512,50,43,Math.PI,Math.PI*2),401,6.3,.7,2.4);
  for(let j=0;j<7;j++){const an=Math.PI+j/6*Math.PI;pen([[1402+Math.cos(an)*38,512+Math.sin(an)*33],[1402+Math.cos(an)*47,512+Math.sin(an)*41]],410+j,6.5+j*.05,.2,1.7);}
  const needle=t<13.9?-.75:.85;
  pen([[1402,512],[1402+Math.sin(needle)*35,512-Math.cos(needle)*35]],430,6.9,.45,3.2,t<13.9?RED:GREEN);
  pen([[1320,542],[1483,542]],431,7,.6,1.7);
  for(let j=0;j<3;j++){pen([[1330,567+j*26],[1455,567+j*26]],440+j,7.2+j*.15,.35,2);pen(arc(1468,566+j*26,5),450+j,7.4+j*.15,.3,2);}
  text('KONTROLA',1402,721,27,460,7.4,.7,INK,'center');
  pen([[1625,422],[1790,422],[1820,451],[1820,680],[1625,680],[1625,422]],500,7.8,1.05,3.4);
  pen([[1790,422],[1790,451],[1820,451]],501,8.2,.5,1.6);
  text('WYNIK',1725,721,29,502,8.5,.7,INK,'center');
  text('POPRAWKA',908,974,27,503,9,.9,RED,'center');
  // A candidate fails, returns, then its correction reaches the result.
  if(t>4&&t<9){const u=(t-4)/5;if(u<.28)travel(a,u/.28,600);else if(u<.64)travel(b,(u-.28)/.36,602);else travel(d,(u-.64)/.36,604);}
  if(t>=9&&t<11.7)travel(back,(t-9)/2.7,606);
  if(t>=11.7&&t<13.9){const u=(t-11.7)/2.2;if(u<.42)travel(c,u/.42,608,GREEN);else travel(e,(u-.42)/.58,610,GREEN);}
  if(t>=13.9&&t<14.65)travel(ok,Math.min(1,(t-13.9)/.75),612,GREEN);
  pen([[1663,526],[1700,562],[1775,475]],520,14.65,.55,6,GREEN);
  for(let j=0;j<3;j++)pen([[1655,598+j*20],[1787-j*12,598+j*20]],530+j,15+j*.12,.45,2,GREEN);
 });
};
export const workflowStudy:Film={meta:{title:'Złożony schemat — przykład pracy agenta',W:1920,H:1080,fps:30,bpm:60,durationFrames:480,raster:'cpu',kind:'drawing',poster:430},assets:{images:{}},shots:[{id:'one-workflow',start:0,end:480,draw}]};
