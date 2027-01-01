import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router';
import { classificar } from '../../shared/classificacao/classificar.ts';
import type { LinhaClassificacao, Regulamento } from '../../shared/types/classificacao.ts';
import type { Simulador as DadosSimulador } from '../../shared/types/simulador.ts';
import { AvisoDesatualizado } from '../components/AvisoDesatualizado.tsx';
import { EstadoConsulta } from '../components/EstadoConsulta.tsx';
import { ListaJogos } from '../components/ListaJogos.tsx';
import { Origem } from '../components/Origem.tsx';
import { PassadorDeRodadas } from '../components/PassadorDeRodadas.tsx';
import { PlacaresSimulados } from '../components/PlacaresSimulados.tsx';
import { SalvarSimulacao } from '../components/SalvarSimulacao.tsx';
import { TabelaClassificacao } from '../components/TabelaClassificacao.tsx';
import { useConsulta } from '../consulta.ts';
import { rascunho, useRascunho } from '../rascunho.ts';
import { irPara } from '../rolagem.ts';
import { buscarSimulador } from '../services/simulador.ts';
import {
  considerada, contarFora, contarIncompletos, contarSubstituidos, dosJogos, limparRodada, paraSalvar, resultadosAte, rodadasPreenchidas, rodadasSimulaveis, rodadaVigente, simulaveis,
} from '../simulacao.ts';
import { MOTIVOS, semResultados } from '../textos.ts';

const ID_RODADA = 'rodada';

export function Simulador() {
  const { consulta, tentarNovamente } = useConsulta(buscarSimulador);
  const atualizou = useRef(false);
  const atualizarJogos = () => {
    atualizou.current = true;
    rascunho.esquecerResultado();
    tentarNovamente();
  };
  useEffect(() => {
    // O botão de atualizar some com a consulta: o foco vai para a rodada.
    if (!atualizou.current || consulta.fase !== 'pronta') return;
    atualizou.current = false;
    irPara(ID_RODADA);
  }, [consulta]);
  return (
    <>
      <h1>Simulador</h1>
      <EstadoConsulta consulta={consulta} carregando="Carregando o simulador…" erro="Não foi possível carregar o simulador." tentarNovamente={tentarNovamente} />
      {consulta.fase === 'pronta' && <Conteudo dados={consulta.dados} atualizarJogos={atualizarJogos} />}
    </>
  );
}

interface Props {
  dados: DadosSimulador;
  atualizarJogos: () => void;
}

function Conteudo({ dados, atualizarJogos }: Props) {
  const { motivo, regulamento } = dados;
  if (motivo === 'sem-rodada') {
    return (
      <p className="alert alert-warning">
        Não há rodada da primeira fase a simular: todos os jogos estão encerrados. <Link to="/classificacao">Ver a classificação</Link>
      </p>
    );
  }
  if (motivo) return <p className="alert alert-warning">{MOTIVOS[motivo]}</p>;
  return regulamento && dados.rodadaAbertura !== null && <Simulacao dados={dados} regulamento={regulamento} abertura={dados.rodadaAbertura} atualizarJogos={atualizarJogos} />;
}

