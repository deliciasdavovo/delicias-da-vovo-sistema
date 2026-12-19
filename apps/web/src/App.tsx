import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Building2, CheckCircle2, ChevronDown, CircleAlert, ClipboardList, Coffee, FileCheck2, Grid2X2, LayoutDashboard, Minus, Plus, Search, ShoppingBag, Trash2, Wallet, X, Menu, Ticket as TicketIcon, ChartColumnIncreasing, CreditCard, CalendarDays, ChartNoAxesCombined, Barcode } from "lucide-react";
import { addProduct, addTicketProduct, cartTotal, changeQty, changeTicketQty, money, normalize, openTicket, demoCustomers } from "../../../packages/core/domain.ts";
import type { CartItem, DemoCustomer, DemoState, Payment, Sale, Sector, Unit } from "../../../packages/core/domain.ts";
import { products } from "./demo";
import Orders from "./Orders";
import Reports from "./Reports";
import CashRegister from "./CashRegister";
import {activeCash,registerCashSale} from "../../../packages/core/cash.ts";

const nav = [
  { id: "overview", name: "Visão geral", icon: LayoutDashboard },
  { id: "pdv", name: "Frente de caixa", icon: ShoppingBag },
  { id: "tickets", name: "Comandas", icon: TicketIcon },
  { id: "orders", name: "Encomendas", icon: CalendarDays },
  { id: "sales", name: "Vendas", icon: ClipboardList },
  { id: "reports", name: "Relatórios", icon: ChartNoAxesCombined },
  { id: "products", name: "Produtos", icon: Grid2X2 },
  { id: "fiscal", name: "Central fiscal", icon: FileCheck2 }
] as const;
type Page = typeof nav[number]["id"];
const units: Unit[] = ["Matriz", "Vila Nova"];
const payments: Payment[] = ["Dinheiro", "Pix", "Débito", "Crédito"];
const STORAGE = "vovo_demo_sales_v1";
const STATE_STORAGE = "vovo_demo_state_v2";
const sectors: Sector[] = ["Mesa", "Balcão", "Buffet"];
function readSales(): Sale[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE) ?? "[]");
    return Array.isArray(data) ? data.filter(s => s && s.fiscalStatus === "DEMO_NAO_FISCAL" && typeof s.id === "string" && Number.isSafeInteger(s.total) && Array.isArray(s.items)) : [];
  } catch { return []; }
}
function readState(): DemoState {
  try {
    const raw = localStorage.getItem(STATE_STORAGE);
    if (!raw) return { sales: readSales(), tickets: [] };
    const data = JSON.parse(raw) as DemoState;
    if (Array.isArray(data.sales) && Array.isArray(data.tickets)) return data;
  } catch { /* demonstrativo: fall back to legacy sales */ }
  return { sales: readSales(), tickets: [] };
}
function dateLabel(iso: string) { return new Intl.DateTimeFormat("pt-BR", {dateStyle:"short", timeStyle:"short", timeZone:"America/Sao_Paulo"}).format(new Date(iso)); }

