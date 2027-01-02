import { describe, expect, test } from 'vitest';
import type { Regulamento } from '../shared/types/classificacao.ts';
import type { Jogo } from '../shared/types/comum.ts';
import type { FaseMataMata } from '../shared/types/jogos.ts';
import { doRegulamento, escolherOrdem, MATA_MATA_VAZIO, mataMataParaCampos, mataMataParaSalvar, montar, mudarGols, mudarPlacar, temMataMata, type MataMata } from './mata-mata.ts';
import type { Placares } from './simulacao.ts';

/** c1 a c16, e um clube que perde de todos e termina em último: serve para dar a cada um a campanha que o teste pede. */
const clubes = [...Array.from({ length: 16 }, (_, i) => `c${i + 1}`), 'ultimo'].map((id) => ({ id, nome: id, sigla: null, escudo: null }));
const clube = (id: string) => clubes.find((c) => c.id === id)!;
const regulamento: Pick<Regulamento, 'pontos' | 'criteriosDesempate'> = {
  pontos: { vitoria: 3, empate: 1, derrota: 0 },
  criteriosDesempate: ['vitorias', 'saldoGols', 'golsPro', 'menosVermelhos', 'menosAmarelos', 'sorteio'],
};
const QUARTAS = 'Quartas de Final', SEMI = 'Semifinal', FINAL = 'Fase Final';
const fases: FaseMataMata[] = [
  { fase: QUARTAS, jogosPorConfronto: 1, regras: [], confrontos: [[1, 8], [2, 7], [3, 6], [4, 5]].map(([a, b]) => ({ nome: null, participantes: [`${a}º`, `${b}º`], posicoes: [a!, b!] })) },
  { fase: SEMI, jogosPorConfronto: 1, regras: [], confrontos: [{ nome: null, participantes: ['Melhor', '4ª melhor'], posicoes: [1, 4] }, { nome: null, participantes: ['2ª melhor', '3ª melhor'], posicoes: [2, 3] }] },
  { fase: FINAL, jogosPorConfronto: null, regras: [], confrontos: [{ nome: null, participantes: ['Vencedor 1', 'Vencedor 2'], posicoes: [1, 2] }] },
];
const comFinalDe = (n: 1 | 2) => fases.map((f): FaseMataMata => (f.fase === FINAL ? { ...f, jogosPorConfronto: n } : f));

const jogos = clubes.slice(0, 16).map((mandante, i): Jogo => ({
  id: `j${i + 1}`, fase: 'Primeira Fase', rodada: (i % 8) + 1, data: null, inicioUtc: null, situacao: 'agendada', mandante, visitante: clube('ultimo'), golsMandante: null, golsVisitante: null, estadio: null,
}));
/** O clube da posição n vence por `gols[n - 1]`. Gols iguais deixam os clubes empatados até nos cartões. */
const placaresCom = (gols: number[]): Placares => Object.fromEntries(gols.map((g, i) => [`j${i + 1}`, { mandante: `${g}`, visitante: '0' }]));
const DISTINTOS = Array.from({ length: 16 }, (_, i) => 50 - i * 3);
/** Da posição `de` à `ate`, todos com os gols da primeira delas. */
const empatados = (de: number, ate: number) => DISTINTOS.map((g, i) => (i + 1 >= de && i + 1 <= ate ? DISTINTOS[de - 1]! : g));

interface Opcoes { gols?: number[]; fases?: FaseMataMata[]; dados?: Partial<Parameters<typeof montar>[0]>; placares?: Placares }
const montarCom = (m: MataMata, { gols = DISTINTOS, fases: f = fases, dados, placares = placaresCom(gols) }: Opcoes = {}) => montar({ jogos, resultados: [], clubes, fases: f, regulamento, ...dados }, placares, m);
const faseDe = (m: MataMata, fase: string, o?: Opcoes) => montarCom(m, o).fases.find((f) => f.fase === fase)!;
const confrontosDe = (m: MataMata, fase: string, o?: Opcoes) => faseDe(m, fase, o).confrontos.map((c) => c.clubes.map((x) => x?.id ?? '?').join(' x '));
const vencedoresDe = (m: MataMata, fase: string, o?: Opcoes) => faseDe(m, fase, o).confrontos.map((c) => c.vencedor?.id ?? null);
const jogosDe = (m: MataMata, fase: string, o?: Opcoes) => faseDe(m, fase, o).confrontos.flatMap((c) => c.jogos.map(({ mandante, visitante, placar }) => `${mandante.id} ${placar.mandante}x${placar.visitante} ${visitante.id}`));

