/** Offline motion studies, one original Canvas composition per LemoLab guide.
 * Only the reduced, validated fields below are serialized into the page.
 */
import { readFileSync } from 'node:fs';
const styles = JSON.parse(readFileSync(new URL('./styles.json',import.meta.url),'utf8'));
export function makeHTML(id, spec={}) {
  const row=styles.find(s=>s.id===id);
  if(!row) throw Error('Nieznany styl Lemo Opuscar: '+id);
  const num=(v,d,min,max)=>Number.isFinite(+v)&&+v>=min&&+v<=max?+v:d;
  const str=(x,n=150)=>String(x??'').trim().slice(0,n);
  const opt={n:row.number, palette:row.palette.slice(), width:Math.round(num(spec.width,1920,16,8192)), height:Math.round(num(spec.height,1080,16,8192)), duration:num(spec.duration,8,.05,3600),
    title:str(spec.title)||row.name, subtitle:str(spec.subtitle,280), value:str(spec.value,40),
    labels:Array.isArray(spec.labels)?spec.labels.slice(0,24).map(a=>str(a,32)):[],
    values:Array.isArray(spec.values)?spec.values.filter(x=>typeof x==='number'&&Number.isFinite(x)).slice(0,24):[]};
  if(/^#[0-9a-f]{6}$/i.test(spec.accent))opt.palette[2]=spec.accent;
  return '<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lemo Opuscar · '+row.name+'</title><style>html,body{width:100%;height:100%;margin:0;display:grid;place-items:center;background:'+opt.palette[0]+'}canvas{width:100%;height:100%;position:absolute;object-fit:contain}</style></head><body><canvas id="scene" width="'+opt.width+'" height="'+opt.height+'"></canvas><script>('+player.toString()+')('+JSON.stringify(opt).replace(/</g,'\\u003c')+');</script></body></html>';
}
function player(o){
  const can=document.getElementById('scene'), c=can.getContext('2d'), [bg,ink,a,b]=o.palette;
  const {sin,cos,PI,sqrt,max,min,floor,abs}=Math,T=PI*2, n=o.n;
  const ease=x=>1-(1-max(0,min(1,x)))**3, R=(i)=>((sin(i*4521.12+84.8)*8357.2)%1+1)%1;
  const paint=(f,s,w=2)=>{if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}};
  const path=(p,f,s,w=2,shut=!!f)=>{c.beginPath();for(let j=0;j<p.length;j+=2) j?c.lineTo(p[j],p[j+1]):c.moveTo(p[j],p[j+1]);if(shut)c.closePath();paint(f,s,w)};
  const L=(s,w,...p)=>path(p,null,s,w);
  const B=(x,y,w,h,f,r=0,s,l=2)=>{c.beginPath();c.roundRect(x,y,w,h,r);paint(f,s,l)};
  const E=(x,y,r,f,s,w=2,ry=r,rot=0)=>{c.beginPath();c.ellipse(x,y,max(.01,r),max(.01,ry),rot,0,T);paint(f,s,w)};
  const arc=(x,y,r,u,v,s,w=2)=>{c.beginPath();c.arc(x,y,r,u,v);paint(null,s,w)};
  const curve=(col,w,x,y,...p)=>{c.beginPath();c.moveTo(x,y);for(let j=0;j<p.length;j+=6)c.bezierCurveTo(...p.slice(j,j+6));paint(null,col,w)};
  const saved=(fn)=>{c.save();fn();c.restore()};
  const at=(x,y,rot,fn)=>saved(()=>{c.translate(x,y);c.rotate(rot);fn()});
  const lbl=(str,x,y,size,col,maxW=480,font='monospace')=>{c.fillStyle=col;c.font='bold '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,maxW)};
  const circle=(x,y,r,count,fn,phase=0)=>{for(let i=0;i<count;i++){let z=i*T/count+phase;fn(x+cos(z)*r,y+sin(z)*r,z,i)}};
  const tile=(x,y,w,h,top,left,right)=>{let z=w*.48;path([x-w,y,x,y+z,x,y+z+h,x-w,y+h],left);path([x+w,y,x,y+z,x,y+z+h,x+w,y+h],right);path([x,y-z,x+w,y,x,y+z,x-w,y],top)};
  const grid=(col,step=32)=>{for(let x=0;x<=640;x+=step)L(col,1,x,0,x,540);for(let y=0;y<=540;y+=step)L(col,1,0,y,640,y)};
  const flag=(x,y,r,col)=>{L(col,4,x,y,x,y+r*1.8);path([x,y,x+r,y+r*.4,x,y+r*.8],col)};
  const pole=(x,y,r,col)=>{L(col,5,x,y,x,y+r);E(x,y,r*.3,col)};
  const wave=(y,amp,k,col,t,w=2)=>{let p=[];for(let i=-1;i<660;i+=5)p.push(i,y+amp*sin(k*i+t));path(p,null,col,w)};
  const star=(x,y,r,p,col,rot=0)=>{let q=[];circle(x,y,r,p*2,(u,v,z,i)=>q.push(x+(u-x)*(i%2?.45:1),y+(v-y)*(i%2?.45:1)),rot);path(q,col)};
  const mountain=(y,depth,col,off=0)=>{let p=[0,560];for(let x=-18;x<670;x+=18)p.push(x,y+depth*(sin(x/90+off)+.45*sin(x/42+off)+.14*cos(x/13)));p.push(660,560);path(p,col)};
  const city=(y,t,col,windows=true)=>{for(let i=0;i<16;i++){let x=i*43-8,h=46+R(i)*195;B(x,y-h,44,h,col);if(windows)for(let k=0;k<(h-17)/21;k++)for(let j=0;j<2;j++)if(R(i*78+k*8+j)>.38)B(x+7+j*18,y-h+10+k*21,8,8,R(k+j*i)+.18*sin(t+i)>.3?a:ink+'66')}};
  const grain=(amount,alpha=24)=>{let alphaHex=alpha.toString(16).padStart(2,'0');for(let k=1;k<amount;k++)B(R(k)*640,R(k+7011)*540,1+R(k)*2,1+R(k+70)*2,(k%2?ink:bg)+alphaHex)};
  const page=(x,y,w,h,rot,col=ink)=>at(x,y,rot,()=>{B(-w/2+8,-h/2+12,w,h,'#00000022');B(-w/2,-h/2,w,h,col);B(-w*.39,-h*.39,w*.78,h*.42,b);for(let k=0;k<5;k++)B(-w*.39,h*(.10+k*.057),w*(k===4?.45:.75),h*.02,bg)});
  const sun=(x,y,r,col)=>{E(x,y,r,col);circle(x,y,r+12,16,(u,v,z)=>L(col,4,u,v,u+cos(z)*12,v+sin(z)*12))};
  const tree=(x,y,h,col)=>{L(ink,4,x,y,x,y-h*.84);for(let i=0;i<3;i++){let v=y-h*(.22+.16*i),w=h*(.34-.05*i);path([x-w,v,x,v-h*.44,x+w,v],col)}};
  const frame=(s,dr=0)=>{for(const x of [42,598])for(const y of [42,498])L(s,4,x+(x<300?48:-48),y,x,y,x,y+(y<250?45:-45));if(dr)E(320,270,dr,null,s,2)};
  const person=(x,y,r,col,ang)=>at(x,y,0,()=>{E(0,-r*.78,r*.19,col);L(col,r*.18,0,-r*.45,0,r*.13);for(let d of [-1,1]){L(col,r*.115,0,-r*.35,d*r*.36,-r*.16+d*r*ang*.24);L(col,r*.14,0,r*.08,d*r*(.26+.13*ang),r*.7)}});
  const iris=(x,y,r,count,z,s,w=1)=>circle(x,y,r,count,(u,v,theta)=>L(s,w,u,v,u+cos(theta)*11,v+sin(theta)*11),z);
  const lines=(s,p,w=4)=>path(p,null,s,w);
  function art(t,p){
   const u=ease(p*3.3),v=ease((p-.12)*3),q=t*.88,osc=sin(q),move=cos(q),k=320,d=270;
   c.lineJoin='round'; c.lineCap='round';
   switch(n){
   case 1:{B(0,0,640,540,b);E(477,143,63,a);mountain(270,44,ink+'66',.8);mountain(320,72,bg+'99',1.9);for(let i=0;i<12;i++)pole(27+i*57,350+sin(i*2)*50,155,ink+'a0');B(0,410,594*u,96,bg);B(0,395,145*v,15,a);B(25,432,471*v,15,ink);B(25,464,280*v,12,ink);break}
   case 2:{let j=floor(t*14);at(0,R(j)*3,0,()=>{B(0,0,640,540,ink);city(431,q,b,false);for(let i=0;i<4;i++)E(95+133*i,126+39*sin(q+i),68,bg+'77',null,0,12);B(0,424,640,120,bg);for(let i=0;i<30;i++)L(ink+'78',1,12+i*21,470,79+i*21,525);for(let x of [0,598]){B(x,0,42,540,bg);for(let i=-1;i<12;i++)B(x+9,i*55+(j*7)%55,23,30,ink,5)}for(let j=0;j<5;j++)L(bg+'44',1,70+R(j)*480,0,76+R(j)*480,540)});grain(1100,45);break}
   case 3:{for(let i=0;i<3;i++)saved(()=>{B(i*216,0,209,540,i===1?b:ink+'22');c.clip();let w=180*sin(q+2*i);for(let j=-2;j<8;j++)L(i===1?bg:b,9,i*216-70,j*130+w,i*216+280,j*130-220+w)});E(320,270,128,bg);arc(k,d,112,-PI/2,-PI/2+T*(1-p),a,16);lbl(String(Math.ceil((1-p)*o.duration)).padStart(2,'0'),k,d,120,ink,198);break}
   case 4:{E(90+470*p,214-130*sin(PI*p),64,a);for(let i=0;i<3;i++)E(75+i*190+q*5,50+60*i,95,ink+'44',null,0,13);city(454,t,b);B(0,452,640,90,ink+'13');for(let i=0;i<10;i++){let x=((q*170+R(i)*740)%740)-100;L(i%2?a:ink,4,x,465+i*8,x+105,465+i*8)}break}
   case 5:{grid(ink+'16',32);page(177,236,216,272,-.15);page(452,264,205,297,.12);L(a,5,151,162,316,350,494,168);for(let [x,y] of [[151,162],[316,350],[494,168]])E(x,y,9,a);let x=178+264*v;E(x,194,76,bg+'cc',ink,7);L(ink,19,x+54,252,x+118,321);E(x,194,53,null,a,4);break}
   case 6:{B(0,0,640,540,bg);path([0,492,599,0,640,0,182,540,0,540],ink);path([11,0,640,324,622,402],a);at(335,250,.36*q,()=>{E(0,0,139,bg,ink,24);E(0,0,47,a);circle(0,0,98,12,(x,y,z)=>L(ink,9,x,y,x*1.5,y*1.5))});for(let j=0;j<4;j++)at(106+43*j,398,-.6,()=>B(0,0,23,104*u,a));break}
   case 7:{B(0,0,640,540,b);for(let i=0;i<6;i++)B(i*112,0,56,540,bg+'44');B(26,30,588,480,null,0,ink,3);L(ink,3,k,30,k,510);E(k,d,69,null,ink,3);for(let s of [0,1])B(26+489*s,153,99,234,null,0,ink,3);let pts=[[105,250],[209,110],[232,355],[379,280],[523,146],[442,396]];pts.forEach(([x,y],i)=>E(x,y+10*sin(q+i),13,i%2?bg:ink));saved(()=>{B(0,0,640*u,540,'#00000001');c.clip();curve(a,7,112,249,182,389,331,90,514,143);L(a,7,486,115,514,143,477,160)});E(523,146,32+osc*4,null,a,4);break}
   case 8:{E(320,231,182,b);saved(()=>{c.clip();for(let i=-4;i<=4;i++){E(320,231,abs(183*sin(i*.38+q*.32)),null,ink+'aa',2,182);L(ink+'77',2,115,228+i*40,532,228+i*40)}});at(320,236,-.32,()=>E(0,0,268,null,a,18,61));B(0,401,590*u,73,ink);B(0,474,640*v,26,a);B(31,424,378*v,19,bg);break}
   case 9:{B(0,0,640,540,b);for(let i=0;i<20;i++)mountain(15+i*26,37,i%2?bg+'22':ink+'18',i*.12);grid(ink+'25',52);curve(ink,8,0,379,190,518,350,65,640,91);let x=310+40*move,y=265+23*osc;E(x,y,65,null,a,3);E(x,y,12,a);L(a,2,x-95,y,x+95,y);L(a,2,x,y-82,x,y+82);frame(ink);break}
   case 10:{grid(ink+'22');for(let y of [137,367]){L(b,2,86,y,572,y);B(118,y-63,390,126,ink+'11',19,ink,3);for(let x of [171,455])E(x,y,42,null,a,4);B(250,y-38,121,76,null,6,ink)}L(a,2,65,80,65,435);for(let y of [80,435])L(a,2,48,y,94,y);L(a,3,95+430*u,45,95+430*u,489);break}
   case 11:{for(let i=0;i<67;i++)for(let j=0;j<50;j++){let x=27+i*8.7,y=117+j*6.7;let h=106*Math.exp(-((x-305)**2+(y-267)**2)/14130)+12*sin(x*.03+q*.22)+9*sin(y*.05);if(x<620*u)E(x+(y-270)*.204,y-h,1.8,h>57?a:b)}let x=60+520*(.5+.5*sin(q*.6));L(ink,2,x,51,x,462);frame(a);break}
   case 12:{E(320,399,271,ink+'26',null,0,80);tile(k,310,291,24,ink+'24',b,ink);for(let i=0;i<3;i++)for(let j=0;j<3;j++){let h=30+R(i+j*3)*119,x=320+(j-i)*87,y=220+(i+j)*42;tile(x,y-h,42,h,abs((i+j)-2-osc*2)<.68?a:'#ffffff',b,'#b2bec5')}break}
   case 13:{for(let j=0;j<4;j++){let h=2+[2,5,3,7][j];for(let i=0;i<h;i++){let p=ease(u*h-i);if(p)tile(114+j*142,421-i*37-100*(1-p),61,31,j===3?a:ink,j===3?a+'aa':b,ink+'cc')}}break}
   case 14:{L(b,2,k,28,k,515);for(let z of [-1,1])L(b,1,k+z*158,89,k+z*158,458);for(let i=4;i>=0;i--){let y=269+(i-2)*(12+63*v);tile(k,y,180,12,i===2?a:b,ink+'66',ink+'99');E(k,y,47,bg,ink,3,21);L(ink,2,501,y,559,y,594,y-28);E(594,y-28,6,i===2?a:ink)}break}
   case 15:{E(k,d,235,bg,ink,4);saved(()=>{c.clip();for(let i=0;i<68;i++){let x=R(i)*563+39+11*sin(q+i),y=R(i+90)*507+16+12*cos(q+i),r=6+R(i+707)*29;E(x,y,r,b+'44',b,1,r*.76,i);E(x+3,y,r*.4,b+'aa')}E(k,d,70,a+'55',a,4,98,.74);E(k,d,27,a);E(k-6,d-5,6,ink)});L(ink,5,440,482,532,482);break}
   case 16:{B(18,34,604,472,ink,14);for(let j=0;j<2;j++){B(32,71+j*207,576,187,bg);for(let i=0;i<3;i++){let x=46+185*i;B(x,88+j*207,172,147,b);E(x+83,153+j*207,39,ink+'99');for(let z=0;z<6;z++)B(x+z*29,76+j*207,14,8,ink)}}let x=148+339*v;E(x,266,92,ink+'55',bg,18);E(x,266,78,null,a,3);L(bg,25,x+65,331,x+115,410);break}
   case 17:{sun(468,104,40,a);for(let i=0;i<200;i++){let x=54+R(i)*524,y=404+R(i+472)*45+sin(x*.015)*27;L(b+'ad',3,x,y,x+4+R(i+3)*9,y+24)}for(let i=0;i<38;i++){let x=171+6*i,y=200+R(i)*20;L(a+'bb',6,x,y,x+5,395+sin(i)*3);L(ink+'a8',5,x-35,y+5,x-34,220-3.7*min(i,38-i))}L(ink,7,139,216,276,108,421,216,139,216);B(254,300,55,98,bg,1,ink,6);B(180,241,53,46,bg,2,ink,5);curve(ink,4,315,126,284,117+osc*17,374,63,310,37);grain(1500,35);break}
   case 18:{for(let i=0;i<65;i++){let x=R(i)*650,y=120+R(i+99)*251;E(x,y,55+R(i+90)*68,b+'0f',null,0,20+R(i+55)*70,.35*osc)}E(441,152,62,a+'94');mountain(256,52,b+'66',.8);mountain(296,43,b+'8a',2);B(0,326,640,220,bg+'c4');for(let i=0;i<26;i++)E(404+R(i)*69+12*sin(q+i),350+R(i+40)*150,R(i+9)*71,a+'68',null,0,2);for(let i=0;i<6;i++)tree(15+42*i,411,105+R(i)*130,ink+'c4');grain(1000);break}
   case 19:{for(let i=0;i<4;i++)mountain(205+i*75,51+i*14,[ink+'26',ink+'42',ink+'65',ink+'a2'][i],i*1.7+q*.016);for(let i=0;i<15;i++)E(R(i)*700,267+R(i+12)*171,180,bg+'65',null,0,3+R(i+90)*14);for(let i=0;i<8;i++){let x=136+55*i,y=135+35*sin(i*.73);L(ink,2,x-9,y-5,x,y,x+5,y-7)}B(68,64,43,58,null,1,a,5);L(a,4,77,78,101,78,101,96,77,96,77,109,102,109);grain(450);break}
   case 20:{for(let i=0;i<1670;i++){let x=R(i)*680-20,y=R(i+1570)*560-10,angle=Math.atan2(y-164,x-373),dist=Math.hypot(y-164,x-373);at(x,y,y>345?sin(x*.02)*.43:angle+PI*.5+.24*sin(q*.2+dist*.1),()=>{B(-25,-6,54,13,dist<68?a:y>350?(i%2?b:bg):(i%4?b+'88':ink+'77'),6);B(-21,-5,33,2,ink+'58')})}break}
   case 21:{c.setLineDash([2750*u,3500]);curve(ink,6,24,364,146,364,201,410,246,287,266,232,335,140,286,126,219,112,197,193,259,224,439,306,376,371,317,353,233,327,377,128,435,174,550,263,362,431,456,391,544,361,540,287,610,302);c.setLineDash([]);E(610,302,7*v,a);break}
   case 22:{for(let i=0;i<3;i++){let x=59+i*193,y=i===1?134:299,h=ease(u*3-i);at(x+67,y+50,.025*(i-1),()=>{B(-67,-50,134*h,100,null,9,ink,5);if(h>.7){E(0,0,24,null,i===1?a:b,6);L(i===1?a:b,5,-13,-2,-3,9,13,-12)}});if(i<2&&u>.6){let z=i===0?-1:1;L(ink,5,x+133,y+50,x+162,y+50+z*80,x+180,y+50+z*157);L(ink,5,x+154,y+50+z*139,x+180,y+50+z*157,x+188,y+50+z*127)}}L(a,6,234,417,391,408);break}
   case 23:{let x=315+osc*5;for(let i=0;i<6;i++){let y=455-i*30,w=282-i*43;for(let s of [-1,1]){let dx=x+s*w;path([dx,y,dx,y-w*1.24,x+s*(w-44),y-w*.98-16,x+s*(w-44),y-32],i%3===1?a+'77':b+'55',ink,1.4);for(let j=0;j<3;j++)L(ink,2,dx-s*11,y-37-j*w*.3,dx-s*27,y-49-j*w*.26)}}for(let i=0;i<12;i++)L(ink+'77',1.1,35+i*53,537,x,282);L(ink,3,59,487,x,280,587,481);grain(960);break}
   case 24:{let p1=[105,423,105,113,526,423,105,423];L(ink,5,...p1);L(ink,3,105,390,137,390,137,423);arc(520,421,96,PI,PI+.626,a,9);for(let k=0;k<10;k++)L(b,1.7,107+40*k,450,112+40*k,445);L(a,4,109,109,109+409*v,111+302*v);lbl('α',389,380,42,a);grain(2300,47);break}
   case 25:{E(k,d,215,ink+'0d',ink,5);for(let i=0;i<6;i++){let x=i*14;L(ink,10,x,0,16+x,438);L(ink,10,640-x,0,624-x,438)}B(0,440,640,80,ink);E(279,150,50,ink);path([240,171,272,69,317,138,346,127,343,150,279,175],ink);path([269,187,328,216,357,361,191,361],ink);for(let i of [-1,1]){let x=279+96*i,y=239+osc*32*i;L(ink,21,277,209,x,y,x+45*i,y-46);E(x,y,7,bg);L(b,2,x+45*i,y-46,329+159*i,547);L(ink,20,273+i*31,353,288+i*65,432)}break}
   case 26:{E(424,149,58,a);path([101,369,351,93,559,369],ink);path([271,178,351,93,419,184,361,156,344,183,333,148],bg);for(let j=0;j<11;j++){let y=286+25*j;wave(y,28,.016,j%3?b:ink,q+j*.27,33);wave(y-12,28,.016,bg,q+j*.27,3)}for(let j=0;j<7;j++)arc(178+j*3,286,139-j*12,1.6,6+j*.07,j%2?bg:b,10);grain(650);break}
   case 27:{at(k,d,osc*.055,()=>{for(let r of [212,161,105])E(0,0,r,null,a,14);circle(0,0,134,12,(x,y,z)=>at(x,y,z,()=>{E(0,0,75*u,a,null,0,29);E(-5,0,51*v,bg,null,0,16);path([-21,0,10,-10,25,0,10,10],a)}));star(0,0,95,12,a);E(0,0,25,bg);E(0,0,14,a)});break}
   case 28:{let g=c.createRadialGradient(320,255,4,320,255,303);g.addColorStop(0,ink);g.addColorStop(.57,a);g.addColorStop(1,bg);B(0,0,640,540,g);for(let i=0;i<4;i++){let x=i*29+25;B(x,x*.86,640-2*x,540-1.72*x,null,56-i*7,bg+'bf',8);mountain(363+i*36,20,bg+'76',i+q*.029);for(let j of [x+27,640-x-19])tree(j,451-i*13,325-i*48,i%2?b:bg)}E(320,186,39,ink);break}
   case 29:{saved(()=>{c.globalCompositeOperation='multiply';E(236+osc*12,237,160,a);E(382,289+move*12,159,b);at(320,275,-.48,()=>{for(let j=-7;j<8;j++)L(ink,3,-238,j*22,236,j*22)})});grain(4000,36);break}
   case 30:{page(303,262,389,443,-.13);at(297,181,-.13,()=>{for(let i=-18;i<=18;i++)for(let j=-9;j<=9;j++)E(i*8,j*8,1+1.75*(.5+sin(i*.18+j*.23)),bg)});at(392,350,-.24,()=>{B(-144,-35,288,70,null,5,a,7);for(let i=0;i<11;i++)B(-119+i*22,-18,8+(i%3)*3,36*v,a)});grain(770);break}
   case 31:{E(413,145,74,a);mountain(305,69,ink,.88);mountain(425,41,ink,1.24);for(let i=0;i<18;i++)tree(i*40,426,85+R(i)*165,ink);for(let i=0;i<130;i++){let x=R(i)*650,y=431+R(i+712)*120;L(bg+'c9',1+R(i+4)*3,x,y,x+R(i+6)*65,y-18-3*sin(q+i))}grain(2850,59);break}
   case 32:{for(let i=0;i<5;i++)E(k,d,181+i*7,null,ink,i===2?4:1,219+i*7);saved(()=>{E(k,d,148,bg,ink,3,180);c.clip();for(let i=-28;i<=42;i++){curve(ink,1.2,141,60+i*9,219,155+i*9,365,6+i*9,505,78+i*9);L(ink+'9a',.75,123,120+i*10,466,461+i*10)}});E(k,d,86,null,a,3);iris(k,d,97,40,q*.06,ink);break}
   case 33:{B(21,18,598,504,null,0,ink,8);saved(()=>{B(37,34,566,472,bg);c.clip();E(414,157,89,a);path([0,424,258,96,464,409],b);path([168,219,258,96,332,208,267,184,228,232,231,175],ink);mountain(340,66,ink,2);for(let i=0;i<4;i++)tree(61+i*144,513,124+R(i)*132,bg);L(bg,7,75,475,184,399,398,426,527,338)});grain(1500);break}
   case 34:{for(let j=7;j>=0;j--){let z=(j+p)*.94;at(320+34*sin(z),270,.08*z,()=>{let w=72*Math.pow(1.37,z);B(-w*.57,-w*.45,w*1.14,w*.9,null,1,[ink,a,b][j%3],max(3,w*.055));for(let m=-3;m<=3;m++)L(ink,1,m*w*.13,w*.44,m*w*.13,w*.50)})}grain(820);break}
   case 35:{grid(ink+'1a',68);B(49,43,153,452,ink);E(360,186,128*u,a);B(225,340,351*v,43,ink);B(225,403,222*v,43,b);for(let j=0;j<3;j++)B(509,53+j*87,68,73,ink);break}
   case 36:{at(k,d,q*.15,()=>{for(let i=0;i<12;i++){c.rotate(PI/6);path([0,0,40,-260,188,-193],i%2?b:ink)}});E(k,d,127,bg);person(282+65*v,290,106,a,osc);L(a,5,66,445,595,83);break}
   case 37:{for(let j=0;j<5;j++)B(42+j*12,36+j*12,556-24*j,468-24*j,null,1,j===1?a:ink,j===1?4:1);for(let i=0;i<31;i++){let z=-PI*.93+i*PI*.86/30;let r=240*u-(i%2)*35;L(i%3?ink:a,i%3?2:8,320,362,320+r*cos(z),362+r*sin(z))}path([258,348,320,249,382,348,320,424],bg,ink,5);E(320,345,20,a);break}
   case 38:{grid(ink+'26',24);L(ink+'94',1,48,269,599,269);L(ink+'94',1,258,58,258,484);for(let [x,y,r,m,teeth] of [[257,249,121,1,32],[432,340,65,-32/18,18]]){E(x,y,r,null,ink,3);E(x,y,r*.29,null,ink,5);circle(x,y,r*.72,8,(u,v,z)=>L(ink,6,u,v,x+cos(z)*r*.32,y+sin(z)*r*.32),q*.27*m);iris(x,y,r,teeth,q*.27*m+Math.atan2(91,175)+(m<0?PI/18:0),ink,6)}for(let y of [89,416])L(ink,1,130,y,395,y);L(ink,2,129,81,129,427);for(let y of [89,416])L(ink,2,123,y+7,135,y-7);L(a,3,322,189,440,82,539,82);E(322,189,5,a);break}
   case 39:{E(k,d,222,bg,ink,8);circle(k,d,137,14,(x,y,z,i)=>at(x,y,z,()=>{path([-129,0,0,-28,77,0,0,29],i%2?a:b,bg,6);E(4,0,22,i%3?ink:a,bg,5,11)}),.03*osc);E(k,d,74,a,bg,8);star(k,d,62,12,ink);E(k,d,28,b,bg,7);break}
   case 40:{for(let i=0;i<6;i++){let x=136+184*(i%3),y=144+230*floor(i/3);person(x,y-14*max(0,sin(q*2+i)),107,i===4?a:ink,sin(q*2+i));L(i===4?a:b,6,x-52,y+85,x+52,y+85)}break}
   case 41:{let chars=' .:!=#@';for(let i=0;i<36;i++)for(let j=0;j<28;j++){let dx=i-17.5,dy=j-13.5,rr=dx*dx+dy*dy,x=32+i*16,y=35+j*17;let l=rr<175?min(6,floor(3.4+3*sin(dx*.33+sqrt(176-rr)*.19+q))):1;lbl(chars[l],x,y,17,l===1?b:a)}B(18,((t*.25)%1)*517,605,4,ink+'44');B(36,518,24,7,a);break}
   case 42:{let nums=o.values.length>=2?o.values:[.1,.23,.16,.47,.36,.55,.85,.68,.97],lo=min(...nums,0),hi=max(...nums,0),pts=[];for(let i=0;i<6;i++)L(b+'77',1,59,64+i*73,581,64+i*73);nums.forEach((num,i)=>{let x=66+i*502/(nums.length-1),y=429-365*(num-lo)/(hi-lo||1);pts.push(x,y);if(o.labels[i]&&nums.length<9)lbl(o.labels[i],x,471,18,ink,490/nums.length)});saved(()=>{B(50,32,546*ease(p*1.8),417,bg+'06');c.clip();lines(a,pts,7);for(let i=0;i<pts.length;i+=2)E(pts[i],pts[i+1],8,bg,a,4)});break}
   case 43:{let nums=o.values.length?o.values.slice(0,6):[2,4,3,6],hi=max(...nums.map(abs),1);tile(k,323,289,25,b+'44',b,ink);let w=252/nums.length;nums.forEach((z,i)=>{let x=320+(2*i-nums.length+1)*w*.96,h=205*abs(z)/hi*ease(p*3-.06*i);tile(x,330-h,w*.88,h,i%2?ink:a,i%2?b:a+'bb',ink);if(o.labels[i])lbl(o.labels[i],x,454,16,ink,w*1.7)});break}
   case 44:{let g=c.createRadialGradient(320,240,1,320,240,280);g.addColorStop(0,b);g.addColorStop(1,bg);B(0,0,640,540,g);E(k,462,189,'#00000066',null,0,21);at(316,248,-.24+.09*move,()=>{B(-121,-180,242,360,bg,46,b,8);B(-117,-177,234,350,null,43,ink,2);E(-52,-102,43,bg,b,6);E(-52,-102,26,bg,a,2);E(-62,-114,8,ink+'99');E(5,-38,23,null,b,3);arc(0,46,41,-1.9,2.9,a,3);L(ink+'99',3,-85,158,63,158)});break}
   case 45:{B(41,54,561,425,'#ffffff',18,ink,4);B(41,54,561,58,ink,14);for(let i=0;i<3;i++)E(73+i*22,83,6,[a,b,bg][i]);B(56,123,118,340,b+'55',9);for(let i=0;i<5;i++)B(73,145+i*39,79,13,b,4);for(let i=0;i<4;i++){B(195,144+i*54,364,37,i===1?a+'25':bg,7);E(217,162+i*54,8,i===1?a:b);B(238,156+i*54,57+R(i)*167,11,b,3)}B(385,368,166,62,p>.5?a:ink,15);let x=184+265*v,y=182+211*v;path([x,y,x+6,y+57,x+18,y+39,x+35,y+65,x+44,y+59,x+29,y+34,x+50,y+32],ink,'#ffffff',3);if(p>.5&&p<.7)E(x,y,160*(p-.5),null,a,3);break}
   case 46:{grid(b+'33',32);E(k,d,205,null,b,2);iris(k,d,187,100,q*.07,a);for(let j=0;j<6;j++)arc(k,d,114+j*14,q*.32+j,q*.32+j+1.22,j%2?ink:a,4);c.shadowColor=a;c.shadowBlur=12;for(let j=0;j<6;j++)E(k,d,88,null,a,1.6,abs(89*sin(j*.52+q*.48)),j*.52);L(ink,3,31,300+osc*85,613,300+osc*85);frame(a);break}
   case 47:{let routes=[[49,96,201,96,411,306,600,306],[51,403,146,308,272,308,454,126,583,126],[137,49,137,222,372,457,523,457]];for(let i=0;i<3;i++){let pts=routes[i],s=[a,b,ink][i];saved(()=>{c.setLineDash([1000*ease(p*2.1-i*.12),1200]);L(s,19,...pts)});for(let j=0;j<pts.length;j+=2)E(pts[j],pts[j+1],10,bg,ink,4)}E(337,232,28,bg,ink,7);E(337,232,13,a);break}
   case 48:{tile(k,310,279,25,b+'a0',b,ink);for(let i=0;i<3;i++){let x=165+i*145,y=342-abs(i-1)*85;tile(x,y-81,61,83,bg,ink,b);path([x-68,y-80,x,y-160,x+68,y-80,x,y-47],a);B(x-18,y-34,22,27,bg);tree(x+57,y+56,114,ink)}person(199+224*v,399+10*osc,38,a,sin(t*5));break}
   case 49:{grid(ink+'0c',28);for(let i=0;i<10;i++)for(let s of [-1,1]){let x=k+s*99,y=175+21*i,ex=k+s*255,ey=y+(i-4.5)*25;L(b,5,x,y,k+s*145,y,k+s*204,ey,ex,ey);E(ex,ey,8,bg,a,3);let progress=(q*.5+i*.11)%1;E(x+(ex-x)*progress,y+(ey-y)*max(0,min(1,(progress-.29)/.4)),5,ink)}B(215,143,210,255,bg,11,ink,5);B(236,164,168,213,b+'55',8,b,3);star(k,d,55,8,a,q*.27);E(254,184,6,ink);break}
   case 50:{E(k,469,168,ink+'30',null,0,20);let y=230-33*abs(osc);for(let i of [-1,1]){curve(ink,23,k+42*i,y+63,k+127*i,y+78,k+85*i,412,k+123*i,437);E(k+124*i,437,50,ink,null,0,21);curve(ink,21,k+58*i,y+12,k+139*i,y+42,k+154*i,y-74,k+151*i,y-99+osc*25*i);E(k+149*i,y-100+osc*25*i,26,bg,ink,5)}E(k,y,98,ink,null,0,113);E(k,y-14,77,bg);for(let i of [-1,1])E(k+26*i,y-40,11,ink,null,0,22);arc(k,y-2,42,.06,3.08,ink,6);E(k,y+86,11,a);break}
   case 51:{E(417,154,95,a);for(let i=0;i<8;i++)L(bg,i*1.5,306,163+i*12,529,163+i*12);city(394,t,b,false);B(0,389,640,168,bg);for(let i=0;i<11;i++){let x=R(i)*610;L(a,2,321,359,x,540)}for(let i=0;i<18;i++){let y=R(i)*544,x=(600+R(i+59)*700-q*179)%750;L(i%3?ink:a,2,x,y,x+139,y-24)}path([99,387,359,315,461,332,228,414],ink);path([423,325,360,316,254,349,365,350],a);break}
   case 52:{for(let i=0;i<58;i++)E(25+R(i)*590,27+R(i+100)*460,1+R(i)*2,ink);at(427,162,-.38,()=>{E(0,0,114,b,ink,4);E(0,0,192,null,a,13,38)});let y=302+16*osc;E(231,y,124,a,bg,9,110);for(let i of [-1,1]){L(a,12,224+i*48,y-75,220+78*i,y-135);E(220+78*i,y-135,10,ink);E(225+48*i,y-13,29,ink,bg,6,37);E(231+i*48,y-16,13,bg)}arc(228,y+14,41,.36,2.81,bg,7);break}
   case 53:{for(let j=0;j<5;j++)star(80+R(j+3)*472,71+R(j+9)*326,34,4,j%2?a:b);at(298,277,osc*.085,()=>{path([-138,-93,146,-130,83,107,-64,150],b);path([-58,-157,122,-95,77,54,-113,60],ink);E(0,-42,36,bg,null,0,54);E(57,-51,32,bg,null,0,51);E(11,-30,10,ink);E(69,-37,10,ink);path([17,-2,98,4,39,43],a);L(ink,12,-54,132,-105,187,-166,187);L(ink,12,64,116,108,167,173,167)});grain(800);break}
   case 54:case 55:{let hd=n===55;E(482,103,57,a);if(hd){mountain(224,51,b+'77',1);mountain(282,53,b,2);for(let i=0;i<7;i++)tree(38+i*110,365,142+49*R(i),ink+'a8');B(0,347,640,194,b+'88')}else for(let y=0;y<9;y++)for(let x=0;x<12;x++)B(x*56,y*60,55,59,(x+y)%2?b:b+'cb');for(let i=0;i<13;i++){let x=i*54,y=hd?393:245+floor(2*sin(i*.55))*54;B(x,y,54,55,hd?ink+'33':ink+'bd');if(!hd&&i%3===0)tree(x,y-5,105,bg)}let x=69+floor(14*v)*31,y=hd?333:192+floor(2*sin(x/54*.55))*54;at(x,y,0,()=>{['..aa..','.aaaa.','iiiaaa','.iia..','.bba..','bbbb..','.bb...','ii.ii.'].forEach((r,j)=>[...r].forEach((s,i)=>{if(s!=='.')B(i*9,j*9,9,9,{i:ink,a,b:bg}[s])}))});if(hd){let g=c.createRadialGradient(380,60,12,380,60,400);g.addColorStop(0,ink+'4a');g.addColorStop(1,ink+'00');B(0,0,640,540,g);tree(42,613,378,bg);tree(581,595,292,bg)}else flag(560,74,68,a);break}
   case 56:{for(let j=0;j<20;j++)at(320,270,j*PI*.1+t*.1,()=>path([150,-11,497,-34,497,34,150,10],b+'33'));E(k,d,177,ink);E(k,d,151,bg);E(k,d,118,a);E(k,d,76,bg);E(k,d,42,ink);let x=58+256*ease(p*1.9);E(x,d,34,b,bg,5);if(p>.48)star(k,d,128+16*osc,9,a);if(p>.48)L(ink,15,272,253,306,294,376,229);break}
   case 57:{for(let i=0;i<4;i++){let x=41+282*(i%2),y=119+149*floor(i/2);B(x,y,256,121,i===1&&v>.95?a:b,55,ink,3);lbl(o.labels[i]||'ABCD'[i],x+128,y+61,46,i===1&&v>.95?bg:ink,203,'sans-serif')}for(let i=0;i<18;i++)E(54+i*31,63,7,i/18<1-p?a:b);break}
   case 58:{B(34,31,572,471,null,42,ink,3);L(ink,3,50,406,592,406);let x=127+300*v;person(x,303,144,ink,sin(q*5));B(x-50,118,101,10,ink,3);B(x-29,81,59,44,ink,5);E(488,370,32,a);for(let i=0;i<6;i++)L(ink+'30',1,92+R(i)*455+i%2,0,91+R(i)*455,540);grain(1800,54);break}
   case 59:{let h=26+37*osc;for(let i=0;i<=8;i++){let z=1/(1+i*.53),x=320-317*z+h*(1-z),y=278-260*z,w=634*z,hh=520*z;B(x,y,w,hh,i%2?b:bg,0,a+'44',2);B(x+w*.29,y+hh*.045,w*.42,hh*.039,ink);path([x,y+hh,x+w*.26,y+hh*.66,x+w*.74,y+hh*.66,x+w,y+hh],b+'bb')}frame(ink);grain(1420,34);break}
   case 60:{for(let i=0;i<4;i++){let y=370-i*58-352*(1-ease(p*3-i*.19));if(y<-120)continue;let x=298+(i%2?51:0);tile(x,y,134,51,i%2?b:a,i%2?ink:a+'bd',ink);for(let j=0;j<2;j++)for(let k=0;k<2;k++){let z=x+55*(k-j),v=y-33+27*(j+k);E(z,v,23,ink,null,0,12);E(z,v-9,23,i%2?b:a,bg+'55',2,12)}}break}
   case 61:{path([35,225,303,269,320,493,58,441],ink+'22',ink,4);path([604,225,335,269,320,493,579,441],ink+'16',ink,4);L(ink,5,320,269,320,493);at(322,365,0,()=>{c.scale(1,.07+.93*u);path([-204,0,-121,-241,0,-97,117,-303,218,0],b,ink,3);path([117,-303,156,-187,112,-218,81,-186],bg);path([-100,0,-100,-95,0,-159,93,-87,93,0],a,ink,3);B(-28,-65,53,65,bg)});break}
   case 62:{B(0,0,640,540,b);for(let j=0;j<5;j++)saved(()=>{c.filter='blur('+abs(j-2)*2+'px)';for(let i=0;i<7;i++){let x=i*104-20,y=j*113;B(x,y,86,59,ink);B(x-6,y-6,97,26,bg);B(x+18,y+28,14,16,a);tree(x+68,y+57,66,bg)}B(0,j*113+63,640,39,ink+'88');for(let i=0;i<6;i++){let x=((i*141+q*(j%2?64:-85))%834+834)%834-67;B(x,j*113+72,52,21,i%2?bg:a,6);B(x+14,j*113+75,20,15,ink)}});break}
   case 63:{E(322,472,200,ink+'22',null,0,31);at(320,257+osc*8,0,()=>{path([-259,14,18,176,244,31,-11,116],ink);path([-259,14,-88,-134,31,-51,244,31,-11,116],b);path([-259,14,-88,-134,-121,25],ink);path([-88,-134,-121,25,31,-51],a);path([-11,116,31,-51,244,31],ink+'6a');path([-32,2,80,-201,178,-4],ink);path([80,-201,182,-3,324,10],b);path([80,-201,122,-116,84,-147,51,-141],bg);for(let i=0;i<5;i++)tree(-105+i*58,47+R(i)*35,83+48*R(i),ink)});break}
   case 64:{for(let i=0;i<26;i++)L(b+'55',4,80+i*20,60,12+i*20,462);E(320,466,163,b+'b0',null,0,24);let g=c.createLinearGradient(195,0,448,0);[[0,ink+'99'],[.12,b],[.34,a+'44'],[.65,ink+'33'],[.87,b],[.98,ink]].forEach(([x,v])=>g.addColorStop(x,v));B(194,154,252,310,g,56,ink,3);B(246,83,148,82,bg,18,ink,3);B(253,76,134,29,a,9);B(222+40*(osc+1),191,10,208,ink+'aa',6);E(k,304,64,null,ink,3);E(k,304,47,null,a,6);break}
   case 65:{for(let i=0;i<8;i++)for(let j=0;j<5;j++)E(71+i*64,71+j*82,5,ink+'44');E(320,428,235,ink,null,0,66);B(85,380,470,57,ink);E(320,386,235,b,null,0,67);arc(278,247,119,PI,T,a,67);L(a,67,159,246,159,370);L(a,67,397,246,397,370);E(287+65*osc,339,52,bg,ink,3);at(470,226,-.29,()=>{B(-37,-101,74,202,ink);for(let i=0;i<6;i++)B(-37,-98+i*34,74,13,bg)});break}
   case 66:{for(let j=0;j<10;j++)L(ink+'22',2,0,j*65,640,j*65+23);at(300+30*osc,270,.1*move,()=>{c.scale(.83+.21*u,.83+.21*u);page(-34,10,293,407,-.16,'#fff9e8');for(let i=0;i<3;i++)at(136+39*i,100-53*i,.41,()=>{B(0,-128,17,284,i%2?ink:a);path([0,153,17,153,8,185],ink)});E(179,-127,94,ink+'33');E(168,-146,86,'#f4e9d4',ink,3);E(168,-146,67,ink);arc(166,-145,58,1.8,4.7,b,4);E(-196,106,72,null,b,14);L(b,21,-236,161,-299,237)});break}
   }
  }
  // Fit the complete text block before drawing, keeping an independent area for the illustration.
  function copy(text,x,y,w,h,maxPx,color,bold=false){
    if(!text)return;
    let sz=maxPx,rows;
    const family=[2,18,19,20,25,26,31,32,37,58].includes(n)?'Georgia,serif':[10,11,38,41,46,49].includes(n)?'monospace':'Arial,sans-serif';
    for(;sz>=9;sz-=1){
      c.font=(bold?'bold ':'')+sz+'px '+family;
      rows=[''];for(let word of text.split(/\s+/)){let line=rows.at(-1);if(line&&c.measureText(line+' '+word).width>w)rows.push(word);else rows[rows.length-1]=line?line+' '+word:word}
      if(rows.length*sz*1.12<=h&&rows.every(v=>c.measureText(v).width<=w))break;
    }
    c.fillStyle=color;c.textAlign='left';c.textBaseline='top';rows.forEach((s,i)=>c.fillText(s,x,y+i*sz*1.12,w));
    return rows.length*sz*1.12;
  }
  function draw(seconds){
    const W=o.width,H=o.height,t=max(0,min(o.duration,Number(seconds)||0)),p=t/o.duration;
    c.setTransform(1,0,0,1,0,0);c.fillStyle=bg;c.fillRect(0,0,W,H);
    let wide=W/H>=1.22,w=wide?1440:900,h=H*w/W;
    c.scale(W/w,H/h);
    let aw=wide?742:806,ah=wide?h-100:h*.53,scale=min(aw/640,ah/540),ax=wide?52:(w-scale*640)/2,ay=wide?(h-scale*540)/2:39+(ah-scale*540)/2;
    let tx=wide?850:69,tw=wide?519:762,ty=wide?h*.16:ah+74,th=wide?h*.68:h-ty-49;
    saved(()=>{c.translate(ax+320*scale,ay+270*scale);let z=scale*(.972+.028*ease(p*3));c.scale(z,z);c.translate(-320,-270);c.beginPath();c.roundRect(0,0,640,540,10);c.clip();art(t,p)});
    saved(()=>{let f=ease(p*6);c.translate(tx+18*(1-f),ty);c.globalAlpha=.38+.62*f;
      const size=min(85,th*.235),gap=min(28,th*.052),showVal=!!o.value;
      B(0,0,min(113,tw*.26)*(.16+.84*f),6,a);
      let top=gap+6;
      if(showVal)top+=copy(o.value,0,top,tw,th*.22,min(90,th*.19),a,true)+gap*.4;
      let titleH=th*(showVal?.36:.51);
      if(!o.subtitle) titleH+=th*.16;
      top+=copy(o.title,0,top,tw,titleH,size,ink,true)+gap;
      if(o.subtitle)copy(o.subtitle,0,top,tw,max(35,th-top),min(36,th*.085),ink+'cf');
    });
  }
  let moving=true,start=performance.now();
  window.seek=s=>{moving=false;draw(s)};
  const animate=now=>{if(!moving)return;draw(((now-start)/1000)%o.duration);requestAnimationFrame(animate)};
  draw(0);window.__ready=true;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(animate);else draw(o.duration*.64);
}
