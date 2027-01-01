import { beforeEach, describe, expect, test } from 'vitest';
import { criarCodigosService } from './codigos.ts';

const MINUTO = 60_000;
let instante: number;
let enviados: [string, string][];
let falhar: boolean;
let proximo: number;
beforeEach(() => { instante = Date.parse('2027-01-05T12:00:00Z'); enviados = []; falhar = false; proximo = 111111; });

const criar = () => criarCodigosService({
  enviar: async (email, codigo) => { await Promise.resolve(); if (falhar) throw new Error('smtp'); enviados.push([email, codigo]); },
  agora: () => new Date(instante),
  gerarCodigo: () => String(proximo++),
});
const avancar = (ms: number) => { instante += ms; };
async function pedir(s: ReturnType<typeof criar>, email = 'a@b.com', rede = 'r1', anterior?: string) {
  const r = await s.pedir(email, rede, anterior);
  if (r.tipo !== 'enviado') throw new Error(`espera ${r.segundos}`);
  return r.chave;
}

describe('código', () => {
  test('certo entra uma única vez', async () => {
    const s = criar();
    const chave = await pedir(s);
    expect(enviados).toEqual([['a@b.com', '111111']]);
    expect(s.confirmar(chave, '111111')).toEqual({ tipo: 'certo', email: 'a@b.com' });
    expect(s.confirmar(chave, '111111')).toEqual({ tipo: 'invalido' });
  });

  test('o código gerado tem 6 algarismos', async () => {
    const s = criarCodigosService({ enviar: async (e, c) => { enviados.push([e, c]); }, agora: () => new Date(instante) });
    await s.pedir('a@b.com', 'r1');
    expect(enviados[0]?.[1]).toMatch(/^\d{6}$/);
  });

  test('vale por 10 minutos', async () => {
    const s = criar();
    const chave = await pedir(s);
    avancar(10 * MINUTO - 1);
    expect(s.pendente(chave)?.email).toBe('a@b.com');
    avancar(1);
    expect(s.pendente(chave)).toBeNull();
    expect(s.confirmar(chave, '111111')).toEqual({ tipo: 'invalido' });
  });

  test('só vale no navegador que o pediu', async () => {
    const s = criar();
    await pedir(s);
    expect(s.confirmar(undefined, '111111')).toEqual({ tipo: 'invalido' });
    expect(s.confirmar('outra-chave', '111111')).toEqual({ tipo: 'invalido' });
  });

  test('5 erros o anulam, e um código incompleto não gasta tentativa', async () => {
    const s = criar();
    const chave = await pedir(s);
    expect(s.confirmar(chave, '12')).toEqual({ tipo: 'errado', restantes: 5 });
    for (const restantes of [4, 3, 2, 1]) expect(s.confirmar(chave, '000000')).toEqual({ tipo: 'errado', restantes });
    expect(s.confirmar(chave, '000000')).toEqual({ tipo: 'invalido' });
    expect(s.confirmar(chave, '111111')).toEqual({ tipo: 'invalido' });
  });
});

describe('limites de envio', () => {
  test('um por minuto para o mesmo e-mail, mesmo em outro navegador', async () => {
    const s = criar();
    const chave = await pedir(s);
    avancar(15_500);
    expect(await s.pedir('a@b.com', 'r2')).toEqual({ tipo: 'espera', segundos: 45 });
    expect(s.pendente(chave)).toEqual({ email: 'a@b.com', esperaSegundos: 45 });
    expect(s.confirmar(chave, '111111').tipo).toBe('certo');
    avancar(44_500);
    expect((await s.pedir('a@b.com', 'r2')).tipo).toBe('enviado');
  });

  test('pedidos simultâneos enviam um só código', async () => {
    const s = criar();
    const r = await Promise.all([1, 2, 3].map((n) => s.pedir('a@b.com', `r${n}`)));
    expect(r.map((x) => x.tipo)).toEqual(['enviado', 'espera', 'espera']);
    expect(enviados).toHaveLength(1);
  });

  test('5 por hora para o mesmo e-mail', async () => {
    const s = criar();
    for (let i = 0; i < 5; i++) { await pedir(s, 'a@b.com', `r${i}`); avancar(MINUTO); }
    expect(await s.pedir('a@b.com', 'r9')).toEqual({ tipo: 'espera', segundos: 55 * 60 });
    avancar(55 * MINUTO);
    expect((await s.pedir('a@b.com', 'r9')).tipo).toBe('enviado');
  });

  test('20 por hora para o mesmo endereço de rede', async () => {
    const s = criar();
    for (let i = 0; i < 20; i++) await pedir(s, `p${i}@b.com`);
    expect(await s.pedir('outro@b.com', 'r1')).toEqual({ tipo: 'espera', segundos: 3600 });
    expect((await s.pedir('outro@b.com', 'r2')).tipo).toBe('enviado');
  });

  test('a falha no envio libera o intervalo, conta para a hora e preserva o código anterior', async () => {
    const s = criar();
    const chave = await pedir(s);
    avancar(MINUTO);
    falhar = true;
    for (let i = 0; i < 4; i++) await expect(s.pedir('a@b.com', 'r1', chave)).rejects.toThrow('smtp');
    expect(s.confirmar(chave, '111111').tipo).toBe('certo');
    falhar = false;
    expect((await s.pedir('a@b.com', 'r1')).tipo).toBe('espera');
  });

  test('o código novo substitui o anterior só no mesmo navegador', async () => {
    const s = criar();
    const daqui = await pedir(s);
    avancar(MINUTO);
    const outro = await pedir(s);
    avancar(MINUTO);
    const novo = await pedir(s, 'a@b.com', 'r1', daqui);
    expect(s.pendente(daqui)).toBeNull();
    expect(s.confirmar(outro, '111112').tipo).toBe('certo');
    expect(s.confirmar(novo, '111113').tipo).toBe('certo');
  });
});

test('a limpeza não afeta o que ainda vale', async () => {
  const s = criar();
  const chave = await pedir(s);
  avancar(9 * MINUTO);
  s.limpar();
  expect(s.pendente(chave)?.email).toBe('a@b.com');
  for (let i = 0; i < 4; i++) { await pedir(s); avancar(MINUTO); }
  s.limpar();
  expect((await s.pedir('a@b.com', 'r1')).tipo).toBe('espera');
  avancar(60 * MINUTO);
  s.limpar();
  expect((await s.pedir('a@b.com', 'r1')).tipo).toBe('enviado');
});
