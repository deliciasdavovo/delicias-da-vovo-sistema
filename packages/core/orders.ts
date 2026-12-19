import type { Unit, Product } from "./domain.ts";
export type OrderStatus = "Orçamento" | "Confirmada" | "Em produção" | "Pronta" | "Entregue" | "Cancelada";
export type OrderLine = { id: string; product: Product; qty: number; notes: string };
export type OrderInput = {
  customer: string;
  contact: string;
  fulfillment: "Retirada" | "Entrega";
  address: string;
  productionAt: string;
  deliveryAt: string;
  paymentTerms: "Na retirada/entrega" | "À vista antecipado" | "A prazo";
  notes: string;
  lines: OrderLine[];
};
export type Order = OrderInput & { id: string; unit: Unit; status: OrderStatus; total: number; createdAt: string; history: {status: OrderStatus; at: string}[]; fiscalStatus: "DEMO_NAO_FISCAL" };
export const orderStatuses: OrderStatus[] = ["Orçamento","Confirmada","Em produção","Pronta","Entregue","Cancelada"];
const transitions: Record<OrderStatus, OrderStatus[]> = {
  "Orçamento": ["Confirmada","Cancelada"],
  "Confirmada": ["Orçamento","Em produção","Cancelada"],
  "Em produção": ["Pronta","Cancelada"],
  "Pronta": ["Entregue","Cancelada"],
  "Entregue": [],
  "Cancelada": []
};

export function orderTotal(lines: readonly OrderLine[]): number {
  return lines.reduce((sum, line) => {
    if (!Number.isSafeInteger(line.qty) || line.qty < 1 || !Number.isSafeInteger(line.product.cents) || line.product.cents < 0) throw new Error("Quantidade ou preço inválido.");
    const next = sum + line.qty * line.product.cents;
    if (!Number.isSafeInteger(next)) throw new Error("Valor total inválido.");
    return next;
  }, 0);
}
function validLocalDatetime(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return false;
  const date = new Date(value + ":00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0,16) === value;
}
function validate(input: OrderInput): OrderInput {
  if (!input.customer.trim()) throw new Error("Informe o nome fictício do cliente.");
  if (input.fulfillment === "Entrega" && !input.address.trim()) throw new Error("Informe o endereço fictício de entrega.");
  if (!validLocalDatetime(input.productionAt) || !validLocalDatetime(input.deliveryAt)) throw new Error("Informe datas e horários válidos.");
  if (input.productionAt >= input.deliveryAt) throw new Error("A produção precisa ser agendada antes da entrega ou retirada.");
  if (!input.lines.length) throw new Error("Adicione pelo menos um item.");
  if (new Set(input.lines.map(line=>line.id)).size !== input.lines.length) throw new Error("Itens duplicados.");
  orderTotal(input.lines);
  return {...input, customer:input.customer.trim(), contact:input.contact.trim(), address:input.fulfillment==="Entrega"?input.address.trim():"", notes:input.notes.trim(), lines:input.lines.map(l=>({...l,product:{...l.product},notes:l.notes.trim()}))};
}
export function createOrder(id: string, unit: Unit, input: OrderInput, at: string): Order {
  const validated = validate(input);
  return {...validated,id,unit,status:"Orçamento",total:orderTotal(validated.lines),createdAt:at,history:[{status:"Orçamento",at}],fiscalStatus:"DEMO_NAO_FISCAL"};
}
export function editOrder(order: Order, input: OrderInput): Order {
  if (order.status !== "Orçamento") throw new Error("Volte para orçamento antes de editar.");
  const validated=validate(input);
  return {...order,...validated,total:orderTotal(validated.lines)};
}
export function permittedOrderStatuses(status: OrderStatus): readonly OrderStatus[] {return transitions[status];}
export function transitionOrder(order: Order, status: OrderStatus, at: string): Order {
  if (!transitions[order.status].includes(status)) throw new Error("Mudança de status não permitida.");
  return {...order,status,history:[...order.history,{status,at}]};
}
