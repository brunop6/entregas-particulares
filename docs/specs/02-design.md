# 02 · Design — Entregas Particulares

> Status: **rascunho aguardando aprovação** (Fase 0). Implementa os requisitos de [01-requisitos.md](01-requisitos.md).

## 1. Stack

| Camada | Escolha |
|---|---|
| Frontend | Angular (última versão estável no momento do scaffold), standalone, zoneless (padrão do CLI), SCSS, Vitest |
| Formulários | Signal Forms (aba Chegou e campo de Acessos) |
| Firebase SDK | `@angular/fire` (se não for compatível com a versão do Angular, a implementação para e o usuário é consultado) |
| Banco | Cloud Firestore, `southamerica-east1`, cache em memória |
| Auth | Firebase Auth, provedor Google |
| Hosting | Firebase Hosting (SPA, rewrite para `/index.html`) |
| Planilha | `xlsx@0.18.5` (npm), import dinâmico |
| PWA | `@angular/pwa` (manifest + `ngsw`) |
| Backend | Nenhum (sem Cloud Functions) |

## 2. Modelo de dados

### `deliveries/{autoId}`

```ts
type DeliveryStatus = 'in_stock' | 'picked_up';
type PaymentMethod = 'PIX' | 'CASH' | 'CARD';

interface Delivery {
  id: string;                 // id do documento (não gravado)
  customerName: string;       // RN-UTIL-2
  customerKey: string;        // RN-UTIL-3
  quantity: number;           // inteiro 1..50
  arrivalDate: string;        // YYYY-MM-DD
  status: DeliveryStatus;
  pickupDate: string | null;  // YYYY-MM-DD
  amountPaid: number | null;
  paymentMethod: PaymentMethod | null;
  createdDate: string;        // YYYY-MM-DD
  createdAt: number;          // ms epoch
}
```

Mapeamento de rótulos (UI pt-BR):

| `paymentMethod` | Botão / tile | Tabela | Toast | Planilha |
|---|---|---|---|---|
| `PIX` | PIX | Pix | no PIX | PIX |
| `CASH` | Dinheiro | Dinheiro | no dinheiro | DINHEIRO |
| `CARD` | Cartão | Cartão | no cartão | CARTÃO |

| `status` | Tabela (Saída) | Planilha (STATUS) |
|---|---|---|
| `in_stock` | selo "guardado" | NO ESTOQUE |
| `picked_up` | `DD/MM` | JÁ RETIRADO |

### `authorizedUsers/{email}`

```ts
interface AuthorizedUser { email: string; createdAt: number; } // id do doc = email em minúsculas
```

### Consultas

| Uso | Consulta | Índice |
|---|---|---|
| Listener A | `where('arrivalDate', '>=', windowStart)` | automático |
| Listener B | `where('status', '==', 'in_stock')` | automático |
| Listener C (RN-C1) | `where('pickupDate', '>=', windowStart)` | automático |
| Mês antigo (RN-C4.4) | `where('arrivalDate','>=',m01).where('arrivalDate','<',próx01)` e o mesmo com `pickupDate` | automático |
| Mês mais antigo (RN-C4.1) | `orderBy('arrivalDate').limit(1)`; `where('pickupDate','>','').orderBy('pickupDate').limit(1)` | automático |
| Acessos | coleção inteira `authorizedUsers` (listener) | — |
| Autorização | `getDoc(authorizedUsers/{email})` | — |

`firestore.indexes.json` sem índices compostos.

## 3. Arquitetura (`/angular-feature-architecture`)

