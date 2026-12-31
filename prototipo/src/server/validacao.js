import { CRITERIOS } from '../shared/dominio.js';

export class DadoInvalido extends Error {}
const exigir = (ok, msg) => { if (!ok) throw new DadoInvalido(msg); };
const texto = (v, onde) => exigir(typeof v === 'string' && v.trim(), `${onde}: texto obrigatório`);
const opcional = (v, onde) => v === undefined || v === null || texto(v, onde);
const inteiro = (v, onde, min = 0) => exigir(Number.isInteger(v) && v >= min, `${onde}: número inteiro a partir de ${min} obrigatório`);
const objeto = (v, onde) => exigir(v && typeof v === 'object' && !Array.isArray(v), `${onde}: objeto obrigatório`);
const lista = (v, onde, vazia = true) => exigir(Array.isArray(v) && (vazia || v.length) && v.every((x) => x !== null && x !== undefined), `${onde}: lista obrigatória${vazia ? '' : ' e não vazia'}`);
const unicos = (v, onde) => exigir(new Set(v).size === v.length, `${onde}: valores repetidos`);
export const dataValida = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/.test(v) && !Number.isNaN(Date.parse(v));
const clubeExiste = (id, ctx, onde) => {
  exigir(ctx.clubes, `${onde}: importe primeiro a lista de clubes`);
  exigir(ctx.clubes.has(id), `${onde}: clube "${id}" não está na lista oficial`);
};
const placar = (p, onde) => { objeto(p, onde); inteiro(p.mandante, `${onde}.mandante`); inteiro(p.visitante, `${onde}.visitante`); };

