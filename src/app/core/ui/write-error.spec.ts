import { toWriteErrorMessage } from './write-error';

describe('toWriteErrorMessage', () => {
  it('RF-ERR-1: permission-denied', () => {
    expect(toWriteErrorMessage({ code: 'permission-denied' })).toBe(
      'Este login não tem permissão para gravar. Peça para alguém com acesso incluir seu e-mail em Acessos.',
    );
  });

  it('RF-ERR-2: resource-exhausted', () => {
    expect(toWriteErrorMessage({ code: 'resource-exhausted' })).toBe(
      'O limite de uso do banco foi atingido. Tente de novo mais tarde.',
    );
  });

  it('RF-ERR-3: anything else', () => {
    const generic = 'Não consegui salvar agora. Confira a internet e tente de novo.';
    expect(toWriteErrorMessage({ code: 'unavailable' })).toBe(generic);
    expect(toWriteErrorMessage(new Error('x'))).toBe(generic);
    expect(toWriteErrorMessage(null)).toBe(generic);
  });
});
