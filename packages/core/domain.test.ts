import { test } from "node:test";
import { strict as assert } from "node:assert";
import { addProduct, changeQty, cartTotal, createDemoSale, normalize } from "./domain.ts";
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
