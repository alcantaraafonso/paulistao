// Regras do campeonato. Módulo puro, usado pelo servidor, pelo navegador e pelos testes.
// Nenhuma regra esportiva tem valor padrão: pontos, desempate e zonas vêm do regulamento importado.

const maior = (campo) => (l) => l[campo];
const menor = (campo) => (l) => (l[campo] === null ? null : -l[campo]);

// valor(linha) devolve um número (maior é melhor) ou null quando o dado não existe.
export const CRITERIOS = {
  vitorias: { nome: 'Maior número de vitórias', valor: maior('v') },
  saldoGols: { nome: 'Maior saldo de gols', valor: maior('sg') },
  golsPro: { nome: 'Maior número de gols pró', valor: maior('gp') },
  golsContra: { nome: 'Menor número de gols contra', valor: menor('gc') },
  menosVermelhos: { nome: 'Menor número de cartões vermelhos', valor: menor('vermelhos') },
  menosAmarelos: { nome: 'Menor número de cartões amarelos', valor: menor('amarelos') },
  sorteio: { nome: 'Sorteio', valor: () => null },
};

export const dado = (base, conjunto) => base.conjuntos[conjunto]?.dados ?? null;
const encerrado = (j) => j.situacao === 'encerrada';
const pendente = (j) => j.situacao === 'agendada' || j.situacao === 'em_andamento';

export function jogosClassificatorios(base) {
  const reg = dado(base, 'regulamento');
  return (dado(base, 'jogos') ?? []).filter((j) => j.fase === reg?.faseClassificacao);
}

/** Motivo pelo qual a classificação não pode ser calculada, ou null. */
export function bloqueioClassificacao(base) {
  if (!dado(base, 'clubes')) return 'A lista oficial de clubes participantes ainda não foi importada.';
  if (!dado(base, 'regulamento')) return 'O regulamento oficial de 2027 ainda não foi importado. Sem ele não há critérios de pontuação e desempate.';
  if (!dado(base, 'jogos')) return 'A tabela oficial de jogos ainda não foi importada.';
  if (!jogosClassificatorios(base).length) return 'Nenhum jogo importado pertence à fase de classificação indicada no regulamento.';
  return null;
}

function separar(linhas, criterios) {
  if (linhas.length === 1 || !criterios.length) return [linhas];
  const [atual, ...resto] = criterios;
  const valores = new Map(linhas.map((l) => [l, atual(l)]));
  // Sem o dado de algum clube empatado, o critério não pode ser aplicado nem pulado.
  if ([...valores.values()].some((v) => v === null)) return [linhas];
  const distintos = [...new Set(valores.values())].sort((a, b) => b - a);
  return distintos.flatMap((v) => separar(linhas.filter((l) => valores.get(l) === v), resto));
}

/**
 * Classificação calculada a partir dos jogos encerrados.
 * simulados: Map(idDoJogo -> {mandante, visitante}); nunca substitui jogo encerrado.
 */
export function classificar({ clubes, jogos, regulamento, ateRodada = Infinity, simulados = new Map() }) {
  const linhas = new Map(clubes.map((c) => [c.id, {
    clube: c.id, pontos: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, sg: 0, amarelos: 0, vermelhos: 0,
  }]));
  for (const jogo of jogos) {
    if (jogo.fase !== regulamento.faseClassificacao || jogo.rodada > ateRodada) continue;
    const placar = encerrado(jogo) ? jogo.placar : simulados.get(jogo.id);
    if (!placar) continue;
    for (const [lado, outro] of [['mandante', 'visitante'], ['visitante', 'mandante']]) {
      const l = linhas.get(jogo[lado]);
      const pro = placar[lado];
      const contra = placar[outro];
      l.j++; l.gp += pro; l.gc += contra; l.sg += pro - contra;
      const r = pro > contra ? ['v', 'vitoria'] : pro < contra ? ['d', 'derrota'] : ['e', 'empate'];
      l[r[0]]++;
      l.pontos += regulamento.pontos[r[1]];
      const cartoes = encerrado(jogo) ? jogo.cartoes?.[lado] : null;
      for (const cor of ['amarelos', 'vermelhos']) {
        l[cor] = l[cor] === null || !cartoes ? null : l[cor] + cartoes[cor];
      }
    }
  }
  const criterios = [(l) => l.pontos, ...regulamento.criteriosDesempate.map((c) => CRITERIOS[c].valor)];
  const nomes = new Map(clubes.map((c) => [c.id, c.nome]));
  let posicao = 1;
  return separar([...linhas.values()], criterios).flatMap((grupo) => {
    const inicio = posicao;
    posicao += grupo.length;
    return grupo
      .sort((a, b) => nomes.get(a.clube).localeCompare(nomes.get(b.clube), 'pt-BR'))
      .map((l) => ({ ...l, posicao: inicio, posicaoFim: posicao - 1 }));
  });
}

export const calcular = (base, opcoes = {}) => classificar({
  clubes: dado(base, 'clubes'), jogos: dado(base, 'jogos'), regulamento: dado(base, 'regulamento'), ...opcoes,
});

/** Zona do regulamento; null se não houver ou se um empate pendente cruzar o limite. */
export function zonaDe(regulamento, linha) {
  const fim = linha.posicaoFim ?? linha.posicao;
  return regulamento?.zonas.find((z) => linha.posicao >= z.de && fim <= z.ate) ?? null;
}

export function rodadasComResultado(base) {
  return [...new Set(jogosClassificatorios(base).filter(encerrado).map((j) => j.rodada))].sort((a, b) => a - b);
}

