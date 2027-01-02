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
  const { fases, faseClassificacao, mataMata } = validos.regulamento.dados;

  const unicos = (conjunto: keyof Conjuntos, chaves: string[]) => {
    const repetida = chaves.find((c, i) => chaves.indexOf(c) !== i);
    if (repetida !== undefined) recusar(conjunto, `"${repetida}" aparece mais de uma vez`);
  };
  const clubeExiste = (conjunto: keyof Conjuntos, id: string, onde: string) => {
    if (!clubes.has(id)) recusar(conjunto, `${onde}: clube "${id}" não existe`);
  };

  if (!fases.includes(faseClassificacao)) recusar('regulamento', 'a fase de classificação não consta nas fases');
  const esperadas = fases.filter((f) => f !== faseClassificacao).join(', ');
  const informadas = mataMata.map((m) => m.fase).join(', ');
  if (informadas !== esperadas) recusar('regulamento', `o mata-mata traz as fases "${informadas}", e não "${esperadas}"`);
  let chegam = clubes.size;
  for (const [i, { fase, confrontos }] of mataMata.entries()) {
    const total = confrontos.length * 2;
    const posicoes = confrontos.flatMap((c) => c.posicoes);
    if (confrontos.some(({ posicoes: [a, b] }) => a >= b)) recusar('regulamento', `${fase}: a menor posição de cada confronto vem primeiro`);
    if (posicoes.toSorted((a, b) => a - b).some((p, n) => p !== n + 1)) recusar('regulamento', `${fase}: as posições precisam ir de 1 a ${total}, sem repetição`);
    if (i ? total !== chegam : total > chegam) recusar('regulamento', `${fase}: cita ${total} clubes, e chegam ${chegam} à fase`);
    chegam = confrontos.length;
  }
  unicos('regulamento', validos.regulamento.dados.criteriosDesempate);
  unicos('clubes', validos.clubes.dados.map((c) => c.id));
  unicos('estadios', validos.estadios.dados.map((e) => e.id));
  unicos('jogadores', validos.jogadores.dados.map((j) => j.id));
  unicos('comissao', validos.comissao.dados.map((i) => `${i.clubeId}, ordem ${i.ordem}`));
  unicos('jogos', validos.jogos.dados.map((j) => j.id));
  unicos('classificacao-publicada', validos['classificacao-publicada'].dados.map((l) => `rodada ${l.rodada}, ${l.clubeId}`));
  unicos('ranking-fpf', validos['ranking-fpf'].dados.map((l) => l.nome));
  unicos('ranking-fpf', validos['ranking-fpf'].dados.flatMap((l) => l.clubeId ?? []));

  for (const j of validos.jogadores.dados) clubeExiste('jogadores', j.clubeId, j.nome);
  for (const i of validos.comissao.dados) clubeExiste('comissao', i.clubeId, i.nome);
  for (const l of validos['classificacao-publicada'].dados) clubeExiste('classificacao-publicada', l.clubeId, `rodada ${l.rodada}`);
  for (const l of validos['ranking-fpf'].dados) if (l.clubeId) clubeExiste('ranking-fpf', l.clubeId, l.nome);
  for (const j of validos.jogos.dados) {
    clubeExiste('jogos', j.mandanteId, j.id);
    clubeExiste('jogos', j.visitanteId, j.id);
    if (j.estadioId && !estadios.has(j.estadioId)) recusar('jogos', `${j.id}: estádio "${j.estadioId}" não existe`);
    if (!fases.includes(j.fase)) recusar('jogos', `${j.id}: fase "${j.fase}" não consta no regulamento`);
  }

  const rodadas = new Set(validos.jogos.dados.filter((j) => j.fase === faseClassificacao).map((j) => j.rodada));
  for (const [rodada, linhas] of Map.groupBy(validos['classificacao-publicada'].dados, (l) => l.rodada)) {
    if (!rodadas.has(rodada)) recusar('classificacao-publicada', `a rodada ${rodada} não existe em "${faseClassificacao}"`);
    const faltam = [...clubes].filter((id) => !linhas.some((l) => l.clubeId === id));
    if (faltam.length) recusar('classificacao-publicada', `rodada ${rodada}: faltam clubes (${faltam.join(', ')})`);
    const fora = linhas.find((l) => l.posicao > clubes.size);
    if (fora) recusar('classificacao-publicada', `rodada ${rodada}, ${fora.clubeId}: posição ${fora.posicao} maior que o total de clubes`);
  }
  return validos;
}
