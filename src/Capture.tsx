import {useRef,useState} from 'react';
import {View,Text,Alert,ActivityIndicator} from 'react-native';
import {Mic,Square,Camera} from 'lucide-react-native';
import * as Picker from 'expo-image-picker';
import {ExpoSpeechRecognitionModule as Speech,useSpeechRecognitionEvent} from 'expo-speech-recognition';
import {recognize} from 'react-native-glyph-ocr';
import {useStore,Tx} from './store';
import {Press} from './kit';
import {fromVoice,fromReceipt} from './smart';
import type {UI} from '../App';
export default function Capture({ui,onDraft,onText}:{ui:UI;onDraft:(x:Tx)=>void;onText:(s:string)=>void}){
 const {lang,base}=useStore();const L=(a:string,e:string)=>lang==='ar'?a:e;
 const [on,setOn]=useState(false);const [busy,setBusy]=useState(false);const [heard,setHeard]=useState('');const last=useRef('');
 useSpeechRecognitionEvent('start',()=>setOn(true));
 useSpeechRecognitionEvent('result',e=>{last.current=e.results[0]?.transcript??'';setHeard(last.current)});
 useSpeechRecognitionEvent('error',e=>{if(e.error!=='aborted')Alert.alert(L('تعذر التعرف على الصوت','Voice recognition failed'),e.message)});
 useSpeechRecognitionEvent('end',()=>{setOn(false);setHeard('');const s=last.current;last.current='';if(!s)return;
  const x=fromVoice(s,base);if(x)onDraft(x);else{onText(s);Alert.alert(L('ما سمعت مبلغ','No amount heard'),s)}});
 const talk=async()=>{if(on)return Speech.stop();
  if(!Speech.isRecognitionAvailable())return Alert.alert(L('الصوت غير مدعوم بهذا الجهاز','Voice is not supported on this device'));
  if((await Speech.requestPermissionsAsync()).granted)Speech.start({lang:lang==='ar'?'ar-IQ':'en-US',interimResults:true,continuous:false})};
 const scan=async(camera:boolean)=>{try{
  if(camera&&!(await Picker.requestCameraPermissionsAsync()).granted)return;
  const r=await (camera?Picker.launchCameraAsync:Picker.launchImageLibraryAsync)({quality:1});
  if(r.canceled)return;setBusy(true);
  const {text}=await recognize(r.assets[0].uri,{languages:['ar','en'],engine:'paddle',readingOrder:'rows'});
  const x=fromReceipt(text,base);if(x)onDraft(x);else Alert.alert(L('ما لكيت مبلغ بالوصل','No amount found on the receipt'));
 }catch(e){Alert.alert(L('تعذر قراءة الوصل','Could not read the receipt'),String(e))}finally{setBusy(false)}};
 const choose=()=>Alert.alert(L('قراءة وصل','Scan receipt'),'',[{text:L('المعرض','Gallery'),onPress:()=>scan(false)},{text:L('الكاميرا','Camera'),onPress:()=>scan(true)}],{cancelable:true});
 const btn=(label:string,press:()=>void,icon:React.ReactNode)=><View style={{flex:1}}><Press label={label} onPress={press}>
  <View style={[ui.row,{justifyContent:'center',minHeight:44,borderRadius:12,borderWidth:1,borderColor:ui.c.line}]}>{icon}<Text style={ui.text}>{label}</Text></View></Press></View>;
 return <View style={{gap:8}}>
  <View style={ui.row}>{btn(on?L('إيقاف','Stop'):L('بالصوت','Voice'),talk,on?<Square color="#D0574F" size={18}/>:<Mic color={ui.c.mute} size={18}/>)}
   {btn(L('صوّر وصل','Receipt'),()=>{if(!busy)choose()},busy?<ActivityIndicator/>:<Camera color={ui.c.mute} size={18}/>)}</View>
  {on&&<Text style={ui.text}>{heard||L('دا أسمعك…','Listening…')}</Text>}
 </View>
}
