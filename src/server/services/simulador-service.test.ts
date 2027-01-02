import { describe, expect, test } from 'vitest';
import type { FaseMataMata } from '../../shared/types/jogos.ts';
import type { LinhaPublicada } from '../repositories/classificacao-repository.ts';
import type { JogoRegistrado } from '../repositories/jogos-repository.ts';
import { criarClassificacaoService } from './classificacao-service.ts';
import { criarSimuladorService } from './simulador-service.ts';

const clubes = ['A', 'B', 'C', 'D'].map((id) => ({ id, nome: `Clube ${id}`, sigla: null, escudo: null }));
const [a, b, c, d] = clubes as [typeof clubes[0], typeof clubes[0], typeof clubes[0], typeof clubes[0]];
const regulamento = {
  versao: 'teste', faseClassificacao: 'Primeira Fase', pontos: { vitoria: 3, empate: 1, derrota: 0 }, criteriosDesempate: ['vitorias' as const, 'sorteio' as const], zonas: [],
};
const cartoes = { amarelosMandante: 2, vermelhosMandante: 0, amarelosVisitante: 1, vermelhosVisitante: 1 };

const jogo = (rodada: number, dados: Partial<JogoRegistrado> = {}): JogoRegistrado => ({
  id: `r${rodada}`, fase: 'Primeira Fase', rodada, data: '2027-01-20', inicioUtc: null, situacao: 'agendada', remarcada: false,
  mandante: a, visitante: b, golsMandante: null, golsVisitante: null, estadio: null, ...dados,
});
const encerrado = (rodada: number, dados: Partial<JogoRegistrado> = {}) => jogo(rodada, { situacao: 'encerrada', golsMandante: 1, golsVisitante: 0, ...dados });
const cd = { mandante: c, visitante: d };

function montar(jogos: JogoRegistrado[], { publicadas = [] as LinhaPublicada[], semClubes = false, semRegulamento = false, mataMata = [] as FaseMataMata[] } = {}) {
  const registros = {
    listarClubes: () => (semClubes ? [] : clubes),
    buscarRegulamento: () => (semRegulamento ? undefined : regulamento),
    listarJogos: (fase: string) =>
      jogos.filter((j) => j.fase === fase).map(({ mandante, visitante, rodada, situacao, golsMandante, golsVisitante }) => ({
        rodada, situacao, golsMandante, golsVisitante, mandanteId: mandante.id, visitanteId: visitante.id, cartoes,
      })),
    listarPublicadas: () => publicadas,
  };
  const classificacao = criarClassificacaoService(registros, { buscar: () => ({ origem: 'Tabela (fontes/x.json)', coletadoEm: null, dataReferencia: null }) });
  return { classificacao, simulador: criarSimuladorService({ classificacao, registros, jogos: { listar: () => jogos, listarMataMata: () => mataMata }, agora: () => new Date('2027-01-20T15:00:00Z') }) };
}
const consultar = (...args: Parameters<typeof montar>) => montar(...args).simulador.consultar();

/** Rodadas de dois jogos, A x B e C x D, com a situação de cada um. */
const rodadas = (...pares: [JogoRegistrado, JogoRegistrado][]) => pares.flat();
const encerrada = (n: number): [JogoRegistrado, JogoRegistrado] => [encerrado(n), encerrado(n, { ...cd, id: `r${n}cd` })];
const agendada = (n: number): [JogoRegistrado, JogoRegistrado] => [jogo(n), jogo(n, { ...cd, id: `r${n}cd` })];
const adiada = (n: number): [JogoRegistrado, JogoRegistrado] => [jogo(n, { situacao: 'adiada' }), jogo(n, { ...cd, id: `r${n}cd`, situacao: 'adiada' })];

