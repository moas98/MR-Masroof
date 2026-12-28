import {useState} from 'react';import {Modal,View,Text,Pressable,TextInput,ScrollView,KeyboardAvoidingView,useWindowDimensions} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Animated,{SlideInDown} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';import {useTranslation} from 'react-i18next';
import {money,symbol} from './kit';
import {useStore,CATS,CUR,ICON,Tx} from './store';import {UI} from '../App';
export default function AddSheet({ui,onClose,edit}:{ui:UI;onClose:()=>void;edit?:Tx}){
 const {t}=useTranslation();const {tx,base,rates,set}=useStore();const {c,row,text,Chip}=ui;
 const [type,setType]=useState<Tx['type']>(edit?.type??'expense');const [v,setV]=useState(edit?String(edit.amount):'');const [cat,setCat]=useState(edit?.cat??'food');
 const [cur,setCur]=useState(edit?.cur??base);const [note,setNote]=useState(edit?.note??'');
 const total=(v.match(/[+-]?(\d*\.)?\d+/g)??[]).reduce((a,b)=>a+Number(b),0);
 const {height}=useWindowDimensions();const inset=useSafeAreaInsets();const small=height<700;
 const press=(k:string)=>{Haptics.selectionAsync();setV(s=>k==='⌫'?s.slice(0,-1):s+k)};
 const save=()=>{const item={id:edit?.id??String(Date.now()),type,amount:total,cur,cat,note,date:edit?.date??Date.now(),usd:edit&&edit.cur===cur&&edit.usd!=null?edit.usd*total/edit.amount:total/rates[cur]};
  set({tx:edit&&tx.some(x=>x.id===edit.id)?tx.map(x=>x.id===edit.id?item:x):[item,...tx]});
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);onClose()};
 return <Modal animationType="fade" transparent statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
  <KeyboardAvoidingView behavior="padding" style={{flex:1,justifyContent:'flex-end',backgroundColor:'#0008'}}>
  <Animated.View entering={SlideInDown.duration(220)} style={{backgroundColor:c.card,borderTopLeftRadius:28,borderTopRightRadius:28,padding:small?12:18,gap:8,paddingBottom:Math.max(inset.bottom,12),width:'100%',maxWidth:560,alignSelf:'center',maxHeight:height-inset.top-8}}>
   <ScrollView style={{flexShrink:1}} contentContainerStyle={{gap:8}} keyboardShouldPersistTaps="handled">
   <View style={row}>{(['expense','income'] as const).map(k=><Chip key={k} on={type===k} label={t(k)} press={()=>{setType(k);setCat(CATS[k][0])}}/>)}</View>
   <Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2} style={[text,{fontSize:small?28:36,textAlign:'center'}]}>{'\u2066'+(v||'0').replace(/(\d+)(\.\d*)?/g,(_,i,d)=>Number(i).toLocaleString('en-US')+(d??''))+'\u2069 '+symbol(cur)}</Text>
   <ScrollView horizontal><View style={row}>{CUR.map(k=><Chip key={k} on={cur===k} label={k} press={()=>setCur(k)}/>)}</View></ScrollView>
   <View style={[row,{flexWrap:'wrap'}]}>{CATS[type].map(k=><Chip key={k} on={cat===k} label={t(k)} press={()=>setCat(k)}/>)}</View>
   <TextInput value={note} onChangeText={setNote} placeholder={t('note')} placeholderTextColor={c.mute} style={ui.field}/>
   <View style={{flexDirection:'row',flexWrap:'wrap',direction:'ltr'}}>{['1','2','3','4','5','6','7','8','9','.','0','⌫','+','-','000'].map(k=>
    <Pressable key={k} onPress={()=>press(k)} style={{width:'33.33%',minHeight:44,justifyContent:'center',padding:small?2:6,alignItems:'center'}}><Text maxFontSizeMultiplier={1.2} style={[text,{fontSize:22}]}>{k}</Text></Pressable>)}</View>
   </ScrollView>
   <View style={row}><Chip label={t('cancel')} press={onClose}/><View style={{flex:1}}><Chip on label={t('save')+(total>0?` · ${money(total,cur)}`:'')} press={()=>total>0&&save()}/></View></View>
  </Animated.View></KeyboardAvoidingView></Modal>
}
