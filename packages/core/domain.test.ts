import { test } from "node:test";
import { strict as assert } from "node:assert";
import { addProduct, changeQty, cartTotal, createDemoSale, normalize, openTicket, addTicketProduct, changeTicketQty, settleTicket } from "./domain.ts";
const product = { id: "1", name: "Café", category: "Cafeteria", cents: 650 };
test("soma em centavos, sem imprecisão decimal", () => {
  const cart = addProduct(addProduct([], product), product);
  assert.equal(cartTotal(cart), 1300);
  assert.equal(changeQty(cart, product.id, -2).length, 0);
});
test("venda demonstrativa permanece não fiscal e guarda snapshot", () => {
  const cart = addProduct([], product);
  const sale = createDemoSale("abc", "Matriz", cart, "Pix", "2026-12-19T12:00:00Z");
  assert.equal(sale.fiscalStatus, "DEMO_NAO_FISCAL");
  assert.equal(sale.total, 650);
  assert.equal(sale.unit, "Matriz");
  assert.equal(sale.items[0].qty, 1);
  assert.notEqual(sale.items[0].product, product);
});
test("bloqueia cesta vazia e valores inválidos", () => {
  assert.throws(() => createDemoSale("x", "Matriz", [], "Pix", "2026-12-19"));
  assert.throws(() => cartTotal([{product: {...product, cents: 0.5}, qty: 1}]));
  assert.throws(() => cartTotal([{product, qty: -1}]));
});
test("busca ignora caixa e acento", () => assert.equal(normalize(" Café "), "cafe"));

test("comanda numerada é exclusiva dentro da unidade; outra unidade pode usar o mesmo número", () => {
  const first = openTicket([], "Matriz", "027", "a", "2026-12-19T12:00:00Z");
  assert.equal(first.number, "027");
  assert.throws(() => openTicket([first], "Matriz", "27", "b", first.openedAt));
  assert.throws(() => openTicket([first], "Matriz", "0", "b", first.openedAt));
  assert.equal(openTicket([first], "Vila Nova", "27", "b", first.openedAt).number, "027");
});
test("produtos iguais em setores diferentes não misturam suas quantidades", () => {
  let items = addTicketProduct([], product, "Mesa");
  items = addTicketProduct(items, product, "Balcão");
  items = addTicketProduct(items, product, "Mesa");
  assert.equal(items.length, 2);
  assert.equal(cartTotal(items), 1950);
  items = changeTicketQty(items, product.id, "Mesa", -1);
  assert.equal(cartTotal(items), 1300);
  assert.equal(items.find(i => i.sector === "Balcão")?.qty, 1);
});
test("fechamento registra uma única venda com setores e impede a repetição", () => {
  const ticket = openTicket([], "Matriz", "27", "a", "2026-12-19T12:00:00Z");
  ticket.items = addTicketProduct([], product, "Mesa");
  const state = {sales: [], tickets: [ticket]};
  assert.throws(() => settleTicket(state, "a", "Vila Nova", "v", "Pix", ticket.openedAt));
  const next = settleTicket(state, "a", "Matriz", "v", "Pix", ticket.openedAt);
  assert.equal(next.tickets.length, 0);
  assert.equal(next.sales[0].ticketNumber, "027");
  assert.equal(next.sales[0].items[0].sector, "Mesa");
  assert.equal(next.sales[0].total, 650);
  assert.equal(next.sales[0].fiscalStatus, "DEMO_NAO_FISCAL");
  assert.throws(() => settleTicket(next, "a", "Matriz", "v2", "Pix", ticket.openedAt));
});
