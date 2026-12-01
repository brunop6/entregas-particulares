# Feature: `auth` — telas de login e de acesso negado

Escopo: `/sign-in` (Entrar com Google, erros de login e de verificação) e `/no-access` (e-mail sem permissão + Sair). A sessão, a verificação e os guards ficam em `core/auth`.
Rotas: `/sign-in`, `/no-access` (registradas em `app.routes.ts` com `guestGuard` e `unauthorizedGuard`).
Dados: nenhum acesso direto; usa `AuthService` e `AuthorizationService`.
Notas: specs RF-AUTH-1..8. Variante plana da skill (telas pequenas e independentes).
