// Gera dados FICTÍCIOS para demonstrar as telas. Nada aqui descreve clubes, jogos ou regras reais.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const destino = join(dirname(fileURLToPath(import.meta.url)), 'fontes');
const nomes = ['Alfa', 'Bravo', 'Charlie', 'Delta', 'Eco', 'Foxtrot', 'Golfe', 'Hotel', 'Índia', 'Juliete', 'Quilo', 'Lima', 'Mike', 'Novembro', 'Oscar', 'Papa'];
const id = (n) => n.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase();
const clubes = nomes.map((n) => ({ id: id(n), nome: `Time ${n}`, sigla: id(n).slice(0, 3).toUpperCase() }));
let s = 11;
const r = () => (s = (s * 48271) % 2147483647) / 2147483647;
const gols = (m) => { let k = 0; let p = r(); while (p > Math.exp(-m)) { k++; p *= r(); } return k; };

const jogos = [];
const ordem = clubes.map((c) => c.id);
for (let rodada = 1; rodada <= 8; rodada++) {
  for (let i = 0; i < 8; i++) {
    let [mandante, visitante] = [ordem[i], ordem[15 - i]];
    if (rodada % 2) [mandante, visitante] = [visitante, mandante];
    const dia = new Date(Date.UTC(2027, 0, 10 + (rodada - 1) * 5 + (i > 4 ? 1 : 0))).toISOString().slice(0, 10);
    const jogo = { id: `r${rodada}-j${i + 1}`, fase: 'Primeira fase', rodada, data: rodada === 8 ? dia : `${dia}T${[16, 18, 20, 21, 16, 19, 20, 21][i]}:00:00-03:00`, mandante, visitante, estadio: `Estádio ${nomes[clubes.findIndex((c) => c.id === mandante)]}`, situacao: 'agendada', placar: null };
    if (rodada === 3 && i === 7) jogo.situacao = 'adiada';
    else if (rodada <= 5 || (rodada === 6 && i < 2)) {
      const cartoes = () => ({ amarelos: Math.floor(r() * 5), vermelhos: r() > 0.88 ? 1 : 0 });
      const forca = (c) => 1.25 - clubes.findIndex((x) => x.id === c) * 0.035;
      Object.assign(jogo, { situacao: 'encerrada', arbitro: `Árbitro Fictício ${1 + i}`, placar: { mandante: gols(1.4 * forca(mandante)), visitante: gols(1.1 * forca(visitante)) }, cartoes: { mandante: cartoes(), visitante: cartoes() } });
    }
    jogos.push(jogo);
  }
  ordem.splice(1, 0, ordem.pop());
}
jogos.push(...[1, 2, 3, 4].map((n) => ({ id: `qf-${n}`, fase: 'Quartas de final', rodada: 1, data: null, mandante: null, visitante: null, situacao: 'agendada', placar: null })));

const feitos = jogos.filter((j) => j.situacao === 'encerrada');
const total = (c) => feitos.reduce((t, j) => t + (j.mandante === c ? j.placar.mandante : j.visitante === c ? j.placar.visitante : 0), 0);
const artilharia = clubes.map((c, i) => ({ nome: `Atacante Fictício ${i + 1}`, clube: c.id, gols: Math.ceil(total(c.id) * 0.5) })).filter((a) => a.gols);
const estatisticas = {
  partidas: feitos.map((j) => { const posse = 35 + Math.floor(r() * 30); return { jogo: j.id, indicadores: [{ nome: 'Posse de bola (%)', mandante: posse, visitante: 100 - posse }, { nome: 'Finalizações', mandante: j.placar.mandante + 4 + Math.floor(r() * 10), visitante: j.placar.visitante + 3 + Math.floor(r() * 9) }] }; }),
  jogadores: clubes.map((c, i) => ({ nome: i % 3 ? `Meia Fictício ${i + 1}` : `Atacante Fictício ${i + 1}`, clube: c.id, assistencias: Math.floor(total(c.id) * 0.3) })),
};
const resultados = ['Campeão', 'Vice-campeão', 'Semifinal', 'Quartas de final', 'Primeira fase'];
const historico = {
  campanhas: clubes.flatMap((c, i) => [2024, 2025, 2026].map((ano) => { const p = (i * 5 + ano) % 16; return { clube: c.id, ano, resultado: resultados[p === 0 ? 0 : p === 1 ? 1 : p < 4 ? 2 : p < 8 ? 3 : 4] }; })),
  confrontos: [2024, 2025, 2026].flatMap((ano) => clubes.flatMap((a, i) => clubes.slice(i + 1).map((b, k) => ({ data: `${ano}-02-${String(1 + ((i + k) % 28)).padStart(2, '0')}`, competicao: 'Torneio fictício', mandante: ano % 2 ? a.id : b.id, visitante: ano % 2 ? b.id : a.id, placar: { mandante: gols(1.4), visitante: gols(1.1) } })))),
};
const institucional = clubes.map((c, i) => ({ clube: c.id, informacoes: [{ rotulo: 'Cidade', valor: `Cidade Fictícia ${i + 1}` }], elenco: [{ nome: `Goleiro Fictício ${i + 1}`, posicao: 'Goleiro' }, { nome: `Meia Fictício ${i + 1}`, posicao: 'Meio-campo' }, { nome: `Atacante Fictício ${i + 1}`, posicao: 'Atacante' }], comissao: [{ nome: `Pessoa Fictícia ${i + 1}`, funcao: 'Comando técnico' }] }));
const regulamento = { fases: ['Primeira fase', 'Quartas de final'], faseClassificacao: 'Primeira fase', pontos: { vitoria: 3, empate: 1, derrota: 0 }, criteriosDesempate: ['vitorias', 'saldoGols', 'golsPro', 'menosVermelhos', 'menosAmarelos', 'sorteio'], zonas: [{ nome: 'Classificação às quartas', tipo: 'classificacao', de: 1, ate: 8 }, { nome: 'Rebaixamento', tipo: 'rebaixamento', de: 15, ate: 16 }] };

// Inclui clubes de fora da competição e deixa o último participante sem pontuação, como pode ocorrer na fonte real.
const pontuados = [...clubes.slice(0, 15).map((c) => ({ nome: c.nome, clube: c.id })), { nome: 'Time Visitante' }, { nome: 'Time Zulu' }];
const ranking = { nome: 'Ranking fictício', referencia: '2026-12-07', linhas: pontuados.map((c, i) => ({ ...c, posicaoSP: i < 15 ? i + 1 : null, posicaoBR: i < 15 ? 2 + i * 4 : null, pontos: 15000 - i * 900, variacao: i < 15 ? (i % 5) - 2 : null })) };

const arquivos = { fpf: { regulamento, clubes, jogos, artilharia }, sportradar: { estatisticas }, rsssf: { historico }, clubes: { institucional }, cbf: { ranking } };
for (const [fonte, conjuntos] of Object.entries(arquivos)) {
  await mkdir(join(destino, fonte), { recursive: true });
  for (const [nome, dados] of Object.entries(conjuntos)) {
    await writeFile(join(destino, fonte, `${nome}.json`), JSON.stringify({ origem: 'Dados fictícios de demonstração', coletadoEm: '2026-12-30', dados }, null, 2));
  }
}