```
src/
├── index.html                 # <title>Entregas Particulares</title>, viewport-fit=cover, Google Fonts, manifest
├── styles.scss                # tokens :root + tema escuro (prefers-color-scheme) + classes base do artefato
├── environments/              # environment.ts (prod) · environment.development.ts (emuladores)
└── app/
    ├── app.ts                 # só <router-outlet> + toast host
    ├── app.config.ts          # router, Firebase app/auth/firestore (memoryLocalCache), service worker
    ├── app.routes.ts
    ├── core/
    │   ├── index.ts
    │   ├── auth/
    │   │   ├── auth.service.ts            # user (signal), signInWithGoogle(), signOut()
    │   │   ├── authorization.service.ts   # isAuthorized(email) → getDoc authorizedUsers
    │   │   ├── auth.constants.ts          # AUTHORIZED_USERS_COLLECTION
    │   │   ├── authorized.guard.ts        # não logado → /sign-in; sem acesso → /no-access
    │   │   ├── unauthorized.guard.ts      # /no-access só para logado sem acesso
    │   │   └── guest.guard.ts             # /sign-in só para não logado
    │   ├── deliveries/
    │   │   ├── index.ts
    │   │   ├── delivery.interface.ts      # tipos, constantes de status/método, toDelivery()
    │   │   ├── delivery.config.ts         # PRICE_PER_PACKAGE, STALE_AFTER_DAYS
    │   │   ├── delivery-domain.ts         # today, normalizeName, toCustomerKey, groupByCustomer, computeWindowStart
    │   │   ├── delivery-store.ts          # merge puro por pertencimento (RF-SYNC-6), testável sem Firebase
    │   │   ├── deliveries.service.ts      # start/stop dos 3 listeners; signals all, inStock, groups, loaded
    │   │   └── delivery-writer.service.ts # register, remove, pickUp, undoPickUp (writeBatch)
    │   └── ui/
    │       ├── toast.service.ts           # show(msg, undo?) — 3,5 s / 9 s, substitui o anterior
    │       ├── status.service.ts          # message signal (RF-SHELL-4)
    │       ├── write-error.ts             # toWriteErrorMessage(err) (RF-ERR)
    │       └── app-pages.ts               # TABS [{path, label}] e HEADER_LINKS
    ├── shared/
    │   ├── components/
    │   │   ├── shell/
    │   │   │   ├── authenticated-layout/  # header + status + outlet + tab bar; liga/desliga sync
    │   │   │   ├── app-header/            # inputs: count, summary, loaded; links de app-pages; output signOut
    │   │   │   ├── tab-bar/
    │   │   │   ├── status-banner/
    │   │   │   └── toast-host/
    │   │   ├── bottom-sheet/              # backdrop, role=dialog, aria-label, ng-content
    │   │   └── confirm-button/            # dois toques, 4 s (RF-DEL-1, RF-ACC-5)
    │   ├── pipes/ brl.pipe.ts · day-month.pipe.ts · packages.pipe.ts (plural)
    │   └── utils/format.ts                # formatBrl, formatDayMonth, formatFullDate, MONTH_NAMES, monthLabel
    └── features/
        ├── pickup/          (README) pages/pickup · components/customer-card, pickup-sheet · services/pickup-state
        ├── arrival/         (README) pages/arrival · components/today-list · services/arrival-form-state
        ├── month-summary/   (README) pages/month-summary · components/summary-tiles, month-table
        │                    services/month-data, spreadsheet · models/month-summary.model (funções puras)
        ├── access/          (README) pages/access · services/authorized-users
        └── auth/            sign-in/sign-in.page.* · no-access/no-access.page.*  (variante plana)
```

Decisões de fronteira:

- `core/deliveries` concentra estado e regras usados pelas 3 abas e pelo cabeçalho (regra de promoção). As funções puras usadas pelo `core` ficam no `core`, que não pode importar `shared`.
- `shared/components/shell` injeta apenas services de `core` (sync, status, toast, auth) e lê as rotas de `core/ui/app-pages.ts` (exceção 4.2 da skill); nunca importa features.
- `features/access` usa `AUTHORIZED_USERS_COLLECTION` de `core/auth`. Listagem, criação e remoção ficam no service da própria feature.
- Os services de estado (`pickup-state`, `arrival-form-state`, `month-data`) são `providedIn: 'root'` para que o estado sobreviva à troca de aba (RF-SHELL-7). `logout` os reseta.

## 4. Rotas

