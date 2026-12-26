import {useEffect,useState,ReactNode} from 'react';
import {View,Text,Pressable,ScrollView,TextInput,Alert,Share,Switch,I18nManager,useColorScheme} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {useFonts,Cairo_400Regular} from '@expo-google-fonts/cairo';
import * as Auth from 'expo-local-authentication';import {StatusBar} from 'expo-status-bar';
import {useTranslation} from 'react-i18next';import i18n from './src/i18n';
import {useStore,convert,CUR,ICON,Tx} from './src/store';import AddSheet from './src/AddSheet';

function useUI(){
 const {theme,lang}=useStore();const sys=useColorScheme();
 const mode=theme==='system'?(sys==='dark'?'dark':'light'):theme;
 const c=mode==='light'?{bg:'#F2F5F4',card:'#fff',ink:'#10201E',mute:'#687975',line:'#DCE5E3'}
  :{bg:mode==='oled'?'#000':'#101817',card:mode==='oled'?'#0A0F0E':'#192422',ink:'#EEF5F3',mute:'#91A5A0',line:'#2A3A37'};
 const flip=(lang==='ar')!==I18nManager.isRTL;
 const row={flexDirection:flip?'row-reverse':'row',gap:8,alignItems:'center'} as const;
 const text={fontFamily:'Cairo_400Regular',color:c.ink,textAlign:flip?'right':'left'} as const;
 const Chip=({label,on,press}:{label:string;on?:boolean;press:()=>void})=>
  <Pressable accessibilityRole="button" onPress={press} style={({pressed})=>({paddingHorizontal:14,paddingVertical:8,borderRadius:99,borderWidth:1,borderColor:on?'#0E5A52':c.line,backgroundColor:on?'#0E5A52':'transparent',opacity:pressed?.6:1})}>
   <Text style={[text,{color:on?'#fff':c.ink}]}>{label}</Text></Pressable>;
 return {c,row,text,Chip,mode};
}
export type UI=ReturnType<typeof useUI>;

