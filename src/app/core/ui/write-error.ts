/** RF-ERR-1..3: user message for a failed Firestore write. */
export function toWriteErrorMessage(error: unknown): string {
  const code = (error as { code?: unknown } | null)?.code;
  if (code === 'permission-denied') {
    return 'Este login não tem permissão para gravar. Peça para alguém com acesso incluir seu e-mail em Acessos.';
  }
  if (code === 'resource-exhausted') {
    return 'O limite de uso do banco foi atingido. Tente de novo mais tarde.';
  }
  return 'Não consegui salvar agora. Confira a internet e tente de novo.';
}
