import { demoCustomers } from "./domain.ts";
import type { Sale,Unit,DemoCustomer } from "./domain.ts";
export type ProductReport = { id:string; name:string; qty:number; revenue:number; share:number; cumulative:number; abc:"A"|"B"|"C" };
export type CustomerReport = { name:DemoCustomer; orders:number; revenue:number; average:number; share:number };
export const localDay = (iso:string) => {
 const date=new Date(iso);
 if(!Number.isFinite(date.getTime()))return "";
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
 const get=(key:string)=>parts.find(p=>p.type===key)?.value??"";
 return get("year")+"-"+get("month")+"-"+get("day");
};
export function filterSales(sales:readonly Sale[],unit:Unit,start:string,end:string):Sale[]{
 if(start&&end&&start>end)return [];
 return sales.filter(s=>{
  const day=localDay(s.at);
  return s.unit===unit&&!!day&&(!start||day>=start)&&(!end||day<=end);
 });
}
export function salesReport(sales:readonly Sale[]){
 const byProduct=new Map<string,{id:string;name:string;qty:number;revenue:number}>();
 const byCustomer=new Map<DemoCustomer,{name:DemoCustomer;orders:number;revenue:number}>();
 let total=0;
 for(const sale of sales){
  total+=sale.total;
  const name=sale.customer&&demoCustomers.includes(sale.customer)?sale.customer:demoCustomers[0];
  const customer=byCustomer.get(name)??{name,orders:0,revenue:0};
  customer.orders+=1;customer.revenue+=sale.total;byCustomer.set(name,customer);
  for(const line of sale.items){
   const {id,name}=line.product;
   const row=byProduct.get(id)??{id,name,qty:0,revenue:0};
   row.qty+=line.qty;row.revenue+=line.qty*line.product.cents;byProduct.set(id,row);
  }
 }
 const proportion=(n:number)=>total?n/total*100:0;
 let previous=0;
 const products:ProductReport[]=[...byProduct.values()].sort((a,b)=>b.revenue-a.revenue||a.name.localeCompare(b.name,"pt-BR")||a.id.localeCompare(b.id)).map(row=>{
  const abc=previous<80?"A":previous<95?"B":"C";
  const share=proportion(row.revenue);
  previous+=share;
  return {...row,share,cumulative:previous,abc:total?abc:"C"};
 });
 const customers:CustomerReport[]=[...byCustomer.values()].sort((a,b)=>b.revenue-a.revenue||a.name.localeCompare(b.name,"pt-BR")).map(row=>({...row,average:Math.round(row.revenue/row.orders),share:proportion(row.revenue)}));
 return {total,orderCount:sales.length,products,customers,average:sales.length?Math.round(total/sales.length):0};
}
export function simulatePrice(product:ProductReport,percent:number){
 if(!Number.isFinite(percent)||percent< -100||percent>100)throw new Error("Informe um reajuste entre -100% e 100%.");
 const adjusted=Math.round(product.revenue*(1+percent/100));
 const delta=adjusted-product.revenue;
 if(!Number.isSafeInteger(adjusted)||adjusted<0)throw new Error("Valor simulado inválido.");
 return {baseline:product.revenue,adjusted,delta,quantity:product.qty};
}
