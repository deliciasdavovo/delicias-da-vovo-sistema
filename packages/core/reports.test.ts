import {test} from "node:test";
import {strict as assert} from "node:assert";
import {createDemoSale} from "./domain.ts";
import {filterSales,salesReport,simulatePrice} from "./reports.ts";
const at="2026-12-20T01:00:00Z"; // 19/12 em São Paulo
const item=(id:string,name:string,cents:number,qty=1)=>({product:{id,name,category:"Teste",cents},qty});
test("filtros usam unidade e dia local de São Paulo, inclusive limites",()=>{
 const a=createDemoSale("a","Matriz",[item("1","Café",500)],"Pix",at);
 const b=createDemoSale("b","Vila Nova",[item("1","Café",500)],"Pix",at);
 const c=createDemoSale("c","Matriz",[item("1","Café",500)],"Pix","2026-12-20T03:00:00Z");
 assert.deepEqual(filterSales([a,b,c],"Matriz","2026-12-19","2026-12-19").map(s=>s.id),["a"]);
 assert.deepEqual(filterSales([a,b,c],"Matriz","","").map(s=>s.id),["a","c"]);
 assert.equal(filterSales([a,b,c],"Matriz","2026-12-20","2026-12-19").length,0);
});
test("ranking mantém receita histórica em centavos, participação e ABC",()=>{
 const sales=[
  createDemoSale("1","Matriz",[item("p","Pão",200,3),item("a","Café",150)],"Pix",at,"Cliente teste A"),
  createDemoSale("2","Matriz",[item("p","Pão",100,2),item("b","Doce",50)],"Pix",at,"Cliente teste A")
 ];
 const r=salesReport(sales);
 assert.equal(r.total,1000);
 assert.equal(r.average,500);
 assert.deepEqual(r.products.map(p=>[p.id,p.qty,p.revenue,p.share,p.abc]),[["p",5,800,80,"A"],["a",1,150,15,"B"],["b",1,50,5,"C"]]);
 assert.equal(r.customers[0].orders,2);
 assert.equal(r.customers[0].revenue,1000);
 assert.equal(r.customers[0].name,"Cliente teste A");
});
test("vendas anônimas ficam agrupadas e simulação não modifica o relatório",()=>{
 const sales=[createDemoSale("1","Matriz",[item("p","Pão",125,2)],"Pix",at)];
 const r=salesReport(sales);
 assert.equal(r.customers[0].name,"Consumidor não identificado");
 assert.deepEqual(simulatePrice(r.products[0],10),{baseline:250,adjusted:275,delta:25,quantity:2});
 assert.equal(r.products[0].revenue,250);
 assert.throws(()=>simulatePrice(r.products[0],101));
 assert.equal(salesReport([]).total,0);
});
