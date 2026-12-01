# 01 · Requisitos — Entregas Particulares

> Status: **aprovado em 2026-12-01**.
> Fonte: comportamento do artefato `index.html` (Balcão de Pacotes) + decisões do usuário registradas no plano.
> Regra de ouro: o que não estiver aqui **não é implementado**. Lacunas encontradas durante a implementação são levadas ao usuário antes de qualquer decisão.

## Convenções

- Formato: "Quando <gatilho>, o sistema deve <resposta>". "Deve" = obrigatório.
- IDs: `RN-UTIL` utilitários · `RF-AUTH` login · `RF-ACC` acessos · `RF-SHELL` moldura · `RF-SYNC` sincronização · `RF-ARR` Chegou · `RF-DEL` apagar · `RF-PCK` Retirar · `RF-MON` Mês · `RF-XLS` planilha · `RF-ERR` erros · `RN-C` correções aprovadas · `RNF` não funcionais.
- Marcação **[fiel]** = idêntico ao artefato. **[novo]** = exigido pela troca de plataforma ou decidido pelo usuário. **[corrigido]** = correção aprovada.
- Textos entre aspas são exatos (pt-BR). Código e dados em inglês.

## Glossário

| Termo (UI) | Código | Significado |
|---|---|---|
| Lançamento | `Delivery` (coleção `deliveries`) | Registro de N pacotes que chegaram para um cliente numa data |
| Cliente / nome | `customerName` | Nome no pacote, normalizado em maiúsculas |
| Chave | `customerKey` | Nome sem acentos; agrupa e busca |
| Guardado / estoque | `status = in_stock` | Ainda no balcão |
| Retirado | `status = picked_up` | Cliente retirou e pagou |
| Entrada | `arrivalDate` | Dia em que chegou (`YYYY-MM-DD`) |
| Saída | `pickupDate` | Dia da retirada (`YYYY-MM-DD`) |
| Valor | `amountPaid` | Valor pago na retirada |
| Forma de pagamento | `paymentMethod` | `PIX` · `CASH` (Dinheiro) · `CARD` (Cartão) |
| Janela | `windowStart` | Dia 1º de três meses atrás (ver RF-SYNC-2) |
| Autorizado | coleção `authorizedUsers` | E-mail Google que pode usar o app |

## Configuração

- **RN-CFG-1 [fiel]** `PRICE_PER_PACKAGE = 2` (reais por pacote) e `STALE_AFTER_DAYS = 7` são constantes em código, num único arquivo de configuração.

## RN-UTIL · Utilitários (comportamento idêntico ao artefato)

- **RN-UTIL-1 [fiel]** `today()` retorna a data **local** no formato `YYYY-MM-DD` (nunca `toISOString()`). Datas são strings comparadas como texto.
- **RN-UTIL-2 [fiel]** `normalizeName(s)`: troca sequências de espaço por um espaço, `trim`, maiúsculas.
- **RN-UTIL-3 [fiel]** `toCustomerKey(s)`: `normalize('NFD')`, remove diacríticos (U+0300–U+036F), colapsa espaços, `trim`, maiúsculas.
- **RN-UTIL-4 [fiel]** `formatBrl(v)` = `"R$ "` + `Number(v || 0).toFixed(2)` com ponto trocado por vírgula, sem separador de milhar.
- **RN-UTIL-5 [fiel]** `formatDayMonth(s)` = `DD/MM` a partir de `YYYY-MM-DD`; string vazia se `s` vazio/nulo.
- **RN-UTIL-6 [fiel]** `formatFullDate(s)` = `DD/MM/AAAA`; vazio se nulo (usado na planilha).
- **RN-UTIL-7 [fiel]** `daysSince(s)` = `Math.round((new Date(today()) − new Date(s)) / 86 400 000)`. Data futura produz número negativo e o rótulo resultante ("há -2 dias") é mantido.
- **RN-UTIL-8 [fiel]** Nomes dos meses em minúsculas: janeiro … dezembro. `monthLabel('2026-11')` = "novembro 2026".
- **RN-UTIL-9 [fiel]** Plural de pacote: quantidade > 1 → "pacotes", senão "pacote".

## RF-AUTH · Login e acesso [novo]

