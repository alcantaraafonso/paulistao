import { z } from 'zod';
import { ErroOperacional } from '../conexao.ts';
import { ESQUEMAS, NOMES, type Conjuntos } from './esquemas.ts';

const recusar = (conjunto: keyof Conjuntos, motivo: string): never => {
  throw new ErroOperacional(`${conjunto}.json: ${motivo}`);
};

/** Valida o formato de cada conjunto e as referências entre eles. */
export function validarConjuntos(brutos: Record<keyof Conjuntos, unknown>): Conjuntos {
  const validos = Object.fromEntries(
    NOMES.map((nome) => {
      const r = ESQUEMAS[nome].safeParse(brutos[nome]);
      return [nome, r.success ? r.data : recusar(nome, z.prettifyError(r.error))];
    }),
  ) as Conjuntos;

  const clubes = new Set(validos.clubes.dados.map((c) => c.id));
  const estadios = new Set(validos.estadios.dados.map((e) => e.id));
  const { fases, faseClassificacao } = validos.regulamento.dados;

  const unicos = (conjunto: keyof Conjuntos, chaves: string[]) => {
    const repetida = chaves.find((c, i) => chaves.indexOf(c) !== i);
    if (repetida !== undefined) recusar(conjunto, `"${repetida}" aparece mais de uma vez`);
  };
  const clubeExiste = (conjunto: keyof Conjuntos, id: string, onde: string) => {
    if (!clubes.has(id)) recusar(conjunto, `${onde}: clube "${id}" não existe`);
  };

  if (!fases.includes(faseClassificacao)) recusar('regulamento', 'a fase de classificação não consta nas fases');
  unicos('regulamento', validos.regulamento.dados.criteriosDesempate);
  unicos('clubes', validos.clubes.dados.map((c) => c.id));
  unicos('estadios', validos.estadios.dados.map((e) => e.id));
  unicos('jogadores', validos.jogadores.dados.map((j) => j.id));
  unicos('jogos', validos.jogos.dados.map((j) => j.id));
  unicos('classificacao-publicada', validos['classificacao-publicada'].dados.map((l) => `rodada ${l.rodada}, ${l.clubeId}`));
  unicos('ranking-fpf', validos['ranking-fpf'].dados.map((l) => l.nome));
  unicos('ranking-fpf', validos['ranking-fpf'].dados.flatMap((l) => l.clubeId ?? []));

  for (const j of validos.jogadores.dados) clubeExiste('jogadores', j.clubeId, j.nome);
  for (const l of validos['classificacao-publicada'].dados) clubeExiste('classificacao-publicada', l.clubeId, `rodada ${l.rodada}`);
  for (const l of validos['ranking-fpf'].dados) if (l.clubeId) clubeExiste('ranking-fpf', l.clubeId, l.nome);
  for (const j of validos.jogos.dados) {
    clubeExiste('jogos', j.mandanteId, j.id);
    clubeExiste('jogos', j.visitanteId, j.id);
    if (j.estadioId && !estadios.has(j.estadioId)) recusar('jogos', `${j.id}: estádio "${j.estadioId}" não existe`);
    if (!fases.includes(j.fase)) recusar('jogos', `${j.id}: fase "${j.fase}" não consta no regulamento`);
  }
  return validos;
}
