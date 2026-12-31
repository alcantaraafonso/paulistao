import {
  aproveitamento, bloqueioClassificacao, calcular, classificacaoAtual, CRITERIOS, dado, estatisticasClube, fasesDe, jogadores,
  jogosClassificatorios, porData, proximaRodada, rodadaAtual, rodadasComResultado, zonaDe,
} from '/shared/dominio.js';
import { bloqueioProjecao, LIMITACOES, METODOLOGIA, projetar } from '/shared/projecao.js';
import { graficoBarras, graficoPosicoes } from './grafico.js';
import { agora, aviso, clube, clubeDe, dataHora, dia, diaIso, escudo, estado, forma, h, infoClube, iniciais, listaJogos, nomeClube, num, pct, procedencia, seletor, sinal, tabela, vazio } from './ui.js';

const D = (c) => dado(estado.base, c);
const jogosDe = (id) => (D('jogos') ?? []).filter((j) => j.mandante === id || j.visitante === id);
const encerrados = (js) => js.filter((j) => j.situacao === 'encerrada').sort((a, b) => porData(b, a));
const proximos = (js) => js.filter((j) => j.situacao === 'agendada' || j.situacao === 'em_andamento').sort(porData);
const daFaseClassificatoria = (j) => j.fase === D('regulamento')?.faseClassificacao;
const posicao = (l) => `${l.posicao}º${l.posicaoFim > l.posicao ? '*' : ''}`;
const melhores = (lista, valor) => { const m = Math.max(...lista.map(valor)); return lista.filter((x) => valor(x) === m); };
const SEM_TABELA = 'A tabela oficial de jogos ainda não foi importada.';
const resumir = (nomes) => (nomes.length > 3 ? `${nomes.length} empatados` : nomes.join(', '));

function tabelaClassificacao(linhas, { resumida, extra, legenda = 'Classificação' } = {}) {
  const reg = D('regulamento');
  const col = (nome, dica, campo) => ({ nome, dica, valor: (l) => (campo === 'sg' ? sinal(l.sg) : l[campo]), classe: campo === 'pontos' ? 'pts' : null });
  const colunas = [
    { nome: 'Pos.', texto: true, valor: posicao }, ...(extra ? [extra] : []),
    { nome: 'Clube', texto: true, cabeca: true, valor: (l) => clube(l.clube) },
    col('PTS', 'Pontos', 'pontos'), col('J', 'Jogos disputados', 'j'),
    ...(resumida ? [] : [col('V', 'Vitórias', 'v'), col('E', 'Empates', 'e'), col('D', 'Derrotas', 'd'), col('GP', 'Gols pró', 'gp'), col('GC', 'Gols contra', 'gc')]),
    col('SG', 'Saldo de gols', 'sg'),
  ];
  return h('div', null,
    tabela(colunas, linhas, { legenda, classeLinha: (l) => zonaDe(reg, l)?.tipo }),
    reg?.zonas.length > 0 && h('ul.legenda', null, reg.zonas.map((z) => h(`li.${z.tipo}`, null, h('i'), `${z.nome} (${z.de}º a ${z.ate}º)`))),
    linhas.some((l) => l.posicaoFim > l.posicao) && h('p.nota', null, '* Empate ainda não resolvido: falta algum dado exigido pelo regulamento, como cartões, ou o critério é sorteio. Os clubes aparecem em ordem alfabética.'));
}

const avisoDivergencia = (c) => c.divergencias?.length > 0 && aviso(h('strong', null, 'A tabela publicada pela FPF difere do cálculo pelos resultados.'), ' A publicada prevalece.',
  h('ul', null, c.divergencias.map((d) => h('li', null, `${nomeClube(d.clube)}, ${d.campo}: publicada ${d.publicada}, calculada ${d.calculada}`))));

