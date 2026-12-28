import {useState} from 'react';
import {View,Text,TextInput,Switch,Alert} from 'react-native';
import {useStore} from './store';
import {Card,money,toNum} from './kit';
import RowActions,{confirmDelete} from './RowActions';
import MoneyInput from './MoneyInput';
import {allow,monthKey} from './notify';
import type {UI} from '../App';
export default function Bills({ui}:{ui:UI}){
 const {c,row,text,field,Chip}=ui;
 const {bills,tx,base,rates,lang,notify,set}=useStore();
 const L=(a:string,e:string)=>lang==='ar'?a:e;
 const [name,setName]=useState('');const [amount,setAmount]=useState('');const [day,setDay]=useState('');const [form,setForm]=useState(0);const [editId,setEditId]=useState('');
 const reset=()=>{setEditId('');setName('');setAmount('');setDay('');setForm(form+1)};
 const edit=(b:(typeof bills)[number])=>{setEditId(b.id);setName(b.name);setDay(String(b.day));setAmount(String(Math.round(b.usd*rates[base]*100)/100));setForm(form+1)};
 const add=()=>{const d=Math.floor(toNum(day));
  if(!name||!(toNum(amount)>0)||d<1||d>31)return Alert.alert(L('اكتب الاسم والمبلغ ويوم من 1 إلى 31','Enter a name, amount and a day from 1 to 31'));
  const item={name,usd:toNum(amount)/rates[base],day:d};
  set({bills:editId?bills.map(b=>b.id===editId?{...b,...item}:b):[...bills,{id:String(Date.now()),paid:'',...item}]});reset()};
 return <Card ui={ui}>
  <View style={[row,{justifyContent:'space-between'}]}><Text style={text}>{L('الإشعارات الذكية','Smart notifications')}</Text>
   <Switch value={notify} onValueChange={async v=>{const ok=v&&await allow();set({notify:ok});if(v&&!ok)Alert.alert(L('فعّل الإشعارات من إعدادات الجهاز','Enable notifications in device settings'))}}/></View>
  <Text style={[text,{fontSize:17}]}>{L('التزاماتك الشهرية','Monthly bills')}</Text>
  {bills.map(b=><View key={b.id} style={[row,{justifyContent:'space-between'}]}>
   <Text style={[text,{flex:1}]}>{b.name}: {money(b.usd*rates[base],base)}، {L('يوم','day')} {b.day}</Text>
   {b.paid===monthKey()?<Text style={[text,{color:'#2E9E6B'}]}>{L('مدفوع','Paid')}</Text>:
   <Chip label={L('دفعت','Pay')} press={()=>set({bills:bills.map(x=>x.id===b.id?{...x,paid:monthKey()}:x),tx:[{id:String(Date.now()),type:'expense',cat:'bills',note:b.name,amount:b.usd*rates[base],cur:base,usd:b.usd,date:Date.now()},...tx]})}/>}
   <RowActions ui={ui} onEdit={()=>edit(b)} onDelete={()=>confirmDelete(lang==='ar',b.name,()=>{set({bills:useStore.getState().bills.filter(x=>x.id!==b.id)});if(editId===b.id)reset()})}/></View>)}
  <TextInput value={name} onChangeText={setName} placeholder={L('مثلاً: الإيجار أو الإنترنت','e.g. Rent or internet')} placeholderTextColor={c.mute} style={field}/>
  <MoneyInput key={form} ui={ui} cur={base} initial={amount} onChange={setAmount} placeholder={L('المبلغ','Amount')}/>
  <TextInput value={day} onChangeText={setDay} keyboardType="number-pad" placeholder={L('يوم الدفع (1-31)','Due day (1-31)')} placeholderTextColor={c.mute} style={field}/>
  <Chip on label={editId?L('احفظ التعديل','Save changes'):L('أضف التزام','Add bill')} press={add}/>
  {editId!==''&&<Chip label={L('إلغاء','Cancel')} press={reset}/>}
 </Card>
}
