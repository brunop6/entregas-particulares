# Entregas Particulares

PWA mobile first para um balcão de guarda de pacotes: registra o que chegou, dá baixa na retirada com a forma de pagamento (PIX, dinheiro ou cartão) e gera o resumo e a planilha do mês. É a reconstrução, em Angular + Firebase, do antigo app "Balcão de Pacotes", que rodava como Artifact no Claude.

As regras de negócio estão em [docs/specs/](docs/specs/): [requisitos](docs/specs/01-requisitos.md), [design](docs/specs/02-design.md), [tarefas](docs/specs/03-tarefas.md) e [paridade com o app antigo](docs/specs/04-paridade.md).

## Stack

| Parte | Tecnologia |
|---|---|
| Frontend | Angular 21.2 (standalone, zoneless, signals), SCSS, PWA (`@angular/service-worker`) |
| Dados | Cloud Firestore (`southamerica-east1`), cache só em memória |
| Login | Firebase Auth com Google + lista de e-mails autorizados (`authorizedUsers`) |
| Hospedagem | Firebase Hosting (SPA) |
| Planilha | SheetJS `xlsx@0.18.5`, gerada no aparelho |
| Testes | Vitest (`ng test`) e `@firebase/rules-unit-testing` no emulador |

Projeto Firebase: `entregas-particulares`. Não há Cloud Functions; se surgirem, seguem o padrão `backend-csr-architecture` (ver `CLAUDE.md`).

## Estrutura

```
src/app/
├── core/        auth (login, autorização, guards) · deliveries (modelo, sincronização, gravação) · ui (toast, aviso, rotas)
├── shared/      shell (cabeçalho, abas, aviso, toast), bottom-sheet, confirm-button, pipes, utils de formatação
└── features/    pickup (Retirar) · arrival (Chegou) · month-summary (Mês) · access (Acessos) · auth (login/sem acesso)
tests/firestore/ testes das Security Rules (rodam no emulador)
scripts/         emulators.mjs (npm run emulators)
design/          fonte SVG do ícone
docs/specs/      specs aprovadas
```

Cada feature tem um `README.md` com escopo, rotas, dados e dependências.

## Pré-requisitos

- Node 22+ e npm
- Firebase CLI (`npm i -g firebase-tools`), com login na conta dona do projeto
- Java 11+ (para os emuladores)

```bash
npm install
```

## Desenvolvimento local (emuladores)

Em desenvolvimento, o app usa os emuladores de Auth (porta 9099) e Firestore (porta 8080) e nunca toca os dados reais.

```bash
# terminal 1
npm run emulators    # emuladores com peresbruno6@gmail.com já autorizado (Emulator UI: http://127.0.0.1:4000)

# terminal 2
npm start            # http://localhost:4200
```

No app, toque em **Entrar com Google** e escolha a conta `peresbruno6@gmail.com` na janela do emulador. Outros e-mails podem ser liberados pela tela **Acessos**. Para testar a tela sem acesso, crie outra conta na mesma janela.

Os dados dos emuladores somem ao encerrar, a menos que você use os parâmetros (repare no `--` antes deles):

| Comando | Começa com | Ao encerrar (`Ctrl+C`) |
|---|---|---|
| `npm run emulators` | só o usuário autorizado | descarta tudo |
| `npm run emulators -- --export` | só o usuário autorizado | salva em `.emulator-data/`, **sobrescrevendo** o export anterior |
| `npm run emulators -- --import` | o último export | descarta as mudanças |
| `npm run emulators -- --import --export` | o último export | salva por cima |

Aperte `Ctrl+C` uma vez só e espere encerrar: um segundo `Ctrl+C` força a saída e o export se perde. A pasta `.emulator-data/` fica fora do git. As rules usadas são as de `firestore.rules`.

## Testes

```bash
npm test -- --watch=false     # unitários (Vitest)
npm run test:firestore        # Security Rules e lotes no emulador (sobe e derruba o emulador sozinho)
node ~/.claude/skills/angular-feature-architecture/scripts/check-boundaries.mjs src/app   # fronteiras da arquitetura
```

