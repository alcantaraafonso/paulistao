import { beforeEach, describe, expect, test } from 'vitest';
import type { DadosSimulacao, Simulacao } from '../shared/types/simulacoes.ts';
import { criarRascunho } from './rascunho.ts';
import type { Salvamento } from './services/simulacoes.ts';
import type { Placares } from './simulacao.ts';

const QUANDO = '2027-01-05T12:00:00.000Z';
const UM: Placares = { j1: { mandante: '2', visitante: '1' } };
const DOIS: Placares = { ...UM, j2: { mandante: '0', visitante: '0' } };
const DADOS: DadosSimulacao = { nome: 'Minha', rodada: 3, placares: [{ jogoId: 'j1', golsMandante: 2, golsVisitante: 1 }] };
const SALVA: Simulacao = { ...DADOS, id: 's1', criadaEm: QUANDO, atualizadaEm: QUANDO };
const TUDO = { incompletos: 0, comoNova: false };

let guardado: Record<string, string>;
let pedidos: { id: string | null; dados: DadosSimulacao; responder: (r: Salvamento) => void }[];
const armazem = { getItem: (k: string) => guardado[k] ?? null, setItem: (k: string, v: string) => { guardado[k] = v; } };
const criar = (a: Parameters<typeof criarRascunho>[0]['armazem'] = armazem) =>
  criarRascunho({ armazem: a, salvar: (id, dados) => new Promise((responder) => { pedidos.push({ id, dados, responder }); }) });
const salva = (id = 's1', nome = 'Minha'): Salvamento => ({ tipo: 'salva', simulacao: { id, nome, rodada: 3, placares: 1, criadaEm: QUANDO, atualizadaEm: QUANDO } });
beforeEach(() => { guardado = {}; pedidos = []; });

describe('guardado na aba', () => {
  test('uma página recarregada encontra placares incompletos, rodada, nome e a simulação aberta', () => {
    const r = criar();
    r.abrir(SALVA);
    r.mudarPlacares({ ...UM, j2: { mandante: '3', visitante: '' } });
    r.mudarRodada(5);
    r.mudarNome('Outro nome');
    expect(criar().ler()).toEqual({
      conteudo: { placares: { ...UM, j2: { mandante: '3', visitante: '' } }, rodada: 5, nome: 'Outro nome', simulacao: { id: 's1', nome: 'Minha' }, alterado: true },
      gravando: false, resultado: null, guardado: true,
    });
  });

  test.each(['', '{', 'null', '{"placares":{}}', '{"placares":{"j1":{"mandante":"-1","visitante":"x"}},"rodada":null,"nome":null,"simulacao":null,"alterado":false}'])('conteúdo ilegível é ignorado: %s', (texto) => {
    guardado.simulador = texto;
    expect(criar().ler().conteudo).toEqual({ placares: {}, rodada: null, nome: null, simulacao: null, alterado: false });
  });

  test.each([['ausente', null], ['recusado', { getItem: () => { throw new Error('bloqueado'); }, setItem: () => { throw new Error('bloqueado'); } }]])('com o armazenamento %s, funciona só em memória', (_, a) => {
    const r = criar(a);
    expect(r.ler().guardado).toBe(false);
    r.abrir(SALVA);
    expect(r.ler()).toMatchObject({ guardado: false, conteudo: { placares: UM, rodada: 3 } });
  });

  test('avisa quem assina, até deixar de assinar', () => {
    const r = criar();
    let avisos = 0;
    const parar = r.assinar(() => { avisos++; });
    r.mudarRodada(2);
    parar();
    r.mudarRodada(3);
    expect(avisos).toBe(1);
  });
});

describe('marca de alterado', () => {
  const alterado = (r: ReturnType<typeof criar>) => r.ler().conteudo.alterado;

  test('sem simulação aberta: conta qualquer campo, até todos ficarem vazios', () => {
    const r = criar();
    r.mudarRodada(4);
    r.mudarNome('Só o nome');
    expect(alterado(r)).toBe(false);
    r.mudarPlacares({ j1: { mandante: '1', visitante: '' } });
    expect(alterado(r)).toBe(true);
    r.mudarPlacares({ j1: { mandante: '', visitante: '' } });
    expect(alterado(r)).toBe(false);
  });

  test('com simulação aberta: conta placar, nome e limpeza, mas não a rodada', () => {
    for (const mudar of [(r: ReturnType<typeof criar>) => r.mudarPlacares(DOIS), (r: ReturnType<typeof criar>) => r.mudarNome('x'), (r: ReturnType<typeof criar>) => r.mudarPlacares({})]) {
      const r = criar();
      r.abrir(SALVA);
      r.mudarRodada(7);
      expect(alterado(r)).toBe(false);
      mudar(r);
      expect(alterado(r)).toBe(true);
      r.abrir(SALVA);
      expect(alterado(r)).toBe(false);
    }
  });

  test('desligar mantém os placares como não salvos, sem nome; começar outra esvazia', () => {
    const r = criar();
    r.abrir(SALVA);
    r.mudarNome('Novo');
    r.desligar('outra');
    expect(r.ler().conteudo.simulacao?.id).toBe('s1');
    r.desligar('s1');
    expect(r.ler().conteudo).toEqual({ placares: UM, rodada: 3, nome: null, simulacao: null, alterado: true });
    r.novo();
    expect(r.ler().conteudo).toEqual({ placares: {}, rodada: null, nome: null, simulacao: null, alterado: false });
    r.desligar();
    expect(alterado(r)).toBe(false);
  });
});

