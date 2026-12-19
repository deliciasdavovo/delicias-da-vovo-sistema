# Arquitetura e decisões iniciais

- Monorepo com web (React + TypeScript/Vite), núcleo de domínio em TypeScript, adaptadores desktop (Electron) e mobile (Capacitor) planejados.
- Identidade própria da Delícias da Vovó: verde escuro, neutros claros, navegação operacional e tipografia de sistema. Não replica uma interface proprietária. Referências funcionais analisadas em vídeo e imagens enviados pela gestora; veja [escopo operacional](escopo-operacional.md).
- Valor monetário em centavos inteiros. O catálogo demonstrativo usa nomes ilustrativos e preços fictícios; registros locais são exclusivamente de teste.
- PostgreSQL/Supabase como origem de dados planejada. A migração inicial é um rascunho isolado com RLS habilitada e nenhum acesso automático do aplicativo. Não aplicar em produção sem revisão de autorização multiunidade.
- Motor fiscal PHP/NFePHP separado, com A1 protegido no servidor. A primeira operação é consulta de disponibilidade de homologação. Produção desabilitada por design.
- Fluxos de emissão futuros exigem validação XSD e tributação, reserva transacional de número/série por estabelecimento, idempotência, reconciliação após timeout, armazenamento do XML autorizado/retornos, eventos e contingência. Implementar sem simular autorização.
- Offline de caixa: SQLite e outbox durável, idempotência, sincronização e requisitos específicos de contingência fiscal. localStorage do protótipo não é arquitetura de produção nem permite operação fiscal offline.
- Planejamento de pagamentos: não capturar dados de cartão. Integrar adquirente/TEF após decisão sobre fornecedor, conciliar status e tratar reversões.
- Controle de acesso: usuários e perfis por unidade, RLS, trilha de auditoria, backups testados e revisão dos acessos. Nunca expor service role, senha ou certificado no cliente.

## Marcos
1. Estrutura e demonstração navegável, com comanda numerada local e painel de vendas por horário/pagamento.
2. Cadastro de unidades, acesso por função, catálogo e vendas persistentes.
3. Homologação fiscal: consulta, emissão de teste, protocolo, QR e cancelamento. Contabilidade valida regras por produto, inclusive reforma tributária.
4. PDV real: hardware, pagamentos, comandas sincronizadas, produção por estação, impressão, contingência e reconciliação.
5. Estoque/produção/financeiro/relatórios; distribuição desktop e mobile.
6. Implantação piloto em um caixa e migração gradual de Matriz e Vila Nova. Manter sistema atual até aceite operacional, fiscal e contábil.
