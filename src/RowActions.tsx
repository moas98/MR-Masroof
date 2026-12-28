import {View,Pressable,Alert} from 'react-native';
import {Pencil,Trash2} from 'lucide-react-native';
import {useStore} from './store';
import type {UI} from '../App';
export const confirmDelete=(ar:boolean,name:string,run:()=>void)=>Alert.alert(ar?`حذف «${name}»؟`:`Delete “${name}”?`,'',
 [{text:ar?'إلغاء':'Cancel',style:'cancel'},{text:ar?'حذف':'Delete',style:'destructive',onPress:run}]);
export default function RowActions({ui,onEdit,onDelete}:{ui:UI;onEdit:()=>void;onDelete:()=>void}){
 const ar=useStore(s=>s.lang)==='ar';
 const btn={width:44,height:44,borderRadius:10,alignItems:'center',justifyContent:'center',backgroundColor:ui.c.bg} as const;
 return <View style={ui.row}>
  <Pressable accessibilityLabel={ar?'تعديل':'Edit'} hitSlop={4} onPress={onEdit} style={btn}><Pencil color={ui.c.mute} size={17}/></Pressable>
  <Pressable accessibilityLabel={ar?'حذف':'Delete'} hitSlop={4} onPress={onDelete} style={btn}><Trash2 color={ui.c.dn} size={17}/></Pressable>
 </View>
}
