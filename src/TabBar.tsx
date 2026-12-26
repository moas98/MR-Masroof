import {View,Text} from 'react-native';
import {House,ChartPie,Lightbulb,Settings,Plus} from 'lucide-react-native';
import {Press} from './kit';
import {useStore} from './store';
import type {UI} from '../App';
type Tab='home'|'stats'|'ideas'|'settings';
export default function TabBar({ui,tab,onTab,onAdd}:{ui:UI;tab:Tab;onTab:(t:Tab)=>void;onAdd:()=>void}){
 const ar=useStore(s=>s.lang)==='ar';
 const item=(k:Tab,Icon:typeof House,a:string,e:string)=>{const color=tab===k?(ui.mode==='light'?'#3B5BDB':'#8DA2FB'):ui.c.mute;
  return <View style={{flex:1}}><Press label={ar?a:e} onPress={()=>onTab(k)}><View style={{alignItems:'center',gap:2,minHeight:48,justifyContent:'center'}}>
   <Icon color={color} size={22} strokeWidth={tab===k?2.2:1.7}/><Text numberOfLines={1} style={{fontFamily:'Cairo_400Regular',fontSize:11,color}}>{ar?a:e}</Text></View></Press></View>};
 return <View style={[ui.row,{gap:0,paddingHorizontal:8,paddingVertical:6,backgroundColor:ui.c.card,borderTopWidth:1,borderColor:ui.c.line}]}>
  {item('home',House,'الرئيسية','Home')}{item('stats',ChartPie,'التقارير','Reports')}
  <View style={{flex:1,alignItems:'center'}}><Press label={ar?'إضافة':'Add'} onPress={onAdd}>
   <View style={{width:44,height:44,borderRadius:14,backgroundColor:'#3B5BDB',alignItems:'center',justifyContent:'center'}}><Plus color="#fff" size={22} strokeWidth={2.2}/></View></Press></View>
  {item('ideas',Lightbulb,'أفكار','Ideas')}{item('settings',Settings,'الإعدادات','Settings')}
 </View>
}
