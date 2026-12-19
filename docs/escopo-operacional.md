# Escopo operacional — Delícias da Vovó

Referências de produto: vídeo explicativo e fotos de telas enviados pela gestora em 19/12/2026. O vídeo demonstra cenários de padaria, não uma navegação completa pelo sistema; os campos das fotos têm resolução limitada. São referências de requisitos, não ativos visuais a reproduzir.

## Jornada da comanda

1. Abertura de ficha numerada, vinculada à unidade e única enquanto estiver aberta.
2. Atendimento registra pedidos para a ficha; mesa e número de comanda são referências distintas. A comandinha acompanha o cliente.
3. Uma comanda recebe lançamentos de várias origens: salão/mesa, balcão, buffet por quilo e frios. Cada lançamento conserva preço, quantidade, origem, operador, horário e auditoria.
4. Pedidos preparados são roteados por produto/estação à chapa, cozinha, café, confeitaria ou outro destino configurável. A impressão e/ou tela de produção confirma ou registra o erro de entrega, com reimpressão auditada.
5. Caixa ou totem consulta o consumo consolidado; totalmente pago, encerra a comanda. A liberação só ocorre com pagamento reconciliado e estado fiscal tratado conforme regras aplicáveis.
6. A emissão NFC-e/NF-e é uma etapa fiscal real independente do registro de pagamento; não presumir autorização. Identificar documento fiscal vs. pedido de produção/comprovante interno.

## Módulos

| Módulo | Requisitos | Situação |
| --- | --- | --- |
| Visão geral | Unidade, período, faturamento, vendas por hora, formas de pagamento, ticket médio, caixas e comandas | Protótipo local, sem filtro de período |
| Comandas | Fichas numeradas, origens, mesa, transferência, leitura de código, fechamento e liberação | Abertura, itens por setor e fechamento simulado locais |
| PDV | Venda avulsa, busca/código de barras, múltiplos meios de pagamento, sangria, suprimento, abertura/fechamento, permissões | Venda avulsa e simulação de um meio |
| Salão e produção | Mapa de mesas, app de atendente, cardápio, roteamento a estações, fila de preparação | Planejado |
| Balanças | Peso, tara, preço por kg, etiqueta/código de barras, integração conforme modelos disponíveis | Planejado, sem cálculo por peso |
| Totem | Consulta de comanda, pagamento, comprovantes, controle de acesso do gerente e monitoramento | Planejado |
| Delivery | Pedidos próprios, integração autorizada com iFood, expedição | Planejado |
| Fiscal | NFC-e e NF-e, eventos, XML, contingência, impressão do documento auxiliar, regras de SP e validação contábil | Estrutura inicial, não conectado/emite |
| Produtos e estoque | Cadastro, unidade de medida, NCM e tributação, entrada por compra/XML, saídas, perdas, inventário, transferências | Catálogo fictício |
| Fichas técnicas | Ingredientes e rendimentos, custos, baixa de insumos, planejamento de produção | Planejado |
| Financeiro | Conferência por caixa e forma, contas a pagar/receber, conciliação, fluxo de caixa, DRE | Planejado |
| Relatórios | Vendas por produto/hora, margem, curva ABC, cancelamentos, perdas, comparação entre unidades | Vendas por hora e valores por pagamento locais |
| Pessoas | Simulação de cobertura por hora em relação ao histórico, escala, custo | Planejado |

## Experiência visual

Interface original, com verde-mata da identidade da Delícias da Vovó, branco/creme, destaque moderado em dourado, vermelho reservado a erro e alerta. Tipografia sem serifa de alta legibilidade, botões grandes no caixa, total sempre claro, navegação persistente e foco nas tarefas. As imagens de referência mostram um painel gerencial com indicadores, gráficos e conferência e uma tela de venda com campos de lançamento e total em destaque; não inferimos texto pequeno nem fontes exatas. A versão 0.2 incorpora indicadores funcionais, referência da ficha e atalhos claros, sem repetir a composição visual proprietária.

## Critérios antes de piloto real

- Persistência PostgreSQL, RLS e autenticação por papel/unidade. Integridade transacional de comandas, caixa e vendas, concorrência entre terminais, idempotência e auditoria.
- Testar rede instável, filas duráveis, reconciliação, interrupção de energia e restauração de backup. Protótipo local não garante sincronização, isolamento de acesso ou operação offline fiscal e é restrito a um navegador; não lançar vendas reais nele.
- Definir modelos de impressora, balança, scanner, TEF/adquirente e tipos de pagamento; testar em bancada e piloto.
- Motor fiscal homologado e validado pela contabilidade, segredos protegidos, autorização/rejeição/timeout/contingência, guarda e consulta de XML.
- Começar com uma estação/caixa de uma unidade e manter o sistema atual enquanto se testa.