- **RF-AUTH-1** Quando um usuário não autenticado abre qualquer rota do app, o sistema deve levá-lo para a tela de login (`/sign-in`), que mostra o título "Entregas Particulares" e o botão "Entrar com Google".
- **RF-AUTH-2** Quando o usuário toca "Entrar com Google", o sistema deve autenticar com o provedor Google do Firebase Auth (popup).
- **RF-AUTH-3** Quando a autenticação falhar por motivo diferente de o usuário fechar o popup, o sistema deve mostrar "Não consegui entrar agora. Tente de novo.". Se o usuário fechar o popup, nada é mostrado.
- **RF-AUTH-4** Quando o usuário está autenticado, o sistema deve verificar se existe `authorizedUsers/{email em minúsculas}`. Existindo, segue para o app (`/pickup`); não existindo, vai para `/no-access`.
- **RF-AUTH-5** Quando a verificação do RF-AUTH-4 falhar por erro de rede/servidor, o sistema deve permanecer na tela de login mostrando "Não consegui verificar seu acesso. Confira a internet e tente de novo.".
- **RF-AUTH-6** A tela `/no-access` deve mostrar "O e-mail <email> não tem acesso. Peça para alguém com acesso incluir você em Acessos." e o botão "Sair".
- **RF-AUTH-7** Quando um usuário autorizado abre `/sign-in` ou `/no-access`, o sistema deve redirecioná-lo para `/pickup`.
- **RF-AUTH-8** Quando o usuário toca "Sair" (cabeçalho ou `/no-access`), o sistema deve encerrar a sessão, parar todos os listeners, limpar os dados em memória e ir para `/sign-in`.
- **RF-AUTH-9** A sessão persiste no aparelho (persistência padrão do Firebase Auth): reabrir o app não exige novo login.
- **RF-AUTH-10** Todos os autorizados têm as mesmas permissões (ler e gravar). Não há papel somente leitura.

## RF-ACC · Tela Acessos [novo]

- **RF-ACC-1** O cabeçalho deve ter um link "Acessos" que abre `/access`.
- **RF-ACC-2** A tela deve ter o título "Acessos" e listar os e-mails de `authorizedUsers` em ordem alfabética, atualizando em tempo real.
- **RF-ACC-3** A tela deve ter um campo de e-mail (placeholder "E-mail da conta Google") e o botão "Adicionar".
- **RF-ACC-4** Quando o usuário toca "Adicionar", o sistema deve aplicar `trim` e minúsculas ao e-mail e:
  - se vazio ou sem formato `algo@algo.algo`: mostrar "Digite um e-mail válido." abaixo do campo e não gravar;
  - se já estiver na lista: mostrar "Esse e-mail já tem acesso." abaixo do campo e não gravar;
  - a mensagem abaixo do campo some quando o usuário volta a digitar (decisão de 2026-12-01);
  - senão: criar `authorizedUsers/{email}` com `email` e `createdAt` (ms), limpar o campo e mostrar o toast "Acesso liberado para <email>".
- **RF-ACC-5** Cada e-mail da lista, **exceto o do próprio usuário**, deve ter o botão "Remover" com confirmação em dois toques (mesmo comportamento do RF-DEL-1: vira "Confirmar" e volta após 4 s). Confirmado, o sistema apaga o documento e mostra o toast "Acesso removido de <email>".
- **RF-ACC-6** As Security Rules também devem impedir que um usuário apague o próprio e-mail (RNF-SEC-3).
- **RF-ACC-7** Erros de gravação da tela seguem o RF-ERR.
- **RF-ACC-8** O primeiro e-mail autorizado é cadastrado pelo desenvolvedor no console do Firestore (fora do app); o README documenta o passo.

## RF-SHELL · Moldura do app

- **RF-SHELL-1 [fiel]** Layout de coluna única com largura máxima de 560 px, respeitando as safe-areas; barra de abas fixa embaixo com "Retirar", "Chegou", "Mês"; a aba ativa tem `aria-current="page"` e o destaque amarelo.
- **RF-SHELL-2 [fiel/novo]** O cabeçalho mostra o título **"Entregas Particulares"** [novo] e, abaixo, o contador [fiel]:
  - enquanto não carregado (RF-SYNC-3): número "–" e texto "carregando…";
  - carregado: número N = soma de `quantity` dos `in_stock` e texto "pacotes guardados · G clientes · R$ X a receber", onde G = nº de grupos (RF-PCK-1) e X = `formatBrl(N × PRICE_PER_PACKAGE)`.
