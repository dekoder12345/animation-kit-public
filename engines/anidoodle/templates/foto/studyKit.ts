import {Gfx,type Ctx,type Env,type P,type Medium} from './core';
import {letter,G} from './drafting';
export const INK='#18324C', RED='#B64E37', GREEN='#306F59', PAPER='#FCF9EF';
export const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export const rev=(t:number,a:number,d=.8)=>clamp((t-a)/d);
export const arc=(x:number,y:number,rx:number,ry=rx,a=0,b=Math.PI*2,n=70):P[]=>Array.from({length:n+1},(_,i)=>[x+Math.cos(a+(b-a)*i/n)*rx,y+Math.sin(a+(b-a)*i/n)*ry] as P);
export const bez=(a:P,b:P,c:P,d:P,n=60):P[]=>Array.from({length:n+1},(_,i)=>{const u=i/n,v=1-u;return[v*v*v*a[0]+3*v*v*u*b[0]+3*v*u*u*c[0]+u*u*u*d[0],v*v*v*a[1]+3*v*v*u*b[1]+3*v*u*u*c[1]+u*u*u*d[1]] as P;});
for(const [ch,base] of [['Ó','O'],['Ś','S'],['Ć','C'],['Ń','N'],['Ź','Z']] as const)G[ch]={...G[base],c:[...(G[base].c??[]),[[1.5,-.6],[2.7,-1.7]]]};
G['Ł']={...G.L,l:[...(G.L.l??[]),[[.1,4.2],[3.5,2.1]]]};G['Ż']={...G.Z,c:[...(G.Z.c??[]),[[1.9,-1.1],[2.1,-.9]]]};
G['Ę']={...G.E,c:[...(G.E.c??[]),[[3.2,5.9],[2.7,6.8],[3.4,7.2]]]};G['Ą']={...G.A,c:[...(G.A.c??[]),[[3.5,5.9],[3,6.8],[3.7,7.2]]]};
const MED:Medium={nib:1,taper:.15,pressure:.12,retrace:false,wobble:.5,rough:.24};
export function kit(ctx:Ctx,env:Env,t:number){
 ctx.setTransform(env.scale,0,0,env.scale,0,0);ctx.fillStyle=PAPER;ctx.fillRect(0,0,1920,1080);
 const g=new Gfx(ctx,env,0,MED);g.paper('paper',.06);
 const sharp=(p:P[]):P[]=>p.length>8?p:p.flatMap((b,i)=>{if(!i)return[b];const a=p[i-1],n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8));return Array.from({length:n},(_,k)=>[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n] as P);});
 const pen=(p:P[],seed:number,start=0,duration=.8,w=3,color=INK,opacity=.96)=>g.pen(sharp(p),{seed,w,color,opacity,progress:rev(t,start,duration),wobble:.35,boil:0,taper:.5,retrace:false});
 const text=(s:string,x:number,y:number,cap:number,seed:number,start=-1,duration=.9,color=INK,align:'left'|'center'|'right'='left')=>letter(g,s,x,y,{cap,color,seed,w:Math.max(1.7,cap*.063),progress:start<0?1:rev(t,start,duration),align});
 const arrow=(p:P[],seed:number,start=0,duration=.8,color=INK,w=3)=>{pen(p,seed,start,duration,w,color);const a=p[p.length-2],z=p[p.length-1],th=Math.atan2(z[1]-a[1],z[0]-a[0]),r=20;pen([[z[0]-Math.cos(th-.5)*r,z[1]-Math.sin(th-.5)*r],z,[z[0]-Math.cos(th+.5)*r,z[1]-Math.sin(th+.5)*r]],seed+1,start+duration-.15,.23,w,color);};
 const point=(p:P[],u:number)=>{const s=clamp(u)*(p.length-1),i=Math.min(p.length-2,Math.floor(s)),v=s-i;return[p[i][0]+(p[i+1][0]-p[i][0])*v,p[i][1]+(p[i+1][1]-p[i][1])*v] as P;};
 return {g,pen,text,arrow,point};
}
