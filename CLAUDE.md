# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## O projeto

App para um balcão de guarda de pacotes: registra o que chegou, dá baixa na retirada com a forma de pagamento e gera o resumo e a planilha do mês. Todo o código (HTML, CSS e JavaScript) está em [index.html](index.html). A interface, os identificadores e os dados são em português; mantenha esse padrão.

## Execução

Não há build, lint, testes nem gerenciador de pacotes, e a pasta não é um repositório git.

O app foi feito para rodar publicado como Artifact no Claude, com as capacidades `db` e `downloads`. Aberto direto no navegador, a tela aparece com um aviso, mas não carrega nem salva pacotes. Para testar o fluxo de dados localmente, é preciso simular `window.claude.use` (`db` e `downloads`). Antes de alterar código `claude.*` ou publicar, carregue a skill `artifact-capabilities`.

## Restrições do formato Artifact

- O arquivo não tem `<!doctype>`, `<html>`, `<head>` nem `<body>`, porque a publicação adiciona essa estrutura.
- Scripts externos vêm do cdnjs com versão fixa (SheetJS `xlsx` 0.18.5), e folhas de estilo externas, só do Google Fonts.
- As cores são tokens em `:root`. O tema escuro está declarado duas vezes (`prefers-color-scheme` e `[data-theme="dark"]`); altere os dois blocos juntos.
- Rodar fora do Claude (site próprio, outro servidor) exige trocar tudo o que usa `claude.use` por outro backend, como Firebase ou Supabase.

## Arquitetura

**Dados:** coleção `entregas`, um documento por lançamento: `nome`, `chave`, `qtd`, `entrada`, `status` (`estoque` ou `retirado`), `saida`, `valor`, `pagamento` (`PIX`, `DINHEIRO` ou `CARTÃO`), `criadoEm`, `ts`. As datas são strings `AAAA-MM-DD` no horário local (use `hoje()`, não `toISOString()`), comparadas como texto. `nome` é salvo em maiúsculas (`limpa`); `chave` é o nome sem acentos (`chave()`), usada para agrupar e buscar. Há dados já gravados, então mudanças nesses campos precisam continuar lendo os documentos antigos.

**Sincronização:** dois `onSnapshot` alimentam o mesmo `Map` `docs`:

- `a`: `entrada` a partir do dia 1º de três meses atrás;
- `b`: tudo com `status == 'estoque'`, de qualquer data.

Cada documento guarda em `_lado` o último listener que o gravou, e um `removed` só o apaga se vier desse mesmo lado. `carregado` só vira `true` quando os dois entregam um snapshot que não veio do cache (ou quando um deles falha). Consequência: um lançamento com `entrada` anterior a essa janela sai das duas consultas quando é retirado, e por isso deixa de ser carregado, inclusive nos totais do mês da retirada.

**Interface:** não há framework. As escritas vão para o banco e a tela se atualiza pelos snapshots, que chamam `render()`; este redesenha todas as abas (Retirar, Chegou, Mês), mesmo as ocultas. O DOM é montado com `el()`, que usa `textContent`; mantenha assim para os nomes de clientes. Erros de escrita passam por `erroEscrita()`, que traduz `err.code` (`invalid_argument` é tratado como acesso somente leitura; quem precisa gravar deve receber o compartilhamento como Editor).

**Retirada:** `darBaixa` atualiza um por um os documentos agrupados pela mesma `chave` (não é atômico). O "Desfazer" reverte os mesmos ids.

**Aba Mês:** há dois critérios diferentes. A tabela, a planilha, "Pacotes que chegaram" e "Ainda guardados" filtram pelo mês de `entrada`. "Recebido no mês" e os totais por forma de pagamento filtram pelo mês de `saida`. Portanto, a soma de `VALOR PAGO` na planilha pode não bater com o total da tela.

## Configuração

No começo do `<script>`: `PRECO` (reais por pacote) e `DIAS_ALERTA` (dias até a etiqueta "parado"). `valor` é gravado na retirada, mas a coluna `VALOR A PAGAR` da planilha é calculada com o `PRECO` atual, inclusive para meses antigos.
