import { useState } from "react";
import { ArrowLeft, CalendarDays, ClipboardList, Plus, Printer, Search, Trash2 } from "lucide-react";
import { money, normalize } from "../../../packages/core/domain.ts";
import type { Product, Unit } from "../../../packages/core/domain.ts";
import { createOrder, editOrder, orderStatuses, orderTotal, permittedOrderStatuses, transitionOrder } from "../../../packages/core/orders.ts";
import type { Order, OrderInput, OrderStatus } from "../../../packages/core/orders.ts";
import { products } from "./demo";
const storageKey="vovo_demo_orders_v1";
const orderProducts:Product[]=[...products,{id:"E01",name:"Bolo de encomenda (exemplo)",category:"Encomendas",cents:9500},{id:"E02",name:"Mini pão de queijo (exemplo)",category:"Encomendas",cents:180},{id:"E03",name:"Mini empada de frango (exemplo)",category:"Encomendas",cents:260}];
const emptyInput=():OrderInput=>({customer:"",contact:"",fulfillment:"Retirada",address:"",productionAt:"",deliveryAt:"",paymentTerms:"Na retirada/entrega",notes:"",lines:[]});
function readOrders(): Order[]{try{const value=JSON.parse(localStorage.getItem(storageKey)??"[]");return Array.isArray(value)?value.filter(o=>o?.fiscalStatus==="DEMO_NAO_FISCAL"&&Array.isArray(o.lines)&&Array.isArray(o.history)&&orderStatuses.includes(o.status)):[];}catch{return [];}}
function labelDate(value:string){return value?value.slice(8,10)+"/"+value.slice(5,7)+"/"+value.slice(0,4)+" às "+value.slice(11,16):"—"}
const actionNames:Record<OrderStatus,string>={"Orçamento":"Voltar para orçamento","Confirmada":"Confirmar encomenda","Em produção":"Iniciar produção","Pronta":"Marcar como pronta","Entregue":"Registrar entrega/retirada","Cancelada":"Cancelar encomenda"};
const activeStatuses:OrderStatus[]=["Orçamento","Confirmada","Em produção","Pronta"];
export default function Orders({unit}:{unit:Unit}){
  const [orders,setOrders]=useState<Order[]>(readOrders);
  const [view,setView]=useState<"list"|"form"|"detail">("list");
  const [selectedId,setSelectedId]=useState<string>();
  const [draft,setDraft]=useState<OrderInput>(emptyInput);
  const [error,setError]=useState("");
  const [filter,setFilter]=useState<OrderStatus|"Todos">("Todos");
  const [query,setQuery]=useState("");
  const [productId,setProductId]=useState(orderProducts[0].id);
  const [qty,setQty]=useState("1");
  const [itemNotes,setItemNotes]=useState("");
  const [cancelPending,setCancelPending]=useState(false);
  const current=orders.find(o=>o.id===selectedId&&o.unit===unit);
  const local=orders.filter(o=>o.unit===unit);
  const visible=local.filter(o=>(filter==="Todos"||o.status===filter)&&normalize(o.customer+" "+o.id.slice(0,8)).includes(normalize(query))).sort((a,b)=>a.deliveryAt.localeCompare(b.deliveryAt));
  function persist(next:Order[]){
    try{localStorage.setItem(storageKey,JSON.stringify(next));setOrders(next);setError("");return true;}
    catch{setError("Não foi possível salvar neste navegador.");return false;}
  }
  function patch<K extends keyof OrderInput>(key:K,value:OrderInput[K]){setDraft(old=>({...old,[key]:value}));setError("");}
  function list(){setView("list");setSelectedId(undefined);setError("");setCancelPending(false);}
  function newOrder(){setDraft(emptyInput());setSelectedId(undefined);setQty("1");setProductId(orderProducts[0].id);setItemNotes("");setError("");setView("form");}
  function addLine(){const product=orderProducts.find(p=>p.id===productId),n=Number(qty);if(!product||!Number.isSafeInteger(n)||n<1||n>100000){setError("Informe uma quantidade inteira entre 1 e 100.000.");return;}
    patch("lines",[...draft.lines,{id:crypto.randomUUID(),product,qty:n,notes:itemNotes}]);setQty("1");setItemNotes("");}
  function saveOrder(){
    try{
      const order=current?editOrder(current,draft):createOrder(crypto.randomUUID(),unit,draft,new Date().toISOString());
      const next=current?orders.map(o=>o.id===order.id?order:o):[...orders,order];
      if(persist(next)){setSelectedId(order.id);setView("detail");}
    }catch(e){setError(e instanceof Error?e.message:"Não foi possível salvar.");}
  }
  function updateStatus(status:OrderStatus){
    if(!current)return;
    if(status==="Cancelada"&&!cancelPending){setCancelPending(true);return;}
    try{if(persist(orders.map(o=>o.id===current.id?transitionOrder(o,status,new Date().toISOString()):o)))setCancelPending(false);}
    catch(e){setError(e instanceof Error?e.message:"Falha ao mudar status.");}
  }
  return <div className="ordersPage">
    <div className="heading orderNoPrint"><div><h1>Encomendas</h1><p>{unit} · Agenda e pedidos de teste</p></div>{view==="list"?<button className="primary" onClick={newOrder}><Plus size={18}/> Nova encomenda</button>:<button className="secondary" onClick={list}><ArrowLeft size={17}/> Voltar à agenda</button>}</div>
    {error&&<div className="orderError" role="alert">{error}</div>}
    {view==="list"&&<>
      <div className="orderMetrics">{activeStatuses.map(s=><button key={s} className={"metric orderMetric "+(filter===s?"activeMetric":"")} onClick={()=>setFilter(filter===s?"Todos":s)} aria-pressed={filter===s}><span>{s}</span><strong>{local.filter(o=>o.status===s).length}</strong></button>)}</div>
      <section className="panel"><div className="panelHead orderFilters"><div className="search compact"><Search size={17}/><input aria-label="Buscar encomenda" placeholder="Cliente ou número..." value={query} onChange={e=>setQuery(e.target.value)}/></div><label className="orderFilter">Status <select aria-label="Status" value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}>{["Todos",...orderStatuses].map(s=><option key={s}>{s}</option>)}</select></label></div>
      {visible.length?<div className="tableWrap"><table><thead><tr><th>Cliente</th><th>Produção</th><th>Entrega/retirada</th><th>Status</th><th className="right">Total</th><th/></tr></thead><tbody>{visible.map(o=><tr key={o.id}><td><strong>{o.customer}</strong><small className="orderSub">#{o.id.slice(0,8)}</small></td><td>{labelDate(o.productionAt)}</td><td>{labelDate(o.deliveryAt)}<small className="orderSub">{o.fulfillment}</small></td><td><span className="tag">{o.status}</span></td><td className="right value">{money(o.total)}</td><td><button className="secondary" aria-label={"Abrir encomenda de "+o.customer} onClick={()=>{setSelectedId(o.id);setView("detail");setError("");setCancelPending(false);}}>Abrir</button></td></tr>)}</tbody></table></div>:<div className="empty"><CalendarDays size={35}/><strong>Nenhuma encomenda neste filtro</strong><p>Organize a produção e a retirada em uma única agenda.</p></div>}</section>
    </>}
    {view==="form"&&<form onSubmit={e=>{e.preventDefault();saveOrder();}} className="orderForm">
      <div className="orderFormGrid"><section className="panel orderSection"><h2>Cliente e agendamento</h2><p className="orderHint">Utilize apenas dados fictícios nesta demonstração.</p><div className="orderFields"><label>Cliente (fictício)<input required value={draft.customer} maxLength={120} onChange={e=>patch("customer",e.target.value)} placeholder="Nome do cliente"/></label><label>Contato (fictício)<input value={draft.contact} maxLength={80} onChange={e=>patch("contact",e.target.value)} placeholder="Telefone ou referência"/></label><label>Modalidade<select aria-label="Modalidade" value={draft.fulfillment} onChange={e=>patch("fulfillment",e.target.value as OrderInput["fulfillment"])}><option>Retirada</option><option>Entrega</option></select></label><label>Condição de pagamento<select aria-label="Condição de pagamento" value={draft.paymentTerms} onChange={e=>patch("paymentTerms",e.target.value as OrderInput["paymentTerms"])}><option>Na retirada/entrega</option><option>À vista antecipado</option><option>A prazo</option></select></label>{draft.fulfillment==="Entrega"&&<label className="orderSpan">Endereço fictício de entrega<input required maxLength={200} value={draft.address} onChange={e=>patch("address",e.target.value)}/></label>}<label>Data e hora da produção<input required type="datetime-local" value={draft.productionAt} onChange={e=>patch("productionAt",e.target.value)}/></label><label>Data e hora da entrega/retirada<input required type="datetime-local" value={draft.deliveryAt} onChange={e=>patch("deliveryAt",e.target.value)}/></label><label className="orderSpan">Observações gerais<textarea rows={3} maxLength={1200} value={draft.notes} onChange={e=>patch("notes",e.target.value)} placeholder="Embalagem, retirada, detalhes do pedido..."/></label></div><p className="orderHint">Horários locais de São Paulo.</p></section>
      <section className="panel orderSection"><h2>Itens da encomenda</h2><div className="orderFields"><label className="orderSpan">Produto<select aria-label="Produto" value={productId} onChange={e=>setProductId(e.target.value)}>{orderProducts.map(p=><option key={p.id} value={p.id}>{p.name} · {money(p.cents)}</option>)}</select></label><label>Quantidade (un.)<input type="number" min="1" max="100000" step="1" value={qty} onChange={e=>setQty(e.target.value)}/></label><label className="orderSpan">Detalhes do item<textarea value={itemNotes} maxLength={500} rows={2} onChange={e=>setItemNotes(e.target.value)} placeholder="Recheio, decoração, restrições, corte..."/></label><button type="button" className="secondary orderSpan" onClick={addLine}><Plus size={16}/> Adicionar item</button></div>{draft.lines.length?<div className="orderLineList">{draft.lines.map(l=><div key={l.id} className="orderLine"><div><strong>{l.qty} × {l.product.name}</strong><p>{money(l.product.cents)} / un. {l.notes&&"· "+l.notes}</p></div><strong>{money(l.product.cents*l.qty)}</strong><button type="button" className="iconButton" aria-label={"Remover "+l.product.name} onClick={()=>patch("lines",draft.lines.filter(i=>i.id!==l.id))}><Trash2 size={17}/></button></div>)}</div>:<p className="orderHint">Nenhum item adicionado.</p>}<div className="total orderTotal"><span>Total do orçamento</span><strong>{money(orderTotal(draft.lines))}</strong></div><button className="primary full" type="submit">Salvar orçamento</button></section></div>
    </form>}
    {view==="detail"&&current&&<section className="panel orderDetail"><div className="orderPrintBrand"><strong>Delícias da Vovó</strong><p>Pedido de produção · DEMONSTRAÇÃO — NÃO FISCAL</p></div><div className="orderDetailHead"><div><h2>Encomenda #{current.id.slice(0,8)}</h2><p>{current.customer} · {current.unit}</p></div><span className="tag">{current.status}</span></div>
      <div className="orderSchedule"><div><label>Produção</label><strong>{labelDate(current.productionAt)}</strong></div><div><label>{current.fulfillment}</label><strong>{labelDate(current.deliveryAt)}</strong></div><div><label>Condição comercial</label><strong>{current.paymentTerms}</strong></div></div>
      {current.contact&&<p className="orderDetailNote"><strong>Contato:</strong> {current.contact}</p>}{current.address&&<p className="orderDetailNote"><strong>Endereço:</strong> {current.address}</p>}
      <div className="tableWrap"><table><thead><tr><th>Produto / detalhes</th><th>Qtd.</th><th className="right">Preço un.</th><th className="right">Total</th></tr></thead><tbody>{current.lines.map(l=><tr key={l.id}><td><strong>{l.product.name}</strong>{l.notes&&<small className="orderSub">{l.notes}</small>}</td><td>{l.qty}</td><td className="right">{money(l.product.cents)}</td><td className="right">{money(l.product.cents*l.qty)}</td></tr>)}</tbody></table></div>
      {current.notes&&<p className="orderDetailNote"><strong>Observações:</strong> {current.notes}</p>}
      <div className="total orderTotal"><span>Total</span><strong>{money(current.total)}</strong></div><div className="notice"><ClipboardList size={16}/> Pedido de teste, sem cobrança ou documento fiscal. Impressão interna não fiscal.</div>
      <div className="orderActions orderNoPrint">{current.status==="Orçamento"&&<button className="secondary" onClick={()=>{setDraft({...current,lines:current.lines.map(l=>({...l}))});setQty("1");setError("");setView("form");}}>Editar orçamento</button>}{current.status!=="Orçamento"&&current.status!=="Cancelada"&&<button className="secondary" onClick={()=>window.print()}><Printer size={17}/> Imprimir pedido de produção</button>}{permittedOrderStatuses(current.status).map(s=><button key={s} className={s==="Cancelada"?"secondary cancelOrder":"primary"} onClick={()=>updateStatus(s)}>{s==="Cancelada"&&cancelPending?"Confirmar cancelamento":actionNames[s]}</button>)}{cancelPending&&<button className="secondary" onClick={()=>setCancelPending(false)}>Manter encomenda</button>}</div>
      <div className="orderHistory orderNoPrint"><h2>Histórico</h2>{current.history.map((h,i)=><div key={i}><span>{h.status}</span><small>{new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"short",timeZone:"America/Sao_Paulo"}).format(new Date(h.at))}</small></div>)}</div>
    </section>}
  </div>
}
