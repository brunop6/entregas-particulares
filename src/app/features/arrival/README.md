# Feature: `arrival` — aba "Chegou": registrar pacotes que chegaram

Escopo: formulário de chegada (nome com autocomplete, quantidade 1..50, data) e a lista "Guardados hoje" com "Apagar". Não dá baixa.
Rotas: `/arrival` (registrada em `app.routes.ts`).
Dados: lê `deliveries` via `DeliveriesService`; grava via `DeliveryWriterService.register` e `remove`.
Depende de: `core/deliveries`, `core/ui` (toast, status, foco da aba, `APP_OPENED_DATE`), `shared` (confirm-button, pipes).
Notas: specs RF-ARR-1..7 e RF-DEL. O estado do formulário fica em `ArrivalFormStateService` (RF-SHELL-7); a data começa com o dia em que o app abriu (RF-ARR-3). `ngNativeValidate` mantém a validação nativa de campo obrigatório do artefato.
