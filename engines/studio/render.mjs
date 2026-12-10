// Standalone visual templates. No external assets or runtime dependencies.
import {readFileSync} from 'node:fs';

export const styles = JSON.parse(readFileSync(new URL('./styles.json', import.meta.url), 'utf8'));

const examples = {
  'cut-paper': ['Z małego nasiona', 'wyrasta cały ogród'],
  crosshatch: ['Nocne niebo', 'Satelita na orbicie'],
  riso: ['Słodki sezon', 'Prosto z targu'],
  sketchbook: ['Pierwszy liść', 'Ze szkicownika botanika'],
  math: ['Okrąg jednostkowy', 'cos² θ + sin² θ = 1'],
  pixel: ['ODLICZANIE', 'KIERUNEK  •  ORBITA'],
  isometric: ['Miasto z modułów', 'Każdy element ma swoje miejsce'],
  graph: ['Liczba czytelników', 'Od stycznia do czerwca'],
  'map-route': ['Droga do studia', 'Plan poglądowy'],
  breakdown: ['Co kryje telefon?', 'Widok warstwowy'],
  'minimalistic-graphics': ['Jeden krok dziennie', 'Małe zmiany się sumują'],
  'stick-figure': ['A gdybyśmy podskoczyli?', 'Ta sama chwila, różne wysokości'],
  'zach-d-films': ['Tunel przez Ziemię', 'Co by było, gdyby?'],
  A01: ['Ile kosztuje kawa?', 'W kawiarni'],
  A02: ['Cena ziarna', 'Wartości przykładowe'],
  A03: ['Droga ziaren', 'Od plantacji do palarni'],
  A04: ['Co podnosi cenę?', 'Koszty prowadzenia kawiarni'],
  A05: ['Ile kosztuje samo ziarno?', 'Część ceny jednej kawy'],
  A06: ['Co składa się na cenę?', 'Przykładowa struktura kosztów'],
  A07: ['Ta sama kawa?', 'Koszt jednej filiżanki'],
  A08: ['W cenie kawy', 'płacisz też za miejsce']
};

export function makeHTML(id, spec = {}) {
  const sty = styles.find(x=>x.id===id);
  if (!sty) throw new Error('Nieznany identyfikator stylu: '+id);
  const land = sty.format==='16:9';
  const [defaultTitle, defaultSubtitle] = examples[id];
  const cfg = {id,title: String(spec.title ?? defaultTitle), subtitle: String(spec.subtitle ?? defaultSubtitle),
    width: Number(spec.width ?? (land ? 1920 : 1080)), height: Number(spec.height ?? (land ? 1080 : 1920)),
    duration: Number(spec.duration ?? (land ? 8 : 6)), value: spec.value === undefined ? null : Number(spec.value),
    labels: spec.labels?.map(String) ?? [], values: spec.values?.map(Number) ?? [],
    accent: spec.accent || '', unit: spec.unit === undefined ? null : String(spec.unit),
    transparent: spec.transparent === true && (id==='A01'||id==='A04')};
  if (!Number.isInteger(cfg.width) || !Number.isInteger(cfg.height) || cfg.width<1 || cfg.height<1 ||
      !Number.isFinite(cfg.duration) || cfg.duration<=0 || !cfg.values.every(Number.isFinite) ||
      (cfg.value!==null && !Number.isFinite(cfg.value))) throw new Error('Sprawdź wymiary, czas i wartości liczbowe.');
  if ((id==='A06'||id==='A07') && cfg.values.length && (cfg.values.some(v=>v<0) || !cfg.values.some(v=>v>0)))
    throw new Error('Podaj nieujemne wartości o dodatniej sumie.');
  if (id==='A06' && cfg.values.length>8) throw new Error('Słupek pomieści od 1 do 8 składników.');
  if (id==='A07' && cfg.values.length && cfg.values.length!==2) throw new Error('Porównanie wymaga dwóch wartości.');
  if (id==='A03' && cfg.values.length && (cfg.values.length!==4 || cfg.values.some((v,i)=>Math.abs(v)>(i%2?90:180))))
    throw new Error('Mapa wymaga dwóch punktów [długość, szerokość, długość, szerokość].');
  const data = JSON.stringify(cfg).replaceAll('<','\\u003c');
  const title = cfg.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return '<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title>'+
    '<style>*{box-sizing:border-box}body{margin:0;display:grid;place-items:center;height:100dvh;overflow:hidden;background:'+(cfg.transparent?'transparent':'#151516')+'}canvas{display:block;width:min(100vw,calc(100dvh * '+cfg.width+' / '+cfg.height+'));height:auto}</style>'+
    '<canvas width="'+cfg.width+'" height="'+cfg.height+'"></canvas><script>('+runtime.toString()+')('+data+')</script></html>';
}