export function inicio() {
  const base = estado.base;
  if (!Object.keys(base.conjuntos).length) {
    return [h('h1', null, 'Ainda não há dados do campeonato'),
      h('p', null, 'Nenhuma informação foi importada até agora. Esta plataforma não exibe dados sem fonte.'),
      h('p', null, 'Quando os arquivos das fontes estiverem disponíveis, use o botão “Atualizar dados”, no topo da página.')];
  }
  const jogos = D('jogos') ?? [];
  const atual = rodadaAtual(base);
  const c = classificacaoAtual(base);
  const daRodada = atual ? jogos.filter((j) => j.fase === atual.fase && j.rodada === atual.rodada).sort(porData) : [];
  const feitos = jogos.filter((j) => j.situacao === 'encerrada');
  const gols = feitos.reduce((s, j) => s + j.placar.mandante + j.placar.visitante, 0);
  const destaques = [];
  const art = D('artilharia');
  if (art?.length) { const m = melhores(art, (a) => a.gols); destaques.push(['Artilharia', resumir(m.map((a) => a.nome)), `${m[0].gols} gols`]); }
  const comJogos = (c.linhas ?? []).filter((l) => l.j);
  if (comJogos.length) {
    const atq = melhores(comJogos, (l) => l.gp); const def = melhores(comJogos, (l) => -l.gc);
    destaques.push(['Melhor ataque', resumir(atq.map((l) => nomeClube(l.clube))), `${atq[0].gp} gols marcados`], ['Melhor defesa', resumir(def.map((l) => nomeClube(l.clube))), `${def[0].gc} gols sofridos`]);
  }
  if (feitos.length) destaques.push(['Média de gols', num(gols / feitos.length, 2), 'por jogo']);
  const principais = estado.config.clubesDestaque.filter(clubeDe);

  return [h('h1', null, atual ? `${atual.fase}, rodada ${atual.rodada}` : 'Campeonato Paulista de 2027'),
    jogos.length ? h('dl.numeros', null, [['Jogos encerrados', `${feitos.length} de ${jogos.length}`], ['Gols', gols], ['Clubes', D('clubes').length], ['Adiados', jogos.filter((j) => j.situacao === 'adiada').length]].map(([t, v]) => h('div', null, h('dt', null, t), h('dd', null, v)))) : null,
    h('div.colunas', null,
      h('div', null,
        h('section', null, h('h2', null, 'Jogos da rodada'), daRodada.length ? listaJogos(daRodada) : vazio('A tabela de jogos ainda não foi importada.'), procedencia('jogos')),
        h('section', null, h('h2', null, 'Últimos resultados'), feitos.length ? listaJogos(encerrados(jogos).slice(0, 5)) : vazio(D('jogos') ? 'Ainda não há resultados registrados.' : SEM_TABELA))),
      h('div', null,
        h('section', null, h('h2', null, 'Classificação'), c.bloqueio ? vazio(c.bloqueio) : [tabelaClassificacao(c.linhas, { resumida: true }), h('p', null, h('a', { href: '#/classificacao' }, 'Ver tabela completa'))]),
        h('section', null, h('h2', null, 'Destaques estatísticos'), destaques.length ? h('ul.simples', null, destaques.map(([t, v, x]) => h('li', null, h('span.nota', null, t), h('br'), h('strong', null, v), `, ${x}`))) : vazio('Sem resultados suficientes.'), procedencia('artilharia')))),
    h('section', null, h('h2', null, 'Ranking FPF'), rankingResumido()),
    h('section', null, h('h2', null, 'Principais clubes'), principais.length ? h('div.iguais', null, principais.map((id) => resumoClube(id, c))) : vazio('A lista de clubes em destaque ainda não foi definida na configuração.'))];
}

const SEM_RANKING = 'O ranking dos clubes ainda não foi importado.';
const origemRanking = (r) => `Pontuação do ${r.nome}, atualizado em ${dia(r.referencia)}.`;

function rankingResumido() {
  const r = D('ranking');
  if (!r) return vazio(SEM_RANKING);
  const itens = r.linhas.filter((l) => estado.config.clubesDestaque.includes(l.clube)).sort((a, b) => b.pontos - a.pontos)
    .map((l) => ({ rotulo: clube(l.clube), valor: l.pontos }));
  return [itens.length ? graficoBarras(itens, 'Pontuação dos principais clubes no ranking') : vazio('Nenhum dos principais clubes tem pontuação informada.'),
    h('p.nota', null, origemRanking(r)), h('p', null, h('a', { href: '#/ranking' }, 'Ver ranking completo'))];
}

