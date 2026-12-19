import { test } from "node:test";
import { strict as assert } from "node:assert";
import { createOrder, editOrder, transitionOrder, orderTotal } from "./orders.ts";
import type { OrderInput } from "./orders.ts";
const at="2026-12-19T14:00:00Z";
const input:OrderInput={customer:"Cliente de exemplo",contact:"",fulfillment:"Retirada",address:"",productionAt:"2026-12-20T10:00",deliveryAt:"2026-12-20T15:00",notes:"Sem cobertura",paymentTerms:"Na retirada/entrega",lines:[{id:"line1",product:{id:"B",name:"Bolo de exemplo",category:"Encomendas",cents:9500},qty:2,notes:"Chocolate"}]};
test("orçamento mantém dois horários, itens e totais em centavos sem emissão",()=>{
 const o=createOrder("id","Matriz",input,at);
 assert.equal(o.status,"Orçamento");
 assert.equal(o.total,19000);
 assert.equal(o.productionAt,input.productionAt);
 assert.equal(o.deliveryAt,input.deliveryAt);
 assert.notEqual(o.lines[0].product,input.lines[0].product);
 assert.equal(o.fiscalStatus,"DEMO_NAO_FISCAL");
});
test("valida agendamento, cliente, endereço e quantidade",()=>{
 for(const invalid of [
   {...input,productionAt:"2026-12-20T15:01"},
   {...input,productionAt:input.deliveryAt},
   {...input,deliveryAt:"2026-02-30T15:00"},
   {...input,customer:" "},
   {...input,fulfillment:"Entrega" as const,address:" "},
   {...input,lines:[]},
   {...input,lines:[{...input.lines[0],qty:1.5}]}
 ]) assert.throws(()=>createOrder("id","Matriz",invalid,at));
 assert.throws(()=>orderTotal([{...input.lines[0],qty:-1}]));
});
test("ordem avança por etapas, sem saltar, e conserva histórico",()=>{
 const quote=createOrder("id","Vila Nova",input,at);
 assert.throws(()=>transitionOrder(quote,"Entregue",at));
 const confirmed=transitionOrder(quote,"Confirmada",at);
 assert.throws(()=>editOrder(confirmed,input));
 const edited=editOrder(transitionOrder(confirmed,"Orçamento",at),{...input,customer:"Novo cliente"});
 assert.equal(edited.customer,"Novo cliente");
 const done=transitionOrder(transitionOrder(transitionOrder(confirmed,"Em produção",at),"Pronta",at),"Entregue",at);
 assert.deepEqual(done.history.map(h=>h.status),["Orçamento","Confirmada","Em produção","Pronta","Entregue"]);
 assert.throws(()=>transitionOrder(done,"Cancelada",at));
 assert.throws(()=>transitionOrder(transitionOrder(quote,"Cancelada",at),"Confirmada",at));
});
