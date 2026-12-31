import { jogosSemResultado } from '/shared/dominio.js';
import * as paginas from './paginas.js';
import { agora, aviso, dataHora, estado, h } from './ui.js';

const ROTAS = [['', 'Início', paginas.inicio], ['jogos', 'Jogos', paginas.jogos], ['classificacao', 'Classificação', paginas.classificacao], ['simulador', 'Simulador', paginas.simulador], ['analises', 'Análises', paginas.analises], ['clubes', 'Clubes', paginas.clubes], ['ranking', 'Ranking FPF', paginas.ranking]];
const $ = (id) => document.getElementById(id);

function desenhar() {
  const [rota, parametro] = location.hash.replace(/^#\/?/, '').split('/');
  const [, nome, pagina] = ROTAS.find(([r]) => r === rota) ?? ROTAS[0];
  document.title = `${nome} | ${estado.config.titulo}`;
  $('faixa-demo').hidden = !estado.config.demonstracao;
  $('menu').replaceChildren(...ROTAS.map(([r, n]) => h('a', { href: `#/${r}`, 'aria-current': n === nome && 'page' }, n)));
  $('menu').querySelector('[aria-current]').scrollIntoView({ block: 'nearest', inline: 'nearest' }); // no celular, o menu rola
  const b = estado.base;
  $('ultima').textContent = b.ultimaAtualizacaoValida ? `Última atualização válida: ${dataHora(b.ultimaAtualizacaoValida)}` : 'Nenhuma atualização válida';
  const atrasados = jogosSemResultado(b, agora()).length;
  const corpo = [atrasados > 0 && aviso(h('strong', null, 'Dados possivelmente desatualizados. '), `${atrasados} ${atrasados === 1 ? 'jogo com data já passada está' : 'jogos com data já passada estão'} sem resultado na base.`), ...pagina(parametro)];
  $('conteudo').replaceChildren(...corpo.filter(Boolean));
}

const SITUACOES = { atualizada: 'atualizada', sem_mudanca: 'consultada, sem novidades', parcial: 'atualização incompleta', falha: 'falhou', inativa: 'não consultada' };
const CONJUNTOS = { regulamento: 'regulamento', clubes: 'clubes', jogos: 'jogos', classificacao: 'classificação publicada', artilharia: 'artilharia', estatisticas: 'estatísticas', historico: 'histórico', institucional: 'dados dos clubes', ranking: 'ranking' };

function mostrarResultado({ resultado, ultimaAtualizacaoValida }) {
  const problemas = (f) => f.conjuntos.filter((c) => c.situacao === 'falha' || c.situacao === 'ausente');
  const comFalha = resultado.fontes.some((f) => ['falha', 'parcial'].includes(f.situacao));
  const titulo = resultado.mudou ? (comFalha ? 'Dados atualizados em parte.' : 'Dados atualizados.') : comFalha ? 'Nenhum dado novo foi importado.' : 'As fontes foram consultadas e não há novidades.';
  $('resultado').replaceChildren(h('div.retorno', null, h('strong', null, titulo), ` Tentativa em ${dataHora(resultado.em)}.`,
    h('ul', null, resultado.fontes.map((f) => h('li', null, h('strong', null, `${f.nome}: `), SITUACOES[f.situacao], f.mensagem && `. ${f.mensagem}`,
      problemas(f).length > 0 && h('ul', null, problemas(f).map((c) => h('li', null, `${CONJUNTOS[c.nome]}: ${c.situacao === 'ausente' ? 'arquivo não encontrado' : c.mensagem}${c.preservado ? ' (mantidos os últimos dados válidos)' : ''}`)))))),
    comFalha && ultimaAtualizacaoValida && h('p', null, `Última atualização válida: ${dataHora(ultimaAtualizacaoValida)}.`),
    h('button', { type: 'button', onclick: () => $('resultado').replaceChildren() }, 'Fechar')));
}

async function pedir(caminho, opcoes) {
  const r = await fetch(caminho, opcoes);
  const corpo = await r.json();
  if (!r.ok) throw new Error(corpo.erro);
  Object.assign(estado, corpo);
}

$('atualizar').addEventListener('click', async (e) => {
  const botao = e.currentTarget;
  botao.disabled = true;
  botao.textContent = 'Atualizando…';
  try {
    await pedir('/api/atualizar', { method: 'POST', headers: { 'x-paulistao': '1' } });
    desenhar();
    mostrarResultado(estado.base);
  } catch (erro) {
    $('resultado').replaceChildren(h('div.retorno', null, h('strong', null, 'A atualização falhou.'), ` Os últimos dados válidos foram mantidos. ${erro.message}`));
  } finally {
    botao.disabled = false;
    botao.textContent = 'Atualizar dados';
  }
});
document.querySelector('.pular').addEventListener('click', (e) => { e.preventDefault(); $('conteudo').focus(); });
addEventListener('hashchange', () => { if (!estado.base || !location.hash.startsWith('#/')) return; desenhar(); scrollTo(0, 0); $('conteudo').focus({ preventScroll: true }); });

try {
  await pedir('/api/base');
  desenhar();
} catch (erro) {
  $('conteudo').replaceChildren(h('h1', null, 'Não foi possível abrir a base de dados'), h('p', null, erro.message));
}
