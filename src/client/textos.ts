import type { CriterioDesempate } from '../shared/classificacao/criterios.ts';
import type { Classificacao } from '../shared/types/classificacao.ts';
import type { Jogo } from '../shared/types/comum.ts';

/** Por que não há classificação. */
export const MOTIVOS: Record<NonNullable<Classificacao['motivo']>, string> = {
  'sem-regulamento': 'O regulamento de 2027 ainda não foi carregado. Sem ele, não há pontuação nem critérios de desempate para calcular a classificação.',
  'sem-clubes': 'A lista de clubes participantes ainda não foi carregada.',
  'sem-jogos': 'Os jogos da primeira fase ainda não foram carregados.',
};

export const SITUACOES: Record<Jogo['situacao'], string> = {
  agendada: 'Agendado',
  em_andamento: 'Em andamento',
  encerrada: 'Encerrado',
  adiada: 'Adiado',
};

export const LOGIN_INDISPONIVEL = 'O login não está disponível. Você pode consultar o portal e usar o simulador sem entrar.';

/** Ocupa o lugar do aviso de empate pendente enquanto ninguém jogou. */
export const semResultados = (clubes: number) => `Ainda não há resultados: os ${clubes} clubes estão zerados e empatados, em ordem alfabética.`;

/** Por que o cálculo não separou os clubes empatados. */
export function motivoDoEmpate(criterio: CriterioDesempate | null): string {
  if (criterio === 'menosVermelhos' || criterio === 'menosAmarelos') return 'faltam dados de cartões';
  if (criterio === 'sorteio') return 'o desempate depende de sorteio da FPF';
  return 'a tabela publicada mantém o empate';
}
