export const CURVES=Object.freeze({linear:Object.freeze([0,0,1,1]),'ease-in':Object.freeze([.42,0,1,1]),'ease-out':Object.freeze([0,0,.58,1]),'ease-in-out':Object.freeze([.42,0,.58,1])});
export const DEFAULT=Object.freeze({curve:'linear',progress:0,duration:1200});
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
function component(t,a,b){const u=1-t;return 3*u*u*t*a+3*u*t*t*b+t*t*t}
export function normalize(raw={}){
 const r=raw&&typeof raw==='object'?raw:{};
 return {curve:Object.hasOwn(CURVES,r.curve)?r.curve:DEFAULT.curve,progress:typeof r.progress==='number'&&Number.isFinite(r.progress)?clamp(r.progress,0,100):DEFAULT.progress,duration:typeof r.duration==='number'&&Number.isFinite(r.duration)?clamp(Math.round(r.duration/100)*100,300,3000):DEFAULT.duration}
}
export function easing(curve,input){
 const a=CURVES[Object.hasOwn(CURVES,curve)?curve:DEFAULT.curve],x=clamp(typeof input==='number'&&Number.isFinite(input)?input:0,0,1);
 if(x===0||x===1||curve==='linear')return x;
 let low=0,high=1;
 for(let i=0;i<32;i++){const mid=(low+high)/2;if(component(mid,a[0],a[2])<x)low=mid;else high=mid}
 return clamp(component((low+high)/2,a[1],a[3]),0,1);
}
export function graph(curve){return Array.from({length:41},(_,i)=>{const x=i/40,y=easing(curve,x);return [Math.round((40+320*x)*100)/100,Math.round((280-240*y)*100)/100]})}
export function timedProgress(initial,elapsed,duration){const start=normalize({progress:initial,duration});return clamp(start.progress+Math.max(0,Number.isFinite(elapsed)?elapsed:0)/start.duration*100,0,100)}