describe('jogos e rodada de abertura', () => {
  test('entrega todos os jogos da fase, por rodada, data e mandante, em qualquer situação', () => {
    const r = consultar([
      jogo(2), jogo(1, { id: 'agendado', data: '2027-01-21' }), jogo(1, { id: 'aoVivo', situacao: 'em_andamento', golsMandante: 2, golsVisitante: 0 }),
      encerrado(1, { id: 'fim', data: '2027-01-19' }), jogo(1, { id: 'adiado', situacao: 'adiada', data: null }), jogo(3, { data: '2027-01-01' }),
    ]);
    expect(r).toMatchObject({ motivo: null, rodadaAbertura: 1, rodadaDisputada: 1, totalRodadas: 3 });
    expect(r.jogos.map((j) => j.id)).toEqual(['fim', 'aoVivo', 'agendado', 'adiado', 'r2', 'r3']);
    expect(r.jogos[0]).not.toHaveProperty('remarcada');
  });

  test('o placar parcial de um jogo em andamento não é resultado', () => {
    const r = consultar([jogo(1, { situacao: 'em_andamento', golsMandante: 2, golsVisitante: 0 }), encerrado(1, { ...cd, id: 'fim' })]);
    expect(r.resultados).toEqual([{ rodada: 1, mandanteId: 'C', visitanteId: 'D', golsMandante: 1, golsVisitante: 0, cartoes }]);
  });

  test('rodada só com jogos adiados não é a de abertura, salvo se só restarem eles', () => {
    expect(consultar(rodadas(adiada(1), agendada(2))).rodadaAbertura).toBe(2);
    expect(consultar([...encerrada(1), jogo(6, { situacao: 'adiada' }), jogo(3, { situacao: 'adiada' })]).rodadaAbertura).toBe(3);
  });

  test('jogo remarcado não traz a rodada antiga de volta, salvo se só restarem eles', () => {
    expect(consultar([jogo(1, { remarcada: true }), encerrado(1), encerrado(2), jogo(3)]).rodadaAbertura).toBe(3);
    expect(consultar([encerrado(1), jogo(5, { remarcada: true }), jogo(2, { remarcada: true })]).rodadaAbertura).toBe(2);
  });

  test('jogos de outra fase não entram em nenhuma conta', () => {
    const quartas = { fase: 'Quartas de Final', data: '2027-01-01' };
    expect(consultar([encerrado(1), jogo(1, quartas)])).toMatchObject({ motivo: 'sem-rodada', jogos: [] });
    const r = consultar([jogo(1, { data: '2027-01-19' }), jogo(1, quartas), encerrado(9, quartas)]);
    expect(r).toMatchObject({ rodadaAbertura: 1, rodadaDisputada: null, totalRodadas: 1, jogosSemResultado: 1, resultados: [] });
    expect(r.jogos).toHaveLength(1);
  });
});

describe('última rodada disputada', () => {
  const remarcado = (n: number) => jogo(n, { ...cd, id: `remarcado${n}`, remarcada: true });
  const [sete, oito] = [7, 8].map((n) => encerrada(n)) as [ReturnType<typeof encerrada>, ReturnType<typeof encerrada>];

  test.each<[string, JogoRegistrado[], number | null]>([
    ['antes da estreia', rodadas(agendada(1), agendada(2)), null],
    ['rodadas 1 a 3 disputadas', rodadas(encerrada(1), encerrada(2), encerrada(3), agendada(4)), 3],
    ['com um antecipado da 8', [...rodadas(encerrada(1), encerrada(2), encerrada(3), agendada(4)), jogo(8), encerrado(8, cd)], 3],
    ['rodada 2 inteira adiada', rodadas(encerrada(1), adiada(2), encerrada(3), encerrada(4), encerrada(5), agendada(6)), 5],
    ['só restam os adiados da 2', rodadas(encerrada(1), adiada(2), encerrada(3), sete, oito), 8],
    ['antecipado como único resultado', [...rodadas(agendada(1), agendada(2)), encerrado(8)], null],
    ['rodada em parte disputada', [encerrado(1), jogo(1, cd), jogo(2)], 1],
    ['rodada inteira remarcada', [encerrado(1), remarcado(2), encerrado(3), jogo(4)], 3],
    ['só restam remarcados', [encerrado(1), encerrado(2), remarcado(2), encerrado(5), remarcado(5), ...oito], 8],
  ])('%s', (_, jogos, esperada) => {
    expect(consultar(jogos).rodadaDisputada).toBe(esperada);
  });

  test('os resultados vêm todos, com a rodada de cada um', () => {
    const r = consultar([...rodadas(encerrada(1), agendada(2)), jogo(8), encerrado(8, { ...cd, id: 'antecipado' })]);
    expect(r.resultados.map((x) => x.rodada)).toEqual([1, 1, 8]);
  });
});

