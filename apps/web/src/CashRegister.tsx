import {useState} from "react";
import {Wallet,LockKeyhole,Unlock,CheckCircle2} from "lucide-react";
import type {DemoState,Unit} from "../../../packages/core/domain.ts";
import {money} from "../../../packages/core/domain.ts";
import {activeCash,cashSummary,closeCash,demoOperators,openCash,parseCash} from "../../../packages/core/cash.ts";
import type {DemoOperator} from "../../../packages/core/cash.ts";
const dateLabel=(iso:string)=>new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"short",timeZone:"America/Sao_Paulo"}).format(new Date(iso));
export default function CashRegister({state,unit,onSave,canClose}:{state:DemoState;unit:Unit;onSave:(next:DemoState)=>boolean;canClose:boolean}){
 const opened=activeCash(state,unit);
 const [operator,setOperator]=useState<DemoOperator>(demoOperators[0]);
 const [opening,setOpening]=useState("0,00");
 const [counted,setCounted]=useState("");
 const [viewClose,setViewClose]=useState(false);
 const [error,setError]=useState("");
 const previous=(state.cashSessions??[]).filter(c=>c.unit===unit&&c.closedAt).at(-1);
 const summary=opened?cashSummary(opened,state.sales):null;
 function begin(){
  try{if(onSave(openCash(state,unit,crypto.randomUUID(),operator,parseCash(opening),new Date().toISOString()))){setOpening("0,00");setError("");setCounted("");}}
  catch(e){setError(e instanceof Error?e.message:"Não foi possível abrir.");}
 }
 function close(){
  if(!canClose){setError("Finalize ou limpe a venda avulsa antes de fechar o caixa.");return;}
  try{if(onSave(closeCash(state,unit,parseCash(counted),new Date().toISOString()))){setViewClose(false);setCounted("");setError("");}}
  catch(e){setError(e instanceof Error?e.message:"Não foi possível fechar.");}
 }
 return <section className="panel cashPanel">
  <div className="cashMain">
   <div className="cashIdentity"><div className={"cashIcon "+(opened?"cashOpen":"")}>{opened?<Unlock size={21}/>:<LockKeyhole size={21}/>}</div><div><h2>Caixa 01 <span className={"tag "+(!opened?"warning":"")}>{opened?"Aberto · teste":"Fechado"}</span></h2><p>{opened?opened.operator+" · "+dateLabel(opened.openedAt):"Abra para finalizar vendas demonstrativas."}</p></div></div>
   {!opened?<form onSubmit={e=>{e.preventDefault();begin();}} className="cashInputs"><label>Operador<select aria-label="Operador de teste" value={operator} onChange={e=>setOperator(e.target.value as DemoOperator)}>{demoOperators.map(o=><option key={o}>{o}</option>)}</select></label><label>Fundo de caixa (R$)<input value={opening} inputMode="decimal" onChange={e=>setOpening(e.target.value)} required/></label><button className="primary" type="submit"><Wallet size={17}/> Abrir caixa de teste</button></form>:<div className="cashCurrent"><div><span>Total deste caixa</span><strong>{money(summary!.total)}</strong></div><button className="secondary" onClick={()=>{setViewClose(!viewClose);setError("");}}>{viewClose?"Ocultar conferência":"Conferir e fechar caixa"}</button></div>}
  </div>
  {opened&&viewClose&&<div className="cashReconciliation"><div className="cashNumbers"><div><span>Fundo de abertura</span><strong>{money(opened.opening)}</strong></div>{Object.entries(summary!.payments).map(([name,value])=><div key={name}><span>{name}</span><strong>{money(value)}</strong></div>)}<div><span>Dinheiro esperado</span><strong>{money(summary!.expected)}</strong></div></div><form className="cashInputs" onSubmit={e=>{e.preventDefault();close();}}><label>Dinheiro contado (R$)<input inputMode="decimal" required value={counted} onChange={e=>{setCounted(e.target.value);setError("");}} placeholder="0,00"/></label><button type="submit" className="primary" disabled={!canClose}>Confirmar fechamento de teste</button></form>{!canClose&&<p className="orderHint">Finalize ou limpe a venda avulsa antes de fechar o caixa.</p>}<p className="orderHint">Conferência interna simulada. Não movimenta dinheiro e não inclui sangrias ou suprimentos.</p></div>}
  {!opened&&previous&&<div className="lastCash"><CheckCircle2 size={17}/><span>Último fechamento: {dateLabel(previous.closedAt!)} · Esperado {money(previous.expectedAtClose??0)} · Contado {money(previous.counted??0)} · <strong>Diferença {money((previous.counted??0)-(previous.expectedAtClose??0))}</strong></span></div>}
  {error&&<p className="cashError" role="alert">{error}</p>}
 </section>
}