- **RF-SHELL-3 [novo]** O cabeçalho mostra os links "Acessos" (RF-ACC-1) e "Sair" (RF-AUTH-8).
- **RF-SHELL-4 [fiel]** Aviso de status: faixa abaixo do cabeçalho, oculta quando sem mensagem. Uma mensagem fica visível até ser substituída ou limpa (só RF-SYNC-3 a limpa, ou RN-C4.6 a substitui).
- **RF-SHELL-5 [fiel]** Toast: um toast novo substitui o anterior; some após 3,5 s, ou 9 s quando tem o botão "Desfazer". Tocar em "Desfazer" fecha o toast e executa a ação; erro da ação segue o RF-ERR.
- **RF-SHELL-6 [fiel]** Ao abrir a aba Retirar, o foco vai para a busca; ao abrir a aba Chegou, para o campo de nome.
- **RF-SHELL-7 [fiel]** O estado de cada aba sobrevive à troca de aba durante a sessão: texto da busca e ordenação (Retirar; a ordenação é [novo], RF-PCK-12), nome/quantidade/data (Chegou) e mês escolhido (Mês).
- **RF-SHELL-8 [novo]** Rota padrão: `''` → `/pickup`. Rotas: `/pickup` (Retirar), `/arrival` (Chegou), `/month` (Mês), `/access` (Acessos), `/sign-in`, `/no-access`.

## RF-SYNC · Sincronização

- **RF-SYNC-1** A sincronização só começa depois de o usuário ser confirmado como autorizado, e para em "Sair".
- **RF-SYNC-2 [corrigido por RN-C5]** `windowStart` é calculado uma vez, ao iniciar a sincronização, como o dia 1º do terceiro mês civil antes do mês atual (horário local), independentemente do dia de hoje. Ex.: em 31/05/2026 → `2026-02-01`; em 15/01/2026 → `2025-10-01`.
- **RF-SYNC-3 [fiel + corrigido por RN-C1]** O sistema mantém três listeners em tempo real sobre `deliveries`, alimentando um único conjunto de lançamentos:
  - A: `arrivalDate >= windowStart`;
  - B: `status == 'in_stock'`;
  - C: `pickupDate >= windowStart` (RN-C1).

  O app só é considerado **carregado** quando os três entregaram um snapshot que não veio do cache **ou** quando algum falhou. Depois que os três sincronizaram, **cada** snapshot que não veio do cache, de qualquer um deles, limpa o aviso de status (inclusive mensagens de erro de gravação), como no artefato.
- **RF-SYNC-4 [fiel]** Se após 10 s ainda não estiver carregado, mostrar o aviso "Ainda não consegui buscar os pacotes. Confira a internet."
- **RF-SYNC-5 [fiel]** Se um listener falhar, marcar como carregado e mostrar "Não consegui buscar os pacotes agora. Feche e abra de novo daqui a pouco."
- **RF-SYNC-6 [corrigido por RN-C1]** Um lançamento só sai do conjunto quando nenhum dos listeners o contém mais.
- **RF-SYNC-7 [fiel]** Todas as telas se atualizam a partir do conjunto sincronizado; gravações não alteram a tela diretamente.
- **RF-SYNC-8 [novo, decisão]** Cache do Firestore somente em memória (sem persistência offline de dados).

## RF-ARR · Aba Chegou

- **RF-ARR-1 [fiel]** Título "Chegou pacote". Campo de nome (placeholder "Nome no pacote", rótulo acessível "Nome do cliente", obrigatório, no máximo 200 caracteres [novo, decisão de 2026-12-01]) com autocomplete; seletor "Pacotes" (botões "−"/"+" com rótulos "Menos"/"Mais"); campo de data "Chegou em"; botão "Guardar".
- **RF-ARR-2 [fiel]** A quantidade começa em 1 e fica limitada a 1..50.
- **RF-ARR-3 [fiel]** A data "Chegou em" é preenchida com `today()` uma vez, quando o app abre, e aceita qualquer data.
- **RF-ARR-4 [fiel]** Autocomplete: nomes distintos por `customerKey` (vale o primeiro `customerName` encontrado) dentre os lançamentos carregados, em ordem alfabética.
- **RF-ARR-5 [fiel]** Quando o usuário toca "Guardar": `name = normalizeName(campo)`; se vazio, nada acontece. Senão, o botão fica desabilitado até a gravação terminar e o sistema cria em `deliveries`:
  `customerName = name`, `customerKey = toCustomerKey(name)`, `quantity`, `arrivalDate = data do campo || today()`, `status = 'in_stock'`, `pickupDate = null`, `amountPaid = null`, `paymentMethod = null`, `createdDate = today()`, `createdAt = Date.now()`.
