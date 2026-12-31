import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DadoInvalido, VALIDADORES, validarEnvelope } from './validacao.js';

const ORDEM = ['regulamento', 'clubes', 'jogos', 'classificacao', 'artilharia', 'estatisticas', 'historico', 'institucional', 'ranking'];
const vazia = () => ({ versao: 1, conjuntos: {}, ultimaTentativa: null, ultimaAtualizacaoValida: null, resultado: null, historico: [] });

export async function lerBase(pasta) {
  try {
    return JSON.parse(await readFile(join(pasta, 'base.json'), 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return vazia();
    throw new Error(`Base interna ilegível em ${pasta}: ${e.message}`);
  }
}

async function gravar(arquivo, conteudo) {
  await writeFile(`${arquivo}.tmp`, JSON.stringify(conteudo, null, 2));
  await rename(`${arquivo}.tmp`, arquivo); // troca atômica: uma falha não corrompe a base válida
}

/** Adaptador de arquivos padronizados. Outro fornecedor só precisa devolver o mesmo envelope. */
export async function lerArquivo(pastaFontes, fonte, conjunto) {
  try {
    return JSON.parse(await readFile(join(pastaFontes, fonte.id, `${conjunto}.json`), 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    if (e instanceof SyntaxError) throw new DadoInvalido(`JSON inválido: ${e.message}`);
    throw e;
  }
}

const contexto = (c) => ({
  regulamento: c.regulamento?.dados,
  clubes: c.clubes && new Set(c.clubes.dados.map((x) => x.id)),
  jogos: c.jogos && new Set(c.jogos.dados.map((x) => x.id)),
});

// Aplica as novidades em ordem de dependência. Conjunto inválido mantém a última versão válida.
function aplicar(anteriores, novidades, rejeitados) {
  const atual = { ...anteriores };
  const erros = new Map(rejeitados);
  for (const nome of ORDEM) {
    const novo = novidades.get(nome);
    if (!novo || erros.has(nome)) continue;
    try {
      VALIDADORES[nome](novo.dados, contexto(atual));
      atual[nome] = novo;
    } catch (e) {
      erros.set(nome, e instanceof DadoInvalido ? e.message : `formato inesperado (${e.message})`);
    }
  }
  // Uma base nova não pode invalidar dados preservados que dependem dela.
  for (const nome of ORDEM) {
    if (!atual[nome]) continue;
    try {
      VALIDADORES[nome](atual[nome].dados, contexto(atual));
    } catch (e) {
      const culpado = ['jogos', 'clubes', 'regulamento'].find((x) => x !== nome && novidades.has(x) && !erros.has(x));
      if (!culpado) throw e;
      return aplicar(anteriores, novidades, new Map([...rejeitados, [culpado, `incompatível com "${nome}" já armazenado: ${e.message}`]]));
    }
  }
  return { atual, erros };
}

export async function atualizar({ config, pastaFontes, pastaBase, agora = new Date(), ler = lerArquivo }) {
  const base = await lerBase(pastaBase);
  const momento = agora.toISOString();
  const novidades = new Map();
  const situacao = new Map();
  const falhas = new Map();
  for (const fonte of config.fontes.filter((f) => f.ativa)) {
    for (const conjunto of fonte.conjuntos) {
      try {
        const envelope = await ler(pastaFontes, fonte, conjunto);
        if (!envelope) { situacao.set(conjunto, 'ausente'); continue; }
        validarEnvelope(envelope, agora.getTime());
        const antigo = base.conjuntos[conjunto];
        const novo = { fonte: fonte.id, origem: envelope.origem ?? null, coletadoEm: envelope.coletadoEm, importadoEm: momento, dados: envelope.dados };
        const igual = antigo && antigo.coletadoEm === novo.coletadoEm && antigo.origem === novo.origem && JSON.stringify(antigo.dados) === JSON.stringify(novo.dados);
        if (igual) situacao.set(conjunto, 'sem_mudanca');
        else if (antigo && Date.parse(antigo.coletadoEm) > Date.parse(novo.coletadoEm)) falhas.set(conjunto, 'a coleta deste arquivo é anterior à que já está na base');
        else novidades.set(conjunto, novo);
      } catch (e) {
        falhas.set(conjunto, e.message);
      }
    }
  }
  const { atual, erros } = aplicar(base.conjuntos, novidades, falhas);
  const fontes = config.fontes.map((fonte) => {
    if (!fonte.ativa) return { id: fonte.id, nome: fonte.nome, situacao: 'inativa', mensagem: fonte.motivo ?? 'Fonte não configurada.', conjuntos: [] };
    const conjuntos = fonte.conjuntos.map((nome) => ({
      nome,
      situacao: erros.has(nome) ? 'falha' : novidades.has(nome) ? 'atualizado' : situacao.get(nome),
      mensagem: erros.get(nome) ?? null,
      preservado: Boolean(base.conjuntos[nome]) && !(novidades.has(nome) && !erros.has(nome)),
    }));
    const tem = (s) => conjuntos.some((c) => c.situacao === s);
    const problema = tem('falha') || tem('ausente');
    const ok = tem('atualizado') || tem('sem_mudanca');
    return { id: fonte.id, nome: fonte.nome, conjuntos, mensagem: null, situacao: !ok ? 'falha' : problema ? 'parcial' : tem('atualizado') ? 'atualizada' : 'sem_mudanca' };
  });
  const mudou = [...novidades.keys()].some((n) => !erros.has(n));
  const resultado = { em: momento, mudou, fontes };
  const nova = {
    ...base, conjuntos: atual, ultimaTentativa: momento, resultado,
    ultimaAtualizacaoValida: mudou ? momento : base.ultimaAtualizacaoValida,
    historico: [...base.historico, { em: momento, mudou, fontes: fontes.map((f) => ({ id: f.id, situacao: f.situacao })) }],
  };
  await mkdir(join(pastaBase, 'versoes'), { recursive: true });
  if (mudou) await gravar(join(pastaBase, 'versoes', `${momento.replace(/[:.]/g, '-')}.json`), { em: momento, conjuntos: atual });
  await gravar(join(pastaBase, 'base.json'), nova);
  return nova;
}