export const VALIDADORES = {
  regulamento(d) {
    objeto(d, 'dados');
    texto(d.faseClassificacao, 'faseClassificacao');
    lista(d.fases, 'fases', false);
    d.fases.forEach((f) => texto(f, 'fases'));
    exigir(d.fases.includes(d.faseClassificacao), 'faseClassificacao deve constar em fases');
    objeto(d.pontos, 'pontos');
    for (const r of ['vitoria', 'empate', 'derrota']) inteiro(d.pontos[r], `pontos.${r}`);
    exigir(d.pontos.vitoria > 0, 'pontos.vitoria deve ser maior que zero');
    lista(d.criteriosDesempate, 'criteriosDesempate', false);
    unicos(d.criteriosDesempate, 'criteriosDesempate');
    for (const c of d.criteriosDesempate) exigir(typeof c === 'string' && Object.hasOwn(CRITERIOS, c), `critério "${c}" não é suportado (aceitos: ${Object.keys(CRITERIOS).join(', ')})`);
    lista(d.zonas, 'zonas');
    let fim = 0;
    for (const z of [...d.zonas].sort((a, b) => a.de - b.de)) {
      texto(z.nome, 'zonas.nome');
      exigir(['classificacao', 'rebaixamento', 'outra'].includes(z.tipo), 'zonas.tipo deve ser classificacao, rebaixamento ou outra');
      inteiro(z.de, 'zonas.de', 1); inteiro(z.ate, 'zonas.ate', z.de);
      exigir(z.de > fim, 'zonas: posições sobrepostas');
      fim = z.ate;
    }
  },
  clubes(d) {
    lista(d, 'dados', false);
    d.forEach((c, i) => {
      texto(c.id, `clube ${i + 1}.id`); texto(c.nome, `clube ${i + 1}.nome`); opcional(c.sigla, `clube ${i + 1}.sigla`);
      exigir(/^[a-z0-9-]+$/.test(c.id), `clube "${c.id}": use só letras minúsculas, números e hífen no id`);
    });
    unicos(d.map((c) => c.id), 'clubes.id');
  },
  jogos(d, ctx) {
    lista(d, 'dados', false);
    for (const [i, j] of d.entries()) {
      const onde = `jogo ${j.id ?? i + 1}`;
      texto(j.id, `${onde}.id`); texto(j.fase, `${onde}.fase`); inteiro(j.rodada, `${onde}.rodada`, 1);
      exigir(j.data === null || dataValida(j.data), `${onde}.data: use AAAA-MM-DD, data e hora com fuso, ou null`);
      exigir(['agendada', 'em_andamento', 'encerrada', 'adiada'].includes(j.situacao), `${onde}.situacao inválida`);
      const classificatorio = ctx.regulamento?.faseClassificacao === j.fase;
      for (const lado of ['mandante', 'visitante']) {
        // Só confrontos de mata-mata ainda não definidos podem ficar sem clube.
        if (j[lado] === null && !classificatorio && ['agendada', 'adiada'].includes(j.situacao)) continue;
        clubeExiste(j[lado], ctx, onde);
      }
      exigir(j.mandante === null || j.mandante !== j.visitante, `${onde}: clube enfrentando a si mesmo`);
      const comPlacar = ['encerrada', 'em_andamento'].includes(j.situacao);
      if (comPlacar) placar(j.placar, `${onde}.placar`);
      else exigir(!j.placar, `${onde}: jogo ${j.situacao} não pode ter placar`);
      if (j.penaltis) placar(j.penaltis, `${onde}.penaltis`);
      if (j.cartoes) {
        for (const lado of ['mandante', 'visitante']) {
          objeto(j.cartoes[lado], `${onde}.cartoes.${lado}`);
          for (const cor of ['amarelos', 'vermelhos']) inteiro(j.cartoes[lado][cor], `${onde}.cartoes.${lado}.${cor}`);
        }
      }
      opcional(j.estadio, `${onde}.estadio`); opcional(j.arbitro, `${onde}.arbitro`);
    }
    unicos(d.map((j) => j.id), 'jogos.id');
  },
  classificacao(d, ctx) {
    objeto(d, 'dados'); inteiro(d.rodada, 'rodada'); lista(d.linhas, 'linhas', false);
    for (const l of d.linhas) {
      clubeExiste(l.clube, ctx, 'linhas');
      inteiro(l.posicao, `${l.clube}.posicao`, 1);
      for (const c of ['j', 'v', 'e', 'd', 'gp', 'gc']) inteiro(l[c], `${l.clube}.${c}`);
      for (const c of ['pontos', 'sg']) exigir(Number.isInteger(l[c]), `${l.clube}.${c}: número inteiro obrigatório`);
    }
    unicos(d.linhas.map((l) => l.clube), 'linhas.clube');
    exigir(d.linhas.length === ctx.clubes.size, 'a classificação deve conter todos os clubes participantes');
  },
  artilharia(d, ctx) {
    lista(d, 'dados');
    for (const a of d) { texto(a.nome, 'nome'); clubeExiste(a.clube, ctx, a.nome); inteiro(a.gols, `${a.nome}.gols`); }
    unicos(d.map((a) => `${a.clube}|${a.nome}`), 'artilharia');
  },
  estatisticas(d, ctx) {
    objeto(d, 'dados'); lista(d.partidas, 'partidas'); lista(d.jogadores, 'jogadores');
    for (const p of d.partidas) {
      exigir(ctx.jogos?.has(p.jogo), `partida: jogo "${p.jogo}" não existe na tabela`);
      lista(p.indicadores, `${p.jogo}.indicadores`);
      for (const x of p.indicadores) {
        texto(x.nome, 'indicador.nome');
        for (const lado of ['mandante', 'visitante']) exigir(Number.isFinite(x[lado]), `${p.jogo}.${x.nome}.${lado}: número obrigatório`);
      }
    }
    for (const a of d.jogadores) { texto(a.nome, 'nome'); clubeExiste(a.clube, ctx, a.nome); inteiro(a.assistencias, `${a.nome}.assistencias`); }
  },
  historico(d, ctx) {
    objeto(d, 'dados'); lista(d.campanhas, 'campanhas'); lista(d.confrontos, 'confrontos');
    for (const c of d.campanhas) { clubeExiste(c.clube, ctx, 'campanhas'); inteiro(c.ano, 'campanhas.ano', 1902); texto(c.resultado, 'campanhas.resultado'); }
    for (const c of d.confrontos) {
      clubeExiste(c.mandante, ctx, 'confrontos'); clubeExiste(c.visitante, ctx, 'confrontos');
      exigir(dataValida(c.data), 'confrontos.data inválida'); texto(c.competicao, 'confrontos.competicao'); placar(c.placar, 'confrontos.placar');
    }
  },
  institucional(d, ctx) {
    lista(d, 'dados');
    for (const c of d) {
      clubeExiste(c.clube, ctx, 'institucional');
      if (c.escudo != null) exigir(typeof c.escudo === 'string' && /^[\w-]+\.(png|svg|webp|jpg)$/.test(c.escudo), `${c.clube}.escudo: informe só o nome do arquivo (png, svg, webp ou jpg)`);
      if (c.fonteUrl != null) exigir(typeof c.fonteUrl === 'string' && /^https?:\/\//.test(c.fonteUrl), `${c.clube}.fonteUrl inválida`);
      for (const [campo, chaves] of [['informacoes', ['rotulo', 'valor']], ['elenco', ['nome']], ['comissao', ['nome', 'funcao']]]) {
        if (c[campo] == null) continue;
        lista(c[campo], `${c.clube}.${campo}`);
        for (const x of c[campo]) for (const k of chaves) texto(x[k], `${c.clube}.${campo}.${k}`);
      }
      for (const a of c.elenco ?? []) {
        opcional(a.posicao, `${c.clube}.elenco.posicao`);
        for (const k of ['numero', 'idade']) if (a[k] != null) inteiro(a[k], `${c.clube}.elenco.${k}`, 1);
      }
    }
    unicos(d.map((c) => c.clube), 'institucional.clube');
  },
  ranking(d, ctx) {
    objeto(d, 'dados'); texto(d.nome, 'nome'); lista(d.linhas, 'linhas', false);
    exigir(dataValida(d.referencia), 'referencia: data obrigatória');
    for (const l of d.linhas) {
      texto(l.nome, 'linhas.nome');
      if (l.clube != null) clubeExiste(l.clube, ctx, l.nome); // sem clube: não disputa o campeonato
      inteiro(l.pontos, `${l.nome}.pontos`);
      for (const k of ['posicaoSP', 'posicaoBR']) if (l[k] != null) inteiro(l[k], `${l.nome}.${k}`, 1);
      exigir(l.variacao == null || Number.isInteger(l.variacao), `${l.nome}.variacao: número inteiro ou null`);
    }
    unicos(d.linhas.map((l) => l.nome), 'linhas.nome');
    unicos(d.linhas.filter((l) => l.clube != null).map((l) => l.clube), 'linhas.clube');
  },
};

export function validarEnvelope(e, agora) {
  objeto(e, 'arquivo');
  exigir(dataValida(e.coletadoEm), 'coletadoEm: data da coleta obrigatória');
  exigir(Date.parse(e.coletadoEm) <= agora + 864e5, 'coletadoEm está no futuro');
  if (e.origem != null) texto(e.origem, 'origem');
  exigir('dados' in e, 'campo "dados" ausente');
}