export default function App(){
 const [fonts]=useFonts({Cairo_400Regular});
 const [ready,setReady]=useState(useStore.persist.hasHydrated());
 const [locked,setLocked]=useState(true);
 const s=useStore();const ui=useUI();const {c,row,text,Chip}=ui;const {t}=useTranslation();
 const [tab,setTab]=useState<'home'|'settings'>('home');const [adding,setAdding]=useState(false);
 const [q,setQ]=useState('');const [backup,setBackup]=useState('');
 const unlock=async()=>{if((await Auth.authenticateAsync({promptMessage:t('unlock')})).success)setLocked(false)};
 useEffect(()=>{const off=useStore.persist.onFinishHydration(()=>setReady(true));setReady(useStore.persist.hasHydrated());
  fetch('https://open.er-api.com/v6/latest/USD').then(r=>r.json()).then(d=>d.result==='success'&&useStore.getState().set({rates:d.rates})).catch(()=>{});return off},[]);
 useEffect(()=>{i18n.changeLanguage(s.lang)},[s.lang]);
 useEffect(()=>{if(!ready)return;if(s.lock)unlock();else setLocked(false)},[ready]);
 if(!fonts||!ready)return null;
 if(locked&&s.lock)return <View style={{flex:1,justifyContent:'center',alignItems:'center',backgroundColor:c.bg}}><Chip on label={t('unlock')} press={unlock}/></View>;

 const fmt=(n:number)=>`${new Intl.NumberFormat('en-US',{maximumFractionDigits:s.base==='IQD'?0:2}).format(n)} ${s.base}`;
 const val=(x:Tx)=>convert(x.amount,x.cur,s.base,s.rates);
 const sum=(l:Tx[],k:Tx['type'])=>l.filter(x=>x.type===k).reduce((a,x)=>a+val(x),0);
 const now=new Date();
 const month=s.tx.filter(x=>{const d=new Date(x.date);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear()});
 const spent=sum(month,'expense');
 const days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate()-now.getDate()+1;
 const used=s.budget?spent/s.budget:0;
 const cats=Object.entries(month.filter(x=>x.type==='expense').reduce<Record<string,number>>((a,x)=>({...a,[x.cat]:(a[x.cat]??0)+val(x)}),{})).sort((a,b)=>b[1]-a[1]);
 const Card=({children}:{children:ReactNode})=><View style={{backgroundColor:c.card,borderRadius:20,padding:16,gap:8,borderWidth:1,borderColor:c.line}}>{children}</View>;
 const Bar=({p,color}:{p:number;color:string})=><View style={[row,{gap:0,height:8,borderRadius:8,backgroundColor:c.line,overflow:'hidden'}]}><View style={{width:`${Math.min(p,1)*100}%`,height:8,backgroundColor:color}}/></View>;
 const restore=()=>{try{const d=JSON.parse(backup);
  if(!Array.isArray(d.tx)||!d.tx.every((x:Tx)=>x.id&&x.amount>0&&s.rates[x.cur]&&(x.type==='income'||x.type==='expense')))throw 0;
  s.set({tx:d.tx,budget:Number(d.budget)||0,base:s.rates[d.base]?d.base:s.base});setBackup('')}catch{Alert.alert(t('bad'))}};

 return <SafeAreaProvider><SafeAreaView style={{flex:1,backgroundColor:c.bg}}>
  <StatusBar style={ui.mode==='light'?'dark':'light'}/>
  <ScrollView contentContainerStyle={{padding:16,gap:12}} keyboardShouldPersistTaps="handled">
   <Text style={[text,{fontSize:22}]}>MR Masroof</Text>
   {tab==='home'?<>
    <View style={{backgroundColor:'#0E5A52',borderRadius:28,padding:22,gap:6}}>
     <Text style={[text,{color:'#BFE6DA'}]}>{t('balance')}</Text>
     <Text style={[text,{color:'#fff',fontSize:34}]}>{fmt(sum(s.tx,'income')-sum(s.tx,'expense'))}</Text>
     <Text style={[text,{color:'#3DD6A3'}]}>{t('income')}: {fmt(sum(month,'income'))}</Text>
     <Text style={[text,{color:'#FFB4A8'}]}>{t('expense')}: {fmt(spent)}</Text>
    </View>
    <Card>{s.budget?<><Text style={text}>{t('safe')}: {fmt(Math.max(0,s.budget-spent)/days)}</Text>
     <Bar p={used} color={used<.7?'#2FB585':used<.9?'#E5A93D':'#E5604D'}/></>:<Text style={text}>{t('setBudget')}</Text>}</Card>
    {cats.length>0&&<Card><Text style={text}>{t('top')}</Text>{cats.map(([k,v])=><View key={k} style={{gap:4}}><Text style={text}>{ICON[k]} {t(k)}: {fmt(v)}</Text><Bar p={v/spent} color="#0E8C7A"/></View>)}</Card>}
    <TextInput value={q} onChangeText={setQ} placeholder={t('search')} placeholderTextColor={c.mute} style={[text,{backgroundColor:c.card,borderRadius:14,padding:12}]}/>
    {s.tx.length===0&&<Text style={[text,{color:c.mute}]}>{t('empty')}</Text>}
    {s.tx.filter(x=>(x.note+t(x.cat)).toLowerCase().includes(q.toLowerCase())).map(x=>
     <Pressable key={x.id} onLongPress={()=>Alert.alert(t('delete'),'',[{text:t('cancel')},{text:'OK',style:'destructive',onPress:()=>s.set({tx:s.tx.filter(y=>y.id!==x.id)})}])}>
      <Card><View style={[row,{justifyContent:'space-between'}]}><Text style={text}>{ICON[x.cat]} {x.note||t(x.cat)}</Text>
       <Text style={[text,{color:x.type==='income'?'#2FB585':'#E5604D'}]}>{x.type==='income'?'+':'−'}{x.amount} {x.cur}</Text></View></Card></Pressable>)}
   </>:<>
    <Card><Text style={text}>{t('lang')}</Text><View style={row}><Chip label="العربية" on={s.lang==='ar'} press={()=>s.set({lang:'ar'})}/><Chip label="English" on={s.lang==='en'} press={()=>s.set({lang:'en'})}/></View>
     <Text style={text}>{t('theme')}</Text><View style={row}>{(['system','light','dark','oled'] as const).map(k=><Chip key={k} label={t(k)} on={s.theme===k} press={()=>s.set({theme:k})}/>)}</View></Card>
    <Card><Text style={text}>{t('base')}</Text><View style={[row,{flexWrap:'wrap'}]}>{CUR.map(k=><Chip key={k} label={k} on={s.base===k} press={()=>s.set({base:k,budget:s.budget?Math.round(convert(s.budget,s.base,k,s.rates)):0})}/>)}</View>
     <Text style={text}>{t('budget')} ({s.base})</Text>
     <TextInput key={s.base} defaultValue={s.budget?String(s.budget):''} keyboardType="numeric" onChangeText={v=>s.set({budget:Number(v)||0})} style={[text,{borderBottomWidth:1,borderColor:c.line}]}/>
     <Text style={[text,{color:c.mute,fontSize:11}]}>Rates: exchangerate-api.com</Text></Card>
    <Card><View style={[row,{justifyContent:'space-between'}]}><Text style={text}>{t('lock')}</Text>
      <Switch value={s.lock} onValueChange={async v=>{if((await Auth.authenticateAsync()).success)s.set({lock:v})}}/></View>
     <View style={[row,{flexWrap:'wrap'}]}><Chip label={t('csv')} press={()=>Share.share({message:['date,type,amount,currency,category,note',...s.tx.map(x=>[new Date(x.date).toISOString(),x.type,x.amount,x.cur,x.cat,`"${x.note.replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`].join(','))].join('\n')})}/>
      <Chip label={t('backup')} press={()=>Share.share({message:JSON.stringify({tx:s.tx,base:s.base,budget:s.budget})})}/></View>
     <TextInput value={backup} onChangeText={setBackup} placeholder={t('paste')} placeholderTextColor={c.mute} multiline style={[text,{maxHeight:80}]}/>
     <Chip label={t('restore')} press={restore}/></Card>
   </>}
  </ScrollView>
  <View style={[row,{justifyContent:'space-around',padding:12,backgroundColor:c.card}]}>
   <Chip label={t('home')} on={tab==='home'} press={()=>setTab('home')}/>
   <Chip label={'＋ '+t('add')} on press={()=>setAdding(true)}/>
   <Chip label={t('settings')} on={tab==='settings'} press={()=>setTab('settings')}/></View>
  {adding&&<AddSheet ui={ui} onClose={()=>setAdding(false)}/>}
 </SafeAreaView></SafeAreaProvider>
}
