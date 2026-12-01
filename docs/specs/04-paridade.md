# 04 · Checklist de paridade com o artefato

> Conferência dos requisitos **[fiel]** de [01-requisitos.md](01-requisitos.md) contra o `index.html` original (removido do repositório na Fase 8; está no commit `26ce317`).
> Legenda de verificação: **T** = teste automatizado · **R** = revisão de código linha a linha contra o artefato · **E2E** = confirmar no roteiro manual do README.

| Requisito | Onde está | Verificação |
|---|---|---|
| RN-UTIL-1..3 (`today`, `normalizeName`, `toCustomerKey`) | `core/deliveries/delivery-domain.ts` | T |
| RN-UTIL-4..9 (formatos, meses, plural) | `shared/utils/format.ts` | T |
| RN-UTIL-7 (`daysSince`, inclusive negativo) | `delivery-domain.ts`, `format.ts#daysAgoLabel` | T |
| RN-CFG-1 (`PRICE_PER_PACKAGE`, `STALE_AFTER_DAYS`) | `core/deliveries/delivery.config.ts` | R |
| RF-SHELL-1 (coluna 560 px, abas fixas, `aria-current`) | `styles.scss`, `shared/components/shell/tab-bar` | R · E2E |
| RF-SHELL-2 (contador "–"/"carregando…" e resumo) | `authenticated-layout.component.ts` | R · E2E |
| RF-SHELL-4 (aviso de status) | `core/ui/status.service.ts`, `status-banner` | R |
| RF-SHELL-5 (toast 3,5 s / 9 s, substitui, Desfazer) | `core/ui/toast.service.ts`, `toast-host` | T |
| RF-SHELL-6 (foco ao tocar na aba, não no 1º carregamento) | `core/ui/tab-focus.service.ts`, páginas pickup/arrival | R · E2E |
| RF-SHELL-7 (estado sobrevive à troca de aba) | `pickup-state`, `arrival-form-state`, `month-data` | R · E2E |
| RF-SYNC-3 (carregado com 3 snapshots do servidor; limpa o aviso a cada snapshot do servidor) | `core/deliveries/delivery-watch.ts`, `deliveries.service.ts` | R |
| RF-SYNC-4/5 (10 s; falha) | `deliveries.service.ts` | R · E2E |
| RF-ARR-1..7 (formulário, 1..50, data da abertura, autocomplete, toast, "Guardados hoje") | `features/arrival` | T (`buildNewDelivery`) · R · E2E |
| RF-DEL-1/2 (dois toques, 4 s, "Lançamento apagado") | `shared/components/confirm-button`, páginas | T · E2E |
| RF-PCK-1/2 (grupos, busca sem acento) | `delivery-domain.ts#groupByCustomer`, `features/pickup/models/pickup.model.ts` | T |
| RF-PCK-3, RF-PCK-11/12 (ordenação personalizada; deixou de ser [fiel], decisão de 2026-12-01) | `features/pickup/models/pickup.model.ts`, `pickup-state.service.ts`, página Retirar | T · E2E |
| RF-PCK-4/5 (mensagens, card, "parado", "desde · há N dias") | `features/pickup` | R · E2E |
| RF-PCK-6/7 (painel com o grupo do toque, itens, total, pagamento, Cancelar, fundo fecha) | `pickup-sheet`, `bottom-sheet` | R · E2E |
| RF-PCK-8..10 (baixa, toast, Desfazer) | `delivery-writer.service.ts`, `pickup.page.ts` | T (rules/batch) · E2E |
| RF-MON-1..6 (seletor, título, tiles, dois critérios, tabela) | `features/month-summary` | T · E2E |
| RF-XLS-1..4 (colunas, larguras, aba, nome do arquivo) | `month-summary.model.ts`, `spreadsheet.service.ts` | T · E2E (abrir o arquivo) |
| RF-ERR-3 (mensagem genérica) | `core/ui/write-error.ts` | T |
| RNF-UI-1/2 (tokens, fontes, tema escuro, safe-areas, animação) | `styles.scss`, `src/index.html` | R · E2E |
| RNF-UI-3 (nomes como texto, nunca HTML) | templates (só interpolação) | R |

Diferenças intencionais (não são de paridade): RN-C1..C5, RF-AUTH, RF-ACC, RF-ERR-1/2/4, nome "Entregas Particulares", limite de 200 caracteres no nome e tema escuro só por `prefers-color-scheme` (os blocos `[data-theme]` eram do host do Claude).
