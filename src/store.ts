import AsyncStorage from '@react-native-async-storage/async-storage';
import {create} from 'zustand';import {persist,createJSONStorage} from 'zustand/middleware';
export type Tx={id:string;type:'income'|'expense';amount:number;cur:string;cat:string;note:string;date:number};
export const CUR=['IQD','USD','EUR','GBP','SAR','AED','TRY','JOD','KWD'];
export const CATS={expense:['food','transport','bills','shopping','health','other'],income:['salary','freelance','other']};
export const ICON:Record<string,string>={food:'🍽️',transport:'🚕',bills:'🧾',shopping:'🛍️',health:'💊',salary:'💼',freelance:'💻',other:'✨'};
type S={tx:Tx[];lang:'ar'|'en';theme:'system'|'light'|'dark'|'oled';base:string;budget:number;lock:boolean;rates:Record<string,number>;set:(p:Partial<S>)=>void};
export const useStore=create<S>()(persist(set=>({tx:[],lang:'ar',theme:'system',base:'IQD',budget:0,lock:false,
rates:{USD:1,IQD:1310,EUR:.92,GBP:.79,SAR:3.75,AED:3.6725,TRY:35,JOD:.709,KWD:.307},set:p=>set(p)}),
{name:'mr-masroof',storage:createJSONStorage(()=>AsyncStorage)}));
export const convert=(n:number,from:string,to:string,r:Record<string,number>)=>n/r[from]*r[to];