/** Classificação vigente. A tabela publicada pela FPF prevalece sobre o cálculo quando é da mesma rodada. */
export function classificacaoAtual(base) {
  const bloqueio = bloqueioClassificacao(base);
  const publicada = dado(base, 'classificacao');
  const rodada = bloqueio ? null : rodadasComResultado(base).at(-1) ?? 0;
  if (bloqueio) {
    if (!publicada || !dado(base, 'clubes')) return { bloqueio };
    return { linhas: ordenada(publicada), rodada: publicada.rodada, origem: 'publicada', divergencias: [] };
  }
  const linhas = calcular(base);
  if (publicada?.rodada !== rodada) return { linhas, rodada, origem: 'calculada', divergencias: [] };
  return { linhas: ordenada(publicada), rodada, origem: 'publicada', divergencias: divergencias(linhas, publicada) };
}

const ordenada = (p) => [...p.linhas].sort((a, b) => a.posicao - b.posicao);

function divergencias(calculadas, publicada) {
  const saida = [];
  for (const oficial of publicada.linhas) {
    const nossa = calculadas.find((l) => l.clube === oficial.clube);
    for (const campo of ['pontos', 'j', 'v', 'e', 'd', 'gp', 'gc', 'sg']) {
      if (nossa[campo] !== oficial[campo]) saida.push({ clube: oficial.clube, campo, publicada: oficial[campo], calculada: nossa[campo] });
    }
    if (oficial.posicao < nossa.posicao || oficial.posicao > nossa.posicaoFim) {
      saida.push({ clube: oficial.clube, campo: 'posicao', publicada: oficial.posicao, calculada: nossa.posicao });
    }
  }
  return saida;
}

function primeiraRodadaPendente(jogos) {
  const abertos = jogos.filter(pendente);
  // Jogos remarcados não fazem uma rodada antiga voltar a ser a próxima.
  const regulares = abertos.filter((j) => !j.remarcada);
  const lista = regulares.length ? regulares : abertos;
  return lista.length ? Math.min(...lista.map((j) => j.rodada)) : null;
}

export function proximaRodada(base) {
  return bloqueioClassificacao(base) ? null : primeiraRodadaPendente(jogosClassificatorios(base));
}

export function fasesDe(base) {
  const usadas = [...new Set((dado(base, 'jogos') ?? []).map((j) => j.fase))];
  const oficiais = dado(base, 'regulamento')?.fases ?? [];
  return [...oficiais.filter((f) => usadas.includes(f)), ...usadas.filter((f) => !oficiais.includes(f))];
}

/** Rodada atual: a primeira com jogos a realizar; se não houver, a última da tabela. */
export function rodadaAtual(base) {
  const jogos = dado(base, 'jogos') ?? [];
  let ultima = null;
  for (const fase of fasesDe(base)) {
    const daFase = jogos.filter((j) => j.fase === fase);
    const rodada = primeiraRodadaPendente(daFase);
    if (rodada !== null) return { fase, rodada };
    ultima = { fase, rodada: Math.max(...daFase.map((j) => j.rodada)) };
  }
  return ultima;
}

export const instante = (data) => (data ? new Date(data.length === 10 ? `${data}T12:00:00-03:00` : data).getTime() : Infinity);
export const porData = (a, b) => instante(a.data) - instante(b.data) || a.rodada - b.rodada || (a.id < b.id ? -1 : 1);

/** Jogos agendados há mais de um dia e ainda sem resultado: sinal de base desatualizada. */
export function jogosSemResultado(base, agora) {
  return (dado(base, 'jogos') ?? []).filter((j) => pendente(j) && j.data && instante(j.data) < agora - 864e5);
}

export function estatisticasClube(base, clube, filtro = () => true) {
  const s = { j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, semSofrer: 0, casa: { j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }, fora: { j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }, forma: [] };
  const jogos = (dado(base, 'jogos') ?? []).filter((j) => encerrado(j) && (j.mandante === clube || j.visitante === clube) && filtro(j)).sort(porData);
  for (const j of jogos) {
    const emCasa = j.mandante === clube;
    const pro = emCasa ? j.placar.mandante : j.placar.visitante;
    const contra = emCasa ? j.placar.visitante : j.placar.mandante;
    const r = pro > contra ? 'v' : pro < contra ? 'd' : 'e';
    for (const alvo of [s, emCasa ? s.casa : s.fora]) { alvo.j++; alvo[r]++; alvo.gp += pro; alvo.gc += contra; }
    if (!contra) s.semSofrer++;
    s.forma.push(r);
  }
  return s;
}

/** Aproveitamento em %, conforme a pontuação do regulamento; null sem jogos ou sem regulamento. */
export function aproveitamento(base, s) {
  const p = dado(base, 'regulamento')?.pontos;
  if (!p || !s.j) return null;
  return (100 * (s.v * p.vitoria + s.e * p.empate + s.d * p.derrota)) / (s.j * p.vitoria);
}

export function jogadores(base) {
  const mapa = new Map();
  const item = (x) => {
    const k = `${x.clube}|${x.nome}`;
    if (!mapa.has(k)) mapa.set(k, { nome: x.nome, clube: x.clube, gols: null, assistencias: null });
    return mapa.get(k);
  };
  for (const a of dado(base, 'artilharia') ?? []) item(a).gols = a.gols;
  for (const a of dado(base, 'estatisticas')?.jogadores ?? []) item(a).assistencias = a.assistencias;
  return [...mapa.values()];
}
