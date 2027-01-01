import { abrirBanco, caminhoDoBanco } from '../conexao.ts';
import { executar } from '../executar.ts';
import { lerSeed } from './arquivos.ts';
import { avisosDeDadosAusentes } from './avisos.ts';
import { carregarDados, RETIRAR_SIMULADOS } from './carga.ts';
import { validarConjuntos } from './validar.ts';

executar(() => {
  const conjuntos = validarConjuntos(lerSeed());
  const banco = abrirBanco(caminhoDoBanco());
  try {
    const retirados = carregarDados(banco, conjuntos, { retirarSimulados: process.argv.includes(RETIRAR_SIMULADOS) });
    if (retirados.length) console.log(`Placares retirados das simulações:\n${retirados.map((r) => `- ${r.jogoId}: ${r.placares}`).join('\n')}`);
  } finally {
    banco.$client.close();
  }
  const rodadas = new Set(conjuntos.jogos.dados.map((j) => j.rodada)).size;
  console.log(
    `Dados carregados: ${conjuntos.clubes.dados.length} clubes, ${conjuntos.jogadores.dados.length} jogadores, ${conjuntos.comissao.dados.length} integrantes de comissões técnicas, ` +
      `${conjuntos.jogos.dados.length} jogos em ${rodadas} rodadas e ${conjuntos['ranking-fpf'].dados.length} clubes no ranking.`,
  );
  const avisos = avisosDeDadosAusentes(conjuntos);
  if (avisos.length) console.warn(`\nDados ausentes nas fontes:\n${avisos.map((a) => `- ${a}`).join('\n')}`);
});
