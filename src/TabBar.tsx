import {View,Text} from 'react-native';
import {Press} from './kit';
import {useStore} from './store';
import type {UI} from '../App';
type Tab='home'|'stats'|'ideas'|'settings';
export default function TabBar({ui,tab,onTab,onAdd}:{ui:UI;tab:Tab;onTab:(t:Tab)=>void;onAdd:()=>void}){
 const ar=useStore(s=>s.lang)==='ar';
 const item=(k:Tab,icon:string,a:string,e:string)=><Press label={ar?a:e} onPress={()=>onTab(k)}>
  <View style={{alignItems:'center',paddingHorizontal:10,paddingVertical:6,borderRadius:18,backgroundColor:tab===k?'#6C4CF126':'transparent'}}>
   <Text style={{fontSize:21}}>{icon}</Text><Text style={[ui.text,{fontSize:11,color:tab===k?'#8B6CFF':ui.c.mute}]}>{ar?a:e}</Text></View></Press>;
 return <View style={[ui.row,{justifyContent:'space-between',marginHorizontal:12,marginBottom:8,padding:8,borderRadius:30,backgroundColor:ui.c.card,elevation:12,shadowColor:'#6C4CF1',shadowOpacity:.2,shadowRadius:16}]}>
  {item('home','🏠','الرئيسية','Home')}{item('stats','📊','التقارير','Reports')}
  <Press label={ar?'إضافة':'Add'} onPress={onAdd}><View style={{width:58,height:58,borderRadius:29,backgroundColor:'#FF5C72',alignItems:'center',justifyContent:'center',elevation:6}}><Text style={{color:'#fff',fontSize:30}}>＋</Text></View></Press>
  {item('ideas','💡','أفكار','Ideas')}{item('settings','⚙️','الإعدادات','Settings')}
 </View>
}
