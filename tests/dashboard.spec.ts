import {test,expect} from "@playwright/test";
test("painel ilustra dados sem criar vendas e alterna o modo real",async({page})=>{
 await page.goto("/");
 await expect(page.getByRole("heading",{name:"Painel de gestão"})).toBeVisible();
 await expect(page.getByText("Dados fictícios para visualizar o painel", {exact:false})).toBeVisible();
 await page.getByRole("button",{name:"Últimos 7 dias",exact:true}).click();
 await expect(page.getByRole("button",{name:"Últimos 7 dias",exact:true})).toHaveAttribute("aria-pressed","true");
 await page.getByRole("button",{name:"Registros locais",exact:true}).click();
 await expect(page.locator(".dashMetric.wine")).toContainText("0,00");
 await page.getByRole("button",{name:"Abrir frente de caixa"}).click();
 await page.getByRole("button",{name:"Modo grade"}).click();
 await expect(page.locator(".productTiles")).toBeVisible();
 await page.getByRole("button",{name:"Modo lista"}).click();
 await expect(page.locator(".productList")).toBeVisible();
 await page.getByRole("button",{name:"Vendas",exact:true}).click();
 await expect(page.getByText("Nenhuma venda demonstrativa")).toBeVisible();
});
test("painel e caixa adaptam-se a telas pequenas",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto("/");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 await page.getByRole("button",{name:"Abrir frente de caixa"}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});