- **RF-ARR-6 [fiel]** Em caso de sucesso: toast "N pacote(s) de NOME guardado(s)" (ex.: "1 pacote de MARIA guardado", "3 pacotes de MARIA guardados"); limpar o nome; quantidade volta a 1; foco no nome; **a data não muda**. Erro → RF-ERR.
- **RF-ARR-7 [fiel]** "Guardados hoje": lançamentos com `createdDate == today()`, do mais recente para o mais antigo (`createdAt` decrescente), mostrando nome e "N pacote(s)"; botão "Apagar" (RF-DEL) só nos `in_stock`. Vazio: "Nada guardado hoje ainda."

## RF-DEL · Apagar lançamento

- **RF-DEL-1 [fiel]** Primeiro toque em "Apagar" muda o texto para "Confirmar"; sem segundo toque em 4 s, volta a "Apagar". O segundo toque apaga o documento.
- **RF-DEL-2 [fiel]** Sucesso: toast "Lançamento apagado". Erro → RF-ERR.

## RF-PCK · Aba Retirar

- **RF-PCK-1 [fiel]** Grupos: lançamentos `in_stock` agrupados por `customerKey`; cada grupo tem o nome do primeiro lançamento encontrado, a soma das quantidades, a lista de lançamentos e a `arrivalDate` mais antiga.
- **RF-PCK-2 [fiel]** Busca (placeholder "Nome do cliente…", rótulo "Buscar cliente"): filtra grupos cuja chave contém `toCustomerKey(busca)`.
- **RF-PCK-3 [novo, decisão de 2026-12-01]** Ordem: a lista segue o tipo e o sentido escolhidos no seletor (RF-PCK-11), com ou sem busca. Critérios:
  - "Ordem alfabética": pela `customerKey`;
  - "Por data": pela `arrivalDate` mais antiga do grupo (a mesma do "desde DD/MM" do card);
  - "Por quantidade": pela soma das quantidades do grupo.

  Crescente = menor primeiro (A→Z, data mais antiga, menos pacotes); decrescente = o inverso. Em "Por data" e "Por quantidade", o empate é desfeito pela `customerKey` crescente, nos dois sentidos. Substitui o comportamento do artefato (com busca, alfabética; sem busca, mais antigos primeiro, com o rótulo "Mais antigos primeiro").
- **RF-PCK-4 [fiel]** Mensagens: não carregado → "Carregando os pacotes guardados…"; sem resultados com busca → "Nenhum pacote guardado com esse nome."; sem grupos → "Nenhum pacote guardado. Quando chegar, toque em “Chegou”."
- **RF-PCK-5 [fiel]** Card do grupo (tocável): etiqueta amarela com a quantidade; nome; selo "parado" quando `daysSince(mais antiga) >= STALE_AFTER_DAYS`; linha "desde DD/MM · hoje | há 1 dia | há N dias"; valor `formatBrl(qtd × PRICE_PER_PACKAGE)`.
- **RF-PCK-6 [fiel]** Tocar no card abre o painel de retirada com o grupo **como estava no momento do toque** (o painel não se atualiza depois).
- **RF-PCK-7 [fiel]** Painel (diálogo "Retirada"): nome; itens ordenados por `arrivalDate` com "Chegou DD/MM", "N pacote(s)" e "Apagar" (RF-DEL; ao apagar com sucesso, o painel fecha); total "N pacote(s)" + `formatBrl`; rótulo "Pagou com"; botões "PIX", "Dinheiro", "Cartão"; botão "Cancelar". Tocar no fundo escuro fecha o painel.
- **RF-PCK-8 [fiel + corrigido por RN-C2]** Quando o usuário toca uma forma de pagamento: fechar o painel; gravar, **num único lote atômico**, em cada lançamento do grupo: `status = 'picked_up'`, `pickupDate = today()`, `amountPaid = quantity × PRICE_PER_PACKAGE`, `paymentMethod` (`PIX` | `CASH` | `CARD`).
- **RF-PCK-9 [fiel]** Sucesso: limpar a busca e mostrar o toast "NOME retirou · R$ X no PIX" / "… no dinheiro" / "… no cartão" com o botão "Desfazer". Erro: RF-ERR, sem toast e sem limpar a busca.
- **RF-PCK-10 [fiel + corrigido por RN-C2]** "Desfazer": volta os mesmos lançamentos, num único lote atômico, para `status = 'in_stock'`, `pickupDate = null`, `amountPaid = null`, `paymentMethod = null`; sucesso → toast "Retirada desfeita"; erro → RF-ERR.
- **RF-PCK-11 [novo, decisão de 2026-12-01]** Seletor de ordenação: ocupa o lugar do antigo rótulo "Mais antigos primeiro" e aparece sempre que a lista tem ao menos um grupo, com ou sem busca. É uma linha com dois botões lado a lado:
  - **Tipo:** mostra "Ordem alfabética", "Por data" ou "Por quantidade". Cada toque passa ao tipo seguinte, em ciclo (Ordem alfabética → Por data → Por quantidade → Ordem alfabética), **mantendo o sentido atual**.
  - **Sentido:** cada toque alterna entre crescente e decrescente. O texto depende do tipo:

    | Tipo | Crescente | Decrescente |
    |---|---|---|
    | Ordem alfabética | "A → Z" | "Z → A" |
    | Por data | "Mais antigos" | "Mais recentes" |
    | Por quantidade | "Menos pacotes" | "Mais pacotes" |

  Nenhum toque abre menu ou painel. O texto visível de cada botão é o seu nome acessível.
