export interface Area {
  caminho: string;
  nome: string;
}

/** Áreas do menu principal, na ordem do PRD. */
export const AREAS: readonly Area[] = [
  { caminho: '/', nome: 'Início' },
  { caminho: '/jogos', nome: 'Jogos' },
  { caminho: '/classificacao', nome: 'Classificação' },
  { caminho: '/simulador', nome: 'Simulador' },
  { caminho: '/analises', nome: 'Análises' },
  { caminho: '/clubes', nome: 'Clubes' },
  { caminho: '/ranking', nome: 'Ranking FPF' },
];

/** Área a que um endereço pertence, incluindo os endereços abaixo dela. */
export function areaDe(endereco: string): Area | undefined {
  return AREAS.find(({ caminho }) => endereco === caminho || (caminho !== '/' && endereco.startsWith(`${caminho}/`)));
}