export default function App() {
  const [page, setPage] = useState<Page>("overview"), [unit, setUnit] = useState<Unit>("Matriz");
  const [mobileMenu,setMobileMenu] = useState(false);
  const [state,setState] = useState<DemoState>(readState);
  const {sales,tickets}=state;
  const [activeTicketId,setActiveTicketId]=useState<string|null>(null);
  const [ticketNumber,setTicketNumber]=useState("");
  const [ticketError,setTicketError]=useState("");
  const [sector,setSector]=useState<Sector>("Mesa");
  const activeTicket=tickets.find(t=>t.id===activeTicketId&&t.unit===unit);
  const unitTickets=tickets.filter(t=>t.unit===unit);
  function save(next:DemoState){
    try{localStorage.setItem(STATE_STORAGE,JSON.stringify(next));setStorageError(false);setState(next);return true;}
    catch{setStorageError(true);setFeedback("Não foi possível salvar o registro local. Tente novamente.");return false;}
  }
  const [carts,setCarts] = useState<Record<Unit,CartItem[]>>({"Matriz":[],"Vila Nova":[]});
  const [query,setQuery] = useState(""), [category,setCategory] = useState("Todos");
  const [checkout,setCheckout] = useState(false), [method,setMethod] = useState<Payment>("Pix"), [feedback,setFeedback] = useState("");
  const [storageError,setStorageError] = useState(false);
  const [customer,setCustomer] = useState<DemoCustomer>(demoCustomers[0]);
  const [scanMode,setScanMode]=useState<"produto"|"comanda">("produto");
  const [code,setCode]=useState("");
  const [scanQty,setScanQty]=useState("1");
  const [scanError,setScanError]=useState("");
  const codeRef=useRef<HTMLInputElement>(null), searchRef=useRef<HTMLInputElement>(null);
  const register=activeCash(state,unit);
  const cart=activeTicket?.items??carts[unit], total=cartTotal(cart);
  const filtered=useMemo(()=>products.filter(p=>(category==="Todos"||p.category===category)&&normalize(p.name+" "+p.id+" "+p.category).includes(normalize(query))),[query,category]);
  const unitSales=sales.filter(s=>s.unit===unit);
  const gross=unitSales.reduce((acc,s)=>acc+s.total,0);
  const hours=Array.from({length:24},(_,hour)=>({hour,total:unitSales.filter(s=>Number(new Intl.DateTimeFormat("en-GB",{hour:"2-digit",hourCycle:"h23",timeZone:"America/Sao_Paulo"}).format(new Date(s.at)))===hour).reduce((n,s)=>n+s.total,0)}));
  const maxHour=Math.max(1,...hours.map(h=>h.total));
  const categories=["Todos",...new Set(products.map(p=>p.category))];
  useEffect(()=>{ if(!feedback)return; const id=window.setTimeout(()=>setFeedback(""),5000); return()=>window.clearTimeout(id); },[feedback]);
  useEffect(()=>{ if(!checkout)return; const handle=(event:KeyboardEvent)=>{if(event.key==="Escape")setCheckout(false);}; window.addEventListener("keydown",handle);return()=>window.removeEventListener("keydown",handle); },[checkout]);
  function startCheckout(){
    if(!register||!cart.length)return;
    setMethod("Pix");setCustomer(demoCustomers[0]);setCheckout(true);
  }
  useEffect(()=>{
    if(page!=="pdv"||checkout)return;
    const keys=(event:KeyboardEvent)=>{
      if(event.key==="F7"){event.preventDefault();searchRef.current?.focus();}
      if(event.key==="F8"){event.preventDefault();setCode("");setScanQty("1");setScanError("");codeRef.current?.focus();}
      if(event.key==="F12"){event.preventDefault();if(!event.repeat&&register&&cart.length){setMethod("Pix");setCustomer(demoCustomers[0]);setCheckout(true);}}
    };
    window.addEventListener("keydown",keys);return()=>window.removeEventListener("keydown",keys);
  },[page,checkout,register,cart.length]);
  function go(id:Page){setPage(id);setMobileMenu(false);setQuery("");setCategory("Todos");setCheckout(false);setCode("");setScanQty("1");setScanError("");}
  function scan(){
    const raw=code.trim();setScanError("");
    if(scanMode==="comanda"){
      const ticket=/^\d{1,6}$/.test(raw)&&Number(raw)>0?unitTickets.find(t=>t.number===String(Number(raw)).padStart(3,"0")):undefined;
      if(!ticket){setScanError("Comanda não encontrada nesta unidade.");return;}
      setActiveTicketId(ticket.id);setSector("Mesa");
    }else{
      const product=products.find(p=>p.id===raw),qty=Number(scanQty);
      if(!product){setScanError("Código de produto não encontrado no catálogo de teste.");return;}
      if(!Number.isSafeInteger(qty)||qty<1||qty>100000){setScanError("Informe uma quantidade inteira entre 1 e 100.000.");return;}
      setCart(old=>activeTicket?addTicketProduct(old,product,sector,qty):addProduct(old,product,qty));
    }
    setCode("");setScanQty("1");codeRef.current?.focus();
  }
  function setCart(fn:(items:CartItem[])=>CartItem[]){
    if(activeTicket){save({...state,tickets:tickets.map(t=>t.id===activeTicket.id?{...t,items:fn(t.items)}:t)});}
    else setCarts(old=>({...old,[unit]:fn(old[unit])}));
  }
  function startTicket(){
    try{
      const ticket=openTicket(tickets,unit,ticketNumber,crypto.randomUUID(),new Date().toISOString());
      if(save({...state,tickets:[...tickets,ticket]})){setTicketNumber("");setTicketError("");setActiveTicketId(ticket.id);setSector("Mesa");go("pdv");}
    }catch(e){setTicketError(e instanceof Error?e.message:"Não foi possível abrir a comanda.");}
  }
  function finish(){
    if(!cart.length||!register)return;
    const id=crypto.randomUUID(), at=new Date().toISOString();
    const next=registerCashSale(state,unit,id,cart,method,at,customer,activeTicket?.id);
    if(!save(next)) return;
    if(activeTicket)setActiveTicketId(null);
    else setCarts(old=>({...old,[unit]:[]}));
    setCheckout(false);setFeedback("Venda demonstrativa registrada. Nenhum documento fiscal foi emitido.");
  }
  function saleRows(list:Sale[]){
    return list.length ? <div className="tableWrap"><table><thead><tr><th>Venda</th><th>Data e hora</th><th>Pagamento</th><th>Fiscal</th><th className="right">Total</th></tr></thead><tbody>{list.map(s=><tr key={s.id}><td>{s.ticketNumber?("Comanda "+s.ticketNumber):("#"+s.id.slice(0,8))}</td><td>{dateLabel(s.at)}</td><td>{s.method}</td><td><span className="tag">Não fiscal</span></td><td className="right value">{money(s.total)}</td></tr>)}</tbody></table></div> : <div className="empty"><ClipboardList size={32}/><strong>Nenhuma venda demonstrativa</strong><p>Registre uma venda de teste no caixa.</p><button className="primary" onClick={()=>go("pdv")}>Abrir caixa <ArrowRight size={16}/></button></div>;
  }
  return <div className="shell">
    <aside className={"sidebar "+(mobileMenu?"open":"")}>
      <div className="brand"><div className="brandIcon"><Coffee size={24}/></div><div><strong>Delícias da Vovó</strong><span>Sistema de gestão</span></div></div>
      <div className="navLabel">OPERAÇÃO</div>
      <nav>{nav.map(({id,name,icon:Icon})=><button key={id} onClick={()=>go(id)} className={page===id?"active":""} aria-current={page===id?"page":undefined}><Icon size={19}/>{name}</button>)}</nav>
      <div className="sideBottom"><span className="demoDot"/>Ambiente demonstrativo<span>v0.5</span></div>
    </aside>
    {mobileMenu&&<button aria-label="Fechar menu" className="backdrop" onClick={()=>setMobileMenu(false)}/>}
    <div className="workspace">
      <header className="topbar"><div className="topTitle"><button className="menuBtn" aria-label="Abrir menu" onClick={()=>setMobileMenu(!mobileMenu)}><Menu size={22}/></button><strong>{nav.find(n=>n.id===page)?.name}</strong></div><div className="unitSelect"><Building2 size={17}/><label className="sr" htmlFor="unit">Unidade</label><select id="unit" value={unit} onChange={e=>{setUnit(e.target.value as Unit);setCheckout(false);setActiveTicketId(null);setTicketError("");setTicketNumber("");setCode("");setScanQty("1");setScanError("");}}>{units.map(u=><option key={u}>{u}</option>)}</select><ChevronDown size={15}/></div></header>
      <main>
        <div className="demoBanner"><CircleAlert size={16}/>Dados de exemplo. Este sistema ainda não está autorizado a emitir documentos fiscais.</div>
        {feedback&&<div className={"toast"+(storageError?" errorToast":"")} role="status">{storageError?<CircleAlert size={20}/>:<CheckCircle2 size={20}/>} {feedback}<button aria-label="Fechar aviso" onClick={()=>setFeedback("")}><X size={17}/></button></div>}
        {page==="overview"&&<>
          <div className="heading"><div><h1>Visão geral</h1><p>Acompanhe os registros de teste da unidade {unit}.</p></div><button className="primary" onClick={()=>go("pdv")}>Abrir frente de caixa <ArrowRight size={18}/></button></div>
          <div className="metrics">
            {[{label:"Vendas registradas",value:String(unitSales.length),icon:ShoppingBag},{label:"Total registrado",value:money(gross),icon:Wallet},{label:"Ticket médio",value:money(unitSales.length?Math.round(gross/unitSales.length):0),icon:ClipboardList},{label:"Comandas abertas",value:String(unitTickets.length),icon:TicketIcon}].map(({label,value,icon:Icon})=><div className="metric" key={label}><Icon size={21}/><p>{label}</p><strong>{value}</strong></div>)}
          </div>
          <div className="overviewGrid"><section className="panel"><div className="panelHead"><h2><ChartColumnIncreasing size={18}/> Vendas por horário</h2><span className="chartMeta">Todos os registros locais</span></div><div className="hourChart">{hours.map(h=><div className="hourCol" key={h.hour} title={h.hour+"h · "+money(h.total)}><div className="barTrack"><div className="hourBar" style={{height:(h.total/maxHour*100)+"%"}}/></div><span>{h.hour%3===0?h.hour+"h":""}</span></div>)}</div></section><section className="panel"><div className="panelHead"><h2><CreditCard size={18}/> Pagamentos</h2></div><div className="paymentTotals">{payments.map(p=><div key={p}><span>{p}</span><strong>{money(unitSales.filter(s=>s.method===p).reduce((sum,s)=>sum+s.total,0))}</strong></div>)}</div></section></div>
          <section className="panel"><div className="panelHead"><h2>Últimas vendas de teste</h2><button className="linkBtn" onClick={()=>go("sales")}>Todas as vendas <ArrowRight size={16}/></button></div>{saleRows(unitSales.slice(0,5))}</section>
        </>}
        {page==="pdv"&&<>
          <div className="heading"><div><h1>Frente de caixa</h1><p>{unit} · {activeTicket?"Comanda "+activeTicket.number:"Venda avulsa"} · Operação de teste</p></div><div className="headingActions"><button className="secondary" onClick={()=>go("tickets")}><TicketIcon size={17}/> Comandas</button>{activeTicket&&<button className="secondary" onClick={()=>setActiveTicketId(null)}>Venda avulsa</button>}{activeTicket&&!cart.length&&<button className="secondary" onClick={()=>{if(save({...state,tickets:tickets.filter(t=>t.id!==activeTicket.id)})){setActiveTicketId(null);go("tickets");}}}>Liberar comanda vazia</button>}</div></div>
          <CashRegister key={unit} state={state} unit={unit} onSave={save} canClose={!carts[unit].length&&!checkout}/>
          {activeTicket&&<div className="ticketContext"><strong>Comanda {activeTicket.number}</strong><div className="sectorChoice"><span>Setor do lançamento</span>{sectors.map(s=><button key={s} className={sector===s?"selected":""} onClick={()=>setSector(s)} aria-pressed={sector===s}>{s}</button>)}</div></div>}
          <div className="pdvLayout"><section className="catalog"><form className="panel scanPanel" onSubmit={e=>{e.preventDefault();scan();}}><div className="scanHeading"><Barcode size={20}/><h2>Lançamento rápido</h2><span className="chartMeta">Enter para lançar · F8 limpar</span></div><div className="scanFields"><label>Tipo<select aria-label="Tipo de leitura" value={scanMode} onChange={e=>{setScanMode(e.target.value as typeof scanMode);setCode("");setScanError("");codeRef.current?.focus();}}><option value="produto">Produto</option><option value="comanda">Comanda</option></select></label><label>Código<input ref={codeRef} aria-label="Código para lançamento rápido" value={code} onChange={e=>{setCode(e.target.value);setScanError("");}} placeholder={scanMode==="produto"?"Ex.: 101":"Ex.: 027"} inputMode="numeric" required/></label>{scanMode==="produto"&&<label>Qtd. un.<input aria-label="Quantidade para lançamento" value={scanQty} onChange={e=>setScanQty(e.target.value)} type="number" min="1" max="100000" step="1" required/></label>}<button className="primary" type="submit">{scanMode==="produto"?"Adicionar":"Localizar"}</button></div>{scanError&&<p className="cashError" role="alert">{scanError}</p>}</form><div className="search"><Search size={20}/><input ref={searchRef} aria-label="Pesquisar produtos" placeholder="Buscar produto ou código..." value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button aria-label="Limpar pesquisa" onClick={()=>setQuery("")}><X size={17}/></button>}</div><div className="categories">{categories.map(c=><button key={c} className={c===category?"selected":""} onClick={()=>setCategory(c)}>{c}</button>)}</div><div className="productGrid">{filtered.map(p=><button className="product" key={p.id} onClick={()=>setCart(old=>activeTicket?addTicketProduct(old,p,sector):addProduct(old,p))}><span className="productCategory">{p.category}</span><strong>{p.name}</strong><div><span>{money(p.cents)}</span><Plus size={19}/></div></button>)}</div>{!filtered.length&&<p className="noResults">Nenhum produto encontrado.</p>}</section>
          <aside className="cart panel"><div className="panelHead"><h2>{activeTicket?"Comanda "+activeTicket.number:"Venda atual"}</h2>{!activeTicket&&<button className="iconButton" aria-label="Limpar venda" disabled={!cart.length} onClick={()=>setCart(()=>[])}><Trash2 size={19}/></button>}</div>
          <div className="cartItems">{cart.length?cart.map(i=><div className="cartItem" key={i.product.id+"-"+(i.sector??"")}><div><strong>{i.product.name}</strong><small>{money(i.product.cents)} / un.{i.sector?" · "+i.sector:""}</small><div className="qty"><button aria-label={"Diminuir "+i.product.name+(i.sector?" de "+i.sector:"")} onClick={()=>setCart(old=>activeTicket?changeTicketQty(old,i.product.id,i.sector,-1):changeQty(old,i.product.id,-1))}><Minus size={14}/></button><span>{i.qty}</span><button aria-label={"Aumentar "+i.product.name+(i.sector?" de "+i.sector:"")} onClick={()=>setCart(old=>activeTicket?changeTicketQty(old,i.product.id,i.sector,1):changeQty(old,i.product.id,1))}><Plus size={14}/></button></div></div><strong>{money(i.qty*i.product.cents)}</strong></div>):<div className="empty"><ShoppingBag size={36}/><strong>Venda vazia</strong><p>Selecione produtos para começar.</p></div>}</div>
          <div className="cartCount"><span>Itens</span><strong>{cart.reduce((n,i)=>n+i.qty,0)}</strong></div><div className="total"><span>Total</span><strong>{money(total)}</strong></div>{!register&&<p className="cashCheckoutHint">Abra o caixa para finalizar.</p>}<button className="primary full" disabled={!cart.length||!register} onClick={startCheckout}>{activeTicket?"Fechar comanda (teste)":"Finalizar venda de teste"} <ArrowRight size={18}/></button><div className="pdvShortcuts"><span><kbd>F7</kbd> Buscar</span><span><kbd>F8</kbd> Limpar código</span><span><kbd>F12</kbd> Finalizar</span></div></aside></div>
        </>}
        {page==="tickets"&&<><div className="heading"><div><h1>Comandas</h1><p>{unit} · {unitTickets.length} em aberto</p></div></div><section className="panel ticketOpen"><div><h2>Abrir comanda</h2><p>Digite o número da ficha que acompanha o consumo.</p></div><form className="openTicketForm" onSubmit={e=>{e.preventDefault();startTicket();}}><label htmlFor="ticketNumber" className="sr">Número da comanda</label><input id="ticketNumber" value={ticketNumber} inputMode="numeric" maxLength={6} placeholder="Ex.: 027" onChange={e=>{setTicketNumber(e.target.value);setTicketError("");}}/><button className="primary" type="submit"><Plus size={18}/> Abrir</button></form>{ticketError&&<p className="ticketError" role="alert">{ticketError}</p>}</section><div className="ticketGrid">{unitTickets.map(t=><button key={t.id} className="ticketCard" onClick={()=>{setActiveTicketId(t.id);setSector("Mesa");go("pdv");}}><div><TicketIcon size={21}/><span className="tag">Em aberto</span></div><h2>Comanda {t.number}</h2><p>{t.items.reduce((sum,i)=>sum+i.qty,0)} itens · {dateLabel(t.openedAt)}</p><div><strong>{money(cartTotal(t.items))}</strong><ArrowRight size={18}/></div></button>)}</div>{!unitTickets.length&&<div className="panel empty"><TicketIcon size={32}/><strong>Nenhuma comanda aberta</strong><p>Abra uma ficha para lançar os consumos dos setores.</p></div>}</>}
        {page==="orders"&&<Orders key={unit} unit={unit}/>}
        {page==="reports"&&<Reports unit={unit} sales={sales}/>}
        {page==="sales"&&<><div className="heading"><div><h1>Vendas</h1><p>Histórico local de testes · {unit}</p></div><button className="primary" onClick={()=>{setActiveTicketId(null);go("pdv");}}>Nova venda <Plus size={18}/></button></div><section className="panel">{saleRows(unitSales)}</section></>}
        {page==="products"&&<><div className="heading"><div><h1>Produtos</h1><p>Catálogo demonstrativo com preços fictícios.</p></div></div><section className="panel"><div className="panelHead"><div className="search compact"><Search size={18}/><input aria-label="Pesquisar catálogo" placeholder="Buscar produto..." value={query} onChange={e=>setQuery(e.target.value)}/></div></div><div className="tableWrap"><table><thead><tr><th>Código</th><th>Produto</th><th>Categoria</th><th className="right">Preço de exemplo</th></tr></thead><tbody>{filtered.map(p=><tr key={p.id}><td>{p.id}</td><td>{p.name}</td><td>{p.category}</td><td className="right value">{money(p.cents)}</td></tr>)}</tbody></table>{!filtered.length&&<p className="noResults">Nenhum produto encontrado.</p>}</div></section></>}
        {page==="fiscal"&&<><div className="heading"><div><h1>Central fiscal</h1><p>Configuração por estabelecimento · {unit}</p></div><span className="tag warning">Não conectada</span></div><div className="fiscalGrid"><section className="panel"><div className="panelHead"><h2>Preparação para homologação</h2></div><div className="checklist">{["CNPJ e inscrição estadual confirmados","Credenciamento na SEFAZ confirmado","Certificado A1 instalado no servidor fiscal","Cadastro fiscal validado pela contabilidade","Teste de status da SEFAZ realizado","Emissão e cancelamento em homologação validados"].map(t=><div key={t}><span className="unchecked"/><span>{t}</span><span className="muted">Pendente</span></div>)}</div></section><section className="panel"><div className="panelHead"><h2>Ambiente fiscal</h2></div><div className="fiscalInfo"><p><strong>UF</strong><span>São Paulo</span></p><p><strong>Documentos planejados</strong><span>NF-e 55 · NFC-e 65</span></p><p><strong>Modo</strong><span>Homologação (futuro)</span></p><p><strong>Emissão em produção</strong><span>Bloqueada</span></p><div className="notice"><CircleAlert size={18}/>Configure o certificado somente no servidor fiscal. Nunca na interface web ou no GitHub.</div></div></section></div></>}
      </main>
    </div>
    {checkout&&<div className="modalBg" onClick={()=>setCheckout(false)}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onClick={e=>e.stopPropagation()}><div className="panelHead"><h2 id="checkout-title">Pagamento de teste</h2><button className="iconButton" aria-label="Fechar pagamento" onClick={()=>setCheckout(false)}><X size={20}/></button></div><p>Selecione apenas para simular o registro. Nenhuma cobrança será realizada.</p><label className="checkoutCustomer">Cliente de teste<select aria-label="Cliente de teste" value={customer} onChange={e=>setCustomer(e.target.value as DemoCustomer)}>{demoCustomers.map(c=><option key={c}>{c}</option>)}</select></label><div className="payGrid">{payments.map(p=><button className={p===method?"selected":""} key={p} onClick={()=>setMethod(p)} aria-pressed={p===method}>{p}</button>)}</div><div className="total"><span>Total</span><strong>{money(total)}</strong></div>{storageError&&<p role="alert">Não foi possível salvar localmente. Tente novamente.</p>}<button className="primary full" onClick={finish}>Confirmar simulação <CheckCircle2 size={19}/></button></section></div>}
  </div>;
}