/** Digita nos campos que a montagem oferece, como a página faz. */
function jogar(m: MataMata, fase: string, confronto: number, [mandante, visitante]: [string, string], { jogo = 1, vence = null, ...o }: Opcoes & { jogo?: 1 | 2; vence?: string | null } = {}) {
  const montado = faseDe(m, fase, o).confrontos[confronto - 1]?.jogos.find((j) => j.jogo === jogo);
  if (!montado) throw new Error(`Sem campos: ${fase} ${confronto}, jogo ${jogo}`);
  return mudarPlacar(m, { ...montado.placar, mandante, visitante, vencedorId: vence });
}
/** Os quatro mandantes vencem por 1 x 0: as campanhas continuam na ordem c1, c2, c3, c4. */
const comQuartas = (o?: Opcoes) => [1, 2, 3, 4].reduce((m, n) => jogar(m, QUARTAS, n, ['1', '0'], o), MATA_MATA_VAZIO);
const comSemi = (o?: Opcoes) => [1, 2].reduce((m, n) => jogar(m, SEMI, n, ['1', '0'], o), comQuartas(o));
const comFormato = (jogosNaFinal: 1 | 2) => ({ ...comSemi(), jogosNaFinal });

describe('montagem das fases', () => {
  test('com a primeira fase incompleta, só diz quantos jogos faltam', () => {
    const { j16: _, ...semUm } = placaresCom(DISTINTOS);
    expect(montarCom(comQuartas(), { placares: semUm })).toEqual({ faltam: 1, fases: [], campeao: null, foraDaConta: 0, incompletos: 0 });
    expect(montarCom(MATA_MATA_VAZIO, { placares: { ...semUm, j16: { mandante: '1', visitante: '' } } }).faltam).toBe(1);
    expect(montarCom(MATA_MATA_VAZIO, { placares: {} }).faltam).toBe(16);
  });

  test('quartas pela classificação, e as fases seguintes sem clubes nem campos', () => {
    const { fases: montadas, campeao } = montarCom(MATA_MATA_VAZIO);
    expect(confrontosDe(MATA_MATA_VAZIO, QUARTAS)).toEqual(['c1 x c8', 'c2 x c7', 'c3 x c6', 'c4 x c5']);
    expect(jogosDe(MATA_MATA_VAZIO, QUARTAS)).toEqual(['c1 x c8', 'c2 x c7', 'c3 x c6', 'c4 x c5']);
    expect(montadas.map((f) => f.aberta)).toEqual([true, false, false]);
    expect(montadas[1]?.confrontos).toMatchObject([{ participantes: ['Melhor', '4ª melhor'], clubes: [null, null], jogos: [] }, { participantes: ['2ª melhor', '3ª melhor'], clubes: [null, null], jogos: [] }]);
    expect([montadas.flatMap((f) => f.empates), campeao]).toEqual([[], null]);
  });

  test('a semifinal só abre com os quatro vencedores', () => {
    const tres = [1, 2, 3].reduce((m, n) => jogar(m, QUARTAS, n, ['1', '0']), MATA_MATA_VAZIO);
    expect(vencedoresDe(tres, QUARTAS)).toEqual(['c1', 'c2', 'c3', null]);
    expect(confrontosDe(tres, SEMI)).toEqual(['? x ?', '? x ?']);
    expect(confrontosDe(jogar(tres, QUARTAS, 4, ['0', '1']), SEMI)).toEqual(['c1 x c5', 'c2 x c3']);
  });

  test('os pontos das quartas entram na campanha, e os pênaltis contam como empate', () => {
    // c1 chega às quartas com 16 pontos, e c2, com 15.
    const contra = (id: string, gols: number) => ({ rodada: 1, mandanteId: id, visitanteId: 'ultimo', golsMandante: gols, golsVisitante: 0, cartoes: null });
    const resultados = [...Array.from({ length: 4 }, () => [contra('c1', 1), contra('c2', 1)]).flat(), contra('c1', 0)];
    const o = { dados: { resultados } };
    const aposPenaltis = jogar(jogar(jogar(jogar(MATA_MATA_VAZIO, QUARTAS, 1, ['1', '1'], { ...o, vence: 'c1' }), QUARTAS, 2, ['1', '0'], o), QUARTAS, 3, ['1', '0'], o), QUARTAS, 4, ['1', '0'], o);
    expect(confrontosDe(aposPenaltis, QUARTAS, o)[0]).toBe('c1 x c8');
    expect(confrontosDe(aposPenaltis, SEMI, o)).toEqual(['c2 x c4', 'c1 x c3']);
    const semPenaltis = jogar(aposPenaltis, QUARTAS, 1, ['1', '0'], o);
    expect(confrontosDe(semPenaltis, SEMI, o)).toEqual(['c1 x c4', 'c2 x c3']);
  });

  test('final e campeão', () => {
    expect(confrontosDe(comSemi(), FINAL)).toEqual(['c1 x c2']);
    expect(montarCom(comFormato(1)).campeao).toBeNull();
    expect(montarCom(jogar(comFormato(1), FINAL, 1, ['0', '2'])).campeao?.id).toBe('c2');
  });

  test('a campanha da semifinal decide o mando da final', () => {
    // c2 vence por mais gols do que a diferença de saldo entre ele e c1.
    const m = jogar(comSemi(), SEMI, 2, ['9', '0']);
    expect(confrontosDe(m, FINAL)).toEqual(['c2 x c1']);
  });

  test('resultados oficiais com placares, e só resultados oficiais', () => {
    const oficiais = (n: number) => ({
      jogos: jogos.map((j, i): Jogo => (i < n ? { ...j, situacao: 'encerrada' } : j)),
      resultados: jogos.slice(0, n).map((j, i) => ({ rodada: j.rodada, mandanteId: j.mandante.id, visitanteId: 'ultimo', golsMandante: DISTINTOS[i]!, golsVisitante: 0, cartoes: null })),
    });
    for (const o of [{ dados: oficiais(10) }, { dados: oficiais(16), placares: {} }]) {
      expect(montarCom(MATA_MATA_VAZIO, o).faltam).toBe(0);
      expect(confrontosDe(MATA_MATA_VAZIO, QUARTAS, o)).toEqual(['c1 x c8', 'c2 x c7', 'c3 x c6', 'c4 x c5']);
    }
    // O palpite de um jogo encerrado não conta.
    expect(confrontosDe(MATA_MATA_VAZIO, QUARTAS, { dados: oficiais(16), placares: { j16: { mandante: '99', visitante: '0' } } })[0]).toBe('c1 x c8');
  });
});

