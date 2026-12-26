import {Utensils,Car,Receipt,ShoppingBag,HeartPulse,Briefcase,Laptop,Tag} from 'lucide-react-native';
const icons={food:Utensils,transport:Car,bills:Receipt,shopping:ShoppingBag,health:HeartPulse,salary:Briefcase,freelance:Laptop,other:Tag};
export default function CatIcon({cat,color}:{cat:string;color:string}){
 const Icon=icons[cat as keyof typeof icons]??Tag;
 return <Icon color={color} size={20} strokeWidth={1.8}/>
}