- **RF-PCK-12 [novo, decisão de 2026-12-01]** Padrão: "Ordem alfabética" crescente. A escolha sobrevive à troca de aba durante a sessão (RF-SHELL-7) e volta ao padrão ao recarregar o app ou no "Sair" (RF-AUTH-8).

## RF-MON · Aba Mês

- **RF-MON-1 [fiel]** Seletor de mês (rótulo "Escolher mês"), opções no formato "novembro 2026", do mais recente para o mais antigo. Mês inicial = mês atual. Se o mês escolhido deixar de existir na lista, seleciona o primeiro.
- **RF-MON-2 [corrigido por RN-C4]** Meses disponíveis: ver RN-C4.
- **RF-MON-3 [fiel]** Título "Resumo de <mês>" (só o nome do mês, sem ano).
- **RF-MON-4 [fiel]** Tiles, nesta ordem (grade de 2 colunas): "Pacotes que chegaram", "Recebido no mês", "PIX", "Dinheiro", "Cartão", "Ainda guardados".
  - "Pacotes que chegaram" = soma de `quantity` dos lançamentos com `arrivalDate` no mês;
  - "Ainda guardados" = soma de `quantity` dos lançamentos com `arrivalDate` no mês e `in_stock`;
  - "Recebido no mês" = soma de `amountPaid || 0` dos lançamentos com `pickupDate` no mês;
  - "PIX"/"Dinheiro"/"Cartão" = idem, filtrando por `paymentMethod`.
  Os dois critérios (mês de entrada × mês de saída) são intencionais e mantidos.
- **RF-MON-5 [fiel]** Botão "Baixar planilha do mês" (RF-XLS).
- **RF-MON-6 [fiel]** Tabela com colunas "Cliente", "Entrada", "Qtd", "Saída", "Pagto", "R$", contendo os lançamentos com `arrivalDate` no mês, ordenados por `arrivalDate` e depois `createdAt`:
  - Entrada = `DD/MM`; Saída = selo "guardado" se `in_stock`, senão `DD/MM` de `pickupDate`;
  - Pagto = "Pix" | "Dinheiro" | "Cartão" (vazio se nulo);
  - R$ = `amountPaid.toFixed(2)` com vírgula; vazio se nulo ou zero.
  Sem linhas: "Nenhum pacote neste mês."

## RF-XLS · Planilha do mês

