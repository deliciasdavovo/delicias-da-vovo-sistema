import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Building2, CheckCircle2, ChevronDown, CircleAlert, ClipboardList, Coffee, FileCheck2, Grid2X2, LayoutDashboard, Minus, Plus, Search, ShoppingBag, Trash2, Wallet, X, Menu } from "lucide-react";
import { addProduct, cartTotal, changeQty, createDemoSale, money, normalize } from "../../../packages/core/domain.ts";
import type { CartItem, Payment, Sale, Unit } from "../../../packages/core/domain.ts";
import { products } from "./demo";

const nav = [
  { id: "overview", name: "Visão geral", icon: LayoutDashboard },
  { id: "pdv", name: "Frente de caixa", icon: ShoppingBag },
  { id: "sales", name: "Vendas", icon: ClipboardList },
  { id: "products", name: "Produtos", icon: Grid2X2 },
  { id: "fiscal", name: "Central fiscal", icon: FileCheck2 }
] as const;
type Page = typeof nav[number]["id"];
const units: Unit[] = ["Matriz", "Vila Nova"];
const payments: Payment[] = ["Dinheiro", "Pix", "Débito", "Crédito"];
const STORAGE = "vovo_demo_sales_v1";
function readSales(): Sale[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE) ?? "[]");
    return Array.isArray(data) ? data.filter(s => s && s.fiscalStatus === "DEMO_NAO_FISCAL" && typeof s.id === "string" && Number.isSafeInteger(s.total) && Array.isArray(s.items)) : [];
  } catch { return []; }
}
function dateLabel(iso: string) { return new Intl.DateTimeFormat("pt-BR", {dateStyle:"short", timeStyle:"short", timeZone:"America/Sao_Paulo"}).format(new Date(iso)); }

