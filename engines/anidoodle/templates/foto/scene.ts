import {type Ctx,type Env,type P,probeRect} from './core';
import type {Film} from './film';
import {kit,arc,bez,INK,RED,rev} from './studyKit';
// Optical path constructed from Snell's law, with one internal reflection.
// Sources: NOAA NESDIS 'What Causes a Rainbow?' and Met Office 'Rainbows: optical wonders'.
const CX=1470,CY=520,R=166,I=59.4*Math.PI/180;
const trace=(n:number)=>{
 const r=Math.asin(Math.sin(I)/n),v:P=[Math.cos(I-r),Math.sin(I-r)],q:P=[-Math.cos(I),-Math.sin(I)];
 const D=-2*(q[0]*v[0]+q[1]*v[1]),b:P=[q[0]+D*v[0],q[1]+D*v[1]];
 const dot=v[0]*b[0]+v[1]*b[1],w:P=[v[0]-2*dot*b[0],v[1]-2*dot*b[1]];
 const D2=-2*(b[0]*w[0]+b[1]*w[1]),z:P=[b[0]+D2*w[0],b[1]+D2*w[1]];
 const tangent:P=[-z[1],z[0]],sgn=w[0]*tangent[0]+w[1]*tangent[1],oi=Math.asin(Math.min(1,n*Math.abs(sgn)));
 const out:P=[z[0]*Math.cos(oi)+tangent[0]*Math.sin(oi)*Math.sign(sgn),z[1]*Math.cos(oi)+tangent[1]*Math.sin(oi)*Math.sign(sgn)];
 const px=(v:P):P=>[CX+R*v[0],CY+R*v[1]];
 const exit=px(z),end:P=[exit[0]+out[0]*365,exit[1]+out[1]*365];
 return {entry:px(q),bounce:px(b),exit,end};
};
const spectra=[['#BF4636',1.331],['#C77527',1.333],['#BD9D23',1.335],['#4B8A52',1.337],['#376EB8',1.340],['#815099',1.343]] as const;
const draw=(ctx:Ctx,f:number,env:Env)=>{
 const t=f/30,{g,pen,text,arrow,point}=kit(ctx,env,t),photo=env.image?.('rainbow');
 const [fx,fy]=(globalThis as any).__ANIDOODLE_FOCUS__??[.61,.41];
 const source=photo as HTMLImageElement,iw=source.naturalWidth,ih=source.naturalHeight;
 const sf=Math.min(750/ih,421.875/iw),pw=iw*sf,ph=ih*sf,px=88+(421.875-pw)/2,py=220+(750-ph)/2;
 const ax=px+fx*pw,ay=py+fy*ph;
 if(photo)ctx.drawImage(photo,px,py,pw,ph);
 probeRect(ctx,env,px,py,pw,ph,'Cała oryginalna fotografia');
 // The detail is a second view of original pixels; the left photograph stays uncropped.
 const dx=652,dy=277,dw=360,dh=368;
 if(photo&&t>3){ctx.save();ctx.beginPath();ctx.rect(dx,dy,dw*rev(t,3,1.1),dh);ctx.clip();const sw=Math.min(iw*5/12,ih*dw/dh),sh=sw*dh/dw;
 ctx.drawImage(photo,Math.max(0,Math.min(iw-sw,iw*fx-sw/2)),Math.max(0,Math.min(ih-sh,ih*fy-sh/2)),sw,sh,dx,dy,dw,dh);ctx.restore();}
 if(t>4.1)probeRect(ctx,env,dx,dy,dw,dh,'Powiększony rzeczywisty detal');
 const optical=trace(1.335);
 g.group('plain',()=>{
  text('OD ZDJĘCIA DO WYJAŚNIENIA',85,63,45,1);
  text('PRAWDZIWY KADR + RYSOWANE OBJAŚNIENIE',89,142,24,2);
  pen([[px-11,py-11],[px+pw+11,py-11],[px+pw+11,py+ph+11],[px-11,py+ph+11],[px-11,py-11]],10,0,1.5,2.7);
  // Focus the actual primary bow visible in this supplied photograph.
  pen(arc(ax,ay,45,64),12,.8,1,3.8,RED);
  arrow(bez([ax+48,ay-14],[496,507],[564,420],[636,421]),14,1.8,1.1,RED,5);
  text('POWIĘKSZAMY DETAL',652,217,27,16,2.5,1);
  text('TU WIDAĆ ŁUK',652,673,27,17,1.3,1.5,RED);
  pen([[dx-10,dy-10],[dx+dw+10,dy-10],[dx+dw+10,dy+dh+10],[dx-10,dy+dh+10],[dx-10,dy-10]],18,3,.95,2.7);
  text('CO ROBI ŚWIATŁO W KROPLI?',1140,234,25,20,4.2,1.1);
  arrow(bez([1027,437],[1090,437],[1120,340],[1198,342]),22,4.5,1,INK);
  // A spherical drop in cross-section, with a second sparse contour and hatching.
  pen(arc(CX,CY,R),30,4.7,1.2,3.5);
  pen(arc(CX,CY,R-7,R-7,-.6,.9),31,5.1,.8,1.4,INK,.48);
  for(let j=0;j<14;j++){const an=-.45+j*.065;pen([[CX+Math.cos(an)*(R-18),CY+Math.sin(an)*(R-18)],[CX+Math.cos(an)*(R-7),CY+Math.sin(an)*(R-7)]],40+j,5.3+j*.05,.2,1.25,INK,.35);}
  text('KROPLA WODY',1668,626,22,60,5.6,.75);
  // The incident beam is white light, drawn gold for contrast against paper.
  arrow([[1114,optical.entry[1]],optical.entry],70,5.8,1, '#AD8832',4.6);
  text('ŚWIATŁO',1100,309,23,72,5.9,.8);
  // Dispersion is small but visible, using different refractive indices and true joins.
  spectra.forEach(([col,n],j)=>{
   const z=trace(n);
   pen([z.entry,z.bounce,z.exit],80+j,6.6+j*.19,2.1,2.1,col,.9);
   arrow([z.exit,z.end],100+j*2,9.3+j*.17,1.9,col,2.8);
   // A travelling highlight is a direction marker, not a physical particle model.
   if(t>11.8){const path=[z.entry,z.bounce,z.exit,z.end],u=((t-11.8)/3+j*.013)%1,p=point(path,u);pen(arc(p[0],p[1],4.6),130+j,-1,.1,3,col);}
  });
  text('1. ZAŁAMANIE',672,748,26,150,7,.85);
  arrow(bez([1007,766],[1110,750],[1232,436],[1340,405]),152,7.6,1.2,INK,2);
  text('2. ODBICIE',1652,403,23,155,8.7,.85);
  arrow([[1668,452],[1616,477]],157,9.3,.7,INK,2);
  text('3. WYJŚCIE',1537,835,24,160,11.3,.9);
  text('RÓŻNYCH BARW',1537,874,23,161,11.7,.9);
  arrow(bez([1523,846],[1488,809],[1493,745],[1499,699]),163,12.5,.9,INK,2);
  text('ZDJĘCIE. DETAL. ZROZUMIENIE.',649,972,29,170,13,1.1);
  pen([[648,1021],[1115,1025],[1770,1020]],172,14.1,.9,2.6,RED);
  text('SCHEMAT UPROSZCZONY',88,1017,18,180,13.4,.8);
 });
};
export const photoLab:Film={meta:{title:'Fotografia → detal → rysowane wyjaśnienie',W:1920,H:1080,fps:30,bpm:60,durationFrames:480,raster:'cpu',kind:'drawing',poster:430},assets:{images:{rainbow:'assets/input.jpg'}},shots:[{id:'photo-to-optics',start:0,end:480,draw}]};
