import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { eq, isNotNull } from 'drizzle-orm';
import type { SQLiteTable } from 'drizzle-orm/sqlite-core';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { migrarBanco, type Banco } from '../conexao.ts';
import {
  classificacaoPublicada, clube, comissao, conjuntoDados, estadio, jogador, jogo, rankingFpf, regulamento, simulacao, simulacaoJogo, usuario,
} from '../schema.ts';
import { lerFontes, lerSeed, PASTA_SEED } from './arquivos.ts';
import { avisosDeDadosAusentes } from './avisos.ts';
import { carregarDados } from './carga.ts';
import { converter, converterData, integrantesNaoConfirmados } from './converter.ts';
import { NOMES, type Conjuntos } from './esquemas.ts';
import { validarConjuntos } from './validar.ts';

const OFICIAIS = [conjuntoDados, regulamento, clube, estadio, jogador, comissao, jogo, classificacaoPublicada, rankingFpf];
const SIMULADAS = [usuario, simulacao, simulacaoJogo];
const JOGO = 'r1-corinthians-novorizontino';

let banco: Banco;
let dados: Conjuntos;
const retrato = (tabelas: SQLiteTable[]) => tabelas.map((t) => banco.select().from(t).all());
const jogoDosArquivos = (id: string) => dados.jogos.dados.find((j) => j.id === id)!;

const OUTRO_JOGO = 'r1-ferroviaria-portuguesa';
/** Duas simulações com o placar de `JOGO`; a segunda só tem ele. */
function gravarSimulacoes() {
  const agora = '2027-01-08T12:00:00.000Z';
  const comum = { usuarioId: 'u1', rodada: 1, criadaEm: agora, atualizadaEm: agora };
  banco.insert(usuario).values({ id: 'u1', email: 'a@b.com', criadoEm: agora }).run();
  banco.insert(simulacao).values([{ ...comum, id: 's1', nome: 'Uma' }, { ...comum, id: 's2', nome: 'Outra' }]).run();
  const gols = { golsMandante: 2, golsVisitante: 0 };
  banco.insert(simulacaoJogo).values([{ ...gols, simulacaoId: 's1', jogoId: JOGO }, { ...gols, simulacaoId: 's1', jogoId: OUTRO_JOGO }, { ...gols, simulacaoId: 's2', jogoId: JOGO }]).run();
}

beforeEach(() => {
  banco = migrarBanco(':memory:');
  dados = validarConjuntos(lerSeed());
});
afterEach(() => { banco.$client.close(); });

describe('geração', () => {
  test('os arquivos versionados correspondem a fontes/dados', () => {
    const gerados = validarConjuntos(converter(lerFontes()));
    for (const nome of NOMES) expect(readFileSync(join(PASTA_SEED, `${nome}.json`), 'utf8')).toBe(`${JSON.stringify(gerados[nome], null, 2)}\n`);
  });

  test('comissão: só o que a fonte confirma', () => {
    const comissoes = Map.groupBy(dados.comissao.dados, (i) => i.clubeId);
    expect(dados.comissao.dados).toHaveLength(50);
    expect(comissoes.size).toBe(14);
    for (const integrantes of comissoes.values()) expect(integrantes.filter((i) => i.funcao === 'Técnico')).toHaveLength(1);
    expect(comissoes.get('sao-paulo')).toEqual([{ clubeId: 'sao-paulo', ordem: 1, nome: 'Rafael Guanaes', funcao: 'Técnico' }]);
    expect(integrantesNaoConfirmados(lerFontes())).toEqual([{ clube: 'sao-paulo', total: 42 }]);
  });

  test('separa o dia em São Paulo do horário em UTC', () => {
    expect(converterData('2027-01-09T16:00:00-03:00')).toEqual({ data: '2027-01-09', inicioUtc: '2027-01-09T19:00:00.000Z' });
    expect(converterData('2027-01-10T01:30:00Z').data).toBe('2027-01-09');
    expect(converterData(null)).toEqual({ data: null, inicioUtc: null });
    expect(jogoDosArquivos('r5-palmeiras-ferroviaria')).toMatchObject({ data: '2027-01-24', inicioUtc: null });
  });
});

