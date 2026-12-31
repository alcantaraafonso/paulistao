import type { LinhaClassificacao, Regulamento, Zona } from '../types/classificacao.ts';
import { DESEMPATES, type CriterioDesempate } from './criterios.ts';

export interface Resultado {
  mandanteId: string;
  visitanteId: string;
  golsMandante: number;
  golsVisitante: number;
  /** Nulo quando a fonte não informa os cartões. */
  cartoes: { amarelosMandante: number; vermelhosMandante: number; amarelosVisitante: number; vermelhosVisitante: number } | null;
}

type Campanha = Omit<LinhaClassificacao, 'posicao' | 'posicaoFim' | 'criterioPendente'> & { nome: string; vermelhos: number | null; amarelos: number | null };
type Grupo = { campanhas: Campanha[]; pendente: CriterioDesempate | null };

/** Classifica os clubes pelos resultados recebidos. Quem chama decide quais jogos contam. */
export function classificar(
  clubes: readonly { id: string; nome: string }[],
  resultados: readonly Resultado[],
  { pontos, criteriosDesempate }: Pick<Regulamento, 'pontos' | 'criteriosDesempate'>,
): LinhaClassificacao[] {
  const campanhas = new Map(clubes.map(({ id, nome }) => [id, campanhaVazia(id, nome)]));

  const somar = (clubeId: string, pro: number, contra: number, cartoes: { vermelhos: number; amarelos: number } | null) => {
    const c = campanhas.get(clubeId);
    if (!c) throw new Error(`Resultado de clube fora da classificação: ${clubeId}`);
    c.jogos++;
    c.golsPro += pro;
    c.golsContra += contra;
    c.saldoGols += pro - contra;
    if (pro > contra) { c.vitorias++; c.pontos += pontos.vitoria; }
    else if (pro < contra) { c.derrotas++; c.pontos += pontos.derrota; }
    else { c.empates++; c.pontos += pontos.empate; }
    c.vermelhos = c.vermelhos === null || !cartoes ? null : c.vermelhos + cartoes.vermelhos;
    c.amarelos = c.amarelos === null || !cartoes ? null : c.amarelos + cartoes.amarelos;
  };
  for (const { mandanteId, visitanteId, golsMandante, golsVisitante, cartoes } of resultados) {
    somar(mandanteId, golsMandante, golsVisitante, cartoes && { vermelhos: cartoes.vermelhosMandante, amarelos: cartoes.amarelosMandante });
    somar(visitanteId, golsVisitante, golsMandante, cartoes && { vermelhos: cartoes.vermelhosVisitante, amarelos: cartoes.amarelosVisitante });
  }

  let posicao = 1;
  return agruparPor([...campanhas.values()], (c) => c.pontos)
    .flatMap((empatados) => desempatar(empatados, criteriosDesempate))
    .flatMap(({ campanhas: grupo, pendente }) => {
      const inicio = posicao;
      posicao += grupo.length;
      return grupo
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
        .map(({ nome: _n, vermelhos: _v, amarelos: _a, ...numeros }) => ({ ...numeros, posicao: inicio, posicaoFim: posicao - 1, criterioPendente: pendente }));
    });
}

/** Zona do regulamento; nula se a faixa de um empate pendente cruzar o limite. */
export function zonaDe(zonas: readonly Zona[], { posicao, posicaoFim }: Pick<LinhaClassificacao, 'posicao' | 'posicaoFim'>): Zona | null {
  return zonas.find((z) => posicao >= z.de && posicaoFim <= z.ate) ?? null;
}

const campanhaVazia = (clubeId: string, nome: string): Campanha => ({
  clubeId, nome, pontos: 0, jogos: 0, vitorias: 0, empates: 0, derrotas: 0, golsPro: 0, golsContra: 0, saldoGols: 0, vermelhos: 0, amarelos: 0,
});

/** Separa os empatados, um critério de cada vez. Para no critério sem dado: ele não pode ser pulado. */
function desempatar(empatados: Campanha[], [criterio, ...restantes]: readonly CriterioDesempate[]): Grupo[] {
  if (empatados.length === 1 || !criterio) return [{ campanhas: empatados, pendente: null }];
  const { valor } = DESEMPATES[criterio];
  if (empatados.some((c) => valor(c) === null)) return [{ campanhas: empatados, pendente: criterio }];
  return agruparPor(empatados, (c) => valor(c) ?? 0).flatMap((grupo) => desempatar(grupo, restantes));
}

/** Grupos de mesmo valor, do maior para o menor. */
function agruparPor(campanhas: Campanha[], valor: (c: Campanha) => number): Campanha[][] {
  const grupos = Map.groupBy(campanhas, valor);
  return [...grupos].sort(([a], [b]) => b - a).map(([, grupo]) => grupo);
}
