# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## O projeto

**Entregas Particulares**: PWA Angular + Firebase, mobile first, para um balcão de guarda de pacotes. Registra o que chegou, dá baixa na retirada com a forma de pagamento e gera o resumo e a planilha do mês. É a reconstrução do antigo Artifact "Balcão de Pacotes" (`index.html`, removido; está no commit `26ce317`).

As specs aprovadas em [docs/specs/](docs/specs/) são a fonte da verdade: [01-requisitos.md](docs/specs/01-requisitos.md) (IDs RF/RN/RN-C/RNF), [02-design.md](docs/specs/02-design.md), [03-tarefas.md](docs/specs/03-tarefas.md) e [04-paridade.md](docs/specs/04-paridade.md).

## Regras de trabalho (obrigatórias)

1. **Não inferir regras de negócio.** Implemente só o que está nas specs. Comportamento não coberto, ambíguo ou contraditório → pare e pergunte ao usuário antes de decidir, inclusive para "melhorias óbvias" e correções. Decisões novas são registradas nas specs, com data.
2. **Nunca commitar nem fazer deploy.** Nada de `git commit`, `git push`, `git init`, `firebase deploy` ou `firebase_deploy` (rules, indexes, auth, hosting). Isso é tarefa do desenvolvedor. Provisionar recursos no Firebase/GCP só com autorização explícita para aquele recurso.
3. **Nomenclatura:** código, rotas, coleções, campos e valores gravados em inglês. Textos de interface e da planilha em pt-BR. Documentação (specs, READMEs, este arquivo) em pt-BR.
4. **Arquitetura:** frontend segue a skill `angular-feature-architecture`; qualquer Cloud Function futura segue `backend-csr-architecture`. Rode o verificador de fronteiras depois de mexer em imports.
5. **Security Rules:** mudanças em `firestore.rules` exigem atualizar e rodar `tests/firestore/`. As rules validam só o que o cliente já garante (RNF-SEC-2); validação nova é regra de negócio nova.

## Comandos

```bash
npm install
npm run emulators -- [--import] [--export]       # dev: Auth 9099, Firestore 8080, UI 4000; seu usuário já autorizado (scripts/emulators.mjs)
npm start                                        # ng serve, usa os emuladores (environment.development.ts)
npx ng build                                     # produção → dist/entregas-particulares/browser
npm test -- --watch=false                        # unitários (Vitest, src/**/*.spec.ts)
npx ng test --include src/app/core/deliveries/delivery-domain.spec.ts --watch=false   # um arquivo
npm run test:firestore                           # rules + lotes no emulador (tests/firestore, Vitest em Node)
node ~/.claude/skills/angular-feature-architecture/scripts/check-boundaries.mjs src/app
```

Testes com timers falsos em componentes: use `fixture.detectChanges()`, não `whenStable()` (o modo zoneless agenda via timers). `vi.mock` não é usado: lógica testável fica em funções puras (`*.model.ts`, `delivery-domain.ts`, `delivery-store.ts`).

Formulários: `(ngSubmit)` só é emitido quando o `<form>` tem `[formGroup]` (ou `NgForm`, do `FormsModule`, que o projeto não usa). Só com `[formControl]` solto, o build passa, mas o envio nativo recarrega a página e o handler nunca roda (foi o defeito do cadastro em `/access`). Teste o envio disparando `submit` no DOM, como em `access.page.spec.ts`.

## Stack e versões

`environment.ts` é substituído por `environment.development.ts` no modo de desenvolvimento; por isso nenhum dos dois pode importar do outro (a config comum fica em `src/environments/firebase.config.ts`). O `ng build` de produção não pega erros do modo de desenvolvimento: confira também o `ng serve` no navegador.

Angular 21.2 (standalone, zoneless, signals, Reactive Forms), `@angular/fire` 21.0.0, `firebase` 12.19, `xlsx` 0.18.5 fixo, Vitest. O `@angular/fire` 21 exige `firebase` ^12; mantenha **uma única cópia** de `firebase`/`@firebase/app` (`npm ls @firebase/app`), porque duas cópias quebram o registro dos componentes. AngularFire só registra as instâncias em `app.config.ts`; os services usam as funções modulares de `firebase/firestore` e `firebase/auth`.

## Arquitetura (`src/app`)