Os nomes dos testes citam os IDs das specs (ex.: `RF-PCK-3`).

### Roteiro de teste manual (E2E)

Com `npm run emulators` e `npm start` rodando, numa janela de celular (DevTools, ~390 px) e depois num aparelho real:

1. **Acesso:** sem login, qualquer URL leva a `/sign-in`. Uma conta fora da lista vê `/no-access` com o e-mail e "Sair". Uma conta autorizada cai em Retirar.
2. **Chegou:** o nome vazio não salva; o nome com espaços e acentos é salvo em maiúsculas; o stepper fica entre 1 e 50; a data muda e não é resetada depois de salvar; aparece o toast "N pacote(s) de NOME guardado(s)"; o item entra em "Guardados hoje"; "Apagar" pede "Confirmar" e volta em 4 s.
3. **Retirar:** os grupos vêm em ordem alfabética crescente; a busca ignora acentos; o botão da esquerda troca o tipo de ordem (Ordem alfabética → Por data → Por quantidade → …) e o da direita inverte o sentido, sem abrir menu, e o sentido se mantém ao trocar o tipo; a ordem escolhida vale também com a busca e sobrevive à troca de aba, mas volta ao padrão ao recarregar ou no "Sair"; o selo "parado" aparece com 7 dias ou mais (crie um lançamento com data antiga); o painel abre, "Cancelar" e o toque no fundo fecham; o pagamento gera o toast com "Desfazer" (9 s); "Desfazer" devolve o grupo à lista.
4. **Troca de abas:** a busca, o formulário do Chegou e o mês escolhido continuam iguais ao voltar; tocar numa aba foca o campo dela.
5. **Mês:** os tiles batem com a tabela (entrada × saída); escolher um mês anterior à janela de 3 meses mostra "Carregando o mês…" e depois os dados; "Baixar planilha do mês" baixa `Entregas <mês> <ano>.xlsx` com as 8 colunas.
6. **Acessos:** um e-mail inválido mostra a mensagem abaixo do campo, que some ao digitar; um e-mail duplicado é recusado; adicionar e remover outro e-mail funciona; o próprio e-mail não tem "Remover".
7. **Visual e PWA:** tema escuro (sistema em modo escuro); safe-areas no iPhone; instalar o app (o build de produção é necessário para o service worker: `npx ng build` + `firebase emulators:start --only hosting,auth,firestore`).

## Publicação

O deploy é sempre feito pelo desenvolvedor. O app fica em `https://entregas-particulares.web.app` (o `authDomain` de produção aponta para esse domínio, por causa do login no Safari/iOS).

```bash
firebase deploy --only firestore:rules,firestore:indexes   # quando firestore.rules ou os índices mudarem
npx ng build && firebase deploy --only hosting             # quando o app mudar
```

## Configuração

Em [src/app/core/deliveries/delivery.config.ts](src/app/core/deliveries/delivery.config.ts):

- `PRICE_PER_PACKAGE = 2`: valor cobrado por pacote, em reais. Ele é gravado em cada lançamento na retirada; a coluna VALOR A PAGAR da planilha usa o valor gravado para os retirados e o preço atual para os guardados.
- `STALE_AFTER_DAYS = 7`: dias até o selo "parado".

A config do SDK fica em `src/environments/` (a chave de API Web do Firebase não é secreta; a proteção está nas Security Rules).

## Dados

- `deliveries/{id}`: um documento por lançamento (`customerName`, `customerKey`, `quantity`, `arrivalDate`, `status` `in_stock`|`picked_up`, `pickupDate`, `amountPaid`, `paymentMethod` `PIX`|`CASH`|`CARD`, `createdDate`, `createdAt`). Datas são `AAAA-MM-DD` no horário local.
- `authorizedUsers/{email}`: e-mails que podem usar o app (`email`, `createdAt`).

As Security Rules em [firestore.rules](firestore.rules) validam o formato dos documentos (inclusive datas que existem no calendário) e as duas transições de status (retirada e desfazer), e impedem apagar lançamentos já retirados ou remover o próprio e-mail. São testadas no emulador (`npm run test:firestore`), o que não substitui uma revisão antes de ampliar o uso.
