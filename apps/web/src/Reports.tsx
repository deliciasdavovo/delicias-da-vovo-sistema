import { useMemo,useState } from "react";
import { ChartNoAxesCombined, Calculator, Users } from "lucide-react";
import { money } from "../../../packages/core/domain.ts";
import type { Sale,Unit } from "../../../packages/core/domain.ts";
import { filterSales,salesReport,simulatePrice,localDay } from "../../../packages/core/reports.ts";
const percentFormat=(n:number)=>new Intl.NumberFormat("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1}).format(n)+"%";
const numberFormat=(n:number)=>new Intl.NumberFormat("pt-BR").format(n);
export default function Reports({unit,sales}:{unit:Unit;sales:Sale[]}){
 const [start,setStart]=useState("");
 const [end,setEnd]=useState("");
 const [limit,setLimit]=useState(10);
 const [sort,setSort]=useState<"revenue"|"qty">("revenue");
 const [productId,setProductId]=useState("");
 const [percent,setPercent]=useState("5");
 const invalid=!!(start&&end&&start>end);
 const data=useMemo(()=>salesReport(filterSales(sales,unit,start,end)),[sales,unit,start,end]);
 const ranked=sort==="revenue"?data.products:[...data.products].sort((a,b)=>b.qty-a.qty||b.revenue-a.revenue||a.name.localeCompare(b.name,"pt-BR"));
 const selected=data.products.find(p=>p.id===productId)??data.products[0];
 const pct=Number(percent);
 const simulation=selected&&percent.trim()!==""&&Number.isFinite(pct)&&pct>=-100&&pct<=100?simulatePrice(selected,pct):null;
 const abcTotals=["A","B","C"].map(abc=>({abc,revenue:data.products.filter(p=>p.abc===abc).reduce((n,p)=>n+p.revenue,0),count:data.products.filter(p=>p.abc===abc).length}));
 return <div className="reportsPage">
   <div className="heading"><div><h1>Relatórios de vendas</h1><p>{unit} · Registros de teste</p></div></div>
   <section className="panel reportFilters"><label>Data inicial<input type="date" value={start} onChange={e=>setStart(e.target.value)}/></label><label>Data final<input type="date" value={end} onChange={e=>setEnd(e.target.value)}/></label><div className="presetDates"><button className="secondary" onClick={()=>{const today=localDay(new Date().toISOString());setStart(today);setEnd(today);}}>Hoje</button><button className="secondary" onClick={()=>{setStart("");setEnd("");}}>Todo o período</button></div></section>
   {invalid&&<div className="orderError" role="alert">A data inicial deve ser anterior ou igual à final.</div>}
   <div className="metrics reportMetrics">{[{label:"Faturamento registrado",value:money(data.total)},{label:"Vendas",value:numberFormat(data.orderCount)},{label:"Ticket médio",value:money(data.average)},{label:"Produtos vendidos",value:numberFormat(data.products.length)}].map(m=><div key={m.label} className="metric"><p>{m.label}</p><strong>{m.value}</strong></div>)}</div>
   <section className="panel reportSection">
    <div className="panelHead reportHead"><h2><ChartNoAxesCombined size={19}/> Ranking de produtos</h2><div className="reportControls"><label>Mostrar <select aria-label="Quantidade de produtos no ranking" value={limit} onChange={e=>setLimit(Number(e.target.value))}>{[10,20,50].map(n=><option key={n}>{n}</option>)}</select></label><label>Ordenar <select aria-label="Ordenar produtos" value={sort} onChange={e=>setSort(e.target.value as typeof sort)}><option value="revenue">Faturamento</option><option value="qty">Quantidade</option></select></label></div></div>
    {ranked.length?<div className="tableWrap"><table><thead><tr><th>Posição</th><th>Produto</th><th className="right">Qtd. un.</th><th className="right">Faturamento</th><th className="right">% do total</th><th>Curva ABC</th></tr></thead><tbody>{ranked.slice(0,limit).map((p,i)=><tr key={p.id}><td>{i+1}</td><td><strong>{p.name}</strong></td><td className="right">{numberFormat(p.qty)}</td><td className="right value">{money(p.revenue)}</td><td className="right"><div className="shareCell"><div className="shareTrack"><div style={{width:Math.max(0,Math.min(100,p.share))+"%"}}/></div>{percentFormat(p.share)}</div></td><td><span className={"abcTag abc"+p.abc}>{p.abc}</span></td></tr>)}</tbody></table></div>:<div className="empty"><ChartNoAxesCombined size={32}/><strong>Nenhuma venda no período</strong><p>Registre uma venda de teste para preencher o ranking.</p></div>}
   </section>
   <div className="reportGrid">
    <section className="panel reportSection"><div className="panelHead"><h2>Curva ABC de faturamento</h2></div><div className="abcSummary"><div className="abcBar">{abcTotals.filter(a=>a.revenue>0).map(a=><div key={a.abc} className={"abc"+a.abc} style={{width:(a.revenue/data.total*100)+"%"}} title={"Classe "+a.abc}/>)}</div>{abcTotals.map(a=><div className="abcRow" key={a.abc}><span className={"abcTag abc"+a.abc}>{a.abc}</span><div><strong>{a.count} produtos</strong><small>{data.total?percentFormat(a.revenue/data.total*100):"0,0%"}</small></div><strong>{money(a.revenue)}</strong></div>)}<p className="orderHint">Classificação calculada pelo faturamento acumulado: A até ~80%, B até ~95%, C o restante. O item que cruza o limite permanece na classe que iniciou.</p></div></section>
    <section className="panel reportSection"><div className="panelHead"><h2><Calculator size={19}/> Simular reajuste de preço</h2></div><div className="priceSim">{selected?<><label>Produto<select aria-label="Produto para simulação" value={selected.id} onChange={e=>setProductId(e.target.value)}>{data.products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Reajuste (%)<input type="number" min="-100" max="100" step="0.1" value={percent} onChange={e=>setPercent(e.target.value)}/></label>{simulation?<div className="simResult"><div><span>Faturamento histórico</span><strong>{money(simulation.baseline)}</strong></div><div><span>Receita simulada</span><strong>{money(simulation.adjusted)}</strong></div><div className="simDelta"><span>Variação estimada</span><strong className={simulation.delta<0?"negative":"positive"}>{simulation.delta>0?"+":""}{money(simulation.delta)}</strong></div><small>Volume mantido: {numberFormat(simulation.quantity)} un.</small></div>:<p role="alert" className="orderError">Informe um percentual entre -100 e 100.</p>}<p className="orderHint">Cenário matemático com o mesmo volume histórico; não prevê mudanças na demanda, impostos, custos ou margem. Não altera preços do catálogo.</p></>:<p className="orderHint">Registre vendas para simular o reajuste sobre um produto.</p>}</div></section>
   </div>
   <section className="panel reportSection"><div className="panelHead"><h2><Users size={19}/> Ranking de clientes (Top 10)</h2><span className="chartMeta">Identidades fictícias de teste</span></div>{data.customers.length?<div className="tableWrap"><table><thead><tr><th>Posição</th><th>Cliente</th><th className="right">Vendas</th><th className="right">Faturamento</th><th className="right">Ticket médio</th><th className="right">% do total</th></tr></thead><tbody>{data.customers.slice(0,10).map((c,i)=><tr key={c.name}><td>{i+1}</td><td>{c.name}</td><td className="right">{c.orders}</td><td className="right value">{money(c.revenue)}</td><td className="right">{money(c.average)}</td><td className="right">{percentFormat(c.share)}</td></tr>)}</tbody></table></div>:<div className="empty"><Users size={30}/><strong>Nenhuma venda no período</strong></div>}</section>
 </div>;
}