- `core/auth`: `AuthService` (sessão Google, `onSignOut(cleanup)`), `AuthorizationService` (verifica `authorizedUsers/{email}` uma vez por sessão) e os guards `authorizedGuard`, `unauthorizedGuard`, `guestGuard` em `auth.guards.ts`.
- `core/deliveries`: modelo (`delivery.interface.ts`), configuração (`delivery.config.ts`), funções puras (`delivery-domain.ts`), merge de listeners (`delivery-store.ts` + `delivery-watch.ts`), `DeliveriesService` (sincronização) e `DeliveryWriterService` (gravações).
- `core/ui`: `ToastService`, `StatusService`, `write-error.ts`, `app-pages.ts` (rotas das abas e links), `TabFocusService`, `APP_OPENED_DATE`.
- `shared`: shell (layout autenticado, cabeçalho com "Acessos"/"Sair", abas, aviso, toast), `bottom-sheet`, `confirm-button`, pipes e `utils` (`format.ts`, `payment-labels.ts`).
- `features`: `pickup` (/pickup, Retirar, com ordenação personalizada por nome, data ou quantidade, RF-PCK-11), `arrival` (/arrival, Chegou), `month-summary` (/month, Mês + planilha), `access` (/access, Acessos), `auth` (/sign-in, /no-access). Cada uma tem `README.md`.
- O estado das abas (busca, formulário, mês) fica em services `providedIn: 'root'` para sobreviver à troca de aba (RF-SHELL-7); eles se limpam no "Sair".
- A tela se atualiza só pelos snapshots; as gravações nunca alteram o estado local diretamente. O DOM usa só interpolação (nomes de clientes nunca viram HTML).
- Estilos globais em `src/styles.scss` (tokens em `:root`, tema escuro por `prefers-color-scheme`); os componentes usam essas classes.

## Dados

- `deliveries/{id}`: `customerName` (maiúsculas, até 200 caracteres), `customerKey` (sem acentos; agrupa e busca), `quantity` (1..50), `arrivalDate`, `status` (`in_stock`|`picked_up`), `pickupDate`, `amountPaid`, `paymentMethod` (`PIX`|`CASH`|`CARD`), `createdDate`, `createdAt` (ms). Datas são strings `AAAA-MM-DD` no horário local (use `today()`, nunca `toISOString()`), comparadas como texto.
- `authorizedUsers/{email}`: `email`, `createdAt`. Todos os autorizados têm as mesmas permissões; ninguém remove o próprio e-mail.

**Sincronização (RF-SYNC, RN-C1, RN-C5):** três listeners alimentam um único store: `arrivalDate >= windowStart`, `status == in_stock` e `pickupDate >= windowStart`. `windowStart` = dia 1º do terceiro mês civil antes do atual. Um documento só sai do store quando nenhum listener o contém. O app fica "carregado" quando os três entregam um snapshot do servidor (ou um falha); depois disso, cada snapshot do servidor limpa o aviso de status (comportamento herdado do artefato).

**Aba Mês:** dois critérios intencionais. Tabela, planilha, "Pacotes que chegaram" e "Ainda guardados" usam o mês de entrada; "Recebido no mês" e os tiles por forma de pagamento usam o mês de saída. Meses anteriores à janela são buscados sob demanda (RN-C4); o seletor lista uma faixa contínua desde o mês mais antigo.

**Baixa:** `writeBatch` atômico para o grupo inteiro e para o "Desfazer" (RN-C2). A planilha usa `amountPaid` para os retirados e `PRICE_PER_PACKAGE` atual para os guardados (RN-C3).

## Estado atual (2026-12-01)

Feito: tudo em [03-tarefas.md](docs/specs/03-tarefas.md), exceto a 7.3. App completo; projeto Firebase `entregas-particulares` com Firestore em `southamerica-east1` e login com Google ativos, rules e hosting publicados e primeiro e-mail autorizado; `npm run emulators` para desenvolvimento; 41 testes unitários passando e 16 testes de rules (não reexecutados desde a correção de `/access`, que não alterou as rules). O cadastro de e-mails em `/access` foi corrigido (commit `a538961`). As rules publicadas, conferidas nesta data, correspondem ao `firestore.rules` do repositório.

Pendente (do desenvolvedor):
- Teste E2E manual (roteiro no README), tarefa 7.3.

Observações: o `firebase.json` (e-mail de suporte do OAuth) e o `scripts/emulators.mjs` (usuário de desenvolvimento) contêm um e-mail pessoal; avalie antes de tornar o repositório público. As Security Rules são testadas no emulador, o que não é uma garantia; revise-as antes de ampliar o uso.