export function ranking() {
  const titulo = h('h1', null, 'Ranking FPF');
  const r = D('ranking');
  if (!r) return [titulo, vazio(SEM_RANKING)];
  const ou = (v, f = String) => (v == null ? 'n/d' : f(v));
  const variacao = (v) => (v ? h('span', { 'aria-label': `${v > 0 ? 'subiu' : 'caiu'} ${Math.abs(v)}` }, `${v > 0 ? '▲' : '▼'} ${Math.abs(v)}`) : h('span', { 'aria-label': 'sem mudança' }, '='));
  const colunas = [
    { nome: 'SP', dica: 'Posição entre os clubes paulistas', texto: true, valor: (l) => ou(l.posicaoSP, (p) => `${p}º`) },
    { nome: 'Clube', texto: true, cabeca: true, valor: (l) => h('span.quebra', null, l.clube ? clube(l.clube) : h('span.clube', null, h('span.escudo', { 'aria-hidden': 'true' }, iniciais(l.nome)), h('span', null, l.nome))) },
    { nome: 'Pontos', classe: 'pts', valor: (l) => l.pontos.toLocaleString('pt-BR') },
    { nome: 'Brasil', dica: 'Posição no ranking nacional', valor: (l) => ou(l.posicaoBR, (p) => `${p}º`) },
    { nome: 'Var.', dica: 'Variação de posições em relação a 2026', valor: (l) => ou(l.variacao, variacao) },
  ];
  const linhas = [...r.linhas].sort((a, b) => (a.posicaoSP ?? Infinity) - (b.posicaoSP ?? Infinity) || b.pontos - a.pontos);
  const semPontos = (D('clubes') ?? []).filter((c) => !linhas.some((l) => l.clube === c.id));
  return [titulo, h('p', null, `${origemRanking(r)} A FPF não publica um ranking próprio de pontuação.`),
    h('section.ranking', null, tabela(colunas, linhas, { legenda: 'Ranking dos clubes paulistas', classeLinha: (l) => l.clube && 'participante' }),
      h('ul.legenda', null, h('li.participante', null, h('i'), 'Disputa o Paulistão 2027')),
      linhas.some((l) => [l.posicaoSP, l.posicaoBR, l.variacao].some((v) => v == null)) && h('p.nota', null, 'n/d: não disponível na fonte.'),
      semPontos.length > 0 && h('p.nota', null, `Participantes sem pontuação informada na fonte: ${semPontos.map((c) => c.nome).join(', ')}.`),
      h('p.nota', null, 'O ranking não interfere na classificação, no desempate nem no simulador.'), procedencia('ranking'))];
}

function resumoClube(id, c) {
  const l = c.linhas?.find((x) => x.clube === id);
  const prox = proximos(jogosDe(id)).slice(0, 1);
  const ult = encerrados(jogosDe(id)).slice(0, 1);
  if (!D('jogos')) return h('div', null, h('h3', null, clube(id)), vazio(SEM_TABELA));
  return h('div', null, h('h3', null, clube(id)),
    h('p', null, l ? `${posicao(l)} lugar, ${l.pontos} pontos em ${l.j} jogos ` : '', forma(id)),
    h('p.nota', null, 'Último resultado'), ult.length ? listaJogos(ult) : vazio('Sem resultados.'),
    h('p.nota', null, 'Próximo jogo'), prox.length ? listaJogos(prox) : vazio('Sem jogo agendado.'));
}

const filtro = { fase: '', rodada: '', clube: '', data: '' };
export function jogos() {
  const todos = D('jogos');
  if (!todos) return [h('h1', null, 'Jogos'), vazio('A tabela oficial de jogos ainda não foi importada.')];
  const area = h('div');
  const barra = h('div.filtros');
  const desenhar = () => {
    const daFase = todos.filter((j) => !filtro.fase || j.fase === filtro.fase);
    const rodadas = [...new Set(daFase.map((j) => j.rodada))].sort((a, b) => a - b);
    if (filtro.rodada && !rodadas.includes(Number(filtro.rodada))) filtro.rodada = '';
    const mudar = (k) => (v) => { filtro[k] = v; const i = [...barra.children].indexOf(document.activeElement?.closest('label')); desenhar(); barra.children[i]?.querySelector('select,input')?.focus(); };
    barra.replaceChildren(
      seletor('Fase', [['', 'Todas'], ...fasesDe(estado.base).map((f) => [f, f])], filtro.fase, mudar('fase')),
      seletor('Rodada', [['', 'Todas'], ...rodadas.map((r) => [r, `Rodada ${r}`])], filtro.rodada, mudar('rodada')),
      seletor('Clube', [['', 'Todos'], ...D('clubes').map((c) => [c.id, c.nome])], filtro.clube, mudar('clube')),
      h('label', null, 'Data', h('input', { type: 'date', value: filtro.data, onchange: (e) => mudar('data')(e.target.value) })),
      h('button', { type: 'button', onclick: () => { for (const k in filtro) filtro[k] = ''; desenhar(); } }, 'Limpar filtros'));
    const lista = daFase.filter((j) => (!filtro.rodada || j.rodada === Number(filtro.rodada)) && (!filtro.clube || j.mandante === filtro.clube || j.visitante === filtro.clube) && (!filtro.data || (j.data && diaIso(j.data) === filtro.data)));
    const grupos = Map.groupBy(lista, (j) => `${j.fase}, rodada ${j.rodada}`);
    area.replaceChildren(h('p.nota', { role: 'status' }, `${lista.length} ${lista.length === 1 ? 'jogo' : 'jogos'}`), ...(lista.length ? [...grupos].map(([t, js]) => h('section', null, h('h2', null, t), listaJogos(js.sort(porData), { detalhes: true }))) : [vazio('Nenhum jogo corresponde aos filtros.')]));
  };
  desenhar();
  return [h('h1', null, 'Jogos'), barra, area, procedencia('jogos', 'estatisticas')];
}

