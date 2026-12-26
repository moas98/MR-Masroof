import {useEffect} from 'react';
import * as N from 'expo-notifications';
import {useStore,value} from './store';
import {money,parse} from './kit';

export const monthKey=(d=new Date())=>`${d.getFullYear()}-${d.getMonth()}`;
N.setNotificationHandler({handleNotification:async()=>({shouldShowBanner:true,shouldShowList:true,shouldPlaySound:false,shouldSetBadge:false})});

export async function allow(){
 await N.setNotificationChannelAsync('default',{name:'MR Masroof',importance:N.AndroidImportance.DEFAULT});
 return (await N.requestPermissionsAsync()).granted;
}
async function sync(){
 const s=useStore.getState(),ar=s.lang==='ar',L=(a:string,e:string)=>ar?a:e;
 await N.cancelAllScheduledNotificationsAsync();
 if(!s.notify)return;
 await N.setNotificationCategoryAsync('log',[{identifier:'add',buttonTitle:L('سجّل صرفية','Log expense'),textInput:{submitButtonTitle:L('حفظ','Save'),placeholder:L('غدا 5 آلاف','lunch 5000')},options:{opensAppToForeground:true}}]);
 const at=(date:Date,title:string,body:string,categoryIdentifier?:string)=>date.getTime()>Date.now()?
  N.scheduleNotificationAsync({content:{title,body,categoryIdentifier},trigger:{type:N.SchedulableTriggerInputTypes.DATE,date,channelId:'default'}}):null;
 const now=new Date(),y=now.getFullYear(),m=now.getMonth();
 const logged=s.tx.some(x=>new Date(x.date).toDateString()===now.toDateString());
 for(let i=logged?1:0;i<7;i++)await at(new Date(y,m,now.getDate()+i,21),L('شصرفت اليوم؟','What did you spend today?'),L('رد من الإشعار مباشرة','Reply right here'),'log');
 for(const b of s.bills)for(let k=b.paid===monthKey()?1:0;k<3;k++){
  const day=Math.min(b.day,new Date(y,m+k+1,0).getDate());
  await at(new Date(y,m+k,day-1,18),L(`باچر موعد ${b.name}`,`${b.name} is due tomorrow`),money(b.usd*s.rates[s.base],s.base));
 }
 for(const w of s.wishes)await at(new Date(w.date+48*36e5),L('خلصت الـ48 ساعة','48 hours are up'),L(`بعدك تريد ${w.name}؟`,`Still want ${w.name}?`));
 const week=s.tx.filter(x=>x.type==='expense'&&x.date>Date.now()-7*864e5).reduce((a,x)=>a+value(x,s.base,s.rates),0);
 await at(new Date(y,m,now.getDate()+((5-now.getDay()+7)%7),11),L('ملخص أسبوعك','Your week'),`${L('صرفت','Spent')} ${money(week,s.base)}`);
}
function checkBudget(){
 const s=useStore.getState();if(!s.notify||!s.budget)return;
 const spent=s.tx.filter(x=>x.type==='expense'&&monthKey(new Date(x.date))===monthKey()).reduce((a,x)=>a+value(x,s.base,s.rates),0);
 const level=spent>=s.budget?100:spent>=s.budget*.8?80:0,key=`${monthKey()}-${level}`;
 if(!level||s.alerted===key)return;
 s.set({alerted:key});
 N.scheduleNotificationAsync({content:{title:s.lang==='ar'?`وصلت ${level}% من ميزانيتك`:`You reached ${level}% of your budget`,body:`${money(spent,s.base)} / ${money(s.budget,s.base)}`},trigger:null}).catch(()=>{});
}
export default function Notifier(){
 const {tx,bills,wishes,budget,notify,lang,base}=useStore();
 const res=N.useLastNotificationResponse();
 useEffect(()=>{const id=setTimeout(()=>{sync().catch(()=>{});checkBudget()},1200);return()=>clearTimeout(id)},[tx,bills,wishes,budget,notify,lang,base]);
 useEffect(()=>{
  if(!res||res.actionIdentifier!=='add')return;
  const s=useStore.getState(),key=String(res.notification.date);
  if(s.lastReply===key)return;
  const note=res.userText??'',p=parse(note);if(!p)return;
  const cur=p.cur??s.base;
  s.set({lastReply:key,tx:[{...p,cur,note,id:String(Date.now()),date:Date.now(),usd:p.amount/s.rates[cur]},...s.tx]});
 },[res]);
 return null;
}