```ts
[
  { path: 'sign-in',   canActivate: [guestGuard],        loadComponent: SignInPage },
  { path: 'no-access', canActivate: [unauthorizedGuard], loadComponent: NoAccessPage },
  { path: '', component: AuthenticatedLayoutComponent, canActivate: [authorizedGuard], children: [
      { path: '', pathMatch: 'full', redirectTo: 'pickup' },
      { path: 'pickup',  loadChildren: PICKUP_ROUTES },
      { path: 'arrival', loadChildren: ARRIVAL_ROUTES },
      { path: 'month',   loadChildren: MONTH_SUMMARY_ROUTES },
      { path: 'access',  loadChildren: ACCESS_ROUTES },
  ]},
  { path: '**', redirectTo: '' },
]
```

## 5. Fluxos

### 5.1 Autenticação

1. O `AuthService` expõe `user` (signal a partir de `authState`).
2. O `authorizedGuard` espera o primeiro estado do Auth. Sem usuário → `/sign-in`. Com usuário → `AuthorizationService.isAuthorized(email)`: `true` → segue; `false` → `/no-access`; erro → `/sign-in` com a mensagem do RF-AUTH-5.
3. O `AuthenticatedLayoutComponent` chama `DeliveriesService.start()` ao ser criado e `stop()` ao ser destruído e no logout.
4. Login com `signInWithPopup(GoogleAuthProvider)`. Em produção, `authDomain` aponta para o domínio do Hosting que serve o app, para evitar bloqueio de armazenamento de terceiros no Safari/iOS. O comportamento é validado em aparelho real; se o popup não funcionar no PWA instalado, o usuário é consultado antes de trocar para redirect.

### 5.2 Sincronização (RF-SYNC, RN-C1)

`delivery-store.ts` (puro):

```ts
type ListenerId = 'arrival' | 'inStock' | 'pickup';
// estado: Map<id, { delivery: Delivery; members: Set<ListenerId> }>
applyChanges(state, listener, changes: {type:'added'|'modified'|'removed', delivery}[]) → novo estado
// added/modified: grava delivery e adiciona o listener em members
// removed: retira o listener de members; se members ficar vazio, remove o id
```

`DeliveriesService`: guarda `windowStart` (RF-SYNC-2), abre os 3 `onSnapshot`, acompanha `metadata.fromCache` por listener, define `loaded` (RF-SYNC-3), o timer de 10 s (RF-SYNC-4) e as falhas (RF-SYNC-5). Expõe `deliveries`, `inStock`, `groups` (`computed` com `groupByCustomer`), `stockCount` e `loaded`.

### 5.3 Gravações (`DeliveryWriterService`)

| Método | Operação |
|---|---|
| `register(input)` | `addDoc` com os campos do RF-ARR-5 |
| `remove(id)` | `deleteDoc` |
| `pickUp(items, method)` | `writeBatch`: `update` de cada item (RF-PCK-8); retorna os ids |
| `undoPickUp(ids)` | `writeBatch`: `update` para `in_stock` com os campos nulos (RF-PCK-10) |

Erros são relançados; a página chama `StatusService.set(toWriteErrorMessage(err))`.

### 5.4 Aba Mês (RN-C4)

`MonthDataService`:
- `selectedMonth` (signal, inicia com o mês atual);
- `oldestMonth` (consultado uma vez por sessão, na primeira abertura da aba);
- `availableMonths` = `computed` com as regras do RN-C4 (`month-summary.model.ts`);
- `monthDeliveries` = `computed`: se `selectedMonth < mês(windowStart)`, usa o conjunto sob demanda (dois listeners, mesmo merge por pertencimento); senão, usa `DeliveriesService.deliveries`;
- os listeners sob demanda são trocados por um `effect` sobre `selectedMonth` e encerrados no `stop`/logout.

`month-summary.model.ts` (puro): `monthRows`, `monthTotals`, `availableMonths`, `spreadsheetRows` (RN-C3).

### 5.5 Planilha

`SpreadsheetService.download(month, rows)`: `await import('xlsx')`, `aoa_to_sheet`, `!cols`, `book_new`/`book_append_sheet('Entregas')`, `write({bookType:'xlsx', type:'array'})`, depois Blob + `<a download>` temporário. Exceção → toast do RF-XLS-4.