describe('ordem dos empates', () => {
  const empatesDe = (m: MataMata, fase: string, o?: Opcoes) => faseDe(m, fase, o).empates.map((e) => ({ entre: e.entre, pedidas: e.pedidas.map((p) => [p.posicao, p.escolhido, p.opcoes.map((c) => c.id).join()]) }));

  test('grupo que cruza o 8º lugar: pede só as vagas, uma de cada vez', () => {
    const o = { gols: empatados(7, 9) };
    const entre = ['c7', 'c8', 'c9'];
    expect(empatesDe(MATA_MATA_VAZIO, QUARTAS, o)).toEqual([{ entre, pedidas: [[7, null, 'c7,c8,c9']] }]);
    expect(faseDe(MATA_MATA_VAZIO, QUARTAS, o).empates[0]?.criterio).toBe('menosVermelhos');
    expect(confrontosDe(MATA_MATA_VAZIO, QUARTAS, o)).toEqual(['c1 x ?', 'c2 x ?', 'c3 x c6', 'c4 x c5']);
    expect(jogosDe(MATA_MATA_VAZIO, QUARTAS, o)).toEqual(['c3 x c6', 'c4 x c5']);
    const um = escolherOrdem(MATA_MATA_VAZIO, QUARTAS, entre, 0, 'c9');
    expect(empatesDe(um, QUARTAS, o)[0]?.pedidas).toEqual([[7, 'c9', 'c7,c8,c9'], [8, null, 'c7,c8']]);
    expect(confrontosDe(um, QUARTAS, o)).toEqual(['c1 x ?', 'c2 x c9', 'c3 x c6', 'c4 x c5']);
    expect(confrontosDe(escolherOrdem(um, QUARTAS, entre, 1, 'c7'), QUARTAS, o)[0]).toBe('c1 x c7');
  });

  test('grupo fora das vagas não pede nada', () => {
    const o = { gols: empatados(10, 12) };
    expect(empatesDe(MATA_MATA_VAZIO, QUARTAS, o)).toEqual([]);
    expect(confrontosDe(MATA_MATA_VAZIO, QUARTAS, o)[0]).toBe('c1 x c8');
    expect(empatesDe(MATA_MATA_VAZIO, QUARTAS, { gols: empatados(9, 10) })).toEqual([]);
  });

  test('a última posição sai por exclusão', () => {
    const o = { gols: empatados(2, 3) };
    const m = escolherOrdem(MATA_MATA_VAZIO, QUARTAS, ['c2', 'c3'], 0, 'c3');
    expect(empatesDe(m, QUARTAS, o)[0]?.pedidas).toEqual([[2, 'c3', 'c2,c3']]);
    expect(confrontosDe(m, QUARTAS, o)).toEqual(['c1 x c8', 'c3 x c7', 'c2 x c6', 'c4 x c5']);
  });

  test('empate só entre os dois do confronto: os clubes aparecem, e falta o mando', () => {
    const o = { gols: empatados(4, 5) };
    expect(faseDe(MATA_MATA_VAZIO, QUARTAS, o).confrontos[3]).toMatchObject({ clubes: [{ id: 'c4' }, { id: 'c5' }], mandoPendente: true, jogos: [] });
    const m = escolherOrdem(MATA_MATA_VAZIO, QUARTAS, ['c4', 'c5'], 0, 'c5');
    expect(faseDe(m, QUARTAS, o).confrontos[3]).toMatchObject({ clubes: [{ id: 'c5' }, { id: 'c4' }], mandoPendente: false });
    // Com um terceiro clube no empate, ainda não se sabe quem são os dois.
    expect(confrontosDe(MATA_MATA_VAZIO, QUARTAS, { gols: empatados(3, 5) })).toEqual(['c1 x c8', 'c2 x c7', '? x c6', '? x ?']);
  });

  test('a escolha não vale quando o grupo muda de clubes, e volta com ele', () => {
    const m = escolherOrdem(MATA_MATA_VAZIO, QUARTAS, ['c8', 'c9'], 0, 'c9');
    expect(confrontosDe(m, QUARTAS, { gols: empatados(8, 9) })[0]).toBe('c1 x c9');
    expect(empatesDe(m, QUARTAS, { gols: empatados(8, 10) })).toEqual([{ entre: ['c10', 'c8', 'c9'], pedidas: [[8, null, 'c10,c8,c9']] }]);
    expect(confrontosDe(m, QUARTAS, { gols: empatados(8, 10) })[0]).toBe('c1 x ?');
  });

  test('o mesmo grupo em outra faixa mantém a ordem', () => {
    const m = escolherOrdem(escolherOrdem(MATA_MATA_VAZIO, QUARTAS, ['c2', 'c3', 'c4'], 0, 'c4'), QUARTAS, ['c2', 'c3', 'c4'], 1, 'c2');
    expect(confrontosDe(m, QUARTAS, { gols: empatados(2, 4) })).toEqual(['c1 x c8', 'c4 x c7', 'c2 x c6', 'c3 x c5']);
    // c5 passa à frente: o grupo vai do 2º-4º para o 3º-5º.
    const gols = empatados(2, 4).with(4, 48);
    expect(confrontosDe(m, QUARTAS, { gols })).toEqual(['c1 x c8', 'c5 x c7', 'c4 x c6', 'c2 x c3']);
  });

  test('trocar um clube já escolhido, ou tirá-lo, apaga as escolhas seguintes', () => {
    const entre = ['c2', 'c3', 'c4'];
    const m = escolherOrdem(escolherOrdem(MATA_MATA_VAZIO, QUARTAS, entre, 0, 'c4'), QUARTAS, entre, 1, 'c2');
    expect(escolherOrdem(m, QUARTAS, entre, 0, 'c3').escolhas).toEqual([{ fase: QUARTAS, entre, ordem: ['c3'] }]);
    expect(escolherOrdem(m, QUARTAS, entre, 1, null).escolhas).toEqual([{ fase: QUARTAS, entre, ordem: ['c4'] }]);
    expect(escolherOrdem(m, QUARTAS, entre, 0, null).escolhas).toEqual([]);
  });

  test('uma escolha nova substitui as da mesma fase com algum dos clubes, e só elas', () => {
    let m = escolherOrdem(MATA_MATA_VAZIO, QUARTAS, ['c1', 'c2'], 0, 'c2');
    m = escolherOrdem(m, QUARTAS, ['c7', 'c8'], 0, 'c8');
    m = escolherOrdem(m, SEMI, ['c2', 'c3'], 0, 'c3');
    m = escolherOrdem(m, QUARTAS, ['c2', 'c3'], 0, 'c3');
    expect(m.escolhas).toEqual([{ fase: QUARTAS, entre: ['c7', 'c8'], ordem: ['c8'] }, { fase: SEMI, entre: ['c2', 'c3'], ordem: ['c3'] }, { fase: QUARTAS, entre: ['c2', 'c3'], ordem: ['c3'] }]);
  });

  test('os 16 empatados: 8 escolhas, e os confrontos se formam aos poucos', () => {
    const o = { gols: DISTINTOS.map(() => 1) };
    const entre = empatesDe(MATA_MATA_VAZIO, QUARTAS, o)[0]!.entre;
    expect(entre).toHaveLength(16);
    const ordem = ['c16', 'c15', 'c14', 'c13', 'c12', 'c11', 'c10', 'c9'];
    const m = ordem.reduce((atual, id, n) => escolherOrdem(atual, QUARTAS, entre, n, id), MATA_MATA_VAZIO);
    expect(confrontosDe(m, QUARTAS, o)).toEqual(['c16 x c9', 'c15 x c10', 'c14 x c11', 'c13 x c12']);
    expect(faseDe(m, QUARTAS, o).empates[0]?.pedidas).toHaveLength(8);
    expect(jogosDe(m, QUARTAS, o)).toHaveLength(4);
  });

  test('empate na campanha da semifinal é outro desempate, mesmo já ordenado na primeira fase', () => {
    const o = { gols: empatados(2, 3) };
    const m = [1, 2, 3, 4].reduce((atual, n) => jogar(atual, QUARTAS, n, ['1', '0'], o), escolherOrdem(MATA_MATA_VAZIO, QUARTAS, ['c2', 'c3'], 0, 'c3'));
    expect(empatesDe(m, SEMI, o)).toEqual([{ entre: ['c2', 'c3'], pedidas: [[2, null, 'c2,c3']] }]);
    expect(faseDe(m, SEMI, o).confrontos[1]).toMatchObject({ clubes: [{ id: 'c2' }, { id: 'c3' }], mandoPendente: true, jogos: [] });
    expect(confrontosDe(escolherOrdem(m, SEMI, ['c2', 'c3'], 0, 'c2'), SEMI, o)).toEqual(['c1 x c4', 'c2 x c3']);
  });

  test('empate na campanha dos finalistas: falta só o mando', () => {
    // c2 tem 3 gols de saldo a menos do que c1 e os recupera na semifinal.
    const m: MataMata = { ...jogar(comSemi(), SEMI, 2, ['4', '0']), jogosNaFinal: 1 };
    const [final] = faseDe(m, FINAL).confrontos;
    expect(final).toMatchObject({ mandoPendente: true, jogos: [] });
    expect(final?.clubes.map((c) => c?.id).sort()).toEqual(['c1', 'c2']);
    expect(jogosDe(escolherOrdem(m, FINAL, ['c1', 'c2'], 0, 'c2'), FINAL)).toEqual(['c2 x c1']);
  });
});