- **RF-XLS-1 [fiel]** Gerada no aparelho com SheetJS `xlsx@0.18.5`, carregado sob demanda.
- **RF-XLS-2 [fiel]** Linhas = as mesmas da tabela (RF-MON-6). Aba "Entregas". Arquivo "Entregas <mês> <ano>.xlsx" (ex.: "Entregas novembro 2026.xlsx").
- **RF-XLS-3 [fiel + corrigido por RN-C3]** Colunas e larguras:

  | Coluna | Conteúdo | Largura |
  |---|---|---|
  | CLIENTE | `customerName` | 22 |
  | DATA DE ENTRADA | `DD/MM/AAAA` | 14 |
  | QUANTIDADE | número | 12 |
  | VALOR A PAGAR | RN-C3 | 14 |
  | DATA DE SAÍDA | `DD/MM/AAAA` ou vazio | 14 |
  | VALOR PAGO | `amountPaid` ou vazio | 12 |
  | FORMA DE PAGAMENTO | "PIX" \| "DINHEIRO" \| "CARTÃO" ou vazio | 20 |
  | STATUS | "NO ESTOQUE" \| "JÁ RETIRADO" | 14 |
- **RF-XLS-4 [novo]** Download por Blob no navegador. Se falhar: toast "Não foi possível baixar a planilha agora."

## RF-ERR · Erros de gravação

Mensagens exibidas no aviso de status (RF-SHELL-4):

- **RF-ERR-1 [novo]** `permission-denied` → "Este login não tem permissão para gravar. Peça para alguém com acesso incluir seu e-mail em Acessos." (substitui a mensagem de "somente leitura" do Claude).
- **RF-ERR-2 [novo]** `resource-exhausted` → "O limite de uso do banco foi atingido. Tente de novo mais tarde." (substitui "O espaço do app encheu…").
- **RF-ERR-3 [fiel]** Qualquer outro erro → "Não consegui salvar agora. Confira a internet e tente de novo."
- **RF-ERR-4 [novo]** Saem do app: "Os dados não abriram aqui. Entre na sua conta do Claude…" e "Não deu para baixar aqui…" (substituídos pelo fluxo de login e pelo download local).

## RN-C · Correções aprovadas

- **RN-C1 · Janela de sincronização.** Um terceiro listener (`pickupDate >= windowStart`) garante que um lançamento antigo retirado dentro da janela apareça em "Recebido no mês" e nos totais por forma de pagamento do mês da retirada.
- **RN-C2 · Baixa atômica.** Dar baixa e Desfazer gravam todos os lançamentos do grupo num único `writeBatch` (tudo ou nada).
- **RN-C3 · VALOR A PAGAR.** Na planilha: `amountPaid` se `picked_up`; senão `quantity × PRICE_PER_PACKAGE` atual.
- **RN-C4 · Meses fora da janela.**
  1. Ao abrir a aba Mês pela primeira vez na sessão, o sistema consulta uma única vez o menor `arrivalDate` e o menor `pickupDate` não nulo (`orderBy(...).limit(1)`); o **mês mais antigo** é o menor dos dois.
  2. Meses disponíveis = faixa contínua do mês mais antigo até o maior entre o mês atual e o maior mês (`arrivalDate` ou `pickupDate`) presente nos lançamentos carregados.
  3. Enquanto a consulta do item 1 não responde (ou se falhar), vale a regra do artefato: mês atual + meses de `arrivalDate` e `pickupDate` dos lançamentos carregados.
  4. Quando o mês escolhido é anterior ao mês de `windowStart`, o sistema abre dois listeners sob demanda (`arrivalDate` dentro do mês; `pickupDate` dentro do mês) num conjunto **separado**, usado apenas pela aba Mês e pela planilha desse mês. Ao trocar de mês ou sair do app, esses listeners são encerrados.
  5. Meses a partir do mês de `windowStart` usam o conjunto principal (RF-SYNC-3).
  6. Enquanto os listeners sob demanda não entregaram o primeiro snapshot do servidor: tiles com "–", a tabela com a linha "Carregando o mês…" e o botão "Baixar planilha do mês" desabilitado. Se um deles falhar: o aviso de status mostra "Não consegui buscar este mês. Confira a internet e escolha o mês de novo." e a tabela mostra "Nenhum pacote neste mês." (decisão de 2026-12-01).
- **RN-C5 · Início da janela.** O artefato usava `setMonth(getMonth() − 3)` sobre a data atual, o que nos dias 29–31 podia transbordar para o mês seguinte (ex.: 31/05 → 03/03 → janela a partir de `03-01` em vez de `02-01`). O cálculo passa a ser por aritmética de ano/mês: `mês = mês atual − 3`, ajustando o ano quando negativo, dia sempre 01.

## RNF · Não funcionais