## 6. Security Rules (resumo; autoria pelo subagente `firebase:firestore-rules-author`)

```
isSignedIn()   = request.auth != null
myEmail()      = request.auth.token.email.lower()
isAuthorized() = isSignedIn() && request.auth.token.email_verified == true
                 && exists(/databases/$(database)/documents/authorizedUsers/$(myEmail()))

match /authorizedUsers/{email} {
  allow get:    if isSignedIn() && (email == myEmail() || isAuthorized());
  allow list:   if isAuthorized();
  allow create: if isAuthorized() && email == email.lower()
                && request.resource.data.keys().hasOnly(['email','createdAt'])
                && request.resource.data.email == email && request.resource.data.createdAt is int;
  allow update: if false;
  allow delete: if isAuthorized() && email != myEmail();
}

match /deliveries/{id} {
  allow read:   if isAuthorized();
  allow create: if isAuthorized() && <campos exatos, tipos, quantity 1..50 int, datas /^\d{4}-\d{2}-\d{2}$/,
                   status 'in_stock', pickupDate/amountPaid/paymentMethod == null>;
  allow update: if isAuthorized() && só mudam [status, pickupDate, amountPaid, paymentMethod] && (
                   (in_stock → picked_up, pickupDate data válida, amountPaid number >= 0, paymentMethod in [PIX,CASH,CARD])
                || (picked_up → in_stock, os três == null));
  allow delete: if isAuthorized() && resource.data.status == 'in_stock';
}
```

Qualquer validação além desta lista é regra nova e precisa do usuário. As rules ficam versionadas em `firestore.rules`; o deploy é do desenvolvedor.

## 7. Ambientes e infraestrutura

- `environment.development.ts`: config do projeto + `useEmulators: true` (Auth 9099, Firestore 8080). `ng serve` usa os emuladores, e o desenvolvimento não toca os dados reais.
- `environment.ts`: config do SDK obtida pelo MCP (`firebase_get_sdk_config`).
- `firebase.json`: `firestore` (rules, indexes), `hosting` (`public: dist/<app>/browser`, rewrite `** → /index.html`, cabeçalhos de cache para `ngsw-worker.js`/`index.html` sem cache), `emulators` (auth, firestore, ui).
- `.firebaserc`: `default: entregas-particulares`.

## 8. PWA

- `ng add @angular/pwa`; manifest conforme RNF-PWA-1.
- `ngsw-config.json`: `app` (prefetch: index, css, js), `assets` (lazy), grupo para `fonts.googleapis.com`/`fonts.gstatic.com` (cache first, lazy).
- Ícone: SVG com a etiqueta (forma do `.qty` do artefato) amarela `#ffc935` sobre fundo `#1b4b66`; os PNGs só são gerados depois da aprovação.

## 9. Estratégia de testes

| Alvo | Tipo | Requisitos |
|---|---|---|
| `delivery-domain.ts`, `shared/utils/format.ts` | unitário puro | RN-UTIL-*, RF-PCK-1..3, RF-PCK-5 |
| `delivery-store.ts` | unitário puro | RF-SYNC-6, RN-C1 |
| `month-summary.model.ts` | unitário puro | RF-MON-4, RF-MON-6, RF-XLS-3, RN-C3, RN-C4 |
| `write-error.ts` | unitário | RF-ERR-* |
| `DeliveryWriterService` | unitário com Firestore mockado | RF-ARR-5, RF-PCK-8, RF-PCK-10, RN-C2 |
| `ToastService`, `confirm-button` | unitário (fake timers) | RF-SHELL-5, RF-DEL-1 |
| Guards | unitário | RF-AUTH-1, 4, 7 |
| Páginas | componente (TestBed) | textos e estados vazios das abas |
| `firestore.rules` | `@firebase/rules-unit-testing` no emulador | RNF-SEC-* |
| Fluxos | E2E manual com emuladores, viewport mobile | todos os RF |

Os nomes dos testes citam o ID do requisito (ex.: `it('RF-PCK-3: sem busca ordena pelo mais antigo', ...)`).
