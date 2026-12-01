# Feature: `month-summary` — aba "Mês": resumo do mês e planilha

Escopo: seletor de mês, tiles de totais, tabela dos lançamentos e download da planilha `.xlsx`. Não grava dados.
Rotas: `/month` (registrada em `app.routes.ts`).
Dados: lê `deliveries` pelo conjunto principal (`DeliveriesService`) ou, para meses anteriores à janela, por listeners sob demanda abertos em `MonthDataService` (RN-C4); consulta única do mês mais antigo.
Depende de: `core/deliveries` (`watchDeliveries`, store), `core/ui` (toast, status), `shared/utils` (formatos, `PAYMENT_LABELS`).
Notas: specs RF-MON-1..6, RF-XLS-1..4, RN-C3, RN-C4. Tabela, planilha, "Pacotes que chegaram" e "Ainda guardados" usam o mês de entrada; "Recebido no mês" e os tiles por forma de pagamento usam o mês de saída (intencional). Regras puras em `models/month-summary.model.ts`. SheetJS `xlsx@0.18.5` é carregado sob demanda.
