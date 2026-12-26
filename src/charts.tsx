import Svg,{Path,Rect,G} from 'react-native-svg';
import {palette,good,bad} from './theme';

export function Donut({data,selected,onSelect}:{data:[string,number][];selected?:string;onSelect:(k:string)=>void}){
 const total=data.reduce((a,d)=>a+d[1],0);let at=0;
 const p=(a:number,r:number)=>`${100+r*Math.sin(a)} ${100-r*Math.cos(a)}`;
 return <Svg width="100%" height={200} viewBox="0 0 200 200">{data.map(([k,v],i)=>{
  const a=at,b=a+Math.min(v/total*2*Math.PI,6.282);at=b;const big=b-a>Math.PI?1:0,o=selected===k?98:90;
  return <Path key={k} onPress={()=>onSelect(k)} fill={palette[i%6]} opacity={selected&&selected!==k?.35:1}
   d={`M${p(a,o)}A${o} ${o} 0 ${big} 1 ${p(b,o)}L${p(b,60)}A60 60 0 ${big} 0 ${p(a,60)}Z`}/>})}</Svg>
}
export function Area({income,expense}:{income:number[];expense:number[]}){
 const max=Math.max(1,...income,...expense);
 const line=(v:number[])=>v.map((y,i)=>{const x=i*300/(v.length-1),h=95-y/max*90;
  if(!i)return `M${x} ${h}`;const px=(i-1)*300/(v.length-1),ph=95-v[i-1]/max*90,mid=(px+x)/2;
  return `C${mid} ${ph} ${mid} ${h} ${x} ${h}`}).join('');
 return <Svg width="100%" height={130} viewBox="0 0 300 100" preserveAspectRatio="none">
  <Path d={line(expense)+'L300 100L0 100Z'} fill={bad} opacity={.18}/>
  <Path d={line(expense)} stroke={bad} strokeWidth={2} fill="none"/>
  <Path d={line(income)} stroke={good} strokeWidth={2} fill="none"/></Svg>
}
export function Bars({data}:{data:{income:number;expense:number}[]}){
 const max=Math.max(1,...data.flatMap(d=>[d.income,d.expense]));
 return <Svg width="100%" height={130} viewBox="0 0 300 100" preserveAspectRatio="none">{data.map((d,i)=><G key={i}>
  {[d.income,d.expense].map((v,j)=><Rect key={j} x={i*50+9+j*17} y={100-v/max*96} width={15} height={v/max*96} rx={3} fill={j?bad:good}/>)}</G>)}</Svg>
}
export function Gauge({p,color}:{p:number;color:string}){
 const arc='M20 100A80 80 0 0 1 180 100',len=Math.PI*80;
 return <Svg width="100%" height={120} viewBox="0 0 200 110">
  <Path d={arc} stroke="#8884" strokeWidth={16} fill="none"/>
  <Path d={arc} stroke={color} strokeWidth={16} fill="none" strokeDasharray={[Math.min(p,1)*len,len]}/></Svg>
}