describe('validação', () => {
  const comJogo = (mudanca: object) => ({ ...dados, jogos: { ...dados.jogos, dados: [{ ...dados.jogos.dados[0], ...mudanca }] } });

  test('recusa jogo com clube inexistente, indicando arquivo e motivo', () => {
    expect(() => validarConjuntos(comJogo({ mandanteId: 'nao-existe' }))).toThrow(/jogos\.json.*nao-existe/s);
  });

  test('recusa integrante de clube inexistente', () => {
    dados.comissao.dados[0]!.clubeId = 'nao-existe';
    expect(() => validarConjuntos(dados)).toThrow(/comissao\.json.*nao-existe/s);
  });

  test('recusa placar incompatível e critério de desempate desconhecido', () => {
    expect(() => validarConjuntos(comJogo({ situacao: 'encerrada' }))).toThrow(/jogos\.json/);
    const reg = { ...dados.regulamento, dados: { ...dados.regulamento.dados, criteriosDesempate: ['cara-ou-coroa'] } };
    expect(() => validarConjuntos({ ...dados, regulamento: reg })).toThrow(/regulamento\.json/);
  });

  test('o mata-mata traz as fases posteriores à primeira, em ordem, com confrontos completos', () => {
    const [quartas, semifinal, final] = dados.regulamento.dados.mataMata;
    const com = (mataMata: unknown) => () => validarConjuntos({ ...dados, regulamento: { ...dados.regulamento, dados: { ...dados.regulamento.dados, mataMata } } });
    expect(com([quartas, semifinal, final])).not.toThrow();
    const primeira = { ...quartas, fase: 'Primeira Fase' };
    for (const fases of [[], [quartas, semifinal], [quartas, quartas, semifinal, final], [semifinal, quartas, final], [primeira, semifinal, final]]) {
      expect(com(fases)).toThrow(/regulamento\.json: o mata-mata traz as fases/);
    }
    expect(com([{ ...quartas, fase: 'Oitavas' }, semifinal, final])).toThrow(/Oitavas/);
    for (const ruim of [{ confrontos: [] }, { confrontos: [{ nome: 'Grupo A', participantes: ['1º colocado'] }] }, { jogosPorConfronto: 0 }]) {
      expect(com([{ ...quartas, ...ruim }, semifinal, final])).toThrow(/regulamento\.json/);
    }
  });

  test('as posições dos confrontos vão de 1 ao total da fase, e cada fase recebe quem avança da anterior', () => {
    const fases = dados.regulamento.dados.mataMata;
    expect(fases.map((f) => f.confrontos.map((c) => c.posicoes))).toEqual([[[1, 8], [2, 7], [3, 6], [4, 5]], [[1, 4], [2, 3]], [[1, 2]]]);
    /** Os dados atuais com outras posições em uma fase. */
    const com = (fase: number, posicoes: [number, number][], clubes = dados.clubes) => () => {
      const mataMata = fases.map((f, i) => (i === fase ? { ...f, confrontos: posicoes.map((p) => ({ ...f.confrontos[0]!, posicoes: p })) } : f));
      validarConjuntos({ ...dados, clubes, regulamento: { ...dados.regulamento, dados: { ...dados.regulamento.dados, mataMata } } });
    };
    expect(com(1, [[1, 2], [3, 4]])).not.toThrow();
    expect(com(0, [[1, 8], [2, 7], [3, 6], [3, 5]])).toThrow(/regulamento\.json: Quartas de Final: as posições precisam ir de 1 a 8/);
    expect(com(1, [[1, 5], [2, 3]])).toThrow(/Semifinal: as posições precisam ir de 1 a 4/);
    expect(com(0, [[8, 1], [2, 7], [3, 6], [4, 5]])).toThrow(/Quartas de Final: a menor posição/);
    expect(com(1, [[1, 2]])).toThrow(/Semifinal: cita 2 clubes, e chegam 4/);
    expect(com(0, Array.from({ length: 9 }, (_, i) => [i + 1, 18 - i]))).toThrow(/Quartas de Final: cita 18 clubes, e chegam 16/);
    const sem = { ...fases[0]!, confrontos: fases[0]!.confrontos.map(({ posicoes: _, ...c }) => c) };
    for (const quartas of [sem, { ...fases[0]!, jogosPorConfronto: 3 }]) {
      const mataMata = [quartas, ...fases.slice(1)];
      expect(() => validarConjuntos({ ...dados, regulamento: { ...dados.regulamento, dados: { ...dados.regulamento.dados, mataMata } } })).toThrow(/regulamento\.json/);
    }
  });

  test('a classificação publicada traz todos os clubes, em rodada e posições existentes', () => {
    const publicar = (rodada: number, mudar = (l: object[]) => l) => {
      const linhas = dados.clubes.dados.map((c, i) => ({
        rodada, clubeId: c.id, posicao: i + 1, pontos: 0, jogos: 0, vitorias: 0, empates: 0, derrotas: 0, golsPro: 0, golsContra: 0, saldoGols: 0,
      }));
      return () => validarConjuntos({ ...dados, 'classificacao-publicada': { ...dados['classificacao-publicada'], dados: mudar(linhas) } });
    };
    expect(publicar(3)).not.toThrow();
    const ausente = dados.clubes.dados[0]!.id;
    expect(publicar(3, (l) => l.slice(1))).toThrow(new RegExp(`classificacao-publicada\\.json: rodada 3: faltam clubes \\(${ausente}\\)`));
    expect(publicar(9)).toThrow(/a rodada 9 não existe/);
    expect(publicar(3, (l) => [{ ...l[0], posicao: 17 }, ...l.slice(1)])).toThrow(/posição 17/);
  });
});

