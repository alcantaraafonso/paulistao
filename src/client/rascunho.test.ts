import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { DadosSimulacao, Simulacao } from '../shared/types/simulacoes.ts';
import { criarRascunho, podeTrocar, rascunho } from './rascunho.ts';
import type { Salvamento } from './services/simulacoes.ts';
import type { Placares } from './simulacao.ts';

const QUANDO = '2027-01-05T12:00:00.000Z';
const UM: Placares = { j1: { mandante: '2', visitante: '1' } };
const DOIS: Placares = { ...UM, j2: { mandante: '0', visitante: '0' } };
const DADOS: DadosSimulacao = { nome: 'Minha', rodada: 3, placares: [{ jogoId: 'j1', golsMandante: 2, golsVisitante: 1 }] };
const SALVA: Simulacao = { ...DADOS, id: 's1', criadaEm: QUANDO, atualizadaEm: QUANDO };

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
      gravando: false, salva: null, falha: null, guardado: true,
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
  test('cria sem simulação aberta, altera a aberta e cria outra depois de começar uma nova', async () => {
    const r = criar();
    r.mudarPlacares(UM);
    const primeira = r.salvar(DADOS, 0);
    expect(r.ler()).toMatchObject({ gravando: true, salva: null, falha: null });
    pedidos[0]!.responder(salva());
    await primeira;
    expect(r.ler()).toMatchObject({ gravando: false, salva: { nome: 'Minha', incompletos: 0 }, falha: null, conteudo: { simulacao: { id: 's1', nome: 'Minha' }, nome: null, alterado: false } });
    const segunda = r.salvar(DADOS, 0);
    expect(r.ler().salva).toBeNull();
    pedidos[1]!.responder(salva());
    await segunda;
    r.novo();
    void r.salvar(DADOS, 0);
    expect(pedidos.map((p) => p.id)).toEqual([null, 's1', null]);
  });

  test.each<[string, (r: ReturnType<typeof criar>) => void, boolean]>([
    ['mudar um placar', (r) => r.mudarPlacares(DOIS), true], ['mudar o nome', (r) => r.mudarNome('x'), true], ['abrir outra', (r) => r.abrir({ ...SALVA, id: 's2' }), true],
    ['começar outra', (r) => r.novo(), true], ['desfazer a ligação', (r) => r.desligar(), false], ['fechar o aviso', (r) => r.fecharConfirmacao(), false],
  ])('confirmação depois de %s', async (_, agir, continua) => {
    const r = criar();
    const fim = r.salvar(DADOS, 0);
    pedidos[0]!.responder(salva());
    await fim;
    agir(r);
    expect(r.ler().salva !== null).toBe(continua);
  });

  test.each<[string, (r: ReturnType<typeof criar>) => void, boolean]>([
    ['mudar um placar', (r) => r.mudarPlacares(DOIS), true], ['fechar o aviso', (r) => r.fecharConfirmacao(), true], ['abrir outra', (r) => r.abrir({ ...SALVA, id: 's2' }), false],
    ['começar outra', (r) => r.novo(), false], ['desfazer a ligação', (r) => r.desligar(), false], ['atualizar os jogos', (r) => r.esquecerFalha(), false], ['salvar de novo', (r) => void r.salvar(DADOS, 0), false],
  ])('falha depois de %s', async (_, agir, continua) => {
    const r = criar();
    const fim = r.salvar(DADOS, 0);
    pedidos[0]!.responder({ tipo: 'limite' });
    await fim;
    agir(r);
    expect(r.ler().falha === 'limite').toBe(continua);
  });

  test('um segundo pedido é ignorado, e quem aguarda só segue no fim', async () => {
    const r = criar();
    const ordem: string[] = [];
    void r.salvar(DADOS, 0);
    void r.salvar(DADOS, 0);
    const espera = r.aguardarGravacao().then(() => ordem.push(r.ler().falha ?? 'nada'));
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
    const fim = r.salvar(DADOS, 0);
    mudar(r);
    pedidos[0]!.responder(salva());
    await fim;
    expect(r.ler().conteudo).toMatchObject({ alterado: true, nome, simulacao: { id: 's1' } });
  });

  test('incompletos mantêm a marca de alterado depois de salvar', async () => {
    const r = criar();
    r.mudarPlacares({ ...UM, j2: { mandante: '1', visitante: '' } });
    const fim = r.salvar(DADOS, 1);
    pedidos[0]!.responder(salva());
    await fim;
    expect(r.ler()).toMatchObject({ salva: { incompletos: 1 }, conteudo: { alterado: true } });
  });

  test.each(['invalida', 'sem-sessao', 'limite', 'falha'] as const)('%s: nada se perde, e a falha espera a volta à página', async (tipo) => {
    const r = criar();
    r.abrir(SALVA);
    r.mudarPlacares(DOIS);
    const antes = r.ler().conteudo;
    const fim = r.salvar(DADOS, 0);
    pedidos[0]!.responder({ tipo });
    await fim;
    expect(r.ler()).toMatchObject({ gravando: false, salva: null, falha: tipo, conteudo: antes });
  });

  test('excluída em outro lugar: perde a ligação, mantém o nome, e salvar cria outra', async () => {
    const r = criar();
    r.abrir(SALVA);
    const fim = r.salvar(DADOS, 0);
    pedidos[0]!.responder({ tipo: 'nao-encontrada' });
    await fim;
    expect(r.ler().conteudo).toEqual({ placares: UM, rodada: 3, nome: 'Minha', simulacao: null, alterado: true });
    expect(r.ler().falha).toBe('nao-encontrada');
    void r.salvar(DADOS, 0);
    expect(pedidos[1]!.id).toBeNull();
  });
});

