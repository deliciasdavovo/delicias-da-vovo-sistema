import {createDemoSale,settleTicket} from "./domain.ts";
import type {CartItem,DemoCustomer,DemoState,Payment,Sale,Unit} from "./domain.ts";
export const demoOperators=["Operador teste A","Operador teste B"] as const;
export type DemoOperator=typeof demoOperators[number];
export type CashSession={id:string;unit:Unit;operator:DemoOperator;openedAt:string;opening:number;closedAt?:string;counted?:number;expectedAtClose?:number};
export function parseCash(value:string):number{
 const v=value.trim();
 if(!/^\d{1,6}([,.]\d{1,2})?$/.test(v))throw new Error("Informe um valor de 0,00 até 999999,99, sem separador de milhar.");
 const [whole,fraction=""]=v.replace(",",".").split(".");
 return Number(whole)*100+Number(fraction.padEnd(2,"0"));
}
export function activeCash(state:DemoState,unit:Unit):CashSession|undefined{
 return (state.cashSessions??[]).find(c=>c.unit===unit&&!c.closedAt);
}
export function openCash(state:DemoState,unit:Unit,id:string,operator:DemoOperator,opening:number,at:string):DemoState{
 if(activeCash(state,unit))throw new Error("Já existe um caixa aberto nesta unidade.");
 if(!Number.isSafeInteger(opening)||opening<0)throw new Error("Valor de abertura inválido.");
 if(!demoOperators.includes(operator))throw new Error("Operador de teste inválido.");
 return {...state,cashSessions:[...(state.cashSessions??[]),{id,unit,operator,opening,openedAt:at}]};
}
export function cashSummary(session:CashSession,sales:readonly Sale[]){
 const matching=sales.filter(s=>s.cashSessionId===session.id&&s.unit===session.unit);
 const payments:Record<Payment,number>={"Dinheiro":0,"Pix":0,"Débito":0,"Crédito":0};
 for(const s of matching)payments[s.method]+=s.total;
 const expected=session.opening+payments.Dinheiro;
 return {payments,expected,sales:matching.length,total:matching.reduce((n,s)=>n+s.total,0)};
}
export function closeCash(state:DemoState,unit:Unit,counted:number,at:string):DemoState{
 const session=activeCash(state,unit);
 if(!session)throw new Error("Não existe caixa aberto nesta unidade.");
 if(!Number.isSafeInteger(counted)||counted<0)throw new Error("Valor contado inválido.");
 const expectedAtClose=cashSummary(session,state.sales).expected;
 return {...state,cashSessions:(state.cashSessions??[]).map(c=>c.id===session.id?{...c,closedAt:at,counted,expectedAtClose}:c)};
}
export function registerCashSale(state:DemoState,unit:Unit,saleId:string,items:readonly CartItem[],method:Payment,at:string,customer?:DemoCustomer,ticketId?:string):DemoState{
 const cash=activeCash(state,unit);
 if(!cash)throw new Error("Abra o caixa antes de finalizar uma venda.");
 if(state.sales.some(s=>s.id===saleId))throw new Error("Venda de teste já registrada.");
 const next=ticketId?settleTicket(state,ticketId,unit,saleId,method,at,customer):{...state,sales:[createDemoSale(saleId,unit,items,method,at,customer),...state.sales]};
 return {...next,sales:next.sales.map(s=>s.id===saleId?{...s,cashSessionId:cash.id}:s)};
}