describe('placares, pênaltis e formato da final', () => {
  test('um placar não passa para outro confronto, e volta se a mudança for desfeita', () => {
    const m = jogar(comFormato(1), FINAL, 1, ['2', '1']);
    expect(montarCom(m).foraDaConta).toBe(0);
    // c8 elimina c1: a semifinal e a final são outras.
    const trocado = jogar(m, QUARTAS, 1, ['0', '1']);
    expect(jogosDe(trocado, SEMI)).toEqual(['c2 x c8', 'c3 x c4']);
    expect(montarCom(trocado)).toMatchObject({ campeao: null, foraDaConta: 3 });
    const desfeito = jogar(trocado, QUARTAS, 1, ['1', '0']);
    expect(montarCom(desfeito)).toMatchObject({ campeao: { id: 'c1' }, foraDaConta: 0 });
    // Preencher o novo confronto ocupa o lugar do placar guardado.
    const ocupado = jogar(jogar(trocado, SEMI, 1, ['3', '0']), QUARTAS, 1, ['1', '0']);
    expect(jogosDe(ocupado, SEMI)).toEqual(['c1 x c4', 'c2 1x0 c3']);
    expect(ocupado.placares.filter((p) => p.fase === SEMI && p.confronto === 1)).toHaveLength(1);
  });

  test('os confrontos iguais mantêm os placares quando a primeira fase muda', () => {
    expect(jogosDe(comQuartas(), QUARTAS, { gols: DISTINTOS.with(0, 90) })).toEqual(['c1 1x0 c8', 'c2 1x0 c7', 'c3 1x0 c6', 'c4 1x0 c5']);
  });

  test('o mesmo confronto com o mando invertido não usa o placar', () => {
    const o = { gols: DISTINTOS.with(3, DISTINTOS[4]!).with(4, DISTINTOS[3]!) };
    expect(jogosDe(comQuartas(), QUARTAS, o)[3]).toBe('c5 x c4');
    expect(montarCom(comQuartas(), o).foraDaConta).toBe(1);
  });

  test('o que fica de fora: fase sem vencedor anterior, empate a ordenar e formato trocado', () => {
    const semVencedor = jogar(comSemi(), QUARTAS, 1, ['1', '1']);
    expect(montarCom(semVencedor)).toMatchObject({ foraDaConta: 2, incompletos: 0 });
    expect(montarCom(comQuartas(), { gols: empatados(4, 5) }).foraDaConta).toBe(1);
    const idaEVolta = jogar(jogar(comFormato(2), FINAL, 1, ['1', '0']), FINAL, 1, ['1', '0'], { jogo: 2 });
    expect(montarCom({ ...idaEVolta, jogosNaFinal: null }).foraDaConta).toBe(2);
    expect(montarCom({ ...idaEVolta, jogosNaFinal: 1 }).foraDaConta).toBe(2);
  });

  test('placar incompleto: sem vencedor, contado mesmo fora da tela, e vazio libera o lugar', () => {
    const m = jogar(comSemi(), SEMI, 1, ['2', '']);
    expect([vencedoresDe(m, SEMI), montarCom(m).incompletos, montarCom(m).foraDaConta]).toEqual([[null, 'c2'], 1, 0]);
    expect(montarCom(jogar(m, QUARTAS, 1, ['', '']))).toMatchObject({ incompletos: 1, foraDaConta: 2 });
    expect(montarCom(m, { placares: {} })).toMatchObject({ faltam: 16, incompletos: 1, foraDaConta: 0 });
    expect(jogar(m, SEMI, 1, ['', '']).placares).toHaveLength(5);
  });

  test('empate pede os pênaltis, que não contam sem igualdade', () => {
    const empate = jogar(MATA_MATA_VAZIO, QUARTAS, 1, ['1', '1']);
    expect(faseDe(empate, QUARTAS).confrontos[0]).toMatchObject({ nosPenaltis: true, vencedor: null });
    const comVencedor = jogar(MATA_MATA_VAZIO, QUARTAS, 1, ['1', '1'], { vence: 'c8' });
    expect(vencedoresDe(comVencedor, QUARTAS)[0]).toBe('c8');
    const desfeito = jogar(MATA_MATA_VAZIO, QUARTAS, 1, ['1', '0'], { vence: 'c8' });
    expect(faseDe(desfeito, QUARTAS).confrontos[0]).toMatchObject({ nosPenaltis: false, vencedor: { id: 'c1' } });
  });

  test('um novo empate pede os pênaltis de novo, também quando muda o jogo de ida', () => {
    const digitar = (m: MataMata, fase: string, n: number, gols: string) => mudarGols(m, faseDe(m, fase).confrontos[0]!.jogos[n - 1]!.placar, { mandante: gols[0]!, visitante: gols[1]! });
    const um = jogar(comQuartas(), QUARTAS, 1, ['1', '1'], { vence: 'c8' });
    const outro = digitar(digitar(um, QUARTAS, 1, '21'), QUARTAS, 1, '22');
    expect(faseDe(outro, QUARTAS).confrontos[0]).toMatchObject({ nosPenaltis: true, vencedor: null });
    expect(vencedoresDe(outro, QUARTAS)).toEqual([null, 'c2', 'c3', 'c4']);

    const final = jogar(jogar(comFormato(2), FINAL, 1, ['1', '0']), FINAL, 1, ['1', '0'], { jogo: 2, vence: 'c2' });
    expect(montarCom(final).campeao?.id).toBe('c2');
    const novaIda = digitar(final, FINAL, 1, '20');
    expect(jogosDe(novaIda, FINAL)).toEqual(['c2 2x0 c1', 'c1 1x0 c2']);
    expect(faseDe(novaIda, FINAL).confrontos[0]).toMatchObject({ nosPenaltis: true, vencedor: null });
  });

  test('mudar os gols não desfaz os pênaltis de outro confronto guardado no mesmo lugar', () => {
    const final = jogar(jogar(comFormato(2), FINAL, 1, ['1', '0']), FINAL, 1, ['1', '0'], { jogo: 2, vence: 'c2' });
    const outraFinal = jogar(final, SEMI, 1, ['0', '1']);
    const ida = faseDe(outraFinal, FINAL).confrontos[0]!.jogos[0]!.placar;
    expect(mudarGols(outraFinal, ida, { mandante: '3', visitante: '0' }).placares.find((p) => p.fase === FINAL && p.jogo === 2)?.vencedorId).toBe('c2');
  });

  test('final sem formato: os clubes, a opção e nenhum campo', () => {
    expect(faseDe(comSemi(), FINAL)).toMatchObject({ aberta: true, escolheFormato: true, confrontos: [{ clubes: [{ id: 'c1' }, { id: 'c2' }], mandoPendente: false, jogos: [] }] });
    expect(faseDe(comSemi(), SEMI).escolheFormato).toBe(false);
  });

  test('ida e volta: a melhor campanha decide em casa, e valem os pontos, não o saldo', () => {
    const ida = jogar(comFormato(2), FINAL, 1, ['3', '0']);
    expect(jogosDe(ida, FINAL)).toEqual(['c2 3x0 c1', 'c1 x c2']);
    expect(montarCom(ida).campeao).toBeNull();
    const umaDeCada = jogar(ida, FINAL, 1, ['1', '0'], { jogo: 2 });
    expect(faseDe(umaDeCada, FINAL).confrontos[0]).toMatchObject({ nosPenaltis: true, vencedor: null });
    expect(montarCom(jogar(ida, FINAL, 1, ['1', '0'], { jogo: 2, vence: 'c1' })).campeao?.id).toBe('c1');
    expect(montarCom(jogar(ida, FINAL, 1, ['1', '1'], { jogo: 2 })).campeao?.id).toBe('c2');
    expect(montarCom(jogar(ida, FINAL, 1, ['0', '1'], { jogo: 2 })).campeao?.id).toBe('c2');
  });

  test('ida com 0 x 1 e volta com 3 x 0: a visitante da ida vence os dois jogos', () => {
    const m = jogar(jogar(comFormato(2), FINAL, 1, ['0', '1']), FINAL, 1, ['3', '0'], { jogo: 2 });
    expect(faseDe(m, FINAL).confrontos[0]).toMatchObject({ nosPenaltis: false, vencedor: { id: 'c1' } });
  });

  test('troca de formato: os dois placares voltam, salvo o da ida, se o jogo único foi preenchido', () => {
    const idaEVolta = jogar(jogar(comFormato(2), FINAL, 1, ['1', '0']), FINAL, 1, ['2', '0'], { jogo: 2 });
    const unico: MataMata = { ...idaEVolta, jogosNaFinal: 1 };
    expect(jogosDe(unico, FINAL)).toEqual(['c1 x c2']);
    expect(jogosDe({ ...unico, jogosNaFinal: 2 }, FINAL)).toEqual(['c2 1x0 c1', 'c1 2x0 c2']);
    expect(jogosDe({ ...jogar(unico, FINAL, 1, ['5', '0']), jogosNaFinal: 2 }, FINAL)).toEqual(['c2 x c1', 'c1 2x0 c2']);
  });

  test('o formato do regulamento vale no lugar do escolhido', () => {
    const idaEVolta = jogar(jogar(comFormato(2), FINAL, 1, ['1', '0']), FINAL, 1, ['2', '0'], { jogo: 2 });
    expect(faseDe(idaEVolta, FINAL, { fases: comFinalDe(1) })).toMatchObject({ escolheFormato: false, confrontos: [{ jogos: [{ jogo: 1, mandante: { id: 'c1' } }] }] });
    expect(jogosDe({ ...idaEVolta, jogosNaFinal: null }, FINAL, { fases: comFinalDe(2) })).toEqual(['c2 1x0 c1', 'c1 2x0 c2']);
  });
});