describe('trocar de simulação', () => {
  afterEach(() => vi.unstubAllGlobals());
  const perguntas: string[] = [];
  const preparar = (status: number) => {
    perguntas.length = 0;
    vi.stubGlobal('window', { confirm: (texto: string) => { perguntas.push(texto); return false; } });
    const { placares: _, ...resumo } = SALVA;
    vi.stubGlobal('fetch', async () => Response.json({ ...resumo, placares: 1 }, { status }));
    rascunho.novo();
    rascunho.mudarPlacares(UM);
  };

  test('depois de uma gravação que dá certo, segue sem perguntar, mesmo com o aviso já fechado', async () => {
    preparar(201);
    void rascunho.salvar(DADOS, 0);
    void rascunho.aguardarGravacao().then(rascunho.fecharConfirmacao);
    expect(await podeTrocar('Seguir?', () => false)).toBe(true);
    expect(perguntas).toEqual([]);
  });
  test('com mudança durante uma gravação que dá certo, não diz que ela falhou', async () => {
    preparar(201);
    void rascunho.salvar(DADOS, 0);
    rascunho.mudarPlacares(DOIS);
    void rascunho.aguardarGravacao().then(rascunho.fecharConfirmacao);
    expect(await podeTrocar('Seguir?', () => false)).toBe(false);
    expect(perguntas).toEqual(['Há alterações não salvas no simulador. Seguir?']);
  });
  test('depois de uma gravação que falha, diz que nada foi salvo', async () => {
    preparar(500);
    void rascunho.salvar(DADOS, 0);
    expect(await podeTrocar('Seguir?', () => false)).toBe(false);
    expect(perguntas).toEqual(['Não foi possível salvar: os placares do simulador não foram salvos. Seguir?']);
  });
  test('quem desistiu durante a espera não é perguntado', async () => {
    preparar(500);
    void rascunho.salvar(DADOS, 0);
    expect(await podeTrocar('Seguir?', () => true)).toBe(false);
    expect(perguntas).toEqual([]);
  });
});
