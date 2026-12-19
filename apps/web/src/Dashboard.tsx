import {useMemo,useState} from "react";
import {ArrowRight,CalendarDays,Clock3,CreditCard,ReceiptText,ShoppingBag,Ticket,Wallet,TrendingUp,Store,Package,ChevronRight} from "lucide-react";
import {money} from "../../../packages/core/domain.ts";
import type {Sale,Unit,Payment} from "../../../packages/core/domain.ts";
import {localDay} from "../../../packages/core/reports.ts";

type Row={id:string;at:string;method:Payment;total:number};
type Destination="pdv"|"tickets"|"orders"|"reports"|"products"|"sales"|"fiscal";
const methods:Payment[]=["Pix","Crédito","Débito","Dinheiro"];
const colors=["#447f71","#3874a4","#b7803a","#8d526a"];
const nf=new Intl.NumberFormat("pt-BR");
const dt=new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"short",timeZone:"America/Sao_Paulo"});
const dateTime=new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",timeZone:"America/Sao_Paulo"});
const hourFmt=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",hourCycle:"h23",timeZone:"America/Sao_Paulo"});
function exampleRows(unit:Unit):Row[]{
 const today=localDay(new Date().toISOString()); const seed=unit==="Matriz"?6:13;
 const result:Row[]=[];
 for(let day=0;day<7;day++){
  const d=new Date(today+"T12:00:00-03:00");d.setUTCDate(d.getUTCDate()-day);
  const key=localDay(d.toISOString());
  for(let hour=7;hour<=20;hour++){
   const count=[4,8,12,10,5,4,8,4,3,6,10,8,5,2][hour-7]+((day+seed)%3);
   for(let i=0;i<count;i++)result.push({id:"AM-"+day+"-"+hour+"-"+i,at:new Date(key+"T"+String(hour).padStart(2,"0")+":"+String((i*7+seed)%60).padStart(2,"0")+":00-03:00").toISOString(),method:methods[(i+hour+day)%4],total:((i*17+hour*9+day*3+seed)%5100)+750});
  }
 }
 return result.sort((a,b)=>b.at.localeCompare(a.at));
}
export default function Dashboard({unit,sales,ticketCount,cashOpen,go}:{unit:Unit;sales:Sale[];ticketCount:number;cashOpen:boolean;go:(page:Destination)=>void}){
 const [mode,setMode]=useState<"example"|"local">(()=>sales.length?"local":"example");
 const [period,setPeriod]=useState<"today"|"week"|"all">("today");
 const examples=useMemo(()=>exampleRows(unit),[unit]);
 const today=localDay(new Date().toISOString());
 const weekDate=new Date(today+"T12:00:00-03:00");weekDate.setUTCDate(weekDate.getUTCDate()-6);
 const start=period==="today"?today:period==="week"?localDay(weekDate.toISOString()):"";
 const rows=(mode==="example"?examples:sales).filter(r=>!start||localDay(r.at)>=start);
 const total=rows.reduce((sum,r)=>sum+r.total,0);
 const average=rows.length?Math.round(total/rows.length):0;
 const hourData=Array.from({length:24},(_,h)=>({h,total:rows.filter(r=>Number(hourFmt.format(new Date(r.at)))===h).reduce((n,r)=>n+r.total,0)}));
 const chart=hourData.slice(6,23);const peak=Math.max(...chart.map(h=>h.total),100);
 const chartMax=Math.max(100, Math.ceil(peak/10000)*10000);
 const breakdown=methods.map((m,i)=>({name:m,total:rows.filter(r=>r.method===m).reduce((n,r)=>n+r.total,0),color:colors[i]}));
 const metrics=[{label:"Faturamento",value:money(total),foot:"Vendas registradas no período",icon:Wallet,tone:"wine"},{label:"Vendas realizadas",value:nf.format(rows.length),foot:"Cupons de teste",icon:ReceiptText,tone:"blue"},{label:"Ticket médio",value:money(average),foot:"Valor médio por venda",icon:TrendingUp,tone:"green"},{label:"Comandas abertas",value:String(ticketCount),foot:"Em atendimento agora · local",icon:Ticket,tone:"amber"},{label:"Caixa 01",value:cashOpen?"Aberto":"Fechado",foot:"Situação atual · local",icon:Store,tone:"slate"}];
 const actions=[{label:"Frente de caixa",desc:"Registrar uma nova venda",icon:ShoppingBag,id:"pdv"},{label:"Comandas",desc:"Consultar fichas abertas",icon:Ticket,id:"tickets"},{label:"Encomendas",desc:"Organizar produção e entrega",icon:CalendarDays,id:"orders"},{label:"Produtos",desc:"Consultar catálogo",icon:Package,id:"products"}] as const;
 return <div className="dashboard">
  <div className="heading dashboardHeading"><div><h1>Painel de gestão</h1><p>Unidade {unit} <span className="inlineDot"/> {dt.format(new Date())}</p></div><button className="primary bigAction" onClick={()=>go("pdv")}><ShoppingBag size={17}/> Abrir frente de caixa <ArrowRight size={16}/></button></div>
  <div className="dashboardTools"><div className="periodTabs" role="group" aria-label="Período do painel">{([{id:"today",title:"Hoje"},{id:"week",title:"Últimos 7 dias"},{id:"all",title:"Todo período"}] as const).map(i=><button key={i.id} className={period===i.id?"active":""} aria-pressed={period===i.id} onClick={()=>setPeriod(i.id)}>{i.title}</button>)}</div><div className="dataSwitch" role="group" aria-label="Origem dos dados"><button className={mode==="local"?"active":""} onClick={()=>setMode("local")} aria-pressed={mode==="local"}>Registros locais</button><button className={mode==="example"?"active":""} onClick={()=>setMode("example")} aria-pressed={mode==="example"}>Exemplo ilustrativo</button></div></div>
  {mode==="example"&&<div className="exampleNotice"><span className="sampleDot"/> Dados fictícios para visualizar o painel; não entram no caixa, vendas ou relatórios.</div>}
  <div className="dashMetrics">{metrics.map(({label,value,foot,icon:Icon,tone})=><div className={"dashMetric "+tone} key={label}><div className="metricTop"><span>{label}</span><span className="metricIcon"><Icon size={19}/></span></div><strong>{value}</strong><small>{foot}</small></div>)}</div>
  <div className="dashboardCharts">
   <section className="panel mainChart"><div className="panelHead"><div><h2>Movimento de vendas</h2><p>Faturamento por hora</p></div><span className="chartLegend"><i/> {mode==="example"?"Ilustrativo":"Registrado"}</span></div><div className="chartBody"><div className="chartAxis">{[1,.75,.5,.25,0].map(n=><span key={n}>{money(Math.round(chartMax*n))}</span>)}</div><div className="chartPlot"><div className="chartLines"><i/><i/><i/><i/><i/></div><div className="chartBars">{chart.map(h=><div className="chartBarCol" key={h.h} title={h.h+"h · "+money(h.total)}><div className="chartBarTrack"><div className="chartBar" style={{height:(h.total/chartMax*100)+"%"}}/></div><span>{h.h%2===0?h.h+"h":""}</span></div>)}</div></div></div><div className="chartFooter"><Clock3 size={14}/> Faixa de 06h a 22h <button className="linkBtn" onClick={()=>go("reports")}>Ver relatórios <ChevronRight size={15}/></button></div></section>
   <section className="panel paymentChart"><div className="panelHead"><div><h2>Formas de pagamento</h2><p>Recebimentos por modalidade</p></div><CreditCard size={19}/></div><div className="payTotal"><span>Total registrado</span><strong>{money(total)}</strong></div><div className="paySegments" aria-label="Distribuição de pagamentos">{breakdown.map(b=><div key={b.name} title={b.name+" · "+money(b.total)} style={{background:b.color,width:(total?b.total/total*100:25)+"%",opacity:total?1:.18}}/>)}</div><div className="paymentBreakdown">{breakdown.map(b=><div key={b.name}><i style={{background:b.color}}/><span>{b.name}</span><small>{total?Math.round(b.total/total*100):0}%</small><strong>{money(b.total)}</strong></div>)}</div></section>
  </div>
  <div className="dashboardLower"><section className="panel"><div className="panelHead"><div><h2>Operação</h2><p>Acesso rápido aos módulos</p></div></div><div className="quickActions">{actions.map(({label,desc,icon:Icon,id})=><button key={id} onClick={()=>go(id)}><span className="quickIcon"><Icon size={20}/></span><span><strong>{label}</strong><small>{desc}</small></span><ChevronRight size={16}/></button>)}</div></section><section className="panel"><div className="panelHead"><div><h2>Últimos movimentos</h2><p>{mode==="example"?"Amostra ilustrativa":"Vendas de teste da unidade"}</p></div><button className="linkBtn" onClick={()=>go("sales")}>Ver vendas <ChevronRight size={15}/></button></div>{rows.length?<div className="tableWrap"><table className="dashboardTable"><thead><tr><th>Horário</th><th>Pagamento</th><th className="right">Valor</th></tr></thead><tbody>{rows.slice(0,4).map(r=><tr key={r.id}><td>{dateTime.format(new Date(r.at))}</td><td>{r.method}</td><td className="right value">{money(r.total)}</td></tr>)}</tbody></table></div>:<div className="empty compactEmpty"><ReceiptText size={27}/><strong>Nenhuma venda demonstrativa</strong><p>Registre uma venda no caixa de teste.</p></div>}</section></div>
 </div>
}