function regras() {
  const reg = D('regulamento');
  if (!reg) return [];
  const { vitoria, empate, derrota } = reg.pontos;
  return [h('section', null, h('h2', null, 'Critérios de desempate'), h('p', null, `Pontos por jogo: vitória ${vitoria}, empate ${empate}, derrota ${derrota}. Se houver empate em pontos, valem, nesta ordem:`),
    h('ol', null, reg.criteriosDesempate.map((x) => h('li', null, CRITERIOS[x].nome))),
    h('ul.legenda', null, reg.zonas.map((z) => h(`li.${z.tipo}`, null, h('i'), `${z.nome}: ${z.de}º a ${z.ate}º`))), procedencia('regulamento'))];
}

export function classificacao() {
  const base = estado.base;
  const c = classificacaoAtual(base);
  const titulo = h('h1', null, 'Classificação');
  if (c.bloqueio) return [titulo, vazio(c.bloqueio), ...regras()];
  const publicada = c.origem === 'publicada';
  const explicacao = publicada ? 'Classificação publicada pela FPF' : 'Classificação calculada a partir dos resultados oficiais importados';
  if (bloqueioClassificacao(base)) return [titulo, h('p', null, `${explicacao}, rodada ${c.rodada}.`), tabelaClassificacao(c.linhas), procedencia('classificacao'), vazio(bloqueioClassificacao(base))];
  const rodadas = rodadasComResultado(base);
  const area = h('div');
  const mostrar = (r) => {
    const ultima = r === c.rodada;
    const linhas = ultima ? c.linhas : calcular(base, { ateRodada: r });
    const faltam = jogosClassificatorios(base).filter((j) => j.rodada <= r && j.situacao !== 'encerrada').length;
    area.replaceChildren(h('p', { role: 'status' }, r ? `${ultima ? explicacao : 'Classificação calculada com os resultados'} até a rodada ${r}.` : 'Nenhum resultado registrado: todos os clubes estão zerados.', faltam ? ` ${faltam === 1 ? 'Falta 1 jogo' : `Faltam ${faltam} jogos`} até essa rodada.` : ''),
      ...[ultima && avisoDivergencia(c)].filter(Boolean), tabelaClassificacao(linhas));
  };
  mostrar(c.rodada);
  const series = c.linhas.map((l) => ({ clube: l.clube, posicoes: [] }));
  for (const r of rodadas) {
    const linhas = r === c.rodada ? c.linhas : calcular(base, { ateRodada: r });
    for (const s of series) s.posicoes.push(linhas.find((l) => l.clube === s.clube).posicao);
  }
  return [titulo,
    h('section', null, rodadas.length > 0 && h('div.filtros', null, seletor('Classificação até', rodadas.map((r) => [r, `Rodada ${r}`]).reverse(), c.rodada, (v) => mostrar(Number(v)))), area, procedencia('jogos', 'regulamento', ...(publicada ? ['classificacao'] : []))),
    ...regras(),
    h('section', null, h('h2', null, 'Evolução da classificação'), rodadas.length ? [graficoPosicoes(rodadas, series, series.slice(0, 3).map((s) => s.clube)),
      h('details', null, h('summary', null, 'Ver posições em tabela'), tabela([{ nome: 'Clube', texto: true, cabeca: true, valor: (s) => clube(s.clube) }, ...rodadas.map((r, i) => ({ nome: `R${r}`, valor: (s) => `${s.posicoes[i]}º` }))], series, { legenda: 'Posição por rodada' }))] : vazio('O gráfico aparece após a primeira rodada com resultado.'))];
}