describe('o que fica guardado', () => {
  test('descarta o que cita clubes, fases ou confrontos que não existem mais', () => {
    const m = escolherOrdem(escolherOrdem(comFormato(1), QUARTAS, ['c8', 'c9'], 0, 'c9'), 'Extinta', ['c1', 'c2'], 0, 'c1');
    expect(doRegulamento(m, fases, clubes).escolhas).toHaveLength(1);
    expect(doRegulamento(m, fases, clubes.filter((c) => c.id !== 'c8'))).toMatchObject({ escolhas: [], jogosNaFinal: 1, placares: { length: 5 } });
    expect(doRegulamento(m, [{ ...fases[0]!, confrontos: fases[0]!.confrontos.slice(0, 2) }], clubes).placares.map((p) => p.confronto)).toEqual([1, 2]);
    expect(doRegulamento(m, null, [])).toBe(m);
  });

  test('salva só os placares completos, inclusive os fora da conta, e reabre igual', () => {
    const m = jogar(jogar(comFormato(2), QUARTAS, 1, ['1', '1'], { vence: 'c8' }), QUARTAS, 2, ['1', '']);
    const salvo = mataMataParaSalvar(m);
    expect(salvo?.placares).toHaveLength(5);
    expect(salvo?.placares.find((p) => p.fase === QUARTAS && p.confronto === 1)).toEqual({ fase: QUARTAS, confronto: 1, jogo: 1, mandanteId: 'c1', visitanteId: 'c8', golsMandante: 1, golsVisitante: 1, vencedorId: 'c8' });
    expect(mataMataParaSalvar(mataMataParaCampos(salvo))).toEqual(salvo);
    expect(mataMataParaCampos(null)).toBe(MATA_MATA_VAZIO);
  });

  test('sem nada preenchido, não há o que salvar', () => {
    expect([mataMataParaSalvar(MATA_MATA_VAZIO), temMataMata(MATA_MATA_VAZIO)]).toEqual([null, false]);
    const incompleto = jogar(MATA_MATA_VAZIO, QUARTAS, 1, ['1', '']);
    expect([mataMataParaSalvar(incompleto), temMataMata(incompleto)]).toEqual([null, true]);
    expect(mataMataParaSalvar({ ...MATA_MATA_VAZIO, jogosNaFinal: 2 })).toEqual({ placares: [], escolhas: [], jogosNaFinal: 2 });
  });
});
