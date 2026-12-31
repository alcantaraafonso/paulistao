import { expect, test } from 'vitest';
import type { JogadorRegistrado } from '../repositories/clubes-repository.ts';
import { criarClubesService } from './clubes-service.ts';
import { semCaminhos } from './origem.ts';

const clube = (nome: string) => ({ id: nome.toLowerCase(), nome, sigla: null, escudo: null, nomeOficial: null, cidade: null, fundacao: null, site: null });
const jogador = (dados: Partial<JogadorRegistrado>): JogadorRegistrado => ({
  id: 'a/x', nome: 'X', posicao: null, numero: null, dataNascimento: null, gols: null, participacoes: null, ...dados,
});
const criar = (jogadores: JogadorRegistrado[] = [], agora = '2027-01-09T15:00:00Z') =>
  criarClubesService(
    {
      listar: () => [clube('Santos'), clube('Água'), clube('Botafogo')],
      buscar: (id) => (id === 'santos' ? clube('Santos') : undefined),
      listarJogadores: () => jogadores,
      listarComissao: () => [],
    },
    { buscar: () => undefined },
    () => new Date(agora),
  );
const primeiro = (dados: Partial<JogadorRegistrado>, agora?: string) => criar([jogador(dados)], agora).buscar('santos')!.jogadores[0];

test('lista em ordem alfabética', () => {
  expect(criar().listar().clubes.map((c) => c.nome)).toEqual(['Água', 'Botafogo', 'Santos']);
});

test('clube inexistente ou malformado', () => {
  for (const id of ['ituano', 'Santos!', '']) expect(criar().buscar(id)).toBeUndefined();
});

test('a idade muda no dia do aniversário em São Paulo', () => {
  const nascido = { dataNascimento: '2000-01-10' };
  expect(primeiro(nascido, '2027-01-09T15:00:00Z')?.idade).toBe(26);
  expect(primeiro(nascido, '2027-01-10T02:59:00Z')?.idade).toBe(26);
  expect(primeiro(nascido, '2027-01-10T03:00:00Z')?.idade).toBe(27);
});

test('zero é preservado, e o que falta continua nulo', () => {
  expect(primeiro({ gols: 0 })).toEqual({ id: 'a/x', nome: 'X', posicao: null, numero: null, idade: null, gols: 0, participacoes: null });
});

test('a origem não cita arquivos nem atribui aos sites o que veio deles', () => {
  expect(semCaminhos('Tabela, conforme fontes/tabela-do-paulistão-2027.md; estádios conforme sites')).toBe('Tabela; estádios conforme sites');
  expect(semCaminhos('RNC da CBF, conforme fontes/ranking.md')).toBe('RNC da CBF');
  expect(semCaminhos('Regulamento, sites oficiais dos clubes e fontes/elencos.md')).toBe('Regulamento, sites oficiais dos clubes e arquivo do projeto');
  expect(semCaminhos(null)).toBeNull();
});