function runtime(s){
  const cv=document.querySelector('canvas'),c=cv.getContext('2d',{alpha:true}),
    scale=Math.min(cv.width,cv.height)/1000,W=cv.width/scale,H=cv.height/scale,
    wide=W>H*1.15,tall=H>W*1.15, X=W/2,Y=H/2,pi=Math.PI,tau=2*pi,
    ink='#211f1a', paper='#f0eddb', red=s.accent||'#d94224', navy='#233d55',
    tick=(x,a=0,b=1)=>Math.min(1,Math.max(0,(x-a)/(b-a))),
    ease=(x,a=0,b=1)=>1-Math.pow(1-tick(x,a,b),3),
    mix=(a,b,x)=>a+(b-a)*x,
    stamp=(t,a)=>{let z=tick(t,a,a+.13)-1;return 1+2.4*z*z*z+1.4*z*z},
    fmt=(n,places=1)=>Number(n).toLocaleString('pl-PL',{maximumFractionDigits:places}),
    num=(n,d)=>fmt(n,d)+(s.unit===null?'':(s.unit==='%'?'':' ')+s.unit);
  const seed=(i)=>{let k=Math.sin(i*103.73+71.03)*43758.5453;return k-Math.floor(k)};

  const old=(f)=>{c.save();f();c.restore()};
  function at(x,y,angle,k,f){if(k<=0)return;old(()=>{c.translate(x,y);c.rotate(angle);c.scale(k,k);f()})}
  function box(x,y,w,h,fill,line,lw=3,r=0){
    c.beginPath();if(r)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);finish(fill,line,lw);
  }
  function finish(fill,line,lw){if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=lw;c.stroke()}}
  function oval(x,y,rx,ry,fill,line,lw=3,rot=0){if(rx<=0 || ry<=0)return;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,tau);finish(fill,line,lw)}
  function dot(x,y,r,fill,line,lw){oval(x,y,r,r,fill,line,lw)}
  function poly(pts,fill,line,lw=3,closed=true){if(!pts.length)return;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(closed)c.closePath();finish(fill,line,lw)}
  function path(pts,line,lw=3){poly(pts,null,line,lw,false)}
  function q(x,y,cx,cy,ex,ey,color,lw=3){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,ex,ey);finish(null,color,lw)}
  function shadow(blur=12,y=8,color='#10101038'){c.shadowColor=color;c.shadowBlur=blur*scale;c.shadowOffsetY=y*scale}
  function text(v,x,y,size,color,weight=750,align='center',width=W*.88,font='Arial, Helvetica, sans-serif',ital=false){
    if(v===null||v===undefined||v==='')return;
    c.font=(ital?'italic ':'')+weight+' '+size+'px '+font;
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
    c.fillText(String(v),x,y,width);
  }
  const bg=fill=>box(0,0,W,H,fill);
  function grad(x,y,ex,ey,...colors){
    const g=c.createLinearGradient(x,y,ex,ey);
    colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g;
  }
  function sphere(x,y,r,light,base,dark){const g=c.createRadialGradient(x-r*.38,y-r*.42,0,x,y,r);
    g.addColorStop(0,light);g.addColorStop(.6,base);g.addColorStop(1,dark);dot(x,y,r,g)}
  function strip(x,y,w,h,color,angle=0){
    at(x,y,angle,1,()=>{const pts=[];
      for(let i=0;i<=16;i++)pts.push([-w/2+w*i/16,-h/2+seed(i)*5]);
      for(let i=0;i<6;i++)pts.push([w/2+seed(i+50)*8,-h/2+h*i/6]);
      for(let i=16;i>=0;i--)pts.push([-w/2+w*i/16,h/2-seed(i+20)*5]);
      for(let i=6;i>0;i--)pts.push([-w/2+seed(i+42)*8,-h/2+i*h/6]);
      old(()=>{shadow(4,6,'#1d1d1b38');poly(pts,color)});
    });
  }
  function tape(v,x,y,w,h,color=paper,fg=ink,rot=0){
    at(x,y,rot,1,()=>{strip(0,0,w,h,color);text(v,0,1,h*.53,fg,850,'center',w*.91)});
  }
  function arrow(x,y,ex,ey,color,lw=6){
    path([[x,y],[ex,ey]],color,lw);
    at(ex,ey,Math.atan2(ey-y,ex-x),1,()=>poly([[4,0],[-lw*3.2,-lw*1.7],[-lw*2.5,0],[-lw*3.2,lw*1.7]],color));
  }
  const patterns=new Map();
  function pattern(kind,color,step){
    const key=kind+color+step;
    if(patterns.has(key))return patterns.get(key);
    const el=document.createElement('canvas');el.width=el.height=kind==='noise'?240:step;
    const p=el.getContext('2d');p.strokeStyle=p.fillStyle=color;
    if(kind==='noise')for(let i=1;i<8100;i++){p.globalAlpha=.05+.35*seed(i);p.fillRect(seed(i+3)*240,seed(i+6)*240,1.3,1.3)}
    if(kind==='dot'){p.beginPath();p.arc(step/2,step/2,step*.23,0,tau);p.fill()}
    if(kind==='stripe'){p.lineWidth=1.7;p.beginPath();p.moveTo(0,step);p.lineTo(step,0);p.moveTo(-1,1);p.lineTo(1,-1);p.moveTo(step-1,step+1);p.lineTo(step+1,step-1);p.stroke()}
    const pat=c.createPattern(el,'repeat');patterns.set(key,pat);return pat
  }
  function noise(color='#26180c',opacity=.28){old(()=>{c.globalAlpha*=opacity;bg(pattern('noise',color,1))})}
  function grid(s,color,off=0){
    for(let x=off;x<W;x+=s)path([[x,0],[x,H]],color,1.2);
    for(let y=off;y<H;y+=s)path([[0,y],[W,y]],color,1.2);
  }
  function stars(t,count=110){
    for(let i=0;i<count;i++){const x=seed(i+3)*W,y=seed(i+9)*H,r=1+seed(i+2)*2.2;
      old(()=>{c.globalAlpha=.5+.4*Math.sin(14*t+i*2);dot(x,y,r,'#fdfafa');if(i%12===0){path([[x-r*3,y],[x+r*3,y]],'#fff',2);path([[x,y-r*3],[x,y+r*3]],'#fff',2)}})}
  }
  function center(draw,k=1){at(X,Y,0,(tall?1.13:wide?1.02:.88)*k,draw)}
  const headY=tall?H*.155:H*.108, footY=tall?H*.837:H*.895;
  function caption(title,sub,col='white',font='Arial, Helvetica, sans-serif'){
    text(title,X,headY,wide?76:66,col,800,'center',Math.min(W*.85,1440),font);
    text(sub,X,footY,wide?51:44,col,500,'center',W*.8,font)
  }
  function clouds(x,y,k,color){
    at(x,y,0,k,()=>{dot(-55,0,45,color);dot(4,-15,64,color);dot(69,0,39,color);box(-75,-1,162,45,color)})
  }
  function garden(t){
    bg('#a8dcca');
    for(let x=0;x<W;x+=82)box(x,0,37,H,'#ffffff22');
    const sx=W*.74,sy=Y-255-ease(t,.03,.5)*65+Math.sin(t*6)*12;
    old(()=>{shadow();dot(sx,sy,76,'#f5c44b');dot(sx,sy,76,pattern('stripe','#94561740',9))});
    old(()=>{shadow();clouds(W*.14+130*t,Y-155,1.2,'#fffdf1');clouds(W*.62+120*t,Y-105,.72,'#f3f8e9')});
    for(let i=0;i<3;i++){
      const pts=[[0,H]];for(let x=0;x<W+14;x+=14)pts.push([x,Y-32+96*i+Math.sin(x*.005+i*1.8+t*.6)*66+seed(Math.floor(x)+i)*6]);
      pts.push([W,H]);old(()=>{shadow(14,-7,'#2a41362c');poly(pts,['#689e6d','#467c5c','#216254'][i]);poly(pts,pattern('stripe','#f5ffe72a',12))})
    }
    for(let i=0;i<7;i++){
      const x=X+(i-3)*Math.min(W*.12,192), y=Y+182+Math.cos(i*2)*37,
        p=stamp(t,.07+.055*i),r=i===3?1.1:.48+.24*seed(i*2);
      at(x,y,.08*Math.sin(6*t+2*i),r*p,()=>{
        path([[0,22],[0,-220]],'#194c40',13);
        oval(-30,-56,47,17,'#98cb75',null,0,.6);oval(29,-114,45,16,'#cee69e',null,0,-.7);
        at(0,-222,t*.22,1,()=>{old(()=>{shadow(8,7);for(let j=0;j<8;j++)at(0,0,j*pi/4,1,()=>oval(0,-56,23,53,['#ff8469','#fff9e8','#eeb9d3'][i%3]));dot(0,0,40,s.accent||'#f6cd47')})})
      });
    }
    noise();tape(s.title,X,headY,Math.min(880,W*.8),118,'#fff7df',ink,-.04);tape(s.subtitle,X,footY,Math.min(765,W*.77),88,'#fff7df',ink,.023)
  }
  function etching(t){
    bg('#0d1623');stars(t,145);
    center(()=>{
      const a=t*tau*1.3-.95,px=Math.cos(a)*367,py=122*Math.sin(a);
      at(0,0,-.45,1,()=>{
        oval(0,0,367,122,null,'#dfdfd25c',2);
        const satellite=()=>{dot(px,py,29,s.accent||'#e78453','#f4e4c3',3);dot(px,py,29,pattern('stripe','#18243288',5))};
        if(py<0)satellite();
        dot(0,0,231,'#f1ecd9','#f4e4c3',3);
        old(()=>{c.beginPath();c.arc(0,0,230,0,tau);c.clip();
          for(let i=0;i<23;i++){
            const xx=seed(i+9)*405-203,yy=seed(i*8)*407-205,rr=5+seed(i+41)*31;
            dot(xx,yy,rr,'#bbb9ad','#504e49',1.4);dot(xx+rr*.23,yy+rr*.16,rr*.87,'#efe9d6');
          }
          dot(0,0,231,pattern('stripe','#1f253767',7));dot(137,50,227,'#111a32dd');
          dot(137,50,227,pattern('stripe','#e9dfba9f',6));at(0,0,pi/2,1,()=>dot(50,-137,227,pattern('stripe','#efe5d888',9)));
        });
        if(py>=0){c.beginPath();c.ellipse(0,0,367,122,0,0,pi);finish(null,'#f4e4c3',2);satellite()}
      });
      for(let i=0;i<60;i++)at(0,0,tau*i/60,1,()=>path([[0,-370],[0,i%5?-375:-384]],'#d4c99488',2));
    });
    noise('#fefde9',.34);caption(s.title,s.subtitle,'#f3ebd9','Georgia, serif')
  }
  function riso(t){
    const blue='#0b388b',pink=s.accent||'#e23469',yellow='#f9d640';
    bg('#f7efcf');bg(pattern('dot','#f6a9a7',12));
    for(let x=-35;x<=W;x+=116){box(x,0,57,H*.107,blue);oval(x+28,H*.107,29,33,blue)}
    center(()=>{
      for(let j=0;j<6;j++){
        const [x,y]=[[-233,119],[-11,130],[215,120],[-111,-72],[102,-76],[0,-242]][j];
        at(x,y-365*(1-ease(t,j*.07,.2+j*.07)),j*1.2+.12*Math.sin(t*9),stamp(t,.05*j),()=>{
          dot(-13,8,120,pink);dot(3,0,117,yellow,blue,6);dot(3,0,117,pattern('dot','#ec6141',10));
          oval(34,-112,53,20,'#089369',blue,5,-.4);
          path([[-17,-78],[-21,-125]],blue,7);
        })
      }
      const hull=[[-370,100],[366,100],[298,269],[-311,269]];
      poly(hull,yellow,blue,7);poly(hull,pattern('stripe','#dc305f99',9));
      box(-386,76,768,60,blue);text(s.labels[0]||'100% LATA',0,201,75,blue,900,'center',552);
    },tall?.9:.72);
    tape(s.title,X,headY+H*.075,Math.min(750,W*.83),112,yellow,blue,-.04);
    tape(s.subtitle,X,footY,Math.min(820,W*.84),96,pink,'#fff8cf',.034);noise('#13121d',.16);
  }
  function sketch(t){
    bg('#f1e8d2');noise('#282018',.42);
    for(let x=33;x<W;x+=61){dot(x,38,8,'#483c34');path([[x,38],[x-3,0]],'#6c6048',5)}
    center(()=>{
      const rise=ease(t,.04,.72), green=s.accent||'#78996a';
      const y0=215;
      q(-340,237,-57,180,344,232,ink,4);
      for(let i=0;i<65;i++)path([[-241+i*8,233+seed(i)*10],[-249+i*8,243+seed(i)*25]],'#62503e88',1.2);
      const point=p=>[Math.sin(p*8)*33,y0-450*p];
      path(Array.from({length:55},(_,i)=>point(rise*i/54)),ink,6);
      for(let i=0;i<6;i++){
        const p=.18+i*.144,[x,y]=point(p),k=ease(rise,p-.05,p+.09);
        at(x,y, (i%2?1:-1)*(.82+i*.04),k,()=>{
          const leaf=()=>{c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-90,-77,-30,-159,0,-181);c.bezierCurveTo(63,-116,53,-80,0,0);c.closePath()};
          leaf();finish('#d9dfac',ink,4);leaf();finish(pattern('stripe',green,8));path([[0,-159],[0,0]],ink,2);
        })
      }
      if(t>.45){old(()=>{c.globalAlpha=ease(t,.45,.7);
        q(300,-187,270,-220,180,-105,ink,3);arrow(190,-116,180,-105,ink,3);
        text(s.labels[0]||'liść',282,-227,46,ink,500,'center',188,'Georgia,serif',true)})}
      for(let i=0;i<3;i++)at(-293+60*i,-161-24*i,0,1,()=>{q(-22,-12,-3,-5,0,11,ink,3);q(0,11,4,-6,22,-5,ink,3)})
    },.94);
    box(X-Math.min(W*.34,397),footY-19,Math.min(W*.68,794),46,'#f3cc56');caption(s.title,s.subtitle,ink,'Georgia, serif')
  }
  function math(t){
    bg('#0f1014'); const a=(s.value??135)*pi/180*ease(t,0,.95),r=293,x=r*Math.cos(a),y=-r*Math.sin(a);
    center(()=>{
      for(let i=-5;i<=5;i++){path([[i*73,-356],[i*73,356]],'#344451',1.5);path([[-358,i*73],[358,i*73]],'#344451',1.5)}
      arrow(-369,0,380,0,'#c7d5dd',3);arrow(0,352,0,-371,'#c7d5dd',3);
      dot(0,0,r,null,s.accent||'#f7da7b',4);
      path([[0,0],[x,0]],'#fa7459',9);path([[x,0],[x,y]],'#92d990',9);path([[0,0],[x,y]],'#f7da7b',5);
      c.beginPath();c.arc(0,0,60,0,-a,a>=0);finish(null,'#73d1e9',4);
      dot(x,y,11,'#ffe792');text('θ',78*Math.cos(a/2),-78*Math.sin(a/2),33,'#73d1e9',400,'center',60,'Georgia',true);
      text('('+fmt(Math.cos(a),2)+' ; '+fmt(Math.sin(a),2)+')',Math.max(-288,Math.min(288,x)),y+(y>0?42:-42),36,'#f6f2e7',400,'center',237,'Georgia')
    },.91);
    caption(s.title,s.subtitle,'#f6f2e7','Georgia, serif')
  }
  function pixel(t){
    bg(grad(0,0,0,H,'#13162d','#473676','#f28464'));stars(t,83);
    const p=12;for(let i=0;i<W/p/6+1;i++){
      const x=i*6*p,y=H-p*(10+Math.floor(19*seed(i+8)));
      box(x,y,p*6,p*30,'#211b43');
      for(let r=0;r<7;r++)for(let k=1;k<=4;k++)if(seed(r*32+i*3+k)>.56)box(x+k*p,y+(2+r*3)*p,p,p*2,'#ffc55b');
    }
    const k=ease(t,.12,.95),cy=Math.round((Y+175-323*k)/p)*p;
    at(X,cy,0,1,()=>{
      const sprite=['.....A.....','....AAA....','...AAAAA...','...WWWWW...','..WWWWWWW..','..WWBBBWW..','..WBBCBBW..','..WWBBBWW..','..WWWWWWW..','.AWWWWWWWA.','.AAWWWWWAA.','AAAWWWWWAAA','AA.GGGGG.AA','A..GGGGG..A'];
      const pal={A:s.accent||'#fa614c',W:'#ffeaca',B:'#563e9e',C:'#9aebfc',G:'#3a2e68'};
      sprite.forEach((row,j)=>Array.from(row).forEach((a,i)=>{if(a!=='.')box((i-5.5)*24,(j-7)*24,24.8,24.8,pal[a])}));
      for(let i=-1;i<=1;i++){const h=(i===0?4:2)+Math.floor(seed(i+Math.floor(t*63))*5);box(i*24-12,168,24,h*p,'#ffab45');if(i===0)box(-10,168,20,h*6,'#fff9ca')}
    });
    for(let y=0;y<H;y+=7)box(0,y,W,2.3,'#04052330');
    text(s.title,X,headY,72,'#ffda63',900,'center',W*.87,'monospace');tape(s.subtitle,X,footY,Math.min(W*.83,779),92,'#16132b','#fff5e0')
  }
  function block(x,y,w,d,h,roof,l,r,stroke,windows=false){
    const u=w*.48,v=d*.48;
    poly([[x,y],[x+w,y+u],[x+w-d,y+u+v],[x-d,y+v]],roof,stroke,2);
    poly([[x-d,y+v],[x+w-d,y+u+v],[x+w-d,y+u+v+h],[x-d,y+v+h]],l,stroke,2);
    poly([[x+w,y+u],[x+w-d,y+u+v],[x+w-d,y+u+v+h],[x+w,y+u+h]],r,stroke,2);
    if(windows)for(let i=1;i<4;i++)for(let j=1;j<h/21;j++){
      let k=i*w/4,a=x-d+k,b=y+v+k*.48+j*21-6;
      poly([[a,b],[a+8,b+3.84],[a+8,b+12],[a,b+8]],stroke)
    }
  }
  function city(t){
    bg('#f9f8f2');const a=s.accent||'#449481',edge='#324c4b';
    center(()=>{
      for(let j=2;j>=0;j--)block(0,-144+j*18,344,344,14,'#f2f6ee','#c5dbd2','#e7eee1',edge);
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        let x=(i-j)*106,y=(i+j)*51-125,
          h=(57+178*seed(i+j*15+1))*ease(t,.04*(j*3+i),.35+.05*(j*3+i));
        if(h<1)continue;
        block(x,y-h,81,81,h,(i+j)%2?'#f5c65a':'#eef6f1',(i+j)%2?'#eebe6d':'#f3f6eb',(i+j)%2?'#e19155':a,edge,true);
        if(i===j)block(x,y-h,33,33,11,'#fafafa','#aac2b9','#c6ded0',edge);
      }
      const px=-250+510*t,py=149+.48*px;
      block(px,py,22,18,8,'#f6f9f2','#f7a95c','#f08d45',edge)
    });
    caption(s.title,s.subtitle,edge);
  }
  function backdrop(){if(!s.transparent){bg(paper);grid(50,'#514c3520');noise('#2d2720',.24)}}
  function chart(t,clipping){
    if(clipping)backdrop();else bg('#f9faf8');
    const values=s.values.length>1?s.values:(clipping?[2.1,2.6,2.3,3.8,3.2,s.value??4.4]:[1200,2500,9000,12500,27000,s.value??61000]),
      lo=Math.min(0,...values),hi=Math.max(0,...values),span=hi-lo||1,
      cursor=tick(t,.035,.86)*(values.length-1),i=Math.min(values.length-2,Math.floor(cursor)),
      current=mix(values[i],values[i+1],cursor-i),a=clipping?red:s.accent||'#111515',
      margin=W*.13,w=W-2*margin,h=H*(tall?.34:.42),y0=H*(tall?.7:.74),x0=margin;
    const pt=(idx,v)=>[x0+w*idx/(values.length-1),y0-h*(v-lo)/span],
      [xx,yy]=pt(cursor,current);
    for(let j=0;j<=4;j++){
      const yy=y0-h*j/4;
      path([[x0,yy],[W-margin,yy]],j?'#37362933':ink,j?1.3:3);
      text(fmt(lo+span*j/4),x0-12,yy,22,ink,500,'right',margin-30)
    }
    const stride=Math.max(1,Math.ceil(values.length/8));
    for(let j=0;j<values.length;j+=stride){
      const x=pt(j,values[j])[0];text(s.labels[j]??(s.values.length?String(j+1):['sty','lut','mar','kwi','maj','cze'][j]),x,y0+42,25,ink,550,'center',w*stride/values.length*.94)
    }
    const pts=values.slice(0,i+1).map((v,k)=>pt(k,v));pts.push([xx,yy]);
    if(!clipping)poly([[x0,y0],...pts,[xx,y0]],grad(0,y0-h,0,y0,'#3b998847','#3b998800'));
    path(pts,clipping?ink:a,clipping?7:6);dot(xx,yy,13,a,'#fff',4);
    text(s.title,x0,H*.115,51,ink,clipping?900:520,'left',w);
    if(clipping)tape(num(current,2),x0+w*.23,H*.233,w*.46,106,a,'#fff7e8',-.025);
    else text(num(current,s.values.length?2:0),x0,H*.23,Math.min(H*.111,149),a,850,'left',w);
    text(s.subtitle,X,footY,39,ink,600,'center',W*.8)
  }
  function route(t){
    bg('#e3e3dc');const blue=s.accent||'#287ace';
    center(()=>{
      at(0,0,.12,1,()=>{
        const points=[[-340,218],[-102,218],[-102,0],[112,0],[112,-202],[345,-202]];
        for(let i=-2;i<2;i++)for(let j=-2;j<2;j++){
          let xx=i*213+2,yy=j*210+44;
          old(()=>{c.translate(xx,yy);c.transform(1,0,-.22,.96,0,0);box(0,0,135,132,'#d1ddc8');
            for(let k=0;k<2;k++){const h=15+Math.floor(seed(i+j*4+k)*30);
              const x=10+64*k;box(x,13,52,105,'#b4b6af');
              old(()=>{shadow(5,6);box(x,13-h,52,105,'#fff')});
            }
            for(let k=0;k<3;k++)sphere(23+40*k,125,12,'#d4ef9e','#94be68','#5e8442')
          })
        }
        const u=tick(t,.07,.86)*5,j=Math.min(4,Math.floor(u)),end=points[j].map((n,i)=>mix(n,points[j+1][i],u-j));
        path(points,'#fff',53);path(points,'#a6c4e3',13);path([...points.slice(0,j+1),end],blue,17);
        dot(...points[0],18,'#fff',blue,6);dot(...end,26,blue,'#fff',7);
        at(...points[5],0,1,()=>{poly([[0,0],[-30,-52],[30,-52]],red);dot(0,-54,30,red);dot(0,-54,11,'white')})
      });
      tape(s.labels[0]||'Start',-252,313,204,67,'white',ink,-.04);
      tape(s.labels[1]||'Cel',242,-318,190,67,'white',ink,.04);
    },tall?1:.83);
    old(()=>{shadow(32,2,'#fff');caption(s.title,s.subtitle,'#142c43')});
  }
  function breakdown(t){
    bg(grad(0,0,W,H,'#121924','#242a32','#131721'));const a=s.accent||'#eca35b';
    const labels=['Szkło','Ekran','Rama','Płyta główna','Bateria','Obudowa'];
    const spread=ease(t,.05,.73);
    center(()=>{
      for(let i=5;i>=0;i--){
        const y=(i-2.5)*(10+97*spread),sx=-135,ww=350;
        const layer=['#b4e0f450',grad(-155,-59,155,62,'#a8b1dd','#854bf5','#f29886'),'#a8bac4','#255746','#222f3c','#586472'][i];
        at(sx,y,0,1,()=>{
          c.transform(.93,-.39,.54,.32,0,0);
          old(()=>{shadow(17,13,'#05060999');box(-ww/2,-110,ww,220,layer,'#bbcbe3',3,29)});
          if(i===1)text('09:41',-23,-28,53,'white',550);
          if(i===0){box(-160,-98,320,194,'#c3f2fa16','#fbfffb98',2,22);box(-67,-101,87,14,'#162331',null,0,9)}
          if(i===2)box(-155,-92,310,184,'#25343d','#b0b9c7',4,18);
          if(i===3){for(let x=-135;x<135;x+=69)for(let z=-69;z<68;z+=47)box(x,z,49,32,'#0f2430','#c0904f',3,4)}
          if(i===4){box(-137,-87,270,166,'#172422','#d8974a',4,12);text('Li-ion',0,0,39,'#eef1dc',500)}
          if(i===5)for(let k=0;k<3;k++)dot(-129+k*47,-62,17,'#141f29','#9cb3c3',3)
        });
        if(spread>.48)old(()=>{c.globalAlpha=ease(spread,.48,.95);
          const ly=(i-2.5)*118;
          path([[37,y-36],[97,ly],[150,ly]],'#b2ccdc',2);dot(37,y-36,5,a);
          text(String(i+1).padStart(2,'0'),166,ly-19,21,a,800,'left',223,'monospace');
          text(s.labels[i]||labels[i],166,ly+14,29,'#f5f6fa',600,'left',219)
        })
      }
    },.95);caption(s.title,s.subtitle,'#eef2f5')
  }
  function steps(t){
    bg('#090a0d');const white='#f4f4ef',n=5,step=145;
    center(()=>{
      for(let i=0;i<n;i++){
        const x=(i-2)*step,h=130+i*108;
        box(x-54,285-h,108,h,'#101216','#ced4dc',2);
        if(s.labels[i])text(s.labels[i],x,319,26,white,500,'center',135)
      }
      const d=tick(t,.06,.9)*4,i=Math.floor(d),u=d-i;
      const x=(d-2)*step,y=155-d*108-26-115*4*u*(1-u);
      dot(x,y,26,s.accent||white);
    });caption(s.title,s.subtitle,white)
  }
  function jump(t){
    bg(grad(0,0,0,H*.61,'#80c7ef','#e5f1ec'));const blue=s.accent||'#3a8bd9';
    dot(W*.82,H*.265,68,'#fbe295');clouds(W*.19+t*130,H*.27,.76,'white');clouds(W*.71+t*80,H*.39,.56,'#f0f5ed');
    oval(X-430,H*.91,W*.92,H*.36,'#91ca73');oval(W*.82,H*.89,W,H*.303,'#60a05c');
    center(()=>{
      for(let i=0;i<5;i++){
        const u=tick(t,.12+i*.045,.66+i*.045),height=4*u*(1-u),
          k=i===2?1:.65+(i%2)*.12,x=(i-2)*160,y=224+(i===2?27:0);
        oval(x,y,67*k*(1-height*.48),14,'#12291e40');
        at(x,y-27-(225+60*k)*height,0,k,()=>{
          const col=[blue,'#f5a94a','#ff6654','#9b69d2','#f4c648'][i];
          for(const sign of [-1,1]){
            path([[0,-83],[sign*25,-42-height*14],[sign*29,0]],ink,12);
            box(sign*32-23,-8,46,19,col,ink,5,10);
            path([[0,-138],[sign*49,-106-58*height],[sign*74,-78-126*height]],ink,10);
          }
          box(-25,-159,50,88,col,ink,7,18);
          dot(0,-183,48,'#fefbee',ink,8);
          dot(-15,-187,4,ink);dot(15,-187,4,ink);q(-12,-168,0,-161,12,-168,ink,4)
        })
      }
    },.98);caption(s.title,s.subtitle,'#162938')
  }
  function earth(t){
    bg(grad(0,0,0,H,'#091425','#25324f','#090e1c'));stars(t,139);
    center(()=>{
      sphere(0,0,351,'#adc4e4','#338a9e','#12385a');
      for(const [r,hi,lo] of [[327,'#f2a95e','#9c4225'],[249,'#ffc875','#db5527'],[150,'#ffe186','#ee8743'],[76,'#fffdd4','#ffb947']]){
        dot(0,0,r,grad(-r,-r,r,r,hi,lo),'#753823',3);dot(0,0,r,pattern('dot','#70344216',11))
      }
      box(-20,-352,40,704,'#233047','#ffe7c6',4);
      const y=-343*Math.cos(pi*tick(t,.06,.92));
      at(0,y,Math.min(1,t*2)*pi,1,()=>{
        box(-11,-9,22,34,s.accent||'#63a9ed','#cbdced',2,7);
        for(const d of [-1,1]){path([[d*10,-4],[d*15,12]],'white',5);path([[d*6,23],[d*8,39]],'white',5)}
        sphere(0,-18,15,'#f6f9ff','#c8d0cc','#7991a7');oval(1,-19,10,8,'#284257')
      });
      for(let i=0;i<4;i++){
        const a=i*pi/2+.78;
        at(0,0,a,1,()=>arrow(402,0,360,0,'#f9cd91',5));
      }
    },.9);caption(s.title,s.subtitle,'#fff2d9')
  }
  function cup(x,y,k,t,accent=red){
    at(x,y,0,k,()=>{
      const pts=[[-78,-88],[78,-88],[59,114],[-59,114]];
      old(()=>{shadow(7,8);poly(pts,'#fff8e6',ink,6)});
      poly([[-66,-23],[69,-23],[61,55],[-59,55]],accent,ink,5);
      poly([[-66,-23],[69,-23],[61,55],[-59,55]],pattern('dot','#49251877',8));
      box(-90,-110,180,28,'#e7dec6',ink,6,4);box(-74,-133,148,22,'#fffce9',ink,5,5);
      oval(0,16,23,14,ink,null,0,-.57);q(-15,26,1,11,15,7,'#fffad9',3);
      for(let i=-1;i<=1;i++)path(Array.from({length:16},(_,j)=>[i*25+5*Math.sin(j*.43+t*12+i),-144-j*4]),ink,4)
    })
  }
  function paperTitle(){text(s.title.toUpperCase(),X,headY,wide?65:54,ink,900,'center',W*.86)}
  function paperSub(){text(s.subtitle,X,footY,wide?45:39,ink,650,'center',W*.82)}
  function counter(t){
    backdrop();const v=s.value??22;
    const unit=s.unit??'zł',val=fmt(v*ease(t,.04,.78),2)+' '+unit;
    const k=stamp(t,.04);
    if(!s.transparent)paperTitle();
    if(tall){cup(X,Y-220,1.24*k,t,'#e8a020');tape(val,X,Y+150,792,214,'#fffdf2',ink,-.022)}
    else{
      cup(W*.235,Y+47,1.41*k,t,'#d9a530');
      tape(val,W*.62,Y,Math.min(W*.52,930),Math.min(W*.185,248),'#fffdf2',ink,-.022)
    }
    if(t>.25)at(X,footY,0,stamp(t,.25),()=>tape(s.subtitle,0,0,Math.min(801,W*.77),81,red,'#fff',.014));
  }
  function world(t){
    backdrop();paperTitle();
    const continents=[
      [[-168,66],[-148,70],[-135,59],[-125,52],[-123,38],[-118,30],[-106,22],[-83,9],[-79,16],[-91,23],[-81,26],[-72,42],[-51,50],[-62,57],[-82,58],[-77,70],[-104,72],[-115,70],[-135,73]],
      [[-79,9],[-74,12],[-56,6],[-50,0],[-35,-6],[-44,-24],[-56,-37],[-67,-54],[-76,-49],[-70,-23],[-81,-6]],
      [[-52,60],[-42,65],[-20,76],[-25,82],[-56,84],[-73,79]],
      [[-17,15],[-14,29],[-4,36],[10,36],[22,32],[32,31],[40,13],[52,11],[42,-3],[37,-16],[29,-33],[18,-35],[11,-14],[8,3],[0,5],[-10,4]],
      [[-10,36],[-7,44],[1,45],[8,52],[20,55],[15,64],[29,71],[33,62],[54,69],[74,72],[105,74],[133,71],[165,69],[175,63],[164,56],[144,59],[142,51],[129,43],[124,34],[116,23],[108,10],[103,4],[99,10],[96,18],[91,22],[85,19],[77,7],[70,22],[59,26],[50,14],[40,19],[35,32],[25,37],[13,42],[8,41],[3,37]],
      [[112,-22],[129,-14],[137,-15],[142,-11],[153,-26],[150,-36],[140,-38],[131,-32],[114,-34]],
      [[46,-13],[51,-17],[46,-26],[44,-24]],[[130,32],[140,42],[144,42],[139,35]],
      [[105,-6],[116,-7],[128,-9],[118,-9]],[[172,-34],[176,-40],[171,-46],[167,-44]]
    ];
    const m=wide?Math.min(4.4,W/390):W/390,point=([lng,lat])=>[X+m*lng,Y+m*(16-lat)];
    for(const points of continents){const pts=points.map(point);poly(pts,navy,ink,1.5);poly(pts,pattern('dot','#0a1d3877',6))}
    const xy=s.values.length?s.values:[-46,-19,19,52],start=point(xy.slice(0,2)),end=point(xy.slice(2,4)),u=ease(t,.13,.88);
    const arc=x=>[mix(start[0],end[0],x),mix(start[1],end[1],x)-Math.min(154,Math.abs(start[0]-end[0])*.4)*4*x*(1-x)];
    path(Array.from({length:51},(_,i)=>arc(u*i/50)),'#fff5dc',13);
    path(Array.from({length:51},(_,i)=>arc(u*i/50)),red,7);
    dot(...start,14,red,'#fff',5);arrow(...arc(Math.max(0,u-.05)),...arc(u),red,9);
    if(t>.42)dot(...end,14*ease(t,.42,.64),red,'#fff',5);
    for(let i=0;i<2;i++){
      const [x,y]=i?end:start,side=x>X?1:-1,yy=tall?Y+(i?-242:242):y<Y?y+74:y-74;
      const lx=Math.min(W-160,Math.max(160,x+side*190));
      path([[x,y],[lx,yy]],'#fff7de',3);tape(s.labels[i]||['Plantacja','Palarnia'][i],lx,yy,259,63,'#fffaf0',ink,i?.03:-.036)
    }
    if(s.subtitle)tape(s.subtitle,X,footY,Math.min(W*.82,1102),80,ink,'#fff');
  }
  function stack(t){
    backdrop();if(!s.transparent){paperTitle();paperSub()}
    const arr=s.labels.length?s.labels.slice(0,5):['PŁACE','ENERGIA','TRANSPORT'],gap=Math.min(152,H*.605/arr.length),w=Math.min(W*.76,774);
    arr.forEach((v,i)=>{
      const y=Y+(i-(arr.length-1)/2)*gap;
      at(X,y,i%2?.021:-.026,stamp(t,.045+i*.58/arr.length),()=>{
        strip(0,0,w,gap*.86,'#fffdf0');
        text(v,-w*.09,0,gap*.49,ink,900,'center',w*.73);
        const d=Number(s.values[i])<0?-1:1;
        arrow(w*.398,22*d,w*.398,-22*d,red,12)
      })
    })
  }
  function reveal(t){
    backdrop();paperTitle();paperSub();
    const value=fmt((s.value??7)*ease(t,.17,.78),2)+(s.unit??'%');
    const edge=(1-ease(t,.04,.56))*W*.89+W*.07;
    const pts=Array.from({length:49},(_,i)=>[edge+seed(i)*29,H*.19+H*.61*i/48]);
    old(()=>{poly([...pts,[W*.96,H*.8],[W*.96,H*.19]],red);c.clip();bg(pattern('dot','#79211055',10));text(value,X,Y,Math.min(324,W*.25),'#fffdf0',900,'center',W*.75,'monospace')});
    old(()=>{shadow(11,4);path(pts,'#fffeeb',14)});
    if(t<.45)at(edge-100,Y,.07,1-ease(t,.03,.45),()=>cup(0,0,1.4,t,'#f3ba45'))
  }
  function cost(t){
    backdrop();paperTitle();paperSub();
    const v=s.values.length?s.values:[35,24,18,16,7],sum=v.reduce((a,b)=>a+b,0),
      labels=s.labels.length?s.labels:['Obsługa','Lokal','Dodatki','Podatki','Ziarno'],
      palette=['#193851','#345a70','#578197','#94a9ad','#f0b544','#ce7944','#85874f','#966f83'],
      bh=H*.55,bw=Math.min(W*.16,236),base=Y+bh/2;
    let sumH=0;
    v.forEach((amount,i)=>{
      const h=bh*amount/sum,k=ease(t,.03+i*.56/v.length,.25+i*.56/v.length),
        yy=base-sumH,sign=i%2?-1:1;
      if(h>0&&k>0){
        box(X-bw/2,yy-h*k,bw,h*k,i===v.length-1?red:palette[i],ink,3);
        box(X-bw/2,yy-h*k,bw,h*k,pattern('dot','#1c151733',7));
      }
      if(k>.1)old(()=>{c.globalAlpha=k;
        const tx=X+sign*(bw*.5+88),ty=base-(i+.5)*bh/v.length,mx=X+sign*(bw*.5+31),max=W/2-bw/2-116-W*.035,
          align=sign>0?'left':'right',size=Math.min(56,bh/v.length*.67);
        path([[X+sign*bw*.5,yy-h*.5],[mx,yy-h*.5],[tx-sign*12,ty]],ink,2.8);
        text(fmt(100*amount/sum,1)+'%',tx,ty-size*.34,size,ink,900,align,max);
        text(labels[i]||'Składnik '+(i+1),tx,ty+size*.48,size*.57,ink,700,align,max)
      });
      sumH+=h;
    })
  }
  function versus(t){
    backdrop();paperTitle();paperSub();
    const values=s.values.length?s.values:[2,s.value??22],top=Math.max(...values,1);
    const floor=Y+H*.18;
    path([[W*.11,floor],[W*.89,floor]],ink,3);
    values.forEach((v,i)=>{
      const x=W*(i?.714:.286),p=stamp(t,.05+i*.27),k=Math.sqrt(Math.max(0,v)/top)*Math.min(1.44,W/850)*p;
      cup(x,floor-114*k,k,t,i?red:'#e7ac38');
      const label=(s.labels[i]||['W domu','W kawiarni'][i])+'  '+fmt(v,2)+' '+(s.unit??'zł');
      if(p>.05)tape(label,x,floor+63,Math.min(W*.37,505),74,i?red:ink,'#fff',i?.02:-.021)
    });
    if(t>.56&&values[0]>0)at(X,Y-.15*H,-.095,stamp(t,.56),()=>text('×'+fmt(values[1]/values[0],2),0,0,86,red,900,'center',W*.2))
  }
  function kinetic(t){
    backdrop();
    const lines=s.labels.length?s.labels.slice(0,5):[s.title,s.subtitle],gap=Math.min(164,H*.65/lines.length);
    lines.forEach((line,i)=>{
      const y=Y+(i-(lines.length-1)/2)*gap,p=ease(t,.01+i*.49/lines.length,.27+i*.49/lines.length);
      const last=i===lines.length-1;
      at(X+(1-p)*W*.3,y,(i%2?-.01:.01)*(1-p),p,()=>{
        if(last)box(-W*.4,7,W*.8*ease(t,.68,.95),gap*.34,red);
        text(line.toUpperCase(),0,0,gap*.68,ink,900,'center',W*.86)
      })
    })
  }
  const scenes={'cut-paper':garden,crosshatch:etching,riso,sketchbook:sketch,math,pixel,isometric:city,
    graph:t=>chart(t,false),'map-route':route,breakdown,'minimalistic-graphics':steps,'stick-figure':jump,'zach-d-films':earth,
    A01:counter,A02:t=>chart(t,true),A03:world,A04:stack,A05:reveal,A06:cost,A07:versus,A08:kinetic};
  function draw(seconds){
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
    c.setTransform(scale,0,0,scale,0,0);c.lineCap='round';c.lineJoin='round';
    const t=tick(seconds/s.duration),step=/^A0/.test(s.id)?8:s.id==='cut-paper'?12:0;
    const u=step&&t<1?Math.floor(seconds*step+1e-7)/(s.duration*step):t;
    old(()=>scenes[s.id](tick(u)));
  }
  let ticket=0;const origin=performance.now();
  const loop=now=>{draw(((now-origin)/1000)%s.duration);ticket=requestAnimationFrame(loop)};
  window.seek=t=>{cancelAnimationFrame(ticket);draw(Math.max(0,Math.min(s.duration,Number(t)||0)));return cv};
  draw(0);ticket=requestAnimationFrame(loop)
}
