import {View,Text} from 'react-native';
import {House,ChartPie,Lightbulb,Settings,Plus} from 'lucide-react-native';
import {Press} from './kit';
import {useStore} from './store';
import type {UI} from '../App';
type Tab='home'|'stats'|'ideas'|'settings';
export default function TabBar({ui,tab,onTab,onAdd}:{ui:UI;tab:Tab;onTab:(t:Tab)=>void;onAdd:()=>void}){
 const ar=useStore(s=>s.lang)==='ar';
 const item=(k:Tab,Icon:typeof House,a:string,e:string)=>{const color=tab===k?ui.c.on:ui.c.mute;
  return <View style={{flex:1}}><Press label={ar?a:e} onPress={()=>onTab(k)}><View style={{alignItems:'center',justifyContent:'center',minHeight:50,borderRadius:16,backgroundColor:tab===k?ui.c.accent:'transparent'}}>
   <Icon color={color} size={20}/><Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.15} style={{fontFamily:'Cairo_400Regular',fontSize:11,color}}>{ar?a:e}</Text></View></Press></View>};
 return <View style={[ui.row,{gap:2,width:'94%',maxWidth:540,alignSelf:'center',marginBottom:8,padding:6,borderRadius:24,backgroundColor:ui.c.card,borderWidth:1,borderColor:ui.c.line}]}>
  {item('home',House,'الرئيسية','Home')}{item('stats',ChartPie,'التقارير','Reports')}
  <View style={{flex:1,alignItems:'center'}}><Press label={ar?'إضافة':'Add'} onPress={onAdd}>
   <View style={{width:48,height:48,borderRadius:16,backgroundColor:ui.c.accent,alignItems:'center',justifyContent:'center'}}><Plus color={ui.c.on} size={24}/></View></Press></View>
  {item('ideas',Lightbulb,'أفكار','Ideas')}{item('settings',Settings,'الإعدادات','Settings')}
 </View>
}
