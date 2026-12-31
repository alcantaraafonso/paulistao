import { describe, expect, test } from 'vitest';
import type { Jogo } from '../shared/types/comum.ts';
import { agruparPorDia, escreverFiltros, filtrar, grupoDosProximos, lerFiltros, listarOpcoes, SEM_FILTROS } from './filtros-jogos.ts';

const SP = 'America/Sao_Paulo';
const FASES = ['Primeira Fase', 'Quartas de Final'];
const clube = (id: string) => ({ id, nome: id.toUpperCase(), sigla: null, escudo: null });
const jogo = (id: string, mandante: string, visitante: string, dados: Partial<Jogo> = {}): Jogo => ({
  id, fase: 'Primeira Fase', rodada: 1, data: '2027-01-09', inicioUtc: '2027-01-09T19:00:00.000Z', situacao: 'agendada',
  mandante: clube(mandante), visitante: clube(visitante), golsMandante: null, golsVisitante: null, estadio: null, ...dados,
});
const JOGOS = [
  jogo('1', 'santos', 'guarani'),
  jogo('2', 'botafogo', 'mirassol'),
  jogo('3', 'portuguesa', 'santos', { rodada: 2, data: '2027-01-14', inicioUtc: '2027-01-15T00:30:00.000Z' }),
  jogo('4', 'guarani', 'botafogo', { rodada: 2, data: '2027-01-14', inicioUtc: null }),
  jogo('5', 'mirassol', 'guarani', { rodada: 2, data: null, inicioUtc: null, situacao: 'adiada' }),
  jogo('6', 'santos', 'mirassol', { fase: 'Quartas de Final', data: '2027-02-20', inicioUtc: '2027-02-20T19:00:00.000Z' }),
];
const ids = (jogos: Jogo[]) => jogos.map((j) => j.id).join('');
const ler = (busca: string, fuso = SP) => lerFiltros(new URLSearchParams(busca), JOGOS, FASES, fuso);
const consultar = (busca: string, fuso = SP) => ids(filtrar(JOGOS, ler(busca, fuso), fuso));

describe('filtros', () => {
  test('sem filtros, traz todos', () => {
    expect(ler('')).toEqual(SEM_FILTROS);
    expect(consultar('')).toBe('123456');
  });

  test('cada filtro', () => {
    expect(consultar('fase=Quartas+de+Final')).toBe('6');
    expect(consultar('rodada=2')).toBe('345');
    expect(consultar('clube=santos')).toBe('136');
    expect(consultar('data=2027-01-14')).toBe('34');
  });

  test('combinação e ausência de correspondência', () => {
    expect(consultar('rodada=1&clube=santos&fase=Primeira+Fase')).toBe('1');
    expect(consultar('clube=portuguesa&data=2027-01-09')).toBe('');
  });

  test('a mesma rodada em duas fases', () => {
    expect(consultar('rodada=1')).toBe('126');
    expect(consultar('rodada=1&fase=Primeira+Fase')).toBe('12');
  });

  test('valores fora das opções são ignorados', () => {
    expect(ler('rodada=99&clube=santos&fase=x&data=ontem&outro=1')).toEqual({ ...SEM_FILTROS, clube: 'santos' });
    expect(ler('fase=Quartas+de+Final&rodada=2')).toEqual({ ...SEM_FILTROS, fase: 'Quartas de Final' });
  });

  test('a data vale para o fuso do navegador', () => {
    expect(consultar('data=2027-01-15', 'Europe/Lisbon')).toBe('3');
    expect(consultar('data=2027-01-15')).toBe('123456');
  });

  test('o endereço leva só os filtros escolhidos', () => {
    expect(escreverFiltros({ ...SEM_FILTROS, rodada: '1', clube: 'santos' }).toString()).toBe('rodada=1&clube=santos');
    expect(escreverFiltros(SEM_FILTROS).toString()).toBe('');
  });

  test('opções em ordem, com as rodadas da fase', () => {
    const opcoes = listarOpcoes(JOGOS, FASES, '', SP);
    expect(opcoes.rodadas).toEqual(['1', '2']);
    expect(opcoes.clubes.map((c) => c.id)).toEqual(['botafogo', 'guarani', 'mirassol', 'portuguesa', 'santos']);
    expect(opcoes.dias).toEqual(['2027-01-09', '2027-01-14', '2027-02-20']);
    expect(listarOpcoes(JOGOS, FASES, 'Quartas de Final', SP).rodadas).toEqual(['1']);
  });
});

describe('grupos por dia', () => {
  const resumo = (fuso: string) => agruparPorDia(JOGOS, fuso).map((g) => `${g.dia}: ${ids(g.jogos)}`);

  test('em São Paulo, com o jogo sem horário no fim do dia e o sem data no último grupo', () => {
    expect(resumo(SP)).toEqual(['2027-01-09: 12', '2027-01-14: 34', '2027-02-20: 6', 'null: 5']);
  });

  test('em Lisboa, o jogo da noite passa para o dia seguinte', () => {
    expect(resumo('Europe/Lisbon')).toEqual(['2027-01-09: 12', '2027-01-14: 4', '2027-01-15: 3', '2027-02-20: 6', 'null: 5']);
  });
});

describe('próximos jogos', () => {
  test('leva ao dia do próximo jogo, com e sem filtro', () => {
    expect(grupoDosProximos(agruparPorDia(JOGOS, SP), ['4', '6'])?.dia).toBe('2027-01-14');
    expect(grupoDosProximos(agruparPorDia(filtrar(JOGOS, ler('clube=santos'), SP), SP), ['4', '6'])?.dia).toBe('2027-02-20');
  });

  test('não há destino se a lista já começa por ele ou se não há próximos', () => {
    expect(grupoDosProximos(agruparPorDia(JOGOS, SP), ['2', '4'])).toBeUndefined();
    expect(grupoDosProximos(agruparPorDia(JOGOS, SP), [])).toBeUndefined();
  });
});
