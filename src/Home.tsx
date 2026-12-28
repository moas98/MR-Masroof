import {useEffect,useState} from 'react';
import {View,Text,TextInput} from 'react-native';
import Animated,{FadeInDown,FadeOutDown,FadeOut,LinearTransition} from 'react-native-reanimated';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Svg,{Path} from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import {Eye,EyeOff,Wallet,Trash2} from 'lucide-react-native';
import {monthKey} from './notify';
import RowActions from './RowActions';
import Capture from './Capture';
import CatIcon from './CatIcon';
import {useTranslation} from 'react-i18next';
import {useStore,value,ICON,Tx} from './store';
import AddSheet from './AddSheet';
import {Card,Press,money,parse} from './kit';
import type {UI} from '../App';

export default function Home({ui}:{ui:UI}){
 const {c,row,text,Chip}=ui;const [limit,setLimit]=useState(30);const {t}=useTranslation();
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
 const big=budget?Math.max(0,budget-spent-due)/days:balance;
 const step=base==='IQD'?1000:1;
 const piggy=month.filter(x=>x.type==='expense').reduce((a,x)=>{const v=value(x,base,rates);return a+Math.ceil(v/step-1e-9)*step-v},0);
 const show=(n:number)=>hide?'••••':money(n,base);
 const p=parse(q);
 const add=()=>{if(!p||p.amount<=0)return;
  set({tx:[{...p,id:String(Date.now()),cur:p.cur??base,note:q,date:Date.now(),usd:p.amount/rates[p.cur??base]},...tx]});setQ('');
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)};
 const remove=(x:Tx)=>{setGone(x);set({tx:useStore.getState().tx.filter(y=>y.id!==x.id)});Haptics.impactAsync()};
 const white={...text,color:c.on};
 const income=sum(month,'income'),used=budget?spent/budget:0,big_={fontFamily:'Cairo_700Bold'} as const;
 const tile={flex:1,minWidth:140,backgroundColor:c.card,borderRadius:20,borderWidth:1,borderColor:c.line,padding:14,gap:6} as const;
 const sub=[text,{color:c.mute,fontSize:12}];
 return <>
  <Card ui={ui}>
   <View style={[row,{justifyContent:'space-between'}]}><Text style={sub}>{t('balance')}</Text>
    <Press label={L('إخفاء المبالغ','Hide amounts')} onPress={()=>set({hide:!hide})}><View style={{width:44,height:44,alignItems:'center',justifyContent:'center'}}>{hide?<EyeOff color={c.mute} size={20}/>:<Eye color={c.mute} size={20}/>}</View></Press></View>
   <Text adjustsFontSizeToFit numberOfLines={1} maxFontSizeMultiplier={1.2} style={[text,big_,{fontSize:34}]}>{show(balance)}</Text>
   <Text style={[text,{color:c.up}]}>{t('income')}: {show(income)}</Text>
   <Text style={sub}>{t('expense')}: {show(spent)}</Text>
   {due>0&&<Text style={sub}>{L('محجوز للالتزامات','Reserved for bills')}: {show(due)}</Text>}
  </Card>
  <View style={[row,{flexWrap:'wrap',alignItems:'stretch',gap:10}]}>
   <View style={tile}><Text style={sub}>{L('تصرف اليوم','Safe today')}</Text>
    <Text adjustsFontSizeToFit numberOfLines={1} maxFontSizeMultiplier={1.2} style={[text,big_,{fontSize:22,color:c.accent}]}>{budget?show(big):'—'}</Text>
    <Text style={sub}>{budget?L(`باقي ${days} يوم بالشهر`,`${days} days left`):L('حدد الميزانية بالإعدادات','Set a budget in Settings')}</Text></View>
   <View style={tile}><Text style={sub}>{L('سرعة الصرف','Burn rate')}</Text>
    <Svg width="100%" height={60} viewBox="0 0 100 56"><Path d="M10 50A40 40 0 0 1 90 50" fill="none" stroke={c.line} strokeWidth={9}/>
     {used>0&&<Path d="M10 50A40 40 0 0 1 90 50" fill="none" stroke={used<.7?c.up:used<1?c.accent:c.dn} strokeWidth={9} strokeLinecap="round" strokeDasharray={[Math.min(used,1)*125.66,200]}/>}</Svg>
    <Text style={[sub,{textAlign:'center'}]}>{budget?`${Math.round(used*100)}%`:'—'}</Text></View>
  </View>
  <Card ui={ui} i={1}>
   <Capture ui={ui} onDraft={setEdit} onText={setQ}/>
   <TextInput value={q} onChangeText={setQ} onSubmitEditing={add} placeholder={L('اكتب بسرعة: غدا 5 آلاف','Type fast: lunch 5000')} placeholderTextColor={c.mute} style={text}/>
   {p&&<Press label={t('save')} onPress={add}><Text style={[text,{color:c.up}]}>✓ {t(p.cat)}: {money(p.amount,p.cur??base)}</Text></Press>}
  </Card>
  <Card ui={ui} i={2}><Text style={text}>{L('حصالة التقريب','Round-up jar')}: {show(piggy)}</Text>
   <Text style={[text,{color:c.mute,fontSize:12}]}>{L('مبلغ تگدر تدخره لو قرّبت كل صرفية للأعلى','What you could save by rounding each expense up')}</Text></Card>
  {tx.length===0&&<Card ui={ui} i={3}><View style={{alignItems:'center'}}><Wallet color={c.mute} size={40} strokeWidth={1.5}/></View><Text style={[text,{textAlign:'center'}]}>{t('empty')}</Text>
   <Press label="example" onPress={()=>setQ(L('غدا 5 آلاف','lunch 5000'))}><Text style={[text,{textAlign:'center',color:c.accent}]}>{L('جرّب مثال','Try an example')}</Text></Press></Card>}
  {gone&&<Animated.View entering={FadeInDown} exiting={FadeOutDown}><Press label="undo" onPress={()=>{set({tx:[...useStore.getState().tx,gone].sort((a,b)=>b.date-a.date)});setGone(undefined)}}>
   <Text style={[white,{backgroundColor:c.accent,borderRadius:14,padding:12,textAlign:'center'}]}>{L('انحذفت، اضغط للتراجع','Deleted. Tap to undo')}</Text></Press></Animated.View>}
  {tx.slice(0,limit).map(x=><Animated.View key={x.id} exiting={FadeOut.duration(150)} layout={LinearTransition.duration(150)}>
   <Swipeable onSwipeableOpen={()=>remove(x)} renderRightActions={()=><View style={{padding:24}}><Trash2 color="#D0574F" size={22}/></View>}>
    <Press label={L('تعديل','Edit')} onPress={()=>setEdit(x)}><View style={[row,{justifyContent:'space-between',backgroundColor:c.card,borderRadius:18,padding:12}]}>
     <View style={{width:44,height:44,borderRadius:15,backgroundColor:c.bg,alignItems:'center',justifyContent:'center'}}><CatIcon cat={x.cat} color={x.type==='income'?'#2E9E6B':c.mute}/></View>
     <View style={{flex:1}}><Text style={text}>{x.note||t(x.cat)}</Text>
      {x.cur!==base&&<Text style={[text,{color:c.mute,fontSize:11}]}>{hide?'••••':money(x.amount,x.cur)}</Text>}
      {hourly>0&&x.type==='expense'&&<Text style={[text,{color:c.mute,fontSize:11}]}>{(value(x,'USD',rates)/hourly).toFixed(1)} {L('ساعة عمل','work hours')}</Text>}
      <Text style={[text,{color:x.type==='income'?c.up:c.dn}]}>{hide?'••••':money(value(x,base,rates),base,x.type==='income'?'+':'−')}</Text></View>
     <RowActions ui={ui} onEdit={()=>setEdit(x)} onDelete={()=>remove(x)}/></View></Press></Swipeable></Animated.View>)}
  {tx.length>limit&&<Chip label={L('عرض المزيد','Show more')} press={()=>setLimit(limit+30)}/>}
  {edit&&<AddSheet ui={ui} edit={edit} onClose={()=>setEdit(undefined)}/>}
 </>
}