const palpites = new Map(); // só em memória: a simulação nunca é gravada
export function simulador() {
  const base = estado.base;
  const titulo = h('h1', null, 'Simulador');
  const bloqueio = bloqueioClassificacao(base);
  if (bloqueio) return [titulo, vazio(bloqueio)];
  const rodada = proximaRodada(base);
  if (rodada === null) return [titulo, vazio('Não há próxima rodada a simular na fase de classificação.')];
  const daRodada = jogosClassificatorios(base).filter((j) => j.rodada === rodada).sort(porData);
  const abertos = daRodada.filter((j) => j.situacao === 'agendada' || j.situacao === 'em_andamento');
  const fixos = daRodada.filter((j) => !abertos.includes(j));
  for (const id of palpites.keys()) if (!abertos.some((j) => j.id === id)) palpites.delete(id);
  const oficial = calcular(base);
  const antes = new Map(oficial.map((l) => [l.clube, l.posicao]));
  const area = h('div');
  const recalcular = () => {
    const simulados = new Map([...palpites].filter(([, p]) => p.mandante !== null && p.visitante !== null));
    const movimento = { nome: 'Mov.', texto: true, valor: (l) => { const d = antes.get(l.clube) - l.posicao; return d ? h('span', { 'aria-label': `${d > 0 ? 'sobe' : 'desce'} ${Math.abs(d)}` }, `${d > 0 ? '▲' : '▼'} ${Math.abs(d)}`) : '–'; } };
    const quadro = tabelaClassificacao(calcular(base, { simulados }), { extra: movimento, legenda: 'Classificação simulada' });
    quadro.querySelector('.rolagem').classList.add('simulada');
    area.replaceChildren(h('h2', null, 'Classificação simulada'), h('p', { role: 'status' }, `${simulados.size} de ${abertos.length} placares informados. Jogos sem placar completo não entram na conta.`), quadro);
  };
  const campo = (j, lado) => h('input', { type: 'number', min: 0, max: 99, step: 1, inputmode: 'numeric', value: palpites.get(j.id)?.[lado], 'aria-label': `Gols de ${nomeClube(j[lado])}`, oninput: (e) => {
    const p = palpites.get(j.id) ?? { mandante: null, visitante: null };
    p[lado] = /^\d{1,2}$/.test(e.target.value) ? Number(e.target.value) : null;
    palpites.set(j.id, p);
    recalcular();
  } });
  const form = h('ul.jogos', null, abertos.map((j) => h('li', null, h('div.confronto', null, clube(j.mandante), h('span.gols', null, campo(j, 'mandante'), '×', campo(j, 'visitante')), clube(j.visitante)))));
  recalcular();
  return [titulo, h('p', null, `Informe os placares da rodada ${rodada}. A tabela é recalculada a cada mudança e nada altera os dados oficiais.`),
    classificacaoAtual(base).divergencias.length > 0 && aviso('A tabela publicada pela FPF difere do cálculo pelos resultados. A simulação parte do cálculo pelos resultados.'),
    h('section', null, h('h2', null, `Rodada ${rodada}`), form, h('button', { type: 'button', onclick: () => { palpites.clear(); form.querySelectorAll('input').forEach((i) => { i.value = ''; }); recalcular(); } }, 'Limpar placares'),
      fixos.length > 0 && h('div', null, h('h3', { style: 'margin-top:20px' }, 'Fora da simulação'), h('p.nota', null, 'Resultados oficiais já registrados e jogos adiados.'), listaJogos(fixos))),
    h('div.iguais', null, h('section', null, area), h('section', null, h('h2', null, 'Classificação oficial'), h('p', null, 'Calculada com os resultados já registrados.'), tabelaClassificacao(oficial, { legenda: 'Classificação oficial' }))),
    procedencia('jogos', 'regulamento')].filter(Boolean);
}

const confronto = { a: '', b: '' };
export function analises() {
  const base = estado.base;
  const clubes = D('clubes');
  const titulo = h('h1', null, 'Análises');
  if (!clubes) return [titulo, vazio('A lista oficial de clubes participantes ainda não foi importada.')];
  return [titulo, h('section', null, h('h2', null, 'Estatísticas dos clubes'), statsClubes(clubes)), h('section', null, h('h2', null, 'Estatísticas dos jogadores'), statsJogadores()), historico(clubes), previsoes(base)];
}

function statsClubes(clubes) {
  const linhas = clubes.map((c) => ({ id: c.id, ...estatisticasClube(estado.base, c.id) })).filter((l) => l.j);
  if (!linhas.length) return vazio(D('jogos') ? 'Ainda não há jogos encerrados.' : SEM_TABELA);
  linhas.sort((a, b) => (aproveitamento(estado.base, b) ?? 0) - (aproveitamento(estado.base, a) ?? 0) || b.gp - b.gc - (a.gp - a.gc));
  const ved = (s) => `${s.v}-${s.e}-${s.d}`;
  const atq = melhores(linhas, (l) => l.gp); const def = melhores(linhas, (l) => -l.gc);
  return [h('p', null, h('strong', null, 'Melhor ataque: '), `${resumir(atq.map((l) => nomeClube(l.id)))}, ${atq[0].gp} gols. `, h('strong', null, 'Melhor defesa: '), `${resumir(def.map((l) => nomeClube(l.id)))}, ${def[0].gc} gols sofridos.`),
    tabela([
      { nome: 'Clube', texto: true, cabeca: true, valor: (l) => clube(l.id) }, { nome: 'Jogos', valor: (l) => l.j },
      { nome: 'Aproveit.', dica: 'Pontos ganhos sobre pontos possíveis', valor: (l) => pct(aproveitamento(estado.base, l)) },
      { nome: 'Gols pró', valor: (l) => l.gp }, { nome: 'Gols contra', valor: (l) => l.gc },
      { nome: 'Sem sofrer gol', valor: (l) => l.semSofrer }, { nome: 'Mandante (V-E-D)', valor: (l) => ved(l.casa) }, { nome: 'Visitante (V-E-D)', valor: (l) => ved(l.fora) },
      { nome: 'Últimos 5', texto: true, valor: (l) => forma(l.id) },
    ], linhas, { legenda: 'Estatísticas dos clubes' }), h('p.nota', null, 'Todos os jogos encerrados desta edição, em qualquer fase.'), procedencia('jogos')];
}

