import { h, nomeClube } from './ui.js';

const NS = 'http://www.w3.org/2000/svg';
const s = (tag, a, texto) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(a)) el.setAttribute(k, v);
  if (texto !== undefined) el.textContent = texto;
  return el;
};

/** Barras horizontais a partir do zero. itens: [{rotulo, valor}], com rótulo em texto ou elemento. */
export function graficoBarras(itens, legenda) {
  const maximo = Math.max(...itens.map((i) => i.valor));
  return h('ul.barras', { 'aria-label': legenda }, itens.map(({ rotulo, valor }) => {
    const barra = h('i');
    barra.style.width = `${maximo ? (100 * valor) / maximo : 0}%`;
    return h('li', null, h('span', null, rotulo), h('span.trilho', { 'aria-hidden': 'true' }, barra), h('strong', null, valor.toLocaleString('pt-BR')));
  }));
}

/** series: [{clube, posicoes: [posição por rodada]}]. Até três clubes recebem cor; os demais ficam neutros. */
export function graficoPosicoes(rodadas, series, inicial) {
  const cores = [0, 1, 2].map((i) => inicial[i] ?? null); // a cor acompanha o clube enquanto ele estiver selecionado
  const raiz = h('div');
  const [L, A, esq, dir, topo, baixo] = [1000, 44 + series.length * 27, 40, 190, 16, 34];
  const x = (i) => (rodadas.length === 1 ? (esq + L - dir) / 2 : esq + (i * (L - dir - esq)) / (rodadas.length - 1));
  const y = (p) => topo + ((p - 1) * (A - topo - baixo)) / Math.max(1, series.length - 1);

  function desenhar(foco) {
    const svg = s('svg', { viewBox: `0 0 ${L} ${A}`, role: 'img', 'aria-label': 'Posição de cada clube por rodada. Os mesmos dados estão na tabela abaixo.' });
    for (let p = 1; p <= series.length; p++) {
      svg.append(s('line', { x1: esq, x2: L - dir, y1: y(p), y2: y(p), stroke: 'var(--suave)' }), s('text', { x: esq - 14, y: y(p) + 4, 'text-anchor': 'end' }, p));
    }
    rodadas.forEach((r, i) => svg.append(s('text', { x: x(i), y: A - 6, 'text-anchor': 'middle' }, `R${r}`)));
    const cruz = s('line', { y1: topo, y2: A - baixo, stroke: 'var(--fraca)', visibility: 'hidden' });
    svg.append(cruz);
    const ordem = [...series].sort((a, b) => cores.indexOf(a.clube) - cores.indexOf(b.clube));
    const ocupadas = new Set();
    const rotulos = [...series].sort((a, b) => a.posicoes.at(-1) - b.posicoes.at(-1));
    for (const { clube, posicoes } of ordem) {
      const k = cores.indexOf(clube);
      const cor = k < 0 ? 'var(--neutra)' : `var(--serie-${k + 1})`;
      svg.append(s('polyline', { points: posicoes.map((p, i) => `${x(i)},${y(p)}`).join(' '), fill: 'none', stroke: cor, 'stroke-width': k < 0 ? 1.5 : 3, 'stroke-linejoin': 'round' }));
      posicoes.forEach((p, i) => { if (k >= 0 || rodadas.length === 1) svg.append(s('circle', { cx: x(i), cy: y(p), r: 5, fill: cor, stroke: 'var(--papel)', 'stroke-width': 2 })); });
    }
    for (const { clube, posicoes } of rotulos) {
      let p = posicoes.at(-1);
      while (ocupadas.has(p)) p++; // clubes empatados ocupam as linhas seguintes
      ocupadas.add(p);
      svg.append(s('text', { x: L - dir + 14, y: y(p) + 4, class: cores.includes(clube) ? 'forte' : '' }, nomeClube(clube)));
    }
    const dica = h('div.dica', { hidden: true });
    const caixa = h('div.grafico', null, svg, dica);
    const mostrar = (e) => {
      const r = svg.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * L;
      const i = rodadas.reduce((m, _, j) => (Math.abs(x(j) - px) < Math.abs(x(m) - px) ? j : m), 0);
      cruz.setAttribute('x1', x(i)); cruz.setAttribute('x2', x(i)); cruz.setAttribute('visibility', 'visible');
      dica.replaceChildren(h('strong', null, `Rodada ${rodadas[i]}`), ...[...series].sort((a, b) => a.posicoes[i] - b.posicoes[i]).map((c) => {
        const k = cores.indexOf(c.clube);
        const linha = h('div', null, h('strong', null, `${c.posicoes[i]}º `), nomeClube(c.clube));
        if (k >= 0) linha.style.borderLeft = `4px solid var(--serie-${k + 1})`;
        linha.style.paddingLeft = k >= 0 ? '6px' : '10px';
        return linha;
      }));
      dica.hidden = false;
      const alvo = (x(i) / L) * r.width;
      dica.style.top = '12px';
      dica.style.left = `${alvo > r.width / 2 ? alvo - dica.offsetWidth - 4 : alvo + 24}px`;
    };
    svg.addEventListener('pointermove', mostrar);
    svg.addEventListener('pointerdown', mostrar);
    svg.addEventListener('pointerleave', () => { dica.hidden = true; cruz.setAttribute('visibility', 'hidden'); });

    const chips = h('div.chips', { role: 'group', 'aria-label': 'Clubes em destaque no gráfico' }, series.map(({ clube }) => {
      const k = cores.indexOf(clube);
      const marca = h('i');
      if (k >= 0) marca.style.background = `var(--serie-${k + 1})`;
      return h('button', { type: 'button', 'data-clube': clube, 'aria-pressed': String(k >= 0), onclick: () => {
        if (k >= 0) cores[k] = null;
        else cores[cores.includes(null) ? cores.indexOf(null) : 2] = clube;
        desenhar(clube);
      } }, marca, nomeClube(clube));
    }));
    raiz.replaceChildren(h('p.nota', null, 'Destaque até três clubes. Ao escolher um quarto, ele substitui o terceiro.'), chips, caixa);
    if (foco) raiz.querySelector(`[data-clube="${foco}"]`).focus();
  }
  desenhar();
  return raiz;
}