describe('gravação', () => {
  test('cria, depois altera a mesma, e "como nova" cria outra', async () => {
    const r = criar();
    r.mudarPlacares(UM);
    const primeira = r.salvar(DADOS, TUDO);
    expect(r.ler()).toMatchObject({ gravando: true, resultado: null });
    pedidos[0]!.responder(salva());
    await primeira;
    expect(r.ler()).toMatchObject({ gravando: false, resultado: { tipo: 'salva', nome: 'Minha', incompletos: 0 }, conteudo: { simulacao: { id: 's1', nome: 'Minha' }, nome: null, alterado: false } });
    r.mudarPlacares(DOIS);
    expect(r.ler().resultado).toBeNull();
    void r.salvar(DADOS, TUDO);
    pedidos[1]!.responder(salva());
    await r.aguardarGravacao();
    const terceira = r.salvar(DADOS, { ...TUDO, comoNova: true });
    pedidos[2]!.responder(salva('s2'));
    await terceira;
    expect(pedidos.map((p) => p.id)).toEqual([null, 's1', null]);
    expect(r.ler().conteudo.simulacao?.id).toBe('s2');
  });

  test('um segundo pedido é ignorado, e quem aguarda só segue no fim', async () => {
    const r = criar();
    const ordem: string[] = [];
    void r.salvar(DADOS, TUDO);
    void r.salvar(DADOS, TUDO);
    const espera = r.aguardarGravacao().then(() => ordem.push(r.ler().resultado?.tipo ?? 'nada'));
    await Promise.resolve();
    expect([pedidos.length, ordem]).toEqual([1, []]);
    pedidos[0]!.responder({ tipo: 'falha' });
    await espera;
    expect(ordem).toEqual(['falha']);
    await r.aguardarGravacao();
  });

  test.each<[string, (r: ReturnType<typeof criar>) => void, string | null]>([
    ['placar', (r) => r.mudarPlacares(DOIS), null], ['nome', (r) => r.mudarNome('Mudado'), 'Mudado'],
  ])('o que muda durante a gravação continua não salvo: %s', async (_, mudar, nome) => {
    const r = criar();
    r.mudarPlacares(UM);
    const fim = r.salvar(DADOS, TUDO);
    mudar(r);
    pedidos[0]!.responder(salva());
    await fim;
    expect(r.ler().conteudo).toMatchObject({ alterado: true, nome, simulacao: { id: 's1' } });
  });

  test('incompletos mantêm a marca de alterado depois de salvar', async () => {
    const r = criar();
    r.mudarPlacares({ ...UM, j2: { mandante: '1', visitante: '' } });
    const fim = r.salvar(DADOS, { incompletos: 1, comoNova: false });
    pedidos[0]!.responder(salva());
    await fim;
    expect(r.ler()).toMatchObject({ resultado: { tipo: 'salva', incompletos: 1 }, conteudo: { alterado: true } });
  });

  test.each(['invalida', 'sem-sessao', 'limite', 'falha'] as const)('%s: nada se perde, e o resultado espera a volta à página', async (tipo) => {
    const r = criar();
    r.abrir(SALVA);
    r.mudarPlacares(DOIS);
    const antes = r.ler().conteudo;
    const fim = r.salvar(DADOS, TUDO);
    pedidos[0]!.responder({ tipo });
    await fim;
    expect(r.ler()).toMatchObject({ gravando: false, resultado: { tipo }, conteudo: antes });
    r.mudarPlacares(UM);
    expect(r.ler().resultado).toEqual({ tipo });
    r.esquecerResultado();
    expect(r.ler().resultado).toBeNull();
  });

  test('excluída em outro lugar: perde a ligação, mantém o nome, e salvar cria outra', async () => {
    const r = criar();
    r.abrir(SALVA);
    const fim = r.salvar(DADOS, TUDO);
    pedidos[0]!.responder({ tipo: 'nao-encontrada' });
    await fim;
    expect(r.ler().conteudo).toEqual({ placares: UM, rodada: 3, nome: 'Minha', simulacao: null, alterado: true });
    void r.salvar(DADOS, TUDO);
    expect(pedidos[1]!.id).toBeNull();
  });
});
