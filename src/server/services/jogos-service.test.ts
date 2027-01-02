import { describe, expect, test } from 'vitest';
import type { FaseMataMata } from '../../shared/types/jogos.ts';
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
const repositorio = (jogos: JogoRegistrado[], mataMata: FaseMataMata[] = []) => ({ listarMataMata: () => mataMata, listar: () => jogos, contarClubes: () => 16, listarFases: () => ['Primeira Fase', 'Quartas de Final', 'Semifinal'] });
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

describe('mata-mata', () => {
  const fase = (nome: string, confrontos: number, jogosPorConfronto: FaseMataMata['jogosPorConfronto']): FaseMataMata => ({
    fase: nome, jogosPorConfronto, regras: [], confrontos: Array.from({ length: confrontos }, () => ({ nome: null, participantes: ['a', 'b'] })),
  });
  const pendentes = (quartas: number, semifinais: number, finais: number, formatoDaFinal: FaseMataMata['jogosPorConfronto'] = null) => {
    const criar = (nome: string, n: number) => Array.from({ length: n }, (_, i) => jogo(`${nome}${i}`, { fase: nome }));
    const jogos = [jogo('primeira'), ...criar('Quartas', quartas), ...criar('Semifinal', semifinais), ...criar('Final', finais)];
    const fases = [fase('Quartas', 4, 1), fase('Semifinal', 2, 1), fase('Final', 1, formatoDaFinal)];
    return criarJogosService(repositorio(jogos, fases), procedencia, agora).consultar().mataMata.fases.map((f) => f.fase);
  };

  test('a fase sai quando todos os seus jogos estão na tabela', () => {
    expect(pendentes(0, 0, 0)).toEqual(['Quartas', 'Semifinal', 'Final']);
    expect(pendentes(2, 0, 0)).toEqual(['Quartas', 'Semifinal', 'Final']);
    expect(pendentes(4, 0, 0)).toEqual(['Semifinal', 'Final']);
    expect(pendentes(4, 2, 0)).toEqual(['Final']);
  });

  test('a final depende do formato confirmado', () => {
    expect(pendentes(4, 2, 1)).toEqual(['Final']);
    expect(pendentes(4, 2, 1, 1)).toEqual([]);
    expect(pendentes(4, 2, 1, 2)).toEqual(['Final']);
    expect(pendentes(4, 2, 2, 2)).toEqual([]);
  });

  test('regulamento sem o mata-mata', () => {
    expect(consultar([jogo('a')]).mataMata).toEqual({ fases: [], fonte: null });
  });
});