function statsJogadores() {
  const todos = jogadores(estado.base);
  if (!todos.length) return vazio('Nenhuma fonte com artilharia ou assistências foi importada.');
  const temGols = Boolean(D('artilharia')); const temAss = Boolean(D('estatisticas'));
  const quadro = (nome, valor, legenda) => {
    const l = todos.filter((x) => valor(x) > 0).sort((a, b) => valor(b) - valor(a) || a.nome.localeCompare(b.nome, 'pt-BR')).slice(0, 10);
    return h('div', null, h('h3', null, legenda), l.length ? tabela([{ nome: 'Jogador', texto: true, cabeca: true, valor: (x) => x.nome }, { nome: 'Clube', texto: true, valor: (x) => nomeClube(x.clube) }, { nome, valor }], l, { legenda }) : vazio('Nenhum registro.'));
  };
  return [h('div.iguais', null, temGols ? quadro('Gols', (x) => x.gols, 'Artilharia') : vazio('Artilharia sem fonte importada.'), temAss ? quadro('Assist.', (x) => x.assistencias, 'Assistências') : vazio('Assistências sem fonte validada.')),
    // Só soma quem aparece nas duas fontes: ausência não é tratada como zero.
    temGols && temAss && [quadro('Total', (x) => (x.gols === null || x.assistencias === null ? 0 : x.gols + x.assistencias), 'Participações em gols'), h('p.nota', null, 'Inclui só jogadores presentes nas duas fontes.')], procedencia('artilharia', 'estatisticas')];
}

function historico(clubes) {
  const dados = D('historico');
  const [d1, d2] = estado.config.clubesDestaque.filter(clubeDe);
  confronto.a = clubeDe(confronto.a) ? confronto.a : d1 ?? clubes[0].id;
  confronto.b = clubeDe(confronto.b) ? confronto.b : d2 ?? clubes.find((c) => c.id !== confronto.a)?.id ?? confronto.a;
  const area = h('div');
  const opcoes = clubes.map((c) => [c.id, c.nome]);
  const mostrar = () => {
    const { a, b } = confronto;
    if (a === b) return area.replaceChildren(vazio('Escolha dois clubes diferentes.'));
    const par = (j) => (j.mandante === a && j.visitante === b) || (j.mandante === b && j.visitante === a);
    // Esta edição sai da tabela da FPF; o histórico cobre só os anos anteriores, para não contar duas vezes.
    const lista = [...dados.confrontos.filter((j) => par(j) && !j.data.startsWith('2027')), ...(D('jogos') ?? []).filter((j) => par(j) && j.situacao === 'encerrada' && j.data).map((j) => ({ ...j, competicao: `Paulista 2027, ${j.fase}` }))].sort((x, y) => (diaIso(x.data) < diaIso(y.data) ? 1 : -1));
    const v = { a: 0, b: 0, e: 0, ga: 0, gb: 0 };
    for (const j of lista) { const ga = j.mandante === a ? j.placar.mandante : j.placar.visitante; const gb = j.mandante === a ? j.placar.visitante : j.placar.mandante; v.ga += ga; v.gb += gb; v[ga > gb ? 'a' : ga < gb ? 'b' : 'e']++; }
    area.replaceChildren(...(lista.length ? [h('dl.numeros', null, [[`Vitórias: ${nomeClube(a)}`, v.a], ['Empates', v.e], [`Vitórias: ${nomeClube(b)}`, v.b], ['Gols', `${v.ga} × ${v.gb}`]].map(([t, n]) => h('div', null, h('dt', null, t), h('dd', null, n)))),
      tabela([{ nome: 'Data', texto: true, valor: (j) => dia(j.data) }, { nome: 'Competição', texto: true, valor: (j) => j.competicao }, { nome: 'Jogo', texto: true, valor: (j) => `${nomeClube(j.mandante)} ${j.placar.mandante} × ${j.placar.visitante} ${nomeClube(j.visitante)}` }], lista, { legenda: 'Confrontos diretos' }),
      h('p.nota', null, `Considera apenas ${lista.length === 1 ? 'o jogo registrado' : `os ${lista.length} jogos registrados`} na base, não todo o histórico entre os clubes. Jogos decididos nos pênaltis contam como empate.`)] : [vazio('Nenhum confronto entre esses clubes na base.')]));
  };
  if (dados) mostrar();
  const anos = dados ? [...new Set(dados.campanhas.map((c) => c.ano))].sort((a, b) => b - a) : [];
  return h('section', null, h('h2', null, 'Histórico'), !dados ? vazio('Nenhuma base histórica foi importada.') : [
    h('h3', null, 'Confrontos diretos'), h('div.filtros', null, seletor('Clube', opcoes, confronto.a, (x) => { confronto.a = x; mostrar(); }), seletor('Adversário', opcoes, confronto.b, (x) => { confronto.b = x; mostrar(); })), area,
    h('h3', null, 'Campanhas anteriores no Paulista'), anos.length ? tabela([{ nome: 'Clube', texto: true, cabeca: true, valor: (c) => clube(c.id) }, ...anos.map((ano) => ({ nome: ano, texto: true, valor: (c) => dados.campanhas.find((x) => x.clube === c.id && x.ano === ano)?.resultado ?? '—' }))], clubes, { legenda: 'Campanhas anteriores' }) : vazio('Nenhuma campanha registrada.'), h('p.nota', null, 'Mostra só as edições registradas na base.'), procedencia('historico')]);
}

