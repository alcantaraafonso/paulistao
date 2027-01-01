import { describe, expect, test } from 'vitest';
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

function montar(jogos: JogoRegistrado[], { publicadas = [] as LinhaPublicada[], semClubes = false, semRegulamento = false } = {}) {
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
  return { classificacao, simulador: criarSimuladorService({ classificacao, registros, jogos: { listar: () => jogos }, agora: () => new Date('2027-01-20T15:00:00Z') }) };
}
const consultar = (...args: Parameters<typeof montar>) => montar(...args).simulador.consultar();

describe('rodada simulada', () => {
  test('jogos agendados e em andamento são simuláveis; encerrados e adiados ficam fora', () => {
    const r = consultar([
      jogo(1, { id: 'agendado', data: '2027-01-21' }), jogo(1, { id: 'aoVivo', situacao: 'em_andamento', golsMandante: 2, golsVisitante: 0 }),
      encerrado(1, { id: 'fim' }), jogo(1, { id: 'adiado', situacao: 'adiada', data: null }), jogo(2),
    ]);
    expect(r).toMatchObject({ motivo: null, rodada: 1, ateRodada: 1, outrosSemResultado: 0, encerradosDepois: 0 });
    expect(r.jogos.map((j) => j.id)).toEqual(['aoVivo', 'agendado']);
    expect(r.fora.map((j) => j.id)).toEqual(['fim', 'adiado']);
    expect(r.resultados).toEqual([{ mandanteId: 'A', visitanteId: 'B', golsMandante: 1, golsVisitante: 0, cartoes }]);
    expect(r.jogos[0]).not.toHaveProperty('remarcada');
  });

  test('rodada só com jogos adiados é pulada, e eles contam como sem resultado', () => {
    expect(consultar([encerrado(1), jogo(1, { situacao: 'adiada' }), jogo(2)])).toMatchObject({ rodada: 2, ateRodada: 2, outrosSemResultado: 1 });
  });

  test('jogo remarcado não traz a rodada antiga de volta', () => {
    const r = consultar([jogo(1, { remarcada: true }), encerrado(1), encerrado(2), jogo(3)]);
    expect(r).toMatchObject({ rodada: 3, ateRodada: 3, outrosSemResultado: 1 });
    expect(r.jogos.map((j) => j.id)).toEqual(['r3']);
  });

  test('jogos de outra fase não entram em nenhuma conta', () => {
    const quartas = { fase: 'Quartas de Final', data: '2027-01-01' };
    expect(consultar([encerrado(1), jogo(1, quartas)])).toMatchObject({ motivo: 'sem-rodada', rodada: null, jogos: [] });
    expect(consultar([jogo(1, { data: '2027-01-19' }), jogo(1, quartas), encerrado(2, quartas)])).toMatchObject({ rodada: 1, jogosSemResultado: 1, encerradosDepois: 0, resultados: [] });
  });
});

describe('resultados considerados', () => {
  test('só restam remarcados: conta tudo o que já foi disputado, como a página de Classificação', () => {
    const jogos = [1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) => [encerrado(n), n === 2 || n === 5 ? jogo(n, { ...cd, id: `remarcado${n}`, remarcada: true }) : encerrado(n, cd)]);
    const { simulador, classificacao } = montar(jogos);
    const r = simulador.consultar();
    expect(r).toMatchObject({ rodada: 2, ateRodada: 8, outrosSemResultado: 1, encerradosDepois: 0 });
    expect(r.ateRodada).toBe(classificacao.consultar().rodadaInicial);
    expect(r.jogos.map((j) => j.id)).toEqual(['remarcado2']);
    expect(r.resultados).toHaveLength(14);
  });

  test('jogo antecipado fica fora e é contado à parte', () => {
    const r = consultar([encerrado(1), encerrado(2), encerrado(3), jogo(4), jogo(8), encerrado(8, cd)]);
    expect(r).toMatchObject({ rodada: 4, ateRodada: 4, outrosSemResultado: 0, encerradosDepois: 1 });
    expect(r.resultados).toHaveLength(3);
  });

  test('antecipado que é o único resultado conta, porque a Classificação abre nele', () => {
    const r = consultar([jogo(1), jogo(2), encerrado(8)]);
    expect(r).toMatchObject({ rodada: 1, ateRodada: 8, outrosSemResultado: 1, encerradosDepois: 0 });
    expect(r.resultados).toHaveLength(1);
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
  const vazio = { rodada: null, ateRodada: null, jogos: [], fora: [], resultados: [], outrosSemResultado: 0, encerradosDepois: 0, jogosSemResultado: 0, publicada: null };
  expect(consultar([jogo(1)], { semRegulamento: true })).toMatchObject({ ...vazio, motivo: 'sem-regulamento' });
  expect(consultar([], { semClubes: true })).toMatchObject({ ...vazio, motivo: 'sem-clubes' });
  expect(consultar([])).toMatchObject({ ...vazio, motivo: 'sem-jogos' });
  expect(consultar([encerrado(1), jogo(2, { situacao: 'adiada' })])).toMatchObject({ ...vazio, motivo: 'sem-rodada' });
});

test('a origem não cita caminhos de arquivos', () => {
  expect(JSON.stringify(consultar([jogo(1)]).fontes)).not.toContain('fontes/');
});
