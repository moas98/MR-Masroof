import {useEffect,useState,ReactNode} from 'react';
import {View,Text,Pressable,ScrollView,TextInput,Alert,Share,Switch,Linking,I18nManager,KeyboardAvoidingView,useColorScheme,useWindowDimensions} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {useFonts,Cairo_400Regular,Cairo_700Bold} from '@expo-google-fonts/cairo';
import * as Auth from 'expo-local-authentication';import {StatusBar} from 'expo-status-bar';
import {useTranslation} from 'react-i18next';import i18n from './src/i18n';
import {useStore,convert,value,CUR,ICON,Tx} from './src/store';import Analytics from './src/Analytics';import Home from './src/Home';import Ideas from './src/Ideas';
import {GestureHandlerRootView} from 'react-native-gesture-handler';import Animated,{FadeIn} from 'react-native-reanimated';
import TabBar from './src/TabBar';import {toNum} from './src/kit';
import MoneyInput from './src/MoneyInput';
import Notifier from './src/notify';
import AddSheet from './src/AddSheet';

const PRIVACY_POLICY_URL='https://privacy.mohammedalsaigh.dev/';

function Chip({label,on,press}:{label:string;on?:boolean;press:()=>void}){const {c,text}=useUI(); return <Pressable accessibilityRole="button" onPress={press} style={({pressed})=>({minHeight:44,justifyContent:'center',alignItems:'center',paddingHorizontal:14,paddingVertical:6,borderRadius:14,borderWidth:1,borderColor:on?c.accent:c.line,backgroundColor:on?c.accent:'transparent',opacity:pressed?.6:1})}>
   <Text maxFontSizeMultiplier={1.3} style={[text,{color:on?c.on:c.ink,textAlign:'center'}]}>{label}</Text></Pressable>}
function useUI(){
 const {theme,lang}=useStore();const sys=useColorScheme();
 const mode=theme==='system'?(sys==='dark'?'dark':'light'):theme;
 const c=mode==='light'?{bg:'#F4F5F7',card:'#FFFFFF',ink:'#101318',mute:'#586170',line:'#0000001A',accent:'#80601A',on:'#FFFFFF',up:'#0B7A55',dn:'#B3402C'}
  :{bg:mode==='oled'?'#000000':'#08090B',card:mode==='oled'?'#0C0E11':'#121419',ink:'#F2F4F7',mute:'#9AA3B2',line:'#FFFFFF17',accent:'#D9B86C',on:'#14100A',up:'#4FD1A0',dn:'#FF8A75'};
 const flip=(lang==='ar')!==I18nManager.isRTL;
 const row={flexDirection:flip?'row-reverse':'row',gap:8,alignItems:'center'} as const;
 const text={fontFamily:'Cairo_400Regular',color:c.ink,textAlign:flip?'right':'left'} as const;
 const field={...text,backgroundColor:c.bg,borderRadius:14,borderWidth:1,borderColor:c.line,paddingHorizontal:14,paddingVertical:12} as const;
 return {c,row,text,field,Chip,mode};
}
export type UI=ReturnType<typeof useUI>;

function Card({children}:{children:ReactNode}){const {c}=useUI();
 return <View style={{backgroundColor:c.card,borderRadius:20,padding:14,gap:8,borderWidth:1,borderColor:c.line}}>{children}</View>}

