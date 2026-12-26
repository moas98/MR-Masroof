import {useState} from 'react';
import {View,Text,TextInput} from 'react-native';
import {useStore,value} from './store';
import Bills from './Bills';
import MoneyInput from './MoneyInput';
import {Card,Press,money,toNum} from './kit';
import type {UI} from '../App';

export default function Ideas({ui}:{ui:UI}){
 const {c,row,text,Chip}=ui;
 const {tx,base,rates,lang,wishes,saved,hourly,set}=useStore();
 const L=(a:string,e:string)=>lang==='ar'?a:e;
 const [name,setName]=useState('');const [price,setPrice]=useState('');const [form,setForm]=useState(0);
 const now=new Date(),len=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
 const heat=Array.from({length:len},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth(),i+1).toDateString();
  return tx.filter(x=>x.type==='expense'&&new Date(x.date).toDateString()===d).reduce((a,x)=>a+value(x,base,rates),0)});
 const max=Math.max(1,...heat);
 const input=ui.field;
 const drop=(id:string)=>wishes.filter(w=>w.id!==id);
 return <>
  <Bills ui={ui}/>
  <Card ui={ui}><Text style={text}>{L('قاعدة 48 ساعة: فكّر قبل ما تشتري','48-hour rule: wait before you buy')}</Text>
   <Text style={[text,{color:'#2E9E6B'}]}>{L('وفّرت','Saved')}: {money(saved*rates[base],base)}</Text>
   <TextInput value={name} onChangeText={setName} placeholder={L('شنو تريد تشتري؟','What do you want?')} placeholderTextColor={c.mute} style={input}/>
   <MoneyInput key={form} ui={ui} cur={base} initial="" onChange={setPrice} placeholder={L('السعر','Price')}/>
   <Chip on label={L('خليها بالانتظار','Add to waiting list')} press={()=>{if(!name||!(toNum(price)>0))return;
    set({wishes:[...wishes,{id:String(Date.now()),name,usd:toNum(price)/rates[base],date:Date.now()}]});setName('');setPrice('');setForm(form+1)}}/></Card>
  {wishes.map(w=>{const left=Math.ceil(48-(Date.now()-w.date)/36e5);return <Card ui={ui} key={w.id}>
   <Text style={text}>{w.name}: {money(w.usd*rates[base],base)}</Text>
   <View style={row}><Chip on label={L('هونت ','Skip it ')} press={()=>set({wishes:drop(w.id),saved:saved+w.usd})}/>
    {left>0?<Text style={[text,{color:c.mute}]}>{left} {L('ساعة باقية','hours left')}</Text>:
    <Chip label={L('اشتريتها','Bought it')} press={()=>set({wishes:drop(w.id),tx:[{id:String(Date.now()),type:'expense',cat:'shopping',note:w.name,amount:w.usd*rates[base],cur:base,usd:w.usd,date:Date.now()},...tx]})}/>}</View></Card>})}
  <Card ui={ui} i={1}><Text style={text}>{L('خريطة صرف الشهر','Month heatmap')}</Text>
   <Text style={[text,{color:c.mute}]}>{L('أعلى يوم','Highest day')}: {money(Math.max(0,...heat),base)}</Text>
   <View style={[row,{flexWrap:'wrap',gap:4}]}>{heat.map((v,i)=><View key={i} style={{width:'12%',aspectRatio:1,borderRadius:8,justifyContent:'center',alignItems:'center',backgroundColor:v?`rgba(208,87,79,${.25+.75*v/max})`:c.line}}><Text style={[text,{fontSize:11}]}>{i+1}</Text></View>)}</View></Card>
  <Card ui={ui} i={2}><Text style={text}>{L('كم تاخذ بالساعة؟ حتى نحسب كل صرفية بساعات شغلك','Your hourly pay, to price expenses in work hours')}</Text>
   <MoneyInput key={base} ui={ui} cur={base} initial={hourly?String(Math.round(hourly*rates[base]*100)/100):''} onChange={v=>set({hourly:toNum(v)/rates[base]})}/></Card>
 </>
}
