export interface Area {
  caminho: string;
  nome: string;
  /** Sem páginas internas: endereços abaixo dela não existem. */
  exata?: true;
}

/** Áreas do menu principal, na ordem do PRD. */
export const AREAS: readonly Area[] = [
  { caminho: '/', nome: 'Início', exata: true },
  { caminho: '/jogos', nome: 'Jogos', exata: true },
  { caminho: '/classificacao', nome: 'Classificação', exata: true },
  { caminho: '/simulador', nome: 'Simulador', exata: true },
  { caminho: '/analises', nome: 'Análises' },
  { caminho: '/clubes', nome: 'Clubes' },
  { caminho: '/ranking', nome: 'Ranking FPF', exata: true },
];

/** Área a que um endereço pertence, incluindo as suas páginas internas. */
export function areaDe(endereco: string): Area | undefined {
  return AREAS.find(({ caminho, exata }) => endereco === caminho || endereco === `${caminho}/` || (!exata && endereco.startsWith(`${caminho}/`)));
}