- **RNF-UI-1 [fiel]** Visual igual ao artefato: mesmos tokens de cor, fontes (Atkinson Hyperlegible e Bricolage Grotesque via Google Fonts), raios, tamanhos e etiqueta em forma de tag. Tema claro/escuro segue `prefers-color-scheme`.
- **RNF-UI-2 [fiel]** Mobile first: alvos de toque grandes, abas fixas embaixo, safe-areas (`viewport-fit=cover`), animação do painel só com `prefers-reduced-motion: no-preference`.
- **RNF-UI-3 [fiel]** Nomes de clientes são sempre renderizados como texto (interpolação do Angular), nunca como HTML.
- **RNF-PWA-1 [novo]** PWA instalável: manifest com `name` "Entregas Particulares", `short_name` "Entregas", `theme_color #1b4b66`, `background_color #f3f5f7`, `display standalone`, ícones 192, 512 e maskable (arte aprovada pelo usuário).
- **RNF-PWA-2 [novo]** O service worker guarda a interface e as fontes em cache; dados não ficam offline (RF-SYNC-8). Nova versão entra pelo comportamento padrão do service worker, sem aviso na tela.
- **RNF-LANG-1 [novo]** Código, rotas, coleções, campos e valores gravados em inglês; interface e planilha em pt-BR; documentação em pt-BR.
- **RNF-ARCH-1 [novo]** Frontend segue `/angular-feature-architecture` (standalone, OnPush, `inject()`, signals, lazy loading, fronteiras verificadas pelo script da skill).
- **RNF-ARCH-2 [novo]** Sem Cloud Functions. O padrão `/backend-csr-architecture` é a regra para qualquer function futura.
- **RNF-SEC-1 [novo]** Security Rules: só autorizados (e-mail verificado com documento em `authorizedUsers`) leem e gravam `deliveries`.
- **RNF-SEC-2 [novo]** As rules de `deliveries` validam apenas o que o cliente já garante: formato na criação (incluindo `customerName` e `customerKey` com 1 a 200 caracteres, decisão de 2026-12-01; e `arrivalDate`, `createdDate` e `pickupDate` como datas `AAAA-MM-DD` que existem no calendário, passadas ou futuras, decisão de 2026-12-01), as duas transições de status (RF-PCK-8 e RF-PCK-10) e apagar só `in_stock`.
- **RNF-SEC-3 [novo]** As rules de `authorizedUsers`: leitura do próprio documento por qualquer autenticado; listagem e criação só por autorizados; remoção só de outro e-mail; alteração proibida.
- **RNF-INFRA-1 [novo]** Projeto Firebase `entregas-particulares` ("Entregas Particulares"), Firestore em `southamerica-east1`, Firebase Hosting (SPA), plano Spark.
- **RNF-DEV-1 [novo, decisão de 2026-12-01]** `npm run emulators` sobe os emuladores de Auth e Firestore e garante que `peresbruno6@gmail.com` esteja autorizado. Por padrão a sessão começa só com esse usuário. Com `--import`, carrega o último export. Com `--export`, salva os dados ao encerrar a sessão, sobrescrevendo o export anterior.
- **RNF-GOV-1** Claude nunca faz commit, push, `git init` ou deploy; isso é do desenvolvedor.
- **RNF-GOV-2** Nenhuma regra de negócio é inferida; lacunas são levadas ao usuário.

## Decisões da revisão (2026-12-01)

1. `short_name` do manifest "Entregas" aprovado (RNF-PWA-1).
2. Textos novos aprovados: RF-AUTH-3, RF-AUTH-5, RF-AUTH-6, RF-ACC-3, RF-ACC-4, RF-ACC-5, RF-ERR-1, RF-ERR-2.
3. Cálculo de `windowStart` corrigido (RN-C5).
4. Limite de 200 caracteres no nome do cliente, no campo e nas rules (exigência da skill de Security Rules contra documentos gigantes).
5. Ícone do PWA aprovado (`design/app-icon.svg`).
6. Teste E2E manual feito pelo desenvolvedor, com o roteiro do README.
7. Reforço das rules: aprovado apenas o de datas reais. Não aprovados: exigir provedor Google, exigir nome/chave normalizados e exigir `amountPaid = quantity × preço`.
8. Script `npm run emulators` (RNF-DEV-1).
9. Ordenação personalizada na aba Retirar (RF-PCK-3, RF-PCK-11, RF-PCK-12), substituindo a ordem fixa do artefato.
