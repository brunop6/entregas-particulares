# Feature: `access` — tela "Acessos": quem pode usar o app

Escopo: lista os e-mails autorizados, adiciona e remove (nunca o próprio). Não verifica acesso (isso é `core/auth`).
Rotas: `/access` (registrada em `app.routes.ts`; link "Acessos" no cabeçalho).
Dados: lê e grava `authorizedUsers/{email}` (`email`, `createdAt`).
Depende de: `core/auth` (`AUTHORIZED_USERS_COLLECTION`, `AuthService`), `core/ui` (toast, status), `shared` (confirm-button).
Notas: specs RF-ACC-1..8. As mensagens de validação aparecem abaixo do campo e somem ao digitar. O 1º e-mail é cadastrado pelo desenvolvedor no console. As Security Rules impedem remover o próprio e-mail.
