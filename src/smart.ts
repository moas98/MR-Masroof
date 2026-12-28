import {parse,toNum} from './kit';
import {Tx} from './store';
const W:Record<string,number>={واحد:1,وحد:1,اثنين:2,ثنين:2,ثلاث:3,تلاث:3,ثلث:3,اربع:4,خمس:5,ست:6,سبع:7,ثمان:8,ثماني:8,ثمن:8,تسع:9,عشر:10,عشرين:20,ثلاثين:30,تلاثين:30,اربعين:40,خمسين:50,ستين:60,سبعين:70,ثمانين:80,تسعين:90,
one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const digits=(s:string)=>s.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,٬]/g,'').replace(/٫/g,'.');
// First spoken number: "خمسة وعشرين ألف", "الف ونص", "five thousand"
export function spoken(input:string){
 let total=0,cur=0,found=false;
 for(const raw of digits(input.toLowerCase()).replace(/[أإآ]/g,'ا').split(/[\s-]+/)){
  const known=(t:string)=>/^(\d|ال(ف|اف)|تالاف|الفين|مي|مئ|مائ|ميتين|مئتين|مليون|hundred|thousand|million|نص|ربع)/.test(t)||W[t.replace(/[ةه]$/,'')]!==undefined||/(مي|مئ|مائ)[ةه]$/.test(t);
  const t=known(raw)?raw:raw.replace(/^و/,''),u=W[t.replace(/[ةه]$/,'')],h=t.match(/^(.*?)(مي|مئ|مائ)[ةه]$/);
  if(/^\d+(\.\d+)?k?$/.test(t))cur+=parseFloat(t)*(t.endsWith('k')?1000:1);
  else if(u!==undefined)cur+=u;
  else if(h&&(!h[1]||W[h[1]])){if(h[1])cur+=W[h[1]]*100;else cur=cur>0&&cur<10?cur*100:cur+100}
  else if(t==='ميتين'||t==='مئتين')cur+=200;
  else if(t==='hundred')cur=(cur||1)*100;
  else if(/^(الف|الاف|تالاف|thousand)$/.test(t)){total+=(cur||1)*1000;cur=0}
  else if(t==='الفين')total+=2000;
  else if(t==='مليون'||t==='million'){total=(total+cur||1)*1e6;cur=0}
  else if(total&&t==='نص')total+=500;
  else if(total&&t==='ربع')total+=250;
  else if(found&&t!=='and'&&t!=='')break;
  else continue;
  found=true;
 }
 return found?total+cur:undefined;
}
export function fromVoice(text:string,base:string):Tx|undefined{
 const amount=spoken(text);if(!amount)return;
 const p=parse(`${amount} | ${text}`)!;
 return {id:String(Date.now()),type:p.type,cat:p.cat,amount,cur:p.cur??base,note:text,date:Date.now()};
}
export function fromReceipt(text:string,base:string):Tx|undefined{
 const all=digits(text);
 const cur=/\$|دولار|usd/i.test(all)?'USD':/€|يورو|eur/i.test(all)?'EUR':base;
 const d=all.match(/(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})/),r=all.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
 const when=d?new Date(+d[1],+d[2]-1,+d[3],12).getTime():r?new Date(+r[3],+r[2]-1,+r[1],12).getTime():NaN;
 const lines=all.split('\n').map(l=>{l=l.replace(/\d{1,4}[\/.-]\d{1,2}[\/.-]\d{1,4}|\d{1,2}:\d{2}|\b0\d[\d -]{7,}/g,' ');return cur==='IQD'?l.replace(/(\d)\.(?=\d{3}\b)/g,'$1'):l});
 const nums=(l='')=>(l.match(/\d+(\.\d+)?/g)??[]).map(toNum).filter(n=>n>0&&n<1e8);
 const totals=lines.flatMap((l,i)=>/total|amount due|المجموع|الإجمالي|الاجمالي|الصافي|المبلغ/i.test(l)&&!/sub|الفرعي/i.test(l)?(nums(l).length?nums(l):nums(lines[i+1])):[]);
 const amount=Math.max(0,...(totals.length?totals:lines.flatMap(l=>nums(l))));if(!amount)return;
 const cat=parse(`1 | ${all}`)!.cat;
 return {id:String(Date.now()),type:'expense',cat:['other','salary','freelance'].includes(cat)?'shopping':cat,amount,cur,
  note:lines.find(l=>/[A-Za-z\u0600-\u06FF]{3,}/.test(l))?.trim().slice(0,40)??'',date:when<=Date.now()?when:Date.now()};
}
