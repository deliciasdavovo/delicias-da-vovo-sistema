export type Unit = "Matriz" | "Vila Nova";
export type Payment = "Dinheiro" | "Pix" | "Débito" | "Crédito";
export type Product = { id: string; name: string; category: string; cents: number };
export type Sector = "Mesa" | "Balcão" | "Buffet";
export type CartItem = { product: Product; qty: number; sector?: Sector };
export type Ticket = { id: string; number: string; unit: Unit; openedAt: string; items: CartItem[] };
export type DemoState = { sales: Sale[]; tickets: Ticket[] };
export const demoCustomers = ["Consumidor não identificado", "Cliente teste A", "Cliente teste B", "Empresa teste"] as const;
export type DemoCustomer = typeof demoCustomers[number];
export type Sale = { id: string; unit: Unit; at: string; items: CartItem[]; method: Payment; total: number; fiscalStatus: "DEMO_NAO_FISCAL"; ticketNumber?: string; customer?: DemoCustomer };

export const money = (cents: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
export const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
export function cartTotal(items: readonly CartItem[]): number {
  return items.reduce((sum, i) => {
    if (!Number.isSafeInteger(i.product.cents) || i.product.cents < 0 || !Number.isSafeInteger(i.qty) || i.qty <= 0) throw new Error("Item inválido");
    const next = sum + i.product.cents * i.qty;
    if (!Number.isSafeInteger(next)) throw new Error("Total inválido");
    return next;
  }, 0);
}
export function addProduct(items: readonly CartItem[], product: Product): CartItem[] {
  const found = items.find(i => i.product.id === product.id);
  return found ? items.map(i => i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i) : [...items, { product, qty: 1 }];
}
export function changeQty(items: readonly CartItem[], id: string, delta: number): CartItem[] {
  if (!Number.isSafeInteger(delta)) throw new Error("Quantidade inválida");
  return items.map(i => i.product.id === id ? { ...i, qty: i.qty + delta } : i).filter(i => i.qty > 0);
}
export function createDemoSale(id: string, unit: Unit, items: readonly CartItem[], method: Payment, at: string, customer?: DemoCustomer): Sale {
  if (!items.length) throw new Error("Carrinho vazio");
  return { id, unit, at, method, customer, items: items.map(i => ({ product: { ...i.product }, qty: i.qty, sector: i.sector })), total: cartTotal(items), fiscalStatus: "DEMO_NAO_FISCAL" };
}

export function openTicket(tickets: readonly Ticket[], unit: Unit, number: string, id: string, at: string): Ticket {
  const raw = number.trim();
  if (!/^\d{1,6}$/.test(raw) || Number(raw) < 1) throw new Error("Informe um número de comanda de 1 a 6 dígitos.");
  const normalized = String(Number(raw)).padStart(3, "0");
  if (tickets.some(t => t.unit === unit && t.number === normalized)) throw new Error("Essa comanda já está aberta nesta unidade.");
  return { id, number: normalized, unit, openedAt: at, items: [] };
}
export function addTicketProduct(items: readonly CartItem[], product: Product, sector: Sector): CartItem[] {
  const found = items.find(i => i.product.id === product.id && i.sector === sector);
  return found ? items.map(i => i === found ? { ...i, qty: i.qty + 1 } : i) : [...items, { product, qty: 1, sector }];
}
export function changeTicketQty(items: readonly CartItem[], id: string, sector: Sector | undefined, delta: number): CartItem[] {
  if (!Number.isSafeInteger(delta)) throw new Error("Quantidade inválida");
  return items.map(i => i.product.id === id && i.sector === sector ? { ...i, qty: i.qty + delta } : i).filter(i => i.qty > 0);
}
export function settleTicket(state: DemoState, ticketId: string, unit: Unit, saleId: string, method: Payment, at: string, customer?: DemoCustomer): DemoState {
  const ticket = state.tickets.find(t => t.id === ticketId && t.unit === unit);
  if (!ticket) throw new Error("Comanda não encontrada nesta unidade.");
  const sale = { ...createDemoSale(saleId, unit, ticket.items, method, at, customer), ticketNumber: ticket.number };
  return { sales: [sale, ...state.sales], tickets: state.tickets.filter(t => t.id !== ticketId) };
}
