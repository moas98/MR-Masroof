import {useEffect,useState} from 'react';
import {View,Text,TextInput,StyleSheet} from 'react-native';
import Animated,{FadeInDown,FadeOutDown,FadeOut,LinearTransition} from 'react-native-reanimated';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Svg,{Defs,LinearGradient,Stop,Rect,Circle} from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import {Eye,EyeOff,Wallet,Trash2} from 'lucide-react-native';
import {monthKey} from './notify';
import CatIcon from './CatIcon';
import {useTranslation} from 'react-i18next';
import {useStore,value,ICON,Tx} from './store';
import AddSheet from './AddSheet';
import {Card,Press,useCount,money,parse} from './kit';
import type {UI} from '../App';

export default function Home({ui}:{ui:UI}){
 const {c,row,text}=ui;const {t}=useTranslation();
 const {tx,base,rates,budget,lang,hide,hourly,bills,set}=useStore();
 const L=(a:string,e:string)=>lang==='ar'?a:e;
 const [q,setQ]=useState('');const [gone,setGone]=useState<Tx>();const [edit,setEdit]=useState<Tx>();
 useEffect(()=>{if(!gone)return;const id=setTimeout(()=>setGone(undefined),4000);return()=>clearTimeout(id)},[gone]);
 const now=new Date();
 const month=tx.filter(x=>new Date(x.date).toDateString().slice(4,7)===now.toDateString().slice(4,7)&&new Date(x.date).getFullYear()===now.getFullYear());
 const sum=(l:Tx[],k:Tx['type'])=>l.filter(x=>x.type===k).reduce((a,x)=>a+value(x,base,rates),0);
 const balance=sum(tx,'income')-sum(tx,'expense'),spent=sum(month,'expense');
 const days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate()-now.getDate()+1;
 const due=bills.filter(b=>b.paid!==monthKey()).reduce((a,b)=>a+b.usd*rates[base],0);
 const big=useCount(budget?Math.max(0,budget-spent-due)/days:balance);
 const step=base==='IQD'?1000:1;
 const piggy=month.filter(x=>x.type==='expense').reduce((a,x)=>{const v=value(x,base,rates);return a+Math.ceil(v/step-1e-9)*step-v},0);
 const show=(n:number)=>hide?'••••':money(n,base);
 const p=parse(q);
 const add=()=>{if(!p||p.amount<=0)return;
  set({tx:[{...p,id:String(Date.now()),cur:p.cur??base,note:q,date:Date.now(),usd:p.amount/rates[p.cur??base]},...tx]});setQ('');
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)};
 const remove=(x:Tx)=>{setGone(x);set({tx:useStore.getState().tx.filter(y=>y.id!==x.id)});Haptics.impactAsync()};
 const white={...text,color:'#fff'};
 return <>
  <View style={{borderRadius:20,overflow:'hidden',backgroundColor:'#1E2A4A'}}>
   <Svg style={StyleSheet.absoluteFill} width="100%" height="100%"><Defs><LinearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <Stop offset="0" stopColor="#1E2A4A"/><Stop offset="1" stopColor="#2C3E73"/></LinearGradient></Defs><Rect width="100%" height="100%" fill="url(#g)"/></Svg>
   <View style={{padding:22,gap:4}}>
   <View style={[row,{justifyContent:'space-between'}]}><Text style={[white,{opacity:.8}]}>{budget?L('تگدر تصرف اليوم','Safe to spend today'):t('balance')}</Text>
    <Press label={L('إخفاء المبالغ','Hide amounts')} onPress={()=>set({hide:!hide})}>{hide?<EyeOff color="#fff" size={20}/>:<Eye color="#fff" size={20}/>}</Press></View>
   <Text adjustsFontSizeToFit numberOfLines={1} style={[white,{fontFamily:'Cairo_700Bold',fontSize:38}]}>{show(big)}</Text>
   <Text style={[white,{opacity:.8}]}>{t('balance')}: {show(balance)}</Text>
   <Text style={[white,{opacity:.8}]}>{t('expense')}: {show(spent)}</Text>
   {due>0&&<Text style={[white,{opacity:.8}]}>{L('محجوز للالتزامات','Reserved for bills')}: {show(due)}</Text>}
   </View>
  </View>
  <Card ui={ui} i={1}>
   <TextInput value={q} onChangeText={setQ} onSubmitEditing={add} placeholder={L('اكتب بسرعة: غدا 5 آلاف','Type fast: lunch 5000')} placeholderTextColor={c.mute} style={text}/>
   {p&&<Press label={t('save')} onPress={add}><Text style={[text,{color:'#2E9E6B'}]}>✓ {t(p.cat)}: {money(p.amount,p.cur??base)}</Text></Press>}
  </Card>
  <Card ui={ui} i={2}><Text style={text}>{L('حصالة التقريب','Round-up jar')}: {show(piggy)}</Text>
   <Text style={[text,{color:c.mute,fontSize:12}]}>{L('مبلغ تگدر تدخره لو قرّبت كل صرفية للأعلى','What you could save by rounding each expense up')}</Text></Card>
  {tx.length===0&&<Card ui={ui} i={3}><View style={{alignItems:'center'}}><Wallet color={c.mute} size={40} strokeWidth={1.5}/></View><Text style={[text,{textAlign:'center'}]}>{t('empty')}</Text>
   <Press label="example" onPress={()=>setQ(L('غدا 5 آلاف','lunch 5000'))}><Text style={[text,{textAlign:'center',color:'#5C7CFA'}]}>{L('جرّب مثال','Try an example')}</Text></Press></Card>}
  {tx.slice(0,30).map(x=><Animated.View key={x.id} entering={FadeInDown} exiting={FadeOut} layout={LinearTransition.springify()}>
   <Swipeable onSwipeableOpen={()=>remove(x)} renderRightActions={()=><View style={{padding:24}}><Trash2 color="#D0574F" size={22}/></View>}>
    <Press label={L('تعديل','Edit')} onPress={()=>setEdit(x)}><View style={[row,{justifyContent:'space-between',backgroundColor:c.card,borderRadius:18,padding:12}]}>
     <View style={{width:44,height:44,borderRadius:15,backgroundColor:c.bg,alignItems:'center',justifyContent:'center'}}><CatIcon cat={x.cat} color={x.type==='income'?'#2E9E6B':c.mute}/></View>
     <View style={{flex:1}}><Text style={text}>{x.note||t(x.cat)}</Text>
      {x.cur!==base&&<Text style={[text,{color:c.mute,fontSize:11}]}>{hide?'••••':money(x.amount,x.cur)}</Text>}
      {hourly>0&&x.type==='expense'&&<Text style={[text,{color:c.mute,fontSize:11}]}>{(value(x,'USD',rates)/hourly).toFixed(1)} {L('ساعة عمل','work hours')}</Text>}</View>
     <Text style={[text,{color:x.type==='income'?'#2E9E6B':'#D0574F'}]}>{hide?'••••':money(value(x,base,rates),base,x.type==='income'?'+':'−')}</Text></View></Press></Swipeable></Animated.View>)}
  {gone&&<Animated.View entering={FadeInDown} exiting={FadeOutDown}><Press label="undo" onPress={()=>{set({tx:[...useStore.getState().tx,gone].sort((a,b)=>b.date-a.date)});setGone(undefined)}}>
   <Text style={[white,{backgroundColor:'#3B5BDB',borderRadius:14,padding:12,textAlign:'center'}]}>{L('انحذفت، اضغط للتراجع','Deleted. Tap to undo')}</Text></Press></Animated.View>}
  {edit&&<AddSheet ui={ui} edit={edit} onClose={()=>setEdit(undefined)}/>}
 </>
}