export default function App(){
 const [fonts]=useFonts({Cairo_400Regular,Cairo_700Bold});
 const [ready,setReady]=useState(useStore.persist.hasHydrated());
 const [locked,setLocked]=useState(true);
 const {width}=useWindowDimensions();
 const s=useStore();const ui=useUI();const {c,row,text,Chip}=ui;const {t}=useTranslation();
 const [tab,setTab]=useState<'home'|'stats'|'ideas'|'settings'>('home');const [adding,setAdding]=useState(false);
 const [q,setQ]=useState('');const [backup,setBackup]=useState('');
 const unlock=async()=>{if((await Auth.authenticateAsync({promptMessage:t('unlock')})).success)setLocked(false)};
 const openPrivacy=async()=>{try{await Linking.openURL(PRIVACY_POLICY_URL)}catch{Alert.alert(t('privacyOpenError'))}};
 useEffect(()=>{const off=useStore.persist.onFinishHydration(()=>setReady(true));setReady(useStore.persist.hasHydrated());
  fetch('https://open.er-api.com/v6/latest/USD').then(r=>r.json()).then(d=>d.result==='success'&&useStore.getState().set({rates:d.rates})).catch(()=>{});return off},[]);
 useEffect(()=>{i18n.changeLanguage(s.lang)},[s.lang]);
 useEffect(()=>{if(!ready)return;if(s.lock)unlock();else setLocked(false)},[ready]);
 if(!fonts||!ready)return null;
 if(locked&&s.lock)return <View style={{flex:1,justifyContent:'center',alignItems:'center',backgroundColor:c.bg}}><Chip on label={t('unlock')} press={unlock}/></View>;

 const fmt=(n:number)=>`${new Intl.NumberFormat('en-US',{maximumFractionDigits:s.base==='IQD'?0:2}).format(n)} ${s.base}`;
 const val=(x:Tx)=>value(x,s.base,s.rates);
 const sum=(l:Tx[],k:Tx['type'])=>l.filter(x=>x.type===k).reduce((a,x)=>a+val(x),0);
 const now=new Date();
 const month=s.tx.filter(x=>{const d=new Date(x.date);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear()});
 const spent=sum(month,'expense');
 const days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate()-now.getDate()+1;
 const used=s.budget?spent/s.budget:0;
 const cats=Object.entries(month.filter(x=>x.type==='expense').reduce<Record<string,number>>((a,x)=>({...a,[x.cat]:(a[x.cat]??0)+val(x)}),{})).sort((a,b)=>b[1]-a[1]);
 const restore=()=>{try{const d=JSON.parse(backup);
  if(!Array.isArray(d.tx)||!d.tx.every((x:Tx)=>x.id&&x.amount>0&&s.rates[x.cur]&&(x.type==='income'||x.type==='expense')))throw 0;
  s.set({bills:Array.isArray(d.bills)?d.bills:[],hourly:Number(d.hourly)||0,saved:Number(d.saved)||0,wishes:Array.isArray(d.wishes)?d.wishes:[],tx:d.tx,budget:Number(d.budget)||0,base:s.rates[d.base]?d.base:s.base});setBackup('')}catch{Alert.alert(t('bad'))}};

 return <GestureHandlerRootView style={{flex:1}}><SafeAreaProvider><SafeAreaView style={{flex:1,backgroundColor:c.bg}}>
  <StatusBar style={ui.mode==='light'?'dark':'light'}/><Notifier/>
  <KeyboardAvoidingView style={{flex:1}} behavior="padding"><ScrollView contentContainerStyle={{padding:width<360?10:14,gap:10,width:'100%',maxWidth:560,alignSelf:'center'}} keyboardShouldPersistTaps="handled">
   <View style={[row,{justifyContent:'space-between'}]}><Text maxFontSizeMultiplier={1.3} style={[text,{fontSize:20,fontFamily:'Cairo_700Bold'}]}>MR Masroof</Text>
    <View style={row}><Chip label={s.lang==='ar'?'EN':'ع'} press={()=>s.set({lang:s.lang==='ar'?'en':'ar'})}/><Chip label="◐" press={()=>s.set({theme:ui.mode==='light'?'dark':'light'})}/></View></View>
   <Animated.View key={tab} entering={FadeIn.duration(150)} style={{gap:12}}>{tab==='stats'?<Analytics ui={ui}/>:tab==='home'?<Home ui={ui}/>:tab==='ideas'?<Ideas ui={ui}/>:<>
    <Card><Text style={text}>{t('lang')}</Text><View style={[row,{flexWrap:'wrap'}]}><Chip label="العربية" on={s.lang==='ar'} press={()=>s.set({lang:'ar'})}/><Chip label="English" on={s.lang==='en'} press={()=>s.set({lang:'en'})}/></View>
     <Text style={text}>{t('theme')}</Text><View style={[row,{flexWrap:'wrap'}]}>{(['system','light','dark','oled'] as const).map(k=><Chip key={k} label={t(k)} on={s.theme===k} press={()=>s.set({theme:k})}/>)}</View></Card>
    <Card><Text style={text}>{t('base')}</Text><View style={[row,{flexWrap:'wrap'}]}>{CUR.map(k=><Chip key={k} label={k} on={s.base===k} press={()=>s.set({base:k,budget:s.budget?Math.round(convert(s.budget,s.base,k,s.rates)):0})}/>)}</View>
     <Text style={text}>{t('budget')}</Text>
     <MoneyInput key={s.base} ui={ui} cur={s.base} initial={s.budget?String(s.budget):''} onChange={v=>s.set({budget:toNum(v)})}/>
     <Text style={[text,{color:c.mute,fontSize:11}]}>Rates: exchangerate-api.com</Text></Card>
    <Card><View style={[row,{justifyContent:'space-between'}]}><Text style={text}>{t('lock')}</Text>
      <Switch value={s.lock} onValueChange={async v=>{if((await Auth.authenticateAsync()).success)s.set({lock:v})}}/></View>
     <View style={[row,{flexWrap:'wrap'}]}><Chip label={t('csv')} press={()=>Share.share({message:['date,type,amount,currency,category,note',...s.tx.map(x=>[new Date(x.date).toISOString(),x.type,x.amount,x.cur,x.cat,`"${x.note.replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`].join(','))].join('\n')})}/>
      <Chip label={t('backup')} press={()=>Share.share({message:JSON.stringify({tx:s.tx,base:s.base,budget:s.budget,hourly:s.hourly,saved:s.saved,wishes:s.wishes,bills:s.bills})})}/></View>
     <TextInput value={backup} onChangeText={setBackup} placeholder={t('paste')} placeholderTextColor={c.mute} multiline style={[text,{maxHeight:80}]}/>
     <Chip label={t('restore')} press={restore}/>
     <Chip label={t('privacyPolicy')} press={()=>{void openPrivacy()}}/></Card>
   </>}
  </Animated.View></ScrollView></KeyboardAvoidingView>
  <TabBar ui={ui} tab={tab} onTab={setTab} onAdd={()=>setAdding(true)}/>
  {adding&&<AddSheet ui={ui} onClose={()=>setAdding(false)}/>}
 </SafeAreaView></SafeAreaProvider></GestureHandlerRootView>
}
