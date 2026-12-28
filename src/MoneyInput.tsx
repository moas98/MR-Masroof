import {useState} from 'react';
import {View,Text,TextInput} from 'react-native';
import {symbol} from './kit';
import type {UI} from '../App';
const clean=(s:string)=>{const [i,...d]=s.replace(/[٠-٩]/g,x=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(x))).replace(/٫/g,'.').replace(/[^\d.]/g,'').split('.');return d.length?`${i}.${d.join('')}`:i};
const group=(s:string)=>{const [i,d]=s.split('.');return i.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(d===undefined?'':'.'+d)};
export default function MoneyInput({ui,cur,initial,onChange,placeholder}:{ui:UI;cur:string;initial:string;onChange:(v:string)=>void;placeholder?:string}){
 const [v,setV]=useState(()=>clean(initial));
 return <View style={[ui.field,{flexDirection:'row',direction:'ltr',alignItems:'center',gap:8,paddingVertical:0,minHeight:52}]}>
  <TextInput value={group(v)} onChangeText={x=>{const n=clean(x);setV(n);onChange(n)}} keyboardType="decimal-pad" placeholder={placeholder} placeholderTextColor={ui.c.mute} style={[ui.text,{flex:1,minWidth:0,textAlign:'left',fontSize:18}]}/>
  <Text style={[ui.text,{color:ui.c.accent,fontFamily:'Cairo_700Bold'}]}>{symbol(cur)}</Text>
 </View>
}
