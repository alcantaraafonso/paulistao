import { useState } from 'react';
import { Link } from 'react-router';
import { classificar } from '../../shared/classificacao/classificar.ts';
import type { LinhaClassificacao, Regulamento } from '../../shared/types/classificacao.ts';
import type { Simulador as DadosSimulador } from '../../shared/types/simulador.ts';
import { AvisoDesatualizado } from '../components/AvisoDesatualizado.tsx';
import { EstadoConsulta } from '../components/EstadoConsulta.tsx';
import { ListaJogos } from '../components/ListaJogos.tsx';
import { Origem } from '../components/Origem.tsx';
import { PlacaresSimulados } from '../components/PlacaresSimulados.tsx';
import { TabelaClassificacao } from '../components/TabelaClassificacao.tsx';
import { useConsulta } from '../consulta.ts';
import { buscarSimulador } from '../services/simulador.ts';
import { resultadosSimulados, type Placares } from '../simulacao.ts';
import { MOTIVOS, semResultados } from '../textos.ts';

export function Simulador() {
  const { consulta, tentarNovamente } = useConsulta(buscarSimulador);
  return (
    <>
      <h1>Simulador</h1>
      <EstadoConsulta consulta={consulta} carregando="Carregando a próxima rodada…" erro="Não foi possível carregar o simulador." tentarNovamente={tentarNovamente} />
      {consulta.fase === 'pronta' && <Conteudo dados={consulta.dados} />}
    </>
  );
}

function Conteudo({ dados }: { dados: DadosSimulador }) {
  const { motivo, regulamento } = dados;
  if (motivo === 'sem-rodada') {
    return (
      <p className="alert alert-warning">
        Não há rodada da primeira fase a simular: os jogos estão encerrados ou adiados. <Link to="/classificacao">Ver a classificação</Link>
      </p>
    );
  }
  if (motivo) return <p className="alert alert-warning">{MOTIVOS[motivo]}</p>;
  return regulamento && <Simulacao dados={dados} regulamento={regulamento} />;
}

function Simulacao({ dados, regulamento }: { dados: DadosSimulador; regulamento: Regulamento }) {
  const [placares, setPlacares] = useState<Placares>({});
  const { rodada, ateRodada, clubes, jogos, fora, resultados, fontes } = dados;
  const simulados = resultadosSimulados(jogos, placares);
  const atual = classificar(clubes, resultados, regulamento);
  const simulada = classificar(clubes, [...resultados, ...simulados], regulamento);
  const preenchido = Object.values(placares).some((p) => p.mandante || p.visitante);
  return (
    <>
      <p>
        Informe os placares da rodada {rodada} e veja como fica a classificação. A conta parte dos resultados oficiais até a rodada {ateRodada}, e nada
        aqui altera os dados oficiais. Os placares não são salvos: eles se perdem ao sair desta página ou recarregá-la.
      </p>
      <Avisos dados={dados} />
      <div className="row g-4 mt-0 mb-4">
        <section className="col-xl-5">
          <h2>Rodada {rodada}</h2>
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <p className="mb-0" role="status">
              {simulados.length} de {jogos.length} {jogos.length === 1 ? 'placar completo' : 'placares completos'}
            </p>
            <button type="button" className="btn btn-outline-dark" disabled={!preenchido} onClick={() => setPlacares({})}>
              Limpar placares
            </button>
          </div>
          <PlacaresSimulados jogos={jogos} placares={placares} aoMudar={setPlacares} />
          {fora.length > 0 && (
            <div className="mt-4">
              <h3 className="h5">Fora da simulação</h3>
              <p className="small text-body-secondary">Jogos desta rodada já encerrados, que contam com o resultado oficial, ou adiados, que não contam.</p>
              <ListaJogos jogos={fora} />
            </div>
          )}
        </section>
        <div className="col-xl-7">
          <section className="simulada">
            <h2>
              Classificação simulada <span className="badge text-bg-dark fs-6 align-middle">Simulação</span>
            </h2>
            <p>{descreverSimulada(simulada, simulados.length)}</p>
            <TabelaClassificacao
              titulo="Classificação simulada" linhas={simulada} clubes={clubes} zonas={regulamento.zonas} avisarEmpates={temJogo(simulada)} anteriores={atual}
            />
            <p className="small text-body-secondary mb-0">
              O simulador recebe só placares, sem cartões. Por isso, empates que dependam de cartões ou de sorteio continuam pendentes.
            </p>
          </section>
        </div>
      </div>
      <section>
        <h2>Classificação atual</h2>
        <p>{temJogo(atual) ? `Calculada com os resultados oficiais registrados até a rodada ${ateRodada}, sem os placares simulados.` : semResultados(clubes.length)}</p>
        <TabelaClassificacao titulo="Classificação atual" linhas={atual} clubes={clubes} zonas={regulamento.zonas} avisarEmpates={temJogo(atual)} />
        <Origem nome="Jogos" fonte={fontes.jogos} />
        <Origem nome="Regras" fonte={fontes.regulamento} />
      </section>
    </>
  );
}

const temJogo = (linhas: LinhaClassificacao[]) => linhas.some((l) => l.jogos > 0);

function descreverSimulada(linhas: LinhaClassificacao[], simulados: number): string {
  if (!temJogo(linhas)) return `Nenhum placar completo: a tabela é igual à atual. ${semResultados(linhas.length)}`;
  if (!simulados) return 'Nenhum placar completo: a tabela é igual à atual.';
  return `Resultados oficiais mais ${simulados === 1 ? '1 placar simulado' : `${simulados} placares simulados`}. A última coluna mostra a posição antes da simulação.`;
}

function Avisos({ dados: { jogosSemResultado, outrosSemResultado, encerradosDepois, ateRodada, publicada } }: { dados: DadosSimulador }) {
  return (
    <>
      <AvisoDesatualizado jogosSemResultado={jogosSemResultado} />
      {publicada?.aviso === 'diverge' && (
        <p className="alert alert-warning">
          A tabela publicada pela FPF para a rodada {publicada.rodada} difere do cálculo pelos resultados. A simulação parte do cálculo e não desconta pontos
          perdidos por punição. <Link to="/classificacao">Ver a classificação</Link>
        </p>
      )}
      {publicada?.aviso === 'sem-resultados' && (
        <p className="alert alert-warning">
          A FPF já publicou a tabela da rodada {publicada.rodada}, mas os resultados dela ainda não foram carregados e não entram na conta.
        </p>
      )}
      {outrosSemResultado > 0 && (
        <p className="small mb-1">
          {outrosSemResultado === 1 ? '1 jogo de outra rodada está sem resultado e não entra' : `${outrosSemResultado} jogos de outras rodadas estão sem resultado e não entram`} na conta.
        </p>
      )}
      {encerradosDepois > 0 && (
        <p className="small mb-1">
          {encerradosDepois === 1 ? '1 jogo já encerrado, de rodada posterior' : `${encerradosDepois} jogos já encerrados, de rodadas posteriores`} à {ateRodada}, {encerradosDepois === 1 ? 'ficou' : 'ficaram'} fora da conta.
        </p>
      )}
    </>
  );
}
