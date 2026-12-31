import { abrirBanco, caminhoDoBanco } from '../conexao.ts';
import { executar } from '../executar.ts';
import { lerSeed } from './arquivos.ts';
import { avisosDeDadosAusentes } from './avisos.ts';
import { carregarDados } from './carga.ts';
import { validarConjuntos } from './validar.ts';

executar(() => {
  const conjuntos = validarConjuntos(lerSeed());
  const banco = abrirBanco(caminhoDoBanco());
  try {
    carregarDados(banco, conjuntos);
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
