import { expect, test } from 'vitest';
import type { JogoRegistrado } from '../repositories/jogos-repository.ts';
import { criarInicioService } from './inicio-service.ts';

const clube = (nome: string) => ({ id: nome.toLowerCase(), nome, sigla: null, escudo: null });
let sequencia = 0;

function jogo(dados: Partial<Omit<JogoRegistrado, 'mandante'>> & { mandante?: string } = {}): JogoRegistrado {
  const { mandante = 'Alfa', ...resto } = dados;
  return {
    id: `j${sequencia++}`, fase: 'Primeira Fase', rodada: 1, data: '2027-01-10', inicioUtc: null, situacao: 'agendada', remarcada: false,
    visitante: clube('Zeta'), golsMandante: null, golsVisitante: null, estadio: null, ...resto, mandante: clube(mandante),
  };
}
const encerrado = (dados: Parameters<typeof jogo>[0] = {}) => jogo({ situacao: 'encerrada', golsMandante: 2, golsVisitante: 1, ...dados });
const repetir = <T>(n: number, criar: () => T) => Array.from({ length: n }, criar);

function consultar(jogos: JogoRegistrado[], { agora = '2027-01-10T15:00:00Z', pontos = {} as Record<string, number | null> } = {}) {
  return criarInicioService({
    jogos: { listar: () => jogos, contarClubes: () => 16, listarFases: () => ['Primeira Fase', 'Quartas de Final'] },
    ranking: { buscarPontuacao: () => Object.entries(pontos).map(([nome, p]) => ({ clube: clube(nome), pontos: p })) },
    procedencia: { buscar: () => undefined },
    clubesDestaque: [],
    agora: () => new Date(agora),
  }).consultar();
}
const mandantes = (r: ReturnType<typeof consultar>) => r.jogos.itens.map((j) => j.mandante.nome);

test('rodada em andamento: gols só dos jogos encerrados', () => {
  const r = consultar([
    ...repetir(8, () => encerrado()),
    jogo({ rodada: 2, situacao: 'em_andamento', golsMandante: 5, golsVisitante: 5 }),
    ...repetir(7, () => jogo({ rodada: 2 })),
  ]);
  expect(r.resumo).toMatchObject({ rodada: 2, jogosEncerrados: 8, totalJogos: 16, gols: 24 });
});

test('jogo adiado não segura a rodada nem aparece entre os próximos', () => {
  const r = consultar([...repetir(7, () => encerrado()), jogo({ situacao: 'adiada', mandante: 'Adiado' }), jogo({ rodada: 2, mandante: 'Beta' })]);
  expect(r.resumo).toMatchObject({ rodada: 2, adiados: 1 });
  expect(mandantes(r)).toEqual(['Beta']);
});

test('jogo remarcado não faz a rodada antiga voltar', () => {
  expect(consultar([jogo({ remarcada: true }), encerrado({ rodada: 2 }), jogo({ rodada: 3 })]).resumo?.rodada).toBe(3);
});

test('se só restam remarcados, vale a menor rodada entre eles', () => {
  const r = consultar([jogo({ rodada: 5, remarcada: true }), jogo({ rodada: 2, remarcada: true }), encerrado({ rodada: 8 })]);
  expect(r.resumo?.rodada).toBe(2);
});

test('sem jogos a realizar, vale a última rodada da última fase com jogos', () => {
  expect(consultar([encerrado({ rodada: 8 }), encerrado({ rodada: 7 })]).resumo).toMatchObject({ fase: 'Primeira Fase', rodada: 8 });
  expect(consultar([jogo({ fase: 'Quartas de Final' }), encerrado({ rodada: 8 })]).resumo).toMatchObject({ fase: 'Quartas de Final', rodada: 1 });
});

test('próximos: por data, horário e mandante, com os sem horário e os sem data por último', () => {
  const noite = '2027-01-10T23:30:00.000Z';
  const r = consultar([
    jogo({ mandante: 'SemData', data: null }),
    jogo({ mandante: 'SemHora' }),
    jogo({ mandante: 'Ágata', inicioUtc: noite }),
    jogo({ mandante: 'Beta', inicioUtc: noite }),
    jogo({ mandante: 'Cedo', inicioUtc: '2027-01-10T18:00:00.000Z' }),
    jogo({ mandante: 'Amanhã', data: '2027-01-11', inicioUtc: '2027-01-11T18:00:00.000Z' }),
  ]);
  expect(r.jogos.tipo).toBe('proximos');
  expect(mandantes(r)).toEqual(['Cedo', 'Ágata', 'Beta', 'SemHora', 'Amanhã', 'SemData']);
});

test('no máximo oito jogos', () => {
  expect(consultar(repetir(10, () => jogo())).jogos.itens).toHaveLength(8);
  expect(consultar(repetir(10, () => encerrado())).jogos.itens).toHaveLength(8);
});

test('jogo de hoje já iniciado continua; na virada do dia em São Paulo, vira pendência', () => {
  const jogos = [jogo({ inicioUtc: '2027-01-10T19:00:00.000Z' })];
  const antes = consultar(jogos, { agora: '2027-01-11T02:59:00Z' });
  expect([antes.jogos.itens.length, antes.jogosSemResultado]).toEqual([1, 0]);
  const depois = consultar(jogos, { agora: '2027-01-11T03:00:00Z' });
  expect([depois.jogos.itens.length, depois.jogosSemResultado]).toEqual([0, 1]);
});

test('base desatualizada: a rodada segue a situação e a lista segue o dia', () => {
  const r = consultar([jogo({ data: '2027-01-09' }), jogo({ data: '2027-01-09' }), jogo({ rodada: 2, mandante: 'Beta', data: '2027-01-12' })]);
  expect(r.resumo?.rodada).toBe(1);
  expect(r.jogosSemResultado).toBe(2);
  expect(r.jogos.itens.map((j) => j.rodada)).toEqual([2]);
});

test('sem próximos, traz os últimos resultados do mais recente ao mais antigo', () => {
  const tarde = '2027-01-08T19:00:00.000Z';
  const r = consultar([
    encerrado({ mandante: 'Antigo', data: '2027-01-02' }),
    encerrado({ mandante: 'Beta', data: '2027-01-08', inicioUtc: tarde }),
    encerrado({ mandante: 'Ágata', data: '2027-01-08', inicioUtc: tarde }),
  ]);
  expect(r.jogos.tipo).toBe('ultimos');
  expect(mandantes(r)).toEqual(['Ágata', 'Beta', 'Antigo']);
});

test('sem jogos, não há resumo', () => {
  expect(consultar([], { pontos: { Alfa: 10 } })).toMatchObject({ resumo: null, jogos: { itens: [] }, ranking: { itens: [{ pontos: 10 }] } });
});

test('ranking da maior para a menor pontuação, com os sem pontuação à parte', () => {
  const { ranking } = consultar([], { pontos: { Alfa: 10, Beta: null, Gama: 30, Zero: 0 } });
  expect(ranking.itens.map((i) => i.clube.nome)).toEqual(['Gama', 'Alfa', 'Zero']);
  expect(ranking.semPontuacao).toEqual(['Beta']);
});
