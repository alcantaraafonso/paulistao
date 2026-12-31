import { expect, test } from 'vitest';
import type { JogoRegistrado } from '../repositories/jogos-repository.ts';
import { criarInicioService } from './inicio-service.ts';
import { criarJogosService } from './jogos-service.ts';

const clube = (nome: string) => ({ id: nome.toLowerCase(), nome, sigla: null, escudo: null });
const jogo = (id: string, dados: Partial<JogoRegistrado> = {}): JogoRegistrado => ({
  id, fase: 'Primeira Fase', rodada: 1, data: '2027-01-10', inicioUtc: null, situacao: 'agendada', remarcada: false,
  mandante: clube(id), visitante: clube('Zeta'), golsMandante: null, golsVisitante: null, estadio: null, ...dados,
});
const encerrado = (id: string, dados: Partial<JogoRegistrado> = {}) => jogo(id, { situacao: 'encerrada', golsMandante: 1, golsVisitante: 0, ...dados });

const agora = () => new Date('2027-01-10T15:00:00Z');
const repositorio = (jogos: JogoRegistrado[]) => ({ listar: () => jogos, contarClubes: () => 16, listarFases: () => ['Primeira Fase', 'Quartas de Final', 'Semifinal'] });
const procedencia = { buscar: () => undefined };
const consultar = (jogos: JogoRegistrado[]) => criarJogosService(repositorio(jogos), procedencia, agora).consultar();

test('ordena por data, horário e mandante, com ausentes por último, em qualquer situação', () => {
  const noite = '2027-01-10T23:30:00.000Z';
  const r = consultar([
    jogo('SemData', { data: null, situacao: 'adiada' }), jogo('SemHora'), jogo('Beta', { inicioUtc: noite }), jogo('Ágata', { inicioUtc: noite }),
    jogo('Amanhã', { data: '2027-01-11' }), encerrado('Ontem', { data: '2027-01-09' }),
  ]);
  expect(r.jogos.map((j) => j.id)).toEqual(['Ontem', 'Ágata', 'Beta', 'SemHora', 'Amanhã', 'SemData']);
  expect(r.jogos[0]).not.toHaveProperty('remarcada');
});

test('traz só as fases com jogos, na ordem do regulamento', () => {
  expect(consultar([jogo('a', { fase: 'Extra' }), jogo('b', { fase: 'Quartas de Final' }), jogo('c')]).fases).toEqual(['Primeira Fase', 'Quartas de Final', 'Extra']);
});

test('próximos seguem a regra da página inicial, e os passados sem resultado são contados', () => {
  const jogos = [
    encerrado('Passado', { data: '2027-01-09' }), jogo('Atrasado', { data: '2027-01-09' }), jogo('Adiado', { situacao: 'adiada' }),
    jogo('Hoje'), jogo('AoVivo', { situacao: 'em_andamento', golsMandante: 0, golsVisitante: 0 }), jogo('SemData', { data: null }),
  ];
  const r = consultar(jogos);
  const inicio = criarInicioService({ jogos: repositorio(jogos), ranking: { buscarPontuacao: () => [] }, procedencia, clubesDestaque: [], agora }).consultar();
  expect(r.proximos).toEqual(['AoVivo', 'Hoje', 'SemData']);
  expect(r.proximos).toEqual(inicio.jogos.itens.map((j) => j.id));
  expect(r.jogosSemResultado).toBe(1);
  expect(r.jogosSemResultado).toBe(inicio.jogosSemResultado);
});
