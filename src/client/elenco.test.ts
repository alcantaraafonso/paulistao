import { expect, test } from 'vitest';
import type { Jogador } from '../shared/types/clubes.ts';
import { agruparComissao, agruparElenco, dadosDoElenco, soTecnico } from './elenco.ts';

const jogador = (nome: string, posicao: string | null, numero: number | null = null, dados: Partial<Jogador> = {}): Jogador => ({
  id: nome, nome, posicao, numero, idade: null, gols: null, participacoes: null, ...dados,
});
const setor = (posicao: string | null) => agruparElenco([jogador('X', posicao)])[0]?.nome;

test('todas as grafias das fontes caem em um dos quatro setores', () => {
  const grafias = {
    Goleiros: ['Goleiro'],
    Defensores: [
      'Defensor', 'Lateral', 'Lateral Direito', 'Lateral Esquerdo', 'Lateral direito', 'Lateral esquerdo', 'Lateral-direita', 'Lateral-direito',
      'Lateral-esquerda', 'Lateral-esquerdo', 'Zagueiro', 'Zagueiro / volante',
    ],
    'Meio-campistas': ['Meia', 'Meia-atacante', 'Meio Campista', 'Meio-campista', 'Meio-campo', 'Volante'],
    Atacantes: ['Atacante', 'Centro-avante', 'Extremo'],
  };
  expect(Object.values(grafias).flat()).toHaveLength(22);
  for (const [nome, posicoes] of Object.entries(grafias)) for (const p of posicoes) expect([p, setor(p)]).toEqual([p, nome]);
});

test('posição ausente ou desconhecida fica à parte, no fim', () => {
  expect(setor(null)).toBe('Outras posições');
  expect(agruparElenco([jogador('A', 'Líbero'), jogador('B', 'Goleiro')]).map((g) => g.nome)).toEqual(['Goleiros', 'Outras posições']);
  expect(agruparElenco([])).toEqual([]);
});

test('ordena por número e desempata por nome, com os sem número no fim', () => {
  const elenco = [
    jogador('Zé Roberto', 'Atacante', 99), jogador('Galdino', 'Atacante', 17), jogador('Zico', 'Atacante'), jogador('André Luis', 'Atacante', 99),
    jogador('Fernandinho', 'Atacante', 17), jogador('Ágabo', 'Atacante'),
  ];
  expect(agruparElenco(elenco)[0]?.itens.map((j) => j.nome)).toEqual(['Fernandinho', 'Galdino', 'André Luis', 'Zé Roberto', 'Ágabo', 'Zico']);
});

test('separa os dados presentes dos que faltam a todos', () => {
  expect(dadosDoElenco([jogador('A', null), jogador('B', null, 1, { gols: 0 })])).toEqual({ presentes: ['numero', 'gols'], ausentes: ['idade', 'participacoes'] });
});

test('comissão por função, com o técnico primeiro e a primeira grafia', () => {
  const comissao = [
    { nome: 'A', funcao: 'Médico' }, { nome: 'B', funcao: 'Auxiliar Técnico' }, { nome: 'C', funcao: 'Técnico' }, { nome: 'D', funcao: 'Auxiliar técnico' },
  ];
  expect(agruparComissao(comissao).map((g) => [g.nome, g.itens.map((i) => i.nome).join()])).toEqual([['Técnico', 'C'], ['Médico', 'A'], ['Auxiliar Técnico', 'B,D']]);
  expect([soTecnico(comissao), soTecnico([comissao[2]!]), soTecnico([comissao[0]!]), soTecnico([])]).toEqual([false, true, false, false]);
});