export default function App() {
  const [page, setPage] = useState<Page>("overview"), [unit, setUnit] = useState<Unit>("Matriz");
  const [mobileMenu,setMobileMenu] = useState(false);
  const [sales,setSales] = useState<Sale[]>(readSales);
  const [carts,setCarts] = useState<Record<Unit,CartItem[]>>({"Matriz":[],"Vila Nova":[]});
  const [query,setQuery] = useState(""), [category,setCategory] = useState("Todos");
  const [checkout,setCheckout] = useState(false), [method,setMethod] = useState<Payment>("Pix"), [feedback,setFeedback] = useState("");
  const [storageError,setStorageError] = useState(false);
  const cart=carts[unit], total=cartTotal(cart);
  const filtered=useMemo(()=>products.filter(p=>(category==="Todos"||p.category===category)&&normalize(p.name+" "+p.id+" "+p.category).includes(normalize(query))),[query,category]);
  const unitSales=sales.filter(s=>s.unit===unit);
  const gross=unitSales.reduce((acc,s)=>acc+s.total,0);
  const categories=["Todos",...new Set(products.map(p=>p.category))];
  useEffect(()=>{ if(!feedback)return; const id=window.setTimeout(()=>setFeedback(""),5000); return()=>window.clearTimeout(id); },[feedback]);
  useEffect(()=>{ if(!checkout)return; const handle=(event:KeyboardEvent)=>{if(event.key==="Escape")setCheckout(false);}; window.addEventListener("keydown",handle);return()=>window.removeEventListener("keydown",handle); },[checkout]);
  function go(id:Page){setPage(id);setMobileMenu(false);setQuery("");setCategory("Todos");setCheckout(false);}
  function setCart(fn:(items:CartItem[])=>CartItem[]){setCarts(old=>({...old,[unit]:fn(old[unit])}));}
  function finish(){
    if(!cart.length) return;
    const sale=createDemoSale(crypto.randomUUID(),unit,cart,method,new Date().toISOString());
    const next=[sale,...sales];
    try {localStorage.setItem(STORAGE,JSON.stringify(next));setStorageError(false);} catch {setStorageError(true);return;}
    setSales(next);setCart(()=>[]);setCheckout(false);setFeedback("Venda demonstrativa registrada. Nenhum documento fiscal foi emitido.");
  }
  function saleRows(list:Sale[]){
    return list.length ? <div className="tableWrap"><table><thead><tr><th>Venda</th><th>Data e hora</th><th>Pagamento</th><th>Fiscal</th><th className="right">Total</th></tr></thead><tbody>{list.map(s=><tr key={s.id}><td>#{s.id.slice(0,8)}</td><td>{dateLabel(s.at)}</td><td>{s.method}</td><td><span className="tag">Não fiscal</span></td><td className="right value">{money(s.total)}</td></tr>)}</tbody></table></div> : <div className="empty"><ClipboardList size={32}/><strong>Nenhuma venda demonstrativa</strong><p>Registre uma venda de teste no caixa.</p><button className="primary" onClick={()=>go("pdv")}>Abrir caixa <ArrowRight size={16}/></button></div>;
  }
  return <div className="shell">
    <aside className={"sidebar "+(mobileMenu?"open":"")}>
      <div className="brand"><div className="brandIcon"><Coffee size={24}/></div><div><strong>Delícias da Vovó</strong><span>Sistema de gestão</span></div></div>
      <div className="navLabel">OPERAÇÃO</div>
      <nav>{nav.map(({id,name,icon:Icon})=><button key={id} onClick={()=>go(id)} className={page===id?"active":""} aria-current={page===id?"page":undefined}><Icon size={19}/>{name}</button>)}</nav>
      <div className="sideBottom"><span className="demoDot"/>Ambiente demonstrativo<span>v0.1</span></div>
    </aside>
    {mobileMenu&&<button aria-label="Fechar menu" className="backdrop" onClick={()=>setMobileMenu(false)}/>}
    <div className="workspace">
      <header className="topbar"><div className="topTitle"><button className="menuBtn" aria-label="Abrir menu" onClick={()=>setMobileMenu(!mobileMenu)}><Menu size={22}/></button><strong>{nav.find(n=>n.id===page)?.name}</strong></div><div className="unitSelect"><Building2 size={17}/><label className="sr" htmlFor="unit">Unidade</label><select id="unit" value={unit} onChange={e=>{setUnit(e.target.value as Unit);setCheckout(false);}}>{units.map(u=><option key={u}>{u}</option>)}</select><ChevronDown size={15}/></div></header>
      <main>
        <div className="demoBanner"><CircleAlert size={16}/>Dados de exemplo. Este sistema ainda não está autorizado a emitir documentos fiscais.</div>
        {feedback&&<div className="toast" role="status"><CheckCircle2 size={20}/>{feedback}<button aria-label="Fechar aviso" onClick={()=>setFeedback("")}><X size={17}/></button></div>}
        {page==="overview"&&<>
          <div className="heading"><div><h1>Visão geral</h1><p>Acompanhe os registros de teste da unidade {unit}.</p></div><button className="primary" onClick={()=>go("pdv")}>Abrir frente de caixa <ArrowRight size={18}/></button></div>
          <div className="metrics">
            {[{label:"Vendas registradas",value:String(unitSales.length),icon:ShoppingBag},{label:"Total registrado",value:money(gross),icon:Wallet},{label:"Ticket médio",value:money(unitSales.length?Math.round(gross/unitSales.length):0),icon:ClipboardList},{label:"Notas autorizadas",value:"0",icon:FileCheck2}].map(({label,value,icon:Icon})=><div className="metric" key={label}><Icon size={21}/><p>{label}</p><strong>{value}</strong></div>)}
          </div>
          <section className="panel"><div className="panelHead"><h2>Últimas vendas de teste</h2><button className="linkBtn" onClick={()=>go("sales")}>Todas as vendas <ArrowRight size={16}/></button></div>{saleRows(unitSales.slice(0,5))}</section>
        </>}
        {page==="pdv"&&<>
          <div className="heading"><div><h1>Frente de caixa</h1><p>{unit} · Operação de teste</p></div></div>
          <div className="pdvLayout"><section className="catalog"><div className="search"><Search size={20}/><input aria-label="Pesquisar produtos" placeholder="Buscar produto ou código..." value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button aria-label="Limpar pesquisa" onClick={()=>setQuery("")}><X size={17}/></button>}</div><div className="categories">{categories.map(c=><button key={c} className={c===category?"selected":""} onClick={()=>setCategory(c)}>{c}</button>)}</div><div className="productGrid">{filtered.map(p=><button className="product" key={p.id} onClick={()=>setCart(old=>addProduct(old,p))}><span className="productCategory">{p.category}</span><strong>{p.name}</strong><div><span>{money(p.cents)}</span><Plus size={19}/></div></button>)}</div>{!filtered.length&&<p className="noResults">Nenhum produto encontrado.</p>}</section>
          <aside className="cart panel"><div className="panelHead"><h2>Venda atual</h2><button className="iconButton" aria-label="Limpar venda" disabled={!cart.length} onClick={()=>setCart(()=>[])}><Trash2 size={19}/></button></div>
          <div className="cartItems">{cart.length?cart.map(i=><div className="cartItem" key={i.product.id}><div><strong>{i.product.name}</strong><small>{money(i.product.cents)} / un.</small><div className="qty"><button aria-label={"Diminuir "+i.product.name} onClick={()=>setCart(old=>changeQty(old,i.product.id,-1))}><Minus size={14}/></button><span>{i.qty}</span><button aria-label={"Aumentar "+i.product.name} onClick={()=>setCart(old=>changeQty(old,i.product.id,1))}><Plus size={14}/></button></div></div><strong>{money(i.qty*i.product.cents)}</strong></div>):<div className="empty"><ShoppingBag size={36}/><strong>Venda vazia</strong><p>Selecione produtos para começar.</p></div>}</div>
          <div className="total"><span>Total</span><strong>{money(total)}</strong></div><button className="primary full" disabled={!cart.length} onClick={()=>{setMethod("Pix");setCheckout(true);}}>Finalizar venda de teste <ArrowRight size={18}/></button></aside></div>
        </>}
        {page==="sales"&&<><div className="heading"><div><h1>Vendas</h1><p>Histórico local de testes · {unit}</p></div><button className="primary" onClick={()=>go("pdv")}>Nova venda <Plus size={18}/></button></div><section className="panel">{saleRows(unitSales)}</section></>}
        {page==="products"&&<><div className="heading"><div><h1>Produtos</h1><p>Catálogo demonstrativo com preços fictícios.</p></div></div><section className="panel"><div className="panelHead"><div className="search compact"><Search size={18}/><input aria-label="Pesquisar catálogo" placeholder="Buscar produto..." value={query} onChange={e=>setQuery(e.target.value)}/></div></div><div className="tableWrap"><table><thead><tr><th>Código</th><th>Produto</th><th>Categoria</th><th className="right">Preço de exemplo</th></tr></thead><tbody>{filtered.map(p=><tr key={p.id}><td>{p.id}</td><td>{p.name}</td><td>{p.category}</td><td className="right value">{money(p.cents)}</td></tr>)}</tbody></table>{!filtered.length&&<p className="noResults">Nenhum produto encontrado.</p>}</div></section></>}
        {page==="fiscal"&&<><div className="heading"><div><h1>Central fiscal</h1><p>Configuração por estabelecimento · {unit}</p></div><span className="tag warning">Não conectada</span></div><div className="fiscalGrid"><section className="panel"><div className="panelHead"><h2>Preparação para homologação</h2></div><div className="checklist">{["CNPJ e inscrição estadual confirmados","Credenciamento na SEFAZ confirmado","Certificado A1 instalado no servidor fiscal","Cadastro fiscal validado pela contabilidade","Teste de status da SEFAZ realizado","Emissão e cancelamento em homologação validados"].map(t=><div key={t}><span className="unchecked"/><span>{t}</span><span className="muted">Pendente</span></div>)}</div></section><section className="panel"><div className="panelHead"><h2>Ambiente fiscal</h2></div><div className="fiscalInfo"><p><strong>UF</strong><span>São Paulo</span></p><p><strong>Documentos planejados</strong><span>NF-e 55 · NFC-e 65</span></p><p><strong>Modo</strong><span>Homologação (futuro)</span></p><p><strong>Emissão em produção</strong><span>Bloqueada</span></p><div className="notice"><CircleAlert size={18}/>Configure o certificado somente no servidor fiscal. Nunca na interface web ou no GitHub.</div></div></section></div></>}
      </main>
    </div>
    {checkout&&<div className="modalBg" onClick={()=>setCheckout(false)}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onClick={e=>e.stopPropagation()}><div className="panelHead"><h2 id="checkout-title">Pagamento de teste</h2><button className="iconButton" aria-label="Fechar pagamento" onClick={()=>setCheckout(false)}><X size={20}/></button></div><p>Selecione apenas para simular o registro. Nenhuma cobrança será realizada.</p><div className="payGrid">{payments.map(p=><button className={p===method?"selected":""} key={p} onClick={()=>setMethod(p)} aria-pressed={p===method}>{p}</button>)}</div><div className="total"><span>Total</span><strong>{money(total)}</strong></div>{storageError&&<p role="alert">Não foi possível salvar localmente. Tente novamente.</p>}<button className="primary full" onClick={finish}>Confirmar simulação <CheckCircle2 size={19}/></button></section></div>}
  </div>;
}
