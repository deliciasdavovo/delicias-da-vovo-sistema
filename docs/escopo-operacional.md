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
| PDV | Venda avulsa, busca/código de barras, múltiplos meios de pagamento, sangria, suprimento, abertura/fechamento, permissões | Venda avulsa, código/quantidade inteira, caixa de teste com abertura/conferência e um meio simulado |
| Salão e produção | Mapa de mesas, app de atendente, cardápio, roteamento a estações, fila de preparação | Planejado |
| Balanças | Peso, tara, preço por kg, etiqueta/código de barras, integração conforme modelos disponíveis | Planejado, sem cálculo por peso |
| Totem | Consulta de comanda, pagamento, comprovantes, controle de acesso do gerente e monitoramento | Planejado |
| Delivery | Pedidos próprios, integração autorizada com iFood, expedição | Planejado |
| Encomendas | Orçamento, cliente, produtos e detalhes, horários independentes de produção e entrega/retirada, ordem interna e solicitação fiscal, condições de pagamento | Protótipo local com agenda, orçamento, status e impressão pelo navegador; sem integração financeira/fiscal/estoque |
| Fiscal | NFC-e e NF-e, eventos, XML, contingência, impressão do documento auxiliar, regras de SP e validação contábil | Estrutura inicial, não conectado/emite |
| Produtos e estoque | Cadastro, unidade de medida, NCM e tributação, entrada por compra/XML, saídas, perdas, inventário, transferências | Catálogo fictício |
| Fichas técnicas | Ingredientes e rendimentos, custos, baixa de insumos, planejamento de produção | Planejado |
| Financeiro | Conferência por caixa e forma, contas a pagar/receber, conciliação, fluxo de caixa, DRE | Planejado |
| Relatórios | Vendas por produto/hora, margem, curva ABC, cancelamentos, perdas, comparação entre unidades | Vendas por hora, pagamentos, ranking de produtos e clientes de teste, curva ABC e simulador de reajuste locais |
| Pessoas | Simulação de cobertura por hora em relação ao histórico, escala, custo | Planejado |

## Experiência visual

Interface original, com verde-mata da identidade da Delícias da Vovó, branco/creme, destaque moderado em dourado, vermelho reservado a erro e alerta. Tipografia sem serifa de alta legibilidade, botões grandes no caixa, total sempre claro, navegação persistente e foco nas tarefas. As imagens de referência mostram um painel gerencial com indicadores, gráficos e conferência e uma tela de venda com campos de lançamento e total em destaque; não inferimos texto pequeno nem fontes exatas. A versão 0.2 incorpora indicadores funcionais, referência da ficha e atalhos claros, sem repetir a composição visual proprietária.

## Critérios antes de piloto real

- Persistência PostgreSQL, RLS e autenticação por papel/unidade. Integridade transacional de comandas, caixa e vendas, concorrência entre terminais, idempotência e auditoria.
- Testar rede instável, filas duráveis, reconciliação, interrupção de energia e restauração de backup. Protótipo local não garante sincronização, isolamento de acesso ou operação offline fiscal e é restrito a um navegador; não lançar vendas reais nele.
- Definir modelos de impressora, balança, scanner, TEF/adquirente e tipos de pagamento; testar em bancada e piloto.
- Motor fiscal homologado e validado pela contabilidade, segredos protegidos, autorização/rejeição/timeout/contingência, guarda e consulta de XML.
- Começar com uma estação/caixa de uma unidade e manter o sistema atual enquanto se testa.


## Encomendas e agenda de produção

Referência adicional (Reel Chef à Chef de ~47s, enviado em 19/12/2026): durante a conversa aparece a demanda de encomenda de bolo com especificações e retirada agendada. A demonstração mostra dois horários (produção e entrega/retirada), cliente, condição comercial, itens e ações de impressão, orçamento e solicitação fiscal. Não concluímos como funciona internamente o faturamento ou a baixa de estoque pelo vídeo.

Fluxo próprio: orçamento editável → confirmação → produção → pronto → entrega/retirada. Retorno à fase de orçamento antes de iniciar a produção. Cancelamento explícito e registro do histórico de status. Cada item guarda preço, quantidade e observações personalizadas; a equipe tem uma impressão interna da encomenda, identificada como não fiscal. Na versão de teste os produtos são fictícios, quantidades inteiras, datas locais de São Paulo, condição de pagamento declarada (não quitada), sem frete, integração com estoque, faturamento, envio por WhatsApp ou dados reais de clientes. Em produção, exigir autenticação e auditoria, controle de concorrência, reserva de ingredientes e capacidade de produção, confirmação de pagamento/entrada, emissão fiscal idempotente, permissão de cancelamento, informações por setor, e tratamento seguro dos dados pessoais de clientes.


## Inteligência comercial

Referência adicional: Reel de ~35 segundos enviado pela gestora, demonstração de ranking dos produtos e clientes com faturamento, quantidade, participação, ticket médio e discussão sobre impacto do preço em itens de alto giro. Não é prova de que um aumento de preço sempre aumentará receita: demanda, concorrência, custos e impostos podem mudar.

Requisitos próprios: filtros de período e unidade, ranking Top 10/20/50 por faturamento ou quantidade, participação sobre o total completo (não apenas o ranking limitado), curva ABC sobre receita acumulada e clientes por vendas/ticket. Classificação ABC no protótipo mantém o item que cruza a faixa de 80%/95% na classe anterior. Simulação de reajuste calcula cenário matemático sobre faturamento histórico com volume constante, sem modificar o catálogo nem prever margem ou demanda. Dados de clientes no checkout são identidades fictícias selecionáveis; venda anônima agrupa como consumidor não identificado. Encomendas ainda não entram nos relatórios porque não representam vendas ou pagamentos efetivos. Na versão real, quantidades de itens em kg/unidades, cadastro de clientes, receita líquida, descontos/devoluções, custo, margem, rastreio e filtros de unidade deverão ser tratados pelo backend.


## Frente de caixa ágil

Reel adicional de ~52 segundos enviado pela gestora: demonstração de tela de caixa com identificação de operador, abertura, cliente/CPF-CNPJ fiscal, contador, subtotal/desconto/total, leitura de ficha/produto, atalhos de teclado, indicadores de servidor e TEF e alerta de rejeição fiscal. O comentário enfatiza simplicidade operacional e treinamento rápido. Não inferimos que o vídeo comprova funcionamento offline ou nenhuma integração específica de balança.

Versão própria: caixa demonstrativo 01 por unidade, operador e fundo de abertura fictícios, vinculação de vendas à sessão, conferência separada por forma de pagamento e diferença entre dinheiro esperado e contado. Lançamento rápido por código interno de exemplo (modo produto) ou número de comanda aberta (modo comanda), quantidade inteira, contador e atalhos F7 busca, F8 limpar código, F12 iniciar pagamento (o navegador pode reservar teclas; botões são alternativa). O total do caixa não se confunde com faturamento histórico. Requisitos pendentes: autenticação do operador, múltiplos terminais e sessão no backend, auditoria de sangria/suprimento e cancelamento, descontos por item/total com rateio e permissões, CPF/CNPJ protegido, pagamento dividido, TEF real, scanner e etiquetas de peso e tara, status fiscal e reimpressão autenticados, operação resiliente com sincronização. Não registrar transações reais no protótipo.
