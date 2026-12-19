# Delícias da Vovó — Sistema de gestão

Código da demonstração para a futura operação da Delícias da Vovó (Matriz e Vila Nova), em Itu/SP.

## Acessar a demonstração online

[**Abrir o Sistema Delícias da Vovó**](https://deliciasdavovo.github.io/delicias-da-vovo-sistema/)

A interface é publicada automaticamente pelo workflow `Publicar demonstração no GitHub Pages`, com **GitHub Actions** selecionado como fonte em Settings → Pages. O endereço acima é da demonstração pública, sem dados reais.

## Demonstração 0.6

- Sistema visual próprio em bordô e creme, navegação gerencial/atendimento/administração, painel com indicadores, filtros de período, histórico e composição de pagamento. A amostra ilustrativa é isolada de toda a operação real.
- Frente de caixa com consulta tabular ou em grade, código de produto, total destacado, resumo e atalhos de operação.
- Busca de produtos, seleção por categoria, ajustes de quantidade, cálculo em centavos, pagamento simulado e histórico separado por unidade no navegador.
- Comandas numeradas por unidade, lançamentos por setor (mesa, balcão, buffet apenas por unidade no protótipo), fechamento simulado e histórico local. Painel por horário e método de pagamento baseado nos registros de teste.
- Encomendas locais de teste: cliente fictício, produção e retirada/entrega em horários distintos, itens com observação, orçamento, fluxo de status e layout interno para impressão. Sem cobrança, estoque ou fiscal integrados.
- Relatórios locais de vendas: período, ranking Top 10/20/50, curva ABC baseada na receita, clientes fictícios no checkout e simulação matemática de reajuste sem alterar preços.
- Caixa de teste por unidade: abertura com operador e fundo fictícios, lançamentos por código e quantidade, consulta de ficha aberta, atalhos F7/F8/F12, conferência e fechamento. Não há integração com TEF, balança, impressão fiscal ou movimentação de dinheiro.
- Preços fictícios. Nenhuma cobrança, impressão ou emissão fiscal real.
- Núcleo TypeScript testável e migração SQL inicial isolada (sem conexão com Supabase).
- Esqueleto do módulo fiscal PHP para consultar o status da NFC-e em homologação e diretórios planejados para desktop/mobile.

## Rodar localmente

Node.js 22.12+ ou 24 recomendado.

```bash
npm ci
npm run dev
```

Abra a URL local informada pelo Vite. Para testes e build:

```bash
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

## Segurança fiscal

Não envie certificados A1/PFX, senhas, CSC, XML de clientes ou chaves privadas para o GitHub. Não use este protótipo para vendas reais. A consulta fiscal deve rodar em ambiente de homologação no servidor (veja [serviço fiscal](services/fiscal/README.md)). O módulo fiscal não está integrado à interface e nenhuma emissão foi implementada.

Veja [arquitetura e próximos marcos](docs/architecture.md) e [escopo operacional](docs/escopo-operacional.md). Aplicativos desktop, Android e iOS, integração com equipamentos, estoque, autenticação e persistência compartilhada são próximas etapas, não recursos prontos.