function Simulacao({ dados, regulamento, abertura, atualizarJogos }: Props & { regulamento: Regulamento; abertura: number }) {
  const { conteudo, guardado } = useRascunho();
  const { rodadaDisputada, totalRodadas, clubes, jogos, fontes } = dados;

  const placares = dosJogos(conteudo.placares, jogos);
  const rodadas = rodadasSimulaveis(jogos, placares);
  const escolhida = rodadaVigente(conteudo.rodada, rodadas, abertura);
  const preenchidas = rodadasPreenchidas(jogos, placares);
  const substituidos = contarSubstituidos(jogos, placares);
  const posicao = rodadas.findIndex((r) => r.rodada === escolhida);
  const { completos = 0, total = 0 } = rodadas[posicao] ?? {};
  const seguinte = rodadas[posicao + 1]?.rodada;
  const daRodada = jogos.filter((j) => j.rodada === escolhida);
  const encerrados = daRodada.filter((j) => j.situacao === 'encerrada');

  const ateAtual = considerada(abertura, rodadaDisputada);
  const ate = considerada(escolhida, rodadaDisputada);
  const { oficiais: oficiaisAtuais } = resultadosAte(dados, {}, ateAtual);
  const { oficiais, simulados } = resultadosAte(dados, placares, ate);
  const atual = classificar(clubes, oficiaisAtuais, regulamento);
  const simulada = classificar(clubes, [...oficiais, ...simulados], regulamento);

  const limparTodas = () => {
    if (!window.confirm('Apagar os placares de todas as rodadas?')) return;
    rascunho.mudarPlacares({});
    irPara(ID_RODADA);
  };
  const comecarNova = () => {
    // O título precisa mostrar a rodada de abertura antes de receber o foco.
    flushSync(rascunho.novo);
    irPara(ID_RODADA);
  };
  const irParaRodada = (rodada: number) => {
    // O título e os jogos da nova rodada precisam estar na tela antes de o foco se mover.
    flushSync(() => rascunho.mudarRodada(rodada));
    irPara(ID_RODADA);
  };
  return (
    <>
      <p>
        Informe os placares das rodadas e veja como fica a classificação. A conta soma os resultados oficiais aos seus placares até a rodada escolhida, e
        nada aqui altera os dados oficiais.{guardado && ' Os placares ficam nesta aba do navegador e se perdem quando ela é fechada.'}
      </p>
      {!guardado && (
        <p className="alert alert-warning">
          O navegador não permite guardar os placares nesta aba. Eles se perdem ao recarregar a página ou ao sair do portal para entrar com o Google.
        </p>
      )}
      <SalvarSimulacao
        dados={{ rodada: escolhida, placares: paraSalvar(placares) }} incompletos={contarIncompletos(jogos, placares)}
        aoComecarNova={comecarNova} aoAtualizarJogos={atualizarJogos}
      />
      <Avisos dados={dados} />
      {substituidos > 0 && (
        <p className="alert alert-info">
          {substituidos === 1 ? '1 placar da simulação deu lugar ao resultado oficial do jogo.' : `${substituidos} placares da simulação deram lugar aos resultados oficiais dos jogos.`}
        </p>
      )}
      <div className="row g-4 mt-0 mb-4">
        <section className="col-xl-5">
          <h2 id={ID_RODADA} className="ancora" tabIndex={-1}>Rodada {escolhida}</h2>
          <PassadorDeRodadas rodadas={rodadas} escolhida={escolhida} aoEscolher={rascunho.mudarRodada} />
          <p role="status">
            Rodada {escolhida} de {totalRodadas}: {completos} de {total} {total === 1 ? 'placar completo' : 'placares completos'}
          </p>
          <PlacaresSimulados jogos={simulaveis(daRodada)} placares={placares} aoMudar={rascunho.mudarPlacares} />
          <div className="d-flex flex-wrap gap-2 mt-3">
            {seguinte !== undefined && (
              <button type="button" className="btn btn-primary" onClick={() => irParaRodada(seguinte)}>
                Ir para a rodada {seguinte}
              </button>
            )}
            <button type="button" className="btn btn-outline-dark" disabled={!preenchidas.has(escolhida)} onClick={() => rascunho.mudarPlacares(limparRodada(placares, jogos, escolhida))}>
              Limpar esta rodada
            </button>
            {[...preenchidas].some((r) => r !== escolhida) && (
              <button type="button" className="btn btn-outline-dark" onClick={limparTodas}>
                Limpar todas as rodadas
              </button>
            )}
          </div>
          {encerrados.length > 0 && (
            <div className="mt-4">
              <h3 className="h5">Resultados oficiais</h3>
              <p className="small text-body-secondary">Jogos desta rodada já encerrados. Eles contam com o resultado oficial e não podem ser alterados.</p>
              <ListaJogos jogos={encerrados} />
            </div>
          )}
        </section>
        <div className="col-xl-7">
          <section className="simulada">
            <h2>
              Classificação simulada <span className="badge text-bg-dark fs-6 align-middle">Simulação</span>
            </h2>
            <p className="mb-2">
              <strong>Até a rodada {ate}.</strong> {descreverSimulada(simulada, simulados.length, oficiais.length - oficiaisAtuais.length)}
            </p>
            <ForaDaConta {...contarFora(jogos, placares, escolhida, ate)} ate={ate} />
            <TabelaClassificacao
              titulo="Classificação simulada" linhas={simulada} clubes={clubes} zonas={regulamento.zonas} avisarEmpates={temJogo(simulada)} atual={atual}
            />
            <p className="small text-body-secondary mb-0">
              O simulador recebe só placares, sem cartões. Por isso, empates que dependam de cartões ou de sorteio continuam pendentes.
            </p>
          </section>
        </div>
      </div>
      <section>
        <h2>Classificação atual</h2>
        <p>{temJogo(atual) ? `Calculada com os resultados oficiais registrados até a rodada ${ateAtual}, sem os placares simulados.` : semResultados(clubes.length)}</p>
        <TabelaClassificacao titulo="Classificação atual" linhas={atual} clubes={clubes} zonas={regulamento.zonas} avisarEmpates={temJogo(atual)} />
        <Origem nome="Jogos" fonte={fontes.jogos} />
        <Origem nome="Regras" fonte={fontes.regulamento} />
      </section>
    </>
  );
}

const temJogo = (linhas: LinhaClassificacao[]) => linhas.some((l) => l.jogos > 0);

/** `soNaSimulada`: resultados oficiais de rodadas posteriores à da classificação atual. */
function descreverSimulada(linhas: LinhaClassificacao[], simulados: number, soNaSimulada: number): string {
  const extras = soNaSimulada === 1 ? '1 resultado oficial que não está na atual' : `${soNaSimulada} resultados oficiais que não estão na atual`;
  if (!simulados) {
    if (soNaSimulada) return `Nenhum placar entrou na conta, mas a tabela inclui ${extras}.`;
    return `Nenhum placar entrou na conta: a tabela é igual à atual.${temJogo(linhas) ? '' : ` ${semResultados(linhas.length)}`}`;
  }
  const soma = `Resultados oficiais mais ${simulados === 1 ? '1 placar simulado' : `${simulados} placares simulados`}.`;
  return `${soma}${soNaSimulada ? ` Inclui ${extras}.` : ''} A última coluna mostra a posição na classificação atual.`;
}

function ForaDaConta({ semPlacar, encerradosDepois, ate }: { semPlacar: number; encerradosDepois: number; ate: number }) {
  return (
    <>
      {semPlacar > 0 && (
        <p className="small mb-2">
          {semPlacar === 1 ? '1 jogo de outra rodada está sem placar e não entra' : `${semPlacar} jogos de outras rodadas estão sem placar e não entram`} na conta.
        </p>
      )}
      {encerradosDepois > 0 && (
        <p className="small mb-2">
          {encerradosDepois === 1 ? '1 jogo já encerrado, de rodada posterior' : `${encerradosDepois} jogos já encerrados, de rodadas posteriores`} à {ate}, {encerradosDepois === 1 ? 'ficou' : 'ficaram'} fora da conta.
        </p>
      )}
    </>
  );
}

function Avisos({ dados: { jogosSemResultado, publicada } }: { dados: DadosSimulador }) {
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
    </>
  );
}
