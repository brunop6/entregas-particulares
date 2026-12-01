# Feature: `pickup` — aba "Retirar": encontrar o cliente e dar baixa com a forma de pagamento

Escopo: lista dos pacotes guardados agrupados por cliente, busca, painel de retirada, baixa, "Desfazer" e apagar lançamento pelo painel. Não cadastra chegadas nem mostra o resumo do mês.
Rotas: `/pickup` (registrada em `app.routes.ts`).
Dados: lê `deliveries` via `core/deliveries` (`DeliveriesService.groups`); grava via `DeliveryWriterService` (`pickUp`, `undoPickUp`, `remove`).
Depende de: `core/deliveries`, `core/ui` (toast, status, foco da aba), `shared` (bottom-sheet, confirm-button, pipes, `PAYMENT_LABELS`).
Notas: specs RF-PCK-1..10. O painel usa o grupo capturado no toque (RF-PCK-6). A busca fica em `PickupStateService` para sobreviver à troca de aba (RF-SHELL-7). Filtro e ordenação em `models/pickup.model.ts`.
