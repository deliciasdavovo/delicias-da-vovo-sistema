export type Unit = "Matriz" | "Vila Nova";
export type Payment = "Dinheiro" | "Pix" | "Débito" | "Crédito";
export type Product = { id: string; name: string; category: string; cents: number };
export type CartItem = { product: Product; qty: number };
export type Sale = { id: string; unit: Unit; at: string; items: CartItem[]; method: Payment; total: number; fiscalStatus: "DEMO_NAO_FISCAL" };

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
export function createDemoSale(id: string, unit: Unit, items: readonly CartItem[], method: Payment, at: string): Sale {
  if (!items.length) throw new Error("Carrinho vazio");
  return { id, unit, at, method, items: items.map(i => ({ product: { ...i.product }, qty: i.qty })), total: cartTotal(items), fiscalStatus: "DEMO_NAO_FISCAL" };
}
