import {useState,ReactNode} from 'react';
import {View,Text,Alert} from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import {useTranslation} from 'react-i18next';
import {useStore,value,ICON,Tx} from './store';
import {money} from './kit';
import {buckets,months,ideas} from './analyticsData';
import {Donut,Area,Bars,Gauge} from './charts';
import {space,radius,palette,good,warn,bad} from './theme';
import {UI} from '../App';

export default function Analytics({ui}:{ui:UI}){
 const {c,row,text,Chip}=ui;const {t}=useTranslation();
 const {tx,base,rates,budget,lang,set}=useStore();
 const [range,setRange]=useState<'week'|'month'|'year'>('month');
 const [cat,setCat]=useState<string>();
 const ar=lang==='ar',L=(a:string,e:string)=>ar?a:e;
 const val=(x:Tx)=>value(x,base,rates);
 const fmt=(n:number)=>money(n,base);
 const flip=<T,>(v:T[])=>ar?[...v].reverse():v;
 const [n,days]=range==='week'?[7,1]:range==='month'?[30,1]:[12,365/12];
 const b=buckets(tx,n,days,val);
 const totals:Record<string,number>={};
 b.inRange.filter(x=>x.type==='expense').forEach(x=>{totals[x.cat]=(totals[x.cat]??0)+val(x)});
 const cats=Object.entries(totals).sort((a,z)=>z[1]-a[1]);
 const spent=cats.reduce((a,x)=>a+x[1],0);
 const m=months(tx,val),cur=m[5].expense,prev=m[4].expense;
 const now=new Date(),day=now.getDate(),len=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
 const used=budget?cur/budget:0,speed=used/(day/len);
 const smart=ideas(tx,val);
 const pdf=async()=>{try{
  const rows=cats.map(([k,v])=>`<tr><td>${t(k)}</td><td>${fmt(v)}</td></tr>`).join('');
  const {uri}=await Print.printToFileAsync({html:`<html dir="${ar?'rtl':'ltr'}"><meta charset="utf-8"><body style="font-family:sans-serif"><h1>MR Masroof</h1><p>${L('المصروف','Expenses')}: ${fmt(spent)}</p><table border="1" cellpadding="8">${rows}</table></body></html>`});
  await Sharing.shareAsync(uri,{mimeType:'application/pdf'});
 }catch{Alert.alert(L('تعذر التصدير','Export failed'))}};
 return <>
  <View style={row}>{(['week','month','year'] as const).map(k=><Chip key={k} on={range===k} press={()=>{setRange(k);setCat(undefined)}}
   label={k==='week'?L('أسبوع','Week'):k==='month'?L('30 يوماً','30 days'):L('سنة','Year')}/>)}</View>
  <Card ui={ui} title={L('المصروف حسب الفئة','Spending by category')}>
   <Donut data={cats} selected={cat} onSelect={k=>setCat(cat===k?undefined:k)}/>
   <Text style={[text,{textAlign:'center'}]}>{fmt(cat?totals[cat]??0:spent)}</Text>
   <View style={[row,{flexWrap:'wrap'}]}>{cats.map(([k,v],i)=><Text key={k} onPress={()=>setCat(cat===k?undefined:k)} style={[text,{color:palette[i%6]}]}>{t(k)}: {fmt(v)} ({Math.round(v/spent*100)}%)</Text>)}</View>
   {cat&&b.inRange.filter(x=>x.type==='expense'&&x.cat===cat).map(x=><Text key={x.id} style={text}>{new Date(x.date).toLocaleDateString('en-GB')}: {fmt(val(x))} {x.note}</Text>)}
  </Card>
  <Card ui={ui} title={L('التدفق النقدي (أحمر: مصروف، أخضر: دخل)','Cash flow (red: spent, green: income)')}><Text style={text}>{L('أعلى قيمة','Peak')}: {fmt(Math.max(0,...b.income,...b.expense))}</Text><Area income={flip(b.income)} expense={flip(b.expense)}/></Card>
  <Card ui={ui} title={L('مقارنة 6 أشهر','Last 6 months')}><Bars data={flip(m)}/>
   <View style={{flexDirection:'row',direction:'ltr'}}>{flip(m).map(x=><Text key={x.label} style={[text,{flex:1,textAlign:'center'}]}>{x.label}</Text>)}</View>
   {m.filter(x=>x.income||x.expense).map(x=><Text key={'v'+x.label} style={[text,{fontSize:12}]}>{L('شهر','Month')} {x.label}: {L('دخل','in')} {fmt(x.income)}، {L('مصروف','out')} {fmt(x.expense)}</Text>)}
   {prev>0&&<Text style={text}>{L('التغير عن الشهر الماضي','Change from last month')}: {Math.round((cur-prev)/prev*100)}%</Text>}</Card>
  {budget>0&&<Card ui={ui} title={L('صحة الميزانية','Budget health')}><Gauge p={used} color={speed<=1?good:speed<=1.25?warn:bad}/>
   <Text style={[text,{textAlign:'center'}]}>{fmt(cur)} {L('من','of')} {fmt(budget)}</Text>
   <Text style={[text,{textAlign:'center'}]}>{Math.round(used*100)}% · {L('سرعة الصرف','Burn rate')} {speed.toFixed(1)}×</Text></Card>}
  <Card ui={ui} title={L('أفكار ذكية','Smart ideas')}>
   <Text style={text}>{L('توقع نهاية الشهر','Month-end forecast')}: {fmt(cur/day*len)}</Text>
   <Text style={text}>{L('أيام متتالية بلا صرف','No-spend streak')}: {smart.streak}</Text>
   {cats[0]&&<Text style={text}>{L(`تقليل ${t(cats[0][0])} 10% يوفر سنوياً نحو`,`Cutting ${t(cats[0][0])} by 10% saves about, per year,`)} {fmt(cats[0][1]*.1*365/(n*days))}</Text>}
   {smart.unusual.map(x=><Text key={x.id} style={[text,{color:bad}]}>{L('صرف غير معتاد','Unusual spend')}: {t(x.cat)} {fmt(val(x))}</Text>)}
   {smart.repeat&&<Chip on label={`${L('كرر','Repeat')}: ${t(smart.repeat.cat)} ${money(smart.repeat.amount,smart.repeat.cur)}`}
    press={()=>{const r=smart.repeat!;set({tx:[{...r,id:String(Date.now()),date:Date.now(),usd:r.amount/rates[r.cur]},...tx]})}}/>}
  </Card>
  <Chip label={L('تصدير تقرير PDF','Export PDF report')} press={pdf}/>
 </>
}
function Card({ui,title,children}:{ui:UI;title:string;children:ReactNode}){
 return <View style={{backgroundColor:ui.c.card,borderRadius:radius.l,padding:space.l,gap:space.s}}><Text style={[ui.text,{fontSize:17}]}>{title}</Text>{children}</View>}
