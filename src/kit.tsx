import {useEffect,useRef,useState,ReactNode} from 'react';
import {Pressable,Text} from 'react-native';
import Animated,{FadeInDown,LinearTransition,useAnimatedStyle,useSharedValue,withSpring} from 'react-native-reanimated';
import type {UI} from '../App';
export function Card({ui,i=0,children}:{ui:UI;i?:number;children:ReactNode}){
 return <Animated.View entering={FadeInDown.delay(i*60).springify().damping(18)} layout={LinearTransition.springify()}
  style={{backgroundColor:ui.c.card,borderRadius:22,padding:16,gap:8}}>{children}</Animated.View>
}
export function Press({onPress,children,label}:{onPress:()=>void;children:ReactNode;label:string}){
 const s=useSharedValue(1);const st=useAnimatedStyle(()=>({transform:[{scale:s.value}]}));
 return <Pressable accessibilityLabel={label} onPress={onPress} onPressIn={()=>{s.value=withSpring(.9)}} onPressOut={()=>{s.value=withSpring(1)}}><Animated.View style={st}>{children}</Animated.View></Pressable>
}
export function useCount(to:number){
 const [v,setV]=useState(to);const from=useRef(0);
 useEffect(()=>{let id=0;const a=from.current,t0=Date.now();
  const tick=()=>{const p=Math.min(1,(Date.now()-t0)/600),n=a+(to-a)*(1-(1-p)**3);from.current=n;setV(n);if(p<1)id=requestAnimationFrame(tick)};
  tick();return()=>cancelAnimationFrame(id)},[to]);
 return v;
}
export const money=(n:number,b:string)=>`${n.toLocaleString('en-US',{maximumFractionDigits:b==='IQD'?0:2})} ${b}`;
export function parse(s:string){
 const q=s.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/,/g,'');
 const m=q.match(/(\d+(?:\.\d+)?)\s*(ألف|الف|آلاف|الاف|k\b)?/i);if(!m)return;
 const keys:[string,RegExp][]=[['salary',/راتب|salary/i],['freelance',/مشروع|freelance/i],['food',/غدا|عشا|فطور|[أا]كل|مطعم|قهوة|lunch|coffee|food/i],['transport',/تكسي|بنزين|نقل|taxi|fuel/i],['bills',/كهرباء|[إا]نترنت|[إا]يجار|ماء|bill|rent/i],['health',/دكتور|دوا|صيدلية|doctor|pharmacy/i],['shopping',/ملابس|تسوق|سوق|shop/i]];
 const cat=keys.find(k=>k[1].test(q))?.[0]??'other';
 return {cat,amount:Number(m[1])*(m[2]?1000:1),type:cat==='salary'||cat==='freelance'?'income' as const:'expense' as const};
}
export const toNum=(s:string)=>Number(s.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/٫/g,'.').replace(/[,٬]/g,''))||0;
