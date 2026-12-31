import { dado, estatisticasClube } from '/shared/dominio.js';

/** Cria elementos sempre com nós de texto: dado importado nunca vira HTML. */
export function h(tag, atributos, ...filhos) {
  const [nome, ...classes] = tag.split('.');
  const el = document.createElement(nome);
  if (classes.length) el.className = classes.join(' ');
  for (const [k, v] of Object.entries(atributos ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...filhos.flat(Infinity).filter((f) => f !== null && f !== undefined && f !== false));
  return el;
}

export const estado = { base: null, config: null };
export const agora = () => (estado.config.dataReferencia ? Date.parse(estado.config.dataReferencia) : Date.now());

const fuso = { timeZone: 'America/Sao_Paulo' };
export const dataHora = (iso) => new Date(iso).toLocaleString('pt-BR', { ...fuso, dateStyle: 'short', timeStyle: 'short' });
export const dia = (iso) => (iso.length === 10 ? iso.split('-').reverse().join('/') : new Date(iso).toLocaleDateString('pt-BR', fuso));
export const diaIso = (iso) => (iso.length === 10 ? iso : new Date(iso).toLocaleDateString('sv-SE', fuso));
export const quando = (iso) => (!iso ? 'Data a definir' : iso.length === 10 ? `${dia(iso)}, horário a definir` : dataHora(iso));
export const num = (n, casas = 1) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
export const pct = (n) => (n === null ? '—' : `${num(n)}%`);
export const sinal = (n) => (n > 0 ? `+${n}` : String(n));

export const clubeDe = (id) => dado(estado.base, 'clubes')?.find((c) => c.id === id);
export const nomeClube = (id) => clubeDe(id)?.nome ?? 'A definir';
export const infoClube = (id) => dado(estado.base, 'institucional')?.find((c) => c.clube === id);

export const iniciais = (nome) => (/\s/.test(nome) ? nome.split(/\s+/).map((p) => p[0]).join('') : nome).slice(0, 3).toUpperCase();

export function escudo(id) {
  const arquivo = infoClube(id)?.escudo;
  const c = clubeDe(id);
  const letras = () => h('span.escudo', { 'aria-hidden': 'true' }, c ? c.sigla ?? iniciais(c.nome) : '?');
  if (!arquivo) return letras();
  const img = h('img.escudo', { src: `/escudos/${encodeURIComponent(arquivo)}`, alt: '' });
  img.addEventListener('error', () => img.replaceWith(letras()));
  return img;
}
export const clube = (id) => (clubeDe(id) ? h('a.clube', { href: `#/clubes/${id}` }, escudo(id), h('span', null, nomeClube(id))) : h('span.clube', null, escudo(null), h('span', null, 'A definir')));

export const vazio = (msg) => h('p.vazio', null, msg);
export const aviso = (...x) => h('div.aviso', { role: 'note' }, ...x);

/** Origem e data da coleta dos conjuntos usados em um bloco. */
export function procedencia(...conjuntos) {
  const partes = conjuntos.map((c) => estado.base.conjuntos[c]).filter(Boolean).map((c) => {
    const fonte = estado.config.fontes.find((f) => f.id === c.fonte)?.nome ?? c.fonte;
    return `${c.origem ?? fonte}, coleta de ${dia(c.coletadoEm)}`;
  });
  return partes.length ? h('p.nota', null, `Fonte: ${[...new Set(partes)].join('; ')}.`) : null;
}

export function tabela(colunas, linhas, { legenda, classeLinha } = {}) {
  return h('div.rolagem', { tabindex: '0', role: 'region', 'aria-label': legenda }, h('table', { 'aria-label': legenda },
    h('thead', null, h('tr', null, colunas.map((c) => h(c.texto ? 'th.txt' : 'th', { scope: 'col', title: c.dica }, c.nome)))),
    h('tbody', null, linhas.map((l, i) => {
      const tr = h('tr', { class: classeLinha?.(l) }, colunas.map((c) => h((c.cabeca ? 'th' : 'td') + (c.texto ? '.txt' : '') + (c.classe ? `.${c.classe}` : ''), c.cabeca ? { scope: 'row' } : null, c.valor(l, i))));
      return tr;
    }))));
}

const SITUACAO = { agendada: 'Agendada', em_andamento: 'Em andamento', encerrada: 'Encerrada', adiada: 'Adiada' };

export function listaJogos(jogos, { detalhes = false } = {}) {
  const estatisticas = new Map((dado(estado.base, 'estatisticas')?.partidas ?? []).map((p) => [p.jogo, p.indicadores]));
  return h('ul.jogos', null, jogos.map((j) => {
    const ind = detalhes ? estatisticas.get(j.id) : null;
    return h('li', null,
      h('div.meta', null, h('span', null, quando(j.data)), detalhes && h('span', null, `${j.fase}, rodada ${j.rodada}`), h('strong', null, SITUACAO[j.situacao])),
      h('div.confronto', null, clube(j.mandante), h('span.placar', null, j.placar ? `${j.placar.mandante} × ${j.placar.visitante}` : '×'), clube(j.visitante)),
      j.penaltis && h('div.meta', null, `Pênaltis: ${j.penaltis.mandante} × ${j.penaltis.visitante}`),
      (j.estadio || (detalhes && j.arbitro)) && h('div.meta', null, j.estadio && h('span', null, j.estadio), detalhes && j.arbitro && h('span', null, `Árbitro: ${j.arbitro}`)),
      ind?.length > 0 && h('details.indicadores', null, h('summary', null, 'Estatísticas da partida'),
        h('table', null, h('tbody', null, ind.map((x) => h('tr', null, h('td', null, num(x.mandante, Number.isInteger(x.mandante) ? 0 : 1)), h('th', { scope: 'row' }, x.nome), h('td', null, num(x.visitante, Number.isInteger(x.visitante) ? 0 : 1)))))))) ;
  }));
}

export function forma(id, filtro, n = 5) {
  const f = estatisticasClube(estado.base, id, filtro).forma.slice(-n);
  const nomes = { v: 'vitória', e: 'empate', d: 'derrota' };
  return f.length ? h('span.forma', { role: 'img', 'aria-label': f.map((r) => nomes[r]).join(', ') }, f.map((r) => h(`span.${r}`, { title: nomes[r] }, r.toUpperCase()))) : '—';
}

export function seletor(rotulo, opcoes, valor, aoMudar) {
  return h('label', null, rotulo, h('select', { onchange: (e) => aoMudar(e.target.value) }, opcoes.map(([v, t]) => h('option', { value: v, selected: String(v) === String(valor) }, t))));
}
