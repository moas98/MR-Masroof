import {Tx} from './store';
export type Val=(x:Tx)=>number;
const DAY=864e5;
export function buckets(tx:Tx[],n:number,days:number,val:Val){
 const end=new Date().setHours(24,0,0,0),start=end-n*days*DAY;
 const income=Array<number>(n).fill(0),expense=Array<number>(n).fill(0);
 const inRange=tx.filter(x=>x.date>=start&&x.date<end);
 inRange.forEach(x=>{(x.type==='income'?income:expense)[Math.floor((x.date-start)/(days*DAY))]+=val(x)});
 return {income,expense,inRange};
}
export function months(tx:Tx[],val:Val){
 const now=new Date();
 return Array.from({length:6},(_,i)=>{
  const m=new Date(now.getFullYear(),now.getMonth()-5+i,1);
  const list=tx.filter(x=>{const d=new Date(x.date);return d.getMonth()===m.getMonth()&&d.getFullYear()===m.getFullYear()});
  const sum=(k:Tx['type'])=>list.filter(x=>x.type===k).reduce((a,x)=>a+val(x),0);
  return {label:String(m.getMonth()+1),income:sum('income'),expense:sum('expense')};
 });
}
export function ideas(tx:Tx[],val:Val){
 const out=tx.filter(x=>x.type==='expense');
 const median=(cat:string)=>{const v=out.filter(x=>x.cat===cat).map(val).sort((a,b)=>a-b);return v.length<4?Infinity:v[Math.floor(v.length/2)]};
 const unusual=out.filter(x=>x.date>Date.now()-30*DAY&&val(x)>2.5*median(x.cat));
 const first=Math.min(...tx.map(x=>x.date));
 const spentDays=new Set(out.map(x=>new Date(x.date).toDateString()));
 let streak=0;const d=new Date();
 while(tx.length&&d.getTime()>=new Date(first).setHours(0,0,0,0)&&!spentDays.has(d.toDateString())){streak++;d.setDate(d.getDate()-1)}
 const count=new Map<string,{n:number;x:Tx}>();
 out.forEach(x=>{const k=`${x.cat}|${x.amount}|${x.cur}`;count.set(k,{n:(count.get(k)?.n??0)+1,x})});
 const repeat=[...count.values()].sort((a,b)=>b.n-a.n)[0];
 return {unusual,streak,repeat:repeat&&repeat.n>1?repeat.x:undefined};
}