function previsoes(base) {
  const cfg = estado.config.projecao;
  const titulo = h('h2', null, 'Previsões e projeções', h('span.estimativa', null, 'Estimativa'));
  const bloqueio = bloqueioProjecao(base, cfg, agora());
  if (bloqueio) return h('section', null, titulo, vazio(`Projeção não apresentada. ${bloqueio}`));
  const p = projetar(base, cfg);
  const prob = (x) => (x < 0.001 ? '<0,1%' : x > 0.999 ? '>99,9%' : pct(x * 100));
  const barra = (x) => { const i = h('i'); i.style.width = `${x * 100}%`; return [h('span.barra', { 'aria-hidden': 'true' }, i), prob(x)]; };
  const tendencia = (id) => {
    const reg = D('regulamento').pontos; const valor = { v: reg.vitoria, e: reg.empate, d: reg.derrota };
    const f = estatisticasClube(base, id, daFaseClassificatoria).forma.map((r) => valor[r]);
    if (f.length < 4) return '—';
    const m = (l) => l.reduce((s, x) => s + x, 0) / l.length;
    const d = m(f.slice(-3)) - m(f.slice(0, -3));
    return `${d > 0 ? '▲ +' : d < 0 ? '▼ ' : ''}${num(d)}`;
  };
  return h('section', null, titulo, h('p', null, 'Estas são estimativas estatísticas, não resultados oficiais.'),
    tabela([{ nome: 'Clube', texto: true, cabeca: true, valor: (c) => clube(c.clube) }, { nome: 'Pontos ao fim (média)', valor: (c) => num(c.pontos) }, { nome: 'Posição média', valor: (c) => num(c.posicao) },
      ...p.zonas.map((z, i) => ({ nome: z.nome, texto: true, valor: (c) => barra(c.zonas[i]) })), { nome: 'Tendência', dica: 'Pontos por jogo nos 3 últimos jogos menos a média dos anteriores', valor: (c) => tendencia(c.clube) }], p.clubes, { legenda: 'Projeções por clube' }),
    h('dl', null, [['Metodologia', METODOLOGIA], ['Tendência', 'Diferença entre a média de pontos dos três últimos jogos e a dos jogos anteriores.'], ['Período', `${p.jogosUsados} jogos encerrados da fase de classificação de 2027; ${p.jogosRestantes} a projetar; ${p.simulacoes.toLocaleString('pt-BR')} repetições.`], ['Limitações', LIMITACOES], ['Dados de jogos atualizados em', dataHora(base.conjuntos.jogos.importadoEm)]].map(([t, d]) => [h('dt', null, h('strong', null, t)), h('dd.nota', { style: 'margin:0 0 10px;max-width:80ch' }, d)])),
    procedencia('jogos', 'regulamento'));
}

