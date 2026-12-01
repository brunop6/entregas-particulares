# 03 · Tarefas — Entregas Particulares

> Status: **aprovado em 2026-12-01**. Cada tarefa cita os requisitos de [01-requisitos.md](01-requisitos.md) e segue o [02-design.md](02-design.md).
> Regras: nada de commit, push, `git init` ou deploy por Claude (RNF-GOV-1); lacuna → parar e consultar (RNF-GOV-2).

## Fase 0 · Specs
- [x] 0.1 Escrever `01-requisitos.md`, `02-design.md`, `03-tarefas.md`
- [x] 0.2 Aprovação do usuário (2026-12-01), incluindo a correção RN-C5

## Fase 1 · Provisionamento e scaffold (RNF-INFRA-1, RNF-ARCH-1)
- [x] 1.1 MCP: criar o projeto `entregas-particulares` ("Entregas Particulares"); ID ocupado → consultar
- [x] 1.2 MCP: criar o app Web "Entregas Particulares" e obter a config do SDK
- [x] 1.3 MCP: `firebase_init` com Firestore (`southamerica-east1`), Hosting SPA e emuladores (Auth, Firestore); provedor Google ativado
- [x] 1.4 Angular: `ng new` na raiz (`--directory . --style=scss --routing --ssr=false --skip-git --prefix=app --ai-config=none --interactive=false`)
- [x] 1.5 Dependências: `@angular/fire@21` (decidido: Angular 21 + AngularFire 21), `xlsx@0.18.5`, `ng add @angular/pwa`
- [x] 1.6 Environments (prod e dev com emuladores) e `app.config.ts` (memoryLocalCache) — RF-SYNC-8
- [x] 1.7 `ng build` ok

## Fase 2 · core
- [x] 2.1 `delivery.config.ts`, `delivery.interface.ts`, `delivery-domain.ts` + testes — RN-CFG-1, RN-UTIL-1..3, RF-PCK-1, RF-SYNC-2, RN-C5
- [x] 2.2 `delivery-store.ts` + testes — RF-SYNC-6, RN-C1
- [x] 2.3 `DeliveriesService` — RF-SYNC-1..5, RF-SYNC-7
- [x] 2.4 `DeliveryWriterService` + testes — RF-ARR-5, RF-DEL-1, RF-PCK-8, RF-PCK-10, RN-C2
- [x] 2.5 `core/ui`: toast, status, write-error, app-pages + testes — RF-SHELL-4, RF-SHELL-5, RF-ERR-1..3
- [x] 2.6 `core/auth`: auth, authorization, guards + testes — RF-AUTH-1, 2, 4, 5, 7, 8, 9

## Fase 3 · shared
- [x] 3.1 `styles.scss` e `index.html` com tokens, fontes e classes base do artefato — RNF-UI-1, RNF-UI-2
- [x] 3.2 `utils/format.ts` e pipes + testes — RN-UTIL-4..9
- [x] 3.3 Shell: authenticated-layout, app-header, tab-bar, status-banner, toast-host — RF-SHELL-1..6, RF-SHELL-8
- [x] 3.4 `bottom-sheet` e `confirm-button` + testes — RF-PCK-7, RF-DEL-1

## Fase 4 · features
- [x] 4.1 `auth/sign-in` e `auth/no-access` — RF-AUTH-1, 3, 5, 6, 8
- [x] 4.2 `pickup` (página, card, painel, state) — RF-PCK-1..10, RF-SHELL-6, RF-SHELL-7
- [x] 4.3 `arrival` (página, today-list, form state com Reactive Forms) — RF-ARR-1..7, RF-DEL-1..2, RF-SHELL-7
- [x] 4.4 `month-summary` (página, tiles, tabela, month-data, model + testes) — RF-MON-1..6, RN-C4, RF-SHELL-7
- [x] 4.5 `month-summary/spreadsheet` + testes de linhas — RF-XLS-1..4, RN-C3
- [x] 4.6 `access` (página, service) — RF-ACC-1..7
- [x] 4.7 README de cada feature (seção 3.4 da skill)

## Fase 5 · Security Rules
- [x] 5.1 Autoria (o subagente não iniciou neste ambiente; feita pela skill `firestore-rules-creation`) conforme o design §6 — RNF-SEC-1..3, RF-ACC-6
- [x] 5.2 Testes de rules no emulador (`@firebase/rules-unit-testing`); falta de Java → avisar o usuário
- [x] 5.3 Revisão com a skill `firebase-security-rules-auditor`

## Fase 6 · PWA
- [x] 6.1 SVG do ícone → **aprovação do usuário**
- [x] 6.2 PNGs 192, 512 e maskable; manifest; `ngsw-config` (fontes) — RNF-PWA-1, RNF-PWA-2

## Fase 7 · Verificação
- [x] 7.1 `ng build` e `ng test` verdes
- [x] 7.2 `check-boundaries.mjs` sem ERROR — RNF-ARCH-1
- [ ] 7.3 (desenvolvedor, roteiro no README) E2E manual com emuladores em viewport mobile (todos os RF), tema escuro, instalação do PWA
- [x] 7.4 Checklist de paridade com o `index.html` (cada RF/RN marcado [fiel] conferido)

## Fase 8 · Documentação e limpeza
- [x] 8.1 `README.md` (setup, emuladores, 1º e-mail autorizado, provedor Google, comandos de deploy para o desenvolvedor, configuração)
- [x] 8.2 Reescrever o `CLAUDE.md` com o estado real, a arquitetura, a governança e as limitações remanescentes
- [x] 8.3 Excluir `LEIA-ME.txt` e `index.html` (depois da 7.4)

## Fase 9 · Ajustes pós-entrega (2026-12-01)
- [x] 9.1 Reforço das rules: datas que existem no calendário + testes — RNF-SEC-2
- [x] 9.2 `npm run emulators` com usuário autorizado, `--import` e `--export` — RNF-DEV-1
- [x] 9.3 Remover dos documentos as pendências de publicação já cumpridas

## Fase 10 · Ordenação personalizada na aba Retirar (2026-12-01)
- [x] 10.1 Ordenação e ciclo no `pickup.model.ts`, com testes citando RF-PCK-3/11/12 (3 tipos × 2 sentidos, empates, ciclo do tipo mantendo o sentido, textos dos botões)
- [x] 10.2 Tipo e sentido em `PickupStateService` (padrão "Ordem alfabética" crescente, limpeza no "Sair") — RF-PCK-12
- [x] 10.3 Seletor na página Retirar no lugar do rótulo "Mais antigos primeiro", com os estilos globais de `src/styles.scss` e teste de componente dos toques — RF-PCK-11
- [x] 10.4 Atualizar o README da feature e o `CLAUDE.md`; rodar o verificador de fronteiras
- [x] 10.5 Incluir a ordenação no roteiro E2E manual do README (desenvolvedor)