describe('mata-mata', () => {
  const semifinal: FaseMataMata = { fase: 'Semifinal', jogosPorConfronto: 1, regras: ['Jogo único.'], confrontos: [
    { nome: 'Grupo E', participantes: ['1º', '4º'], posicoes: [1, 4] }, { nome: 'Grupo F', participantes: ['2º', '3º'], posicoes: [2, 3] },
  ] };
  const mataMata: FaseMataMata[] = [semifinal, { ...semifinal, fase: 'Fase Final', jogosPorConfronto: null, confrontos: [{ nome: null, participantes: ['x', 'y'], posicoes: [1, 2] }] }];
  const semPosicoes = [semifinal, { ...mataMata[1]!, confrontos: [{ nome: null, participantes: ['x', 'y'] as [string, string] }] }];
  const oficial = jogo(1, { id: 'semi', fase: 'Semifinal' });
  const aberta = rodadas(encerrada(1), agendada(2));
  const fechada = rodadas(encerrada(1), encerrada(2));

  test('com a primeira fase em aberto, traz os confrontos do regulamento', () => {
    expect(consultar(aberta, { mataMata })).toMatchObject({ motivo: null, rodadaAbertura: 2, mataMata });
  });

  test.each<[string, FaseMataMata[], JogoRegistrado[]]>([
    ['regulamento sem confrontos', [], []], ['um confronto sem posições', semPosicoes, []], ['um jogo oficial do mata-mata', mataMata, [oficial]],
  ])('%s: nulo, e só a primeira fase em aberto tem o que simular', (_, fases, outros) => {
    expect(consultar([...aberta, ...outros], { mataMata: fases })).toMatchObject({ motivo: null, rodadaAbertura: 2, mataMata: null });
    expect(consultar([...fechada, ...outros], { mataMata: fases })).toMatchObject({ motivo: 'sem-rodada', rodadaAbertura: null, mataMata: null, jogos: [], resultados: [] });
  });

  test('só resta o mata-mata: sem rodada de abertura, com todos os jogos e resultados', () => {
    const r = consultar(fechada, { mataMata });
    expect(r).toMatchObject({ motivo: null, rodadaAbertura: null, rodadaDisputada: 2, totalRodadas: 2, mataMata });
    expect([r.jogos.length, r.resultados.length]).toEqual([4, 4]);
  });

  test('os outros motivos continuam iguais', () => {
    expect(consultar(fechada, { mataMata, semRegulamento: true })).toMatchObject({ motivo: 'sem-regulamento', mataMata: null });
    expect(consultar([], { mataMata, semClubes: true })).toMatchObject({ motivo: 'sem-clubes', mataMata: null });
    expect(consultar([], { mataMata })).toMatchObject({ motivo: 'sem-jogos', mataMata: null });
  });
});

describe('tabela publicada', () => {
  const zerada = { pontos: 0, jogos: 0, vitorias: 0, empates: 0, derrotas: 0, golsPro: 0, golsContra: 0, saldoGols: 0 };
  /** Igual ao cálculo de A 1 x 0 B, salvo pelos pontos de A. */
  const publicada = (rodada: number, pontos = 3): LinhaPublicada[] => [
    { ...zerada, rodada, clubeId: 'A', posicao: 1, pontos, jogos: 1, vitorias: 1, golsPro: 1, saldoGols: 1 },
    { ...zerada, rodada, clubeId: 'B', posicao: 2, jogos: 1, derrotas: 1, golsContra: 1, saldoGols: -1 },
    { ...zerada, rodada, clubeId: 'C', posicao: 3 }, { ...zerada, rodada, clubeId: 'D', posicao: 4 },
  ];
  const aviso = (...publicadas: LinhaPublicada[][]) => consultar([encerrado(1), jogo(2)], { publicadas: publicadas.flat() }).publicada;

  test('avisa só se a mais recente divergir ou não tiver resultados', () => {
    expect(aviso()).toBeNull();
    expect(aviso(publicada(1))).toBeNull();
    expect(aviso(publicada(1, 1))).toEqual({ rodada: 1, aviso: 'diverge' });
    expect(aviso(publicada(1), publicada(2))).toEqual({ rodada: 2, aviso: 'sem-resultados' });
  });

  test('divergência de uma publicação antiga não conta se a mais recente coincide', () => {
    const jogos = [encerrado(1), encerrado(2, { ...cd, golsMandante: 0 }), jogo(3)];
    const depois = publicada(2).map((l) => (l.clubeId === 'C' || l.clubeId === 'D' ? { ...l, pontos: 1, jogos: 1, empates: 1 } : l));
    const posicoes: Record<string, number> = { A: 1, C: 2, D: 3, B: 4 };
    const publicadas = [...publicada(1, 1), ...depois.map((l) => ({ ...l, posicao: posicoes[l.clubeId] ?? 0 }))];
    expect(consultar(jogos, { publicadas }).publicada).toBeNull();
  });

  test('a simulação parte dos resultados, não da publicada', () => {
    expect(consultar([encerrado(1), jogo(2)], { publicadas: publicada(1, 1) }).resultados).toHaveLength(1);
  });
});

test('sem dados suficientes, informa o motivo e não traz jogos', () => {
  const vazio = { rodadaAbertura: null, rodadaDisputada: null, totalRodadas: 0, jogos: [], resultados: [], mataMata: null, jogosSemResultado: 0, publicada: null };
  expect(consultar([jogo(1)], { semRegulamento: true })).toMatchObject({ ...vazio, motivo: 'sem-regulamento' });
  expect(consultar([], { semClubes: true })).toMatchObject({ ...vazio, motivo: 'sem-clubes' });
  expect(consultar([])).toMatchObject({ ...vazio, motivo: 'sem-jogos' });
  expect(consultar([encerrado(1), encerrado(2)])).toMatchObject({ ...vazio, motivo: 'sem-rodada' });
});

test('a origem não cita caminhos de arquivos', () => {
  expect(JSON.stringify(consultar([jogo(1)]).fontes)).not.toContain('fontes/');
});