describe('carga', () => {
  test('carrega as quantidades esperadas', () => {
    carregarDados(banco, dados);
    expect([clube, jogador, comissao, jogo, rankingFpf].map((t) => banco.select().from(t).all().length)).toEqual([16, 398, 50, 64, 19]);
    expect(banco.selectDistinct({ rodada: jogo.rodada }).from(jogo).all()).toHaveLength(8);
    expect(banco.select().from(rankingFpf).where(isNotNull(rankingFpf.clubeId)).all()).toHaveLength(13);
    expect(banco.select().from(rankingFpf).where(eq(rankingFpf.nome, 'Ponte Preta')).get()?.clubeId).toBeNull();
  });

  test('registra a procedência e o regulamento', () => {
    carregarDados(banco, dados);
    const ranking = banco.select().from(conjuntoDados).where(eq(conjuntoDados.nome, 'ranking-fpf')).get();
    expect(ranking).toMatchObject({ dataReferencia: '2026-12-07', origem: expect.stringMatching(/^Ranking Nacional de Clubes \(RNC\) 2027 da CBF/) });
    expect(banco.select().from(regulamento).get()).toMatchObject({
      versao: 'Publicação 33619 da FPF',
      pontos: { vitoria: 3, empate: 1, derrota: 0 },
      criteriosDesempate: ['vitorias', 'saldoGols', 'golsPro', 'menosVermelhos', 'menosAmarelos', 'sorteio'],
      zonas: [{ tipo: 'classificacao', de: 1, ate: 8 }, { tipo: 'rebaixamento', de: 15, ate: 16 }],
      mataMata: [{ fase: 'Quartas de Final', jogosPorConfronto: 1 }, { fase: 'Semifinal', jogosPorConfronto: 1 }, { fase: 'Fase Final', jogosPorConfronto: null }],
    });
  });

  test('repetir não duplica nada e preserva as simulações', () => {
    carregarDados(banco, dados);
    gravarSimulacoes();
    const [oficiais, simuladas] = [retrato(OFICIAIS), retrato(SIMULADAS)];
    carregarDados(banco, dados);
    expect(retrato(OFICIAIS)).toEqual(oficiais);
    expect(retrato(SIMULADAS)).toEqual(simuladas);
  });

  test('placar novo atualiza o mesmo jogo, mesmo com simulação, e quem saiu do clube some', () => {
    carregarDados(banco, dados);
    gravarSimulacoes();
    const simuladas = retrato(SIMULADAS);
    Object.assign(jogoDosArquivos(JOGO), { situacao: 'encerrada', placar: { mandante: 1, visitante: 1 } });
    const retirado = dados.jogadores.dados.shift()!;
    dados.comissao.dados = dados.comissao.dados.filter((i) => i.clubeId !== 'santos');
    carregarDados(banco, validarConjuntos(dados));
    expect(banco.select().from(jogo).where(eq(jogo.id, JOGO)).get()).toMatchObject({ situacao: 'encerrada', golsMandante: 1, golsVisitante: 1 });
    expect(banco.select().from(jogo).all()).toHaveLength(64);
    expect(banco.select().from(jogador).where(eq(jogador.id, retirado.id)).get()).toBeUndefined();
    expect(banco.select().from(comissao).where(eq(comissao.clubeId, 'santos')).all()).toEqual([]);
    expect(retrato(SIMULADAS)).toEqual(simuladas);
  });

  test('jogo retirado some, a não ser que esteja em uma simulação', () => {
    carregarDados(banco, dados);
    dados.jogos.dados = dados.jogos.dados.filter((j) => j.id !== JOGO);
    gravarSimulacoes();
    const antes = [retrato(OFICIAIS), retrato(SIMULADAS)];
    expect(() => carregarDados(banco, dados)).toThrow(new RegExp(`${JOGO}\\. .*--retirar-simulados`));
    expect([retrato(OFICIAIS), retrato(SIMULADAS)]).toEqual(antes);
    banco.delete(simulacao).run();
    expect(carregarDados(banco, dados)).toEqual([]);
    expect(banco.select().from(jogo).all()).toHaveLength(63);
  });

  test('a opção explícita retira só os placares do jogo que saiu', () => {
    carregarDados(banco, dados);
    gravarSimulacoes();
    const simulacoes = retrato([usuario, simulacao]);
    dados.jogos.dados = dados.jogos.dados.filter((j) => j.id !== JOGO);
    expect(carregarDados(banco, dados, { retirarSimulados: true })).toEqual([{ jogoId: JOGO, placares: 2 }]);
    expect(banco.select().from(jogo).all()).toHaveLength(63);
    expect(retrato([usuario, simulacao])).toEqual(simulacoes);
    expect(banco.select().from(simulacaoJogo).all()).toEqual([{ simulacaoId: 's1', jogoId: OUTRO_JOGO, golsMandante: 2, golsVisitante: 0 }]);
  });

  test('uma carga que falha não retira placares, mesmo com a opção', () => {
    carregarDados(banco, dados);
    gravarSimulacoes();
    const antes = [retrato(OFICIAIS), retrato(SIMULADAS)];
    dados.jogos.dados = dados.jogos.dados.filter((j) => j.id !== JOGO);
    dados['ranking-fpf'].dados[0]!.clubeId = 'nao-existe';
    expect(() => carregarDados(banco, dados, { retirarSimulados: true })).toThrow();
    expect([retrato(OFICIAIS), retrato(SIMULADAS)]).toEqual(antes);
  });

  test('falha no meio da gravação desfaz tudo', () => {
    carregarDados(banco, dados);
    const antes = retrato(OFICIAIS);
    dados.jogadores.dados.pop();
    dados['ranking-fpf'].dados[0]!.clubeId = 'nao-existe';
    expect(() => carregarDados(banco, dados)).toThrow();
    expect(retrato(OFICIAIS)).toEqual(antes);
  });
});

describe('avisos', () => {
  test('lista o que falta nos dados atuais', () => {
    expect(avisosDeDadosAusentes(dados)).toEqual([
      'Clubes sem sigla: 16 de 16',
      'Jogadores sem data de nascimento: 398 de 398',
      'Jogadores sem gols: 398 de 398',
      'Jogadores sem participações: 398 de 398',
      'Clubes sem comissão técnica: Capivariano, Juventus',
      'Jogos sem horário: 1 de 64',
      'Jogos sem estádio: 49 de 64',
      'Jogos sem resultado: 64 de 64',
      'Jogos sem cartões: 64 de 64',
      'Não há classificação publicada pela FPF',
      'Clubes sem pontuação no ranking: Capivariano, Juventus, Noroeste',
      'Clubes do ranking sem posições ou variação: Velo Clube, XV de Piracicaba, Santo André, Primavera',
    ]);
  });

  test('o aviso some quando a informação chega', () => {
    for (const c of dados.clubes.dados) c.sigla = 'ABC';
    expect(avisosDeDadosAusentes(dados)).not.toContainEqual(expect.stringContaining('sigla'));
  });
});
