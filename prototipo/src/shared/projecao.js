import { bloqueioClassificacao, calcular, classificacaoAtual, dado, jogosClassificatorios, jogosSemResultado, zonaDe } from './dominio.js';

// Jogos "virtuais" com a média do campeonato, para não extrapolar amostras pequenas.
const PESO_MEDIA = 3;

export const METODOLOGIA = `Simulação de Monte Carlo. Os gols de cada jogo restante seguem uma distribuição de Poisson. A média combina o ataque e a defesa de cada clube nesta edição com a média de gols de mandantes e visitantes, com peso equivalente a ${PESO_MEDIA} jogos na média do campeonato. A cada repetição, a tabela é recalculada com os critérios do regulamento.`;
export const LIMITACOES = 'Não considera elenco, lesões, suspensões, calendário nem edições anteriores. Empates que dependem de cartões futuros ou de sorteio são decididos ao acaso.';

function gerador(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function poisson(media, sorteio) {
  const limite = Math.exp(-media);
  let k = 0;
  let p = sorteio();
  while (p > limite) { k++; p *= sorteio(); }
  return k;
}

/** Motivo pelo qual não se deve apresentar projeção, ou null. */
export function bloqueioProjecao(base, config, agora) {
  const b = bloqueioClassificacao(base);
  if (b) return b;
  if (!dado(base, 'regulamento').zonas.length) return 'O regulamento importado não informa as posições que classificam ou rebaixam.';
  const minimo = config.minimoJogosPorClube;
  const menosJogos = Math.min(...calcular(base).map((l) => l.j));
  if (menosJogos < minimo) return `Dados insuficientes: é preciso que cada clube tenha ao menos ${minimo} jogos encerrados, e há clube com ${menosJogos}.`;
  if (jogosSemResultado(base, agora).length) return 'A base está desatualizada: há jogos com data já passada e sem resultado.';
  if (classificacaoAtual(base).divergencias.length) return 'A classificação publicada diverge da calculada pelos resultados. A projeção fica suspensa até a divergência ser resolvida.';
  if (!jogosClassificatorios(base).some((j) => j.situacao !== 'encerrada')) return 'A fase de classificação já terminou: não há jogos a projetar.';
  return null;
}

export function projetar(base, config) {
  const jogos = jogosClassificatorios(base);
  const feitos = jogos.filter((j) => j.situacao === 'encerrada');
  const restantes = jogos.filter((j) => j.situacao !== 'encerrada');
  const regulamento = dado(base, 'regulamento');
  const atual = new Map(calcular(base).map((l) => [l.clube, l]));
  const mediaCasa = feitos.reduce((s, j) => s + j.placar.mandante, 0) / feitos.length;
  const mediaFora = feitos.reduce((s, j) => s + j.placar.visitante, 0) / feitos.length;
  const media = (mediaCasa + mediaFora) / 2;
  const forca = (gols, n) => (media ? (gols + PESO_MEDIA * media) / ((n + PESO_MEDIA) * media) : 1);
  const medias = restantes.map((j) => {
    const m = atual.get(j.mandante);
    const v = atual.get(j.visitante);
    return [mediaCasa * forca(m.gp, m.j) * forca(v.gc, v.j), mediaFora * forca(v.gp, v.j) * forca(m.gc, m.j)];
  });
  const total = config.simulacoes;
  const sorteio = gerador(2027);
  const acumulado = new Map([...atual.keys()].map((c) => [c, { clube: c, pontos: 0, posicao: 0, zonas: regulamento.zonas.map(() => 0) }]));
  for (let i = 0; i < total; i++) {
    const simulados = new Map(restantes.map((j, k) => [j.id, { mandante: poisson(medias[k][0], sorteio), visitante: poisson(medias[k][1], sorteio) }]));
    const linhas = calcular(base, { simulados });
    // Desfaz ao acaso os empates que os critérios disponíveis não resolvem.
    const ordem = linhas.map((l) => ({ l, r: sorteio() })).sort((a, b) => a.l.posicao - b.l.posicao || a.r - b.r);
    ordem.forEach(({ l }, k) => {
      const a = acumulado.get(l.clube);
      a.pontos += l.pontos;
      a.posicao += k + 1;
      const z = zonaDe(regulamento, { posicao: k + 1 });
      if (z) a.zonas[regulamento.zonas.indexOf(z)]++;
    });
  }
  return {
    jogosUsados: feitos.length, jogosRestantes: restantes.length, simulacoes: total, zonas: regulamento.zonas,
    clubes: [...acumulado.values()]
      .map((a) => ({ clube: a.clube, pontos: a.pontos / total, posicao: a.posicao / total, zonas: a.zonas.map((z) => z / total) }))
      .sort((a, b) => a.posicao - b.posicao),
  };
}
