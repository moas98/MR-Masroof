import {useState} from 'react';
import {View,Text,TextInput} from 'react-native';
import {money,symbol,toNum} from './kit';
import type {UI} from '../App';
export default function MoneyInput({ui,cur,initial,onChange,placeholder}:{ui:UI;cur:string;initial:string;onChange:(v:string)=>void;placeholder?:string}){
 const [v,setV]=useState(initial);const n=toNum(v);
 return <View style={{gap:2}}>
  <View style={ui.row}><TextInput value={v} onChangeText={x=>{setV(x);onChange(x)}} keyboardType="decimal-pad" placeholder={placeholder} placeholderTextColor={ui.c.mute} style={[ui.field,{flex:1}]}/>
   <Text style={[ui.text,{fontSize:17}]}>{symbol(cur)}</Text></View>
  {n>0&&<Text style={[ui.text,{color:ui.c.mute,fontSize:12}]}>{money(n,cur)}</Text>}
 </View>
}