export function clubes(id) {
  const lista = D('clubes');
  if (!lista) return [h('h1', null, 'Clubes'), vazio('A lista oficial de clubes participantes ainda não foi importada.')];
  if (!id) return [h('h1', null, 'Clubes'), h('ul.lista-clubes', null, [...lista].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).map((c) => h('li', null, clube(c.id)))), procedencia('clubes')];
  if (!clubeDe(id)) return [h('h1', null, 'Clube não encontrado'), h('p', null, h('a', { href: '#/clubes' }, 'Ver todos os clubes'))];
  const base = estado.base;
  const info = infoClube(id);
  const c = classificacaoAtual(base);
  const l = c.linhas?.find((x) => x.clube === id);
  const s = estatisticasClube(base, id);
  const prox = proximos(jogosDe(id)).slice(0, 5); const ult = encerrados(jogosDe(id)).slice(0, 5);
  const campanhas = (D('historico')?.campanhas ?? []).filter((x) => x.clube === id).sort((a, b) => b.ano - a.ano);
  const atletas = jogadores(base).filter((x) => x.clube === id && (x.gols || x.assistencias)).sort((a, b) => (b.gols ?? 0) - (a.gols ?? 0));
  const numeros = (itens) => h('dl.numeros', null, itens.map(([t, v]) => h('div', null, h('dt', null, t), h('dd', null, v))));
  return [h('div.cabeca-clube', null, escudo(id), h('h1', null, nomeClube(id))),
    h('section', null, h('h2', null, 'Desempenho no campeonato'), l ? numeros([['Posição', posicao(l)], ['Pontos', l.pontos], ['Jogos', l.j], ['V-E-D', `${l.v}-${l.e}-${l.d}`], ['Saldo', sinal(l.sg)]]) : vazio(c.bloqueio)),
    h('section', null, h('h2', null, 'Estatísticas'), s.j ? [numeros([['Gols marcados', s.gp], ['Gols sofridos', s.gc], ['Aproveitamento', pct(aproveitamento(base, s))], ['Jogos sem sofrer gol', s.semSofrer], ['Mandante (V-E-D)', `${s.casa.v}-${s.casa.e}-${s.casa.d}`], ['Visitante (V-E-D)', `${s.fora.v}-${s.fora.e}-${s.fora.d}`]]), h('p', null, 'Últimos jogos: ', forma(id))] : vazio(D('jogos') ? 'Ainda não há jogos encerrados.' : SEM_TABELA),
      atletas.length > 0 && tabela([{ nome: 'Jogador', texto: true, cabeca: true, valor: (x) => x.nome }, { nome: 'Gols', valor: (x) => x.gols ?? '—' }, { nome: 'Assistências', valor: (x) => x.assistencias ?? '—' }], atletas, { legenda: 'Jogadores' }), procedencia('jogos', 'artilharia', 'estatisticas')),
    h('div.iguais', null, h('section', null, h('h2', null, 'Próximos jogos'), prox.length ? listaJogos(prox) : vazio(D('jogos') ? 'Sem jogos agendados.' : SEM_TABELA)), h('section', null, h('h2', null, 'Últimos resultados'), ult.length ? listaJogos(ult) : vazio(D('jogos') ? 'Sem resultados registrados.' : SEM_TABELA))),
    h('div.iguais', null,
      h('section', null, h('h2', null, 'Elenco'), info?.elenco?.length ? tabela([{ nome: 'Nº', valor: (x) => x.numero ?? '—' }, { nome: 'Jogador', texto: true, cabeca: true, classe: 'quebra', valor: (x) => x.nome }, { nome: 'Posição', texto: true, classe: 'quebra', valor: (x) => x.posicao ?? '—' }, ...(info.elenco.some((x) => x.idade) ? [{ nome: 'Idade', dica: 'Idade em 2026', valor: (x) => x.idade ?? '—' }] : [])], info.elenco, { legenda: 'Elenco' }) : vazio('Sem fonte confiável importada.')),
      h('section', null, h('h2', null, 'Comissão técnica'), info?.comissao?.length ? h('ul.simples', null, info.comissao.map((x) => h('li', null, x.nome, h('span.nota', null, `, ${x.funcao}`)))) : vazio('Sem fonte confiável importada.'),
        h('h2', { style: 'margin-top:32px' }, 'Informações institucionais'), info?.informacoes?.length ? h('ul.simples', null, info.informacoes.map((x) => h('li', null, h('span.nota', null, `${x.rotulo}: `), x.valor))) : vazio('Sem fonte confiável importada.'), info && procedencia('institucional'), info?.fonteUrl && h('p.nota', null, h('a', { href: info.fonteUrl, rel: 'noreferrer', target: '_blank' }, 'Site de origem')))),
    h('section', null, h('h2', null, 'Histórico no Paulista'), campanhas.length ? [tabela([{ nome: 'Ano', texto: true, cabeca: true, valor: (x) => x.ano }, { nome: 'Campanha', texto: true, valor: (x) => x.resultado }], campanhas, { legenda: 'Campanhas' }), h('p.nota', null, 'Mostra só as edições registradas na base.'), procedencia('historico')] : vazio('Nenhuma campanha anterior foi importada.'))];
}
