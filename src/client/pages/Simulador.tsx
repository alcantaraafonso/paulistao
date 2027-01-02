import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router';
import { classificar } from '../../shared/classificacao/classificar.ts';
import type { LinhaClassificacao, Regulamento } from '../../shared/types/classificacao.ts';
import type { Simulador as DadosSimulador } from '../../shared/types/simulador.ts';
import { AvisoDesatualizado } from '../components/AvisoDesatualizado.tsx';
import { EstadoConsulta } from '../components/EstadoConsulta.tsx';
import { ListaJogos } from '../components/ListaJogos.tsx';
import { MataMataSimulado } from '../components/MataMataSimulado.tsx';
import { Origem } from '../components/Origem.tsx';
import { PassadorDeRodadas } from '../components/PassadorDeRodadas.tsx';
import { PlacaresSimulados } from '../components/PlacaresSimulados.tsx';
import { SalvarSimulacao } from '../components/SalvarSimulacao.tsx';
import { TabelaClassificacao } from '../components/TabelaClassificacao.tsx';
import { useConsulta } from '../consulta.ts';
import { doRegulamento, MATA_MATA_VAZIO, mataMataParaSalvar, montar, temMataMata } from '../mata-mata.ts';
import { mantemMataMataSalvo, rascunho, useRascunho } from '../rascunho.ts';
import { irPara } from '../rolagem.ts';
import { buscarSimulador } from '../services/simulador.ts';
import {
  considerada, contarFora, contarIncompletos, contarSubstituidos, dosJogos, limparRodada, limparSubstituidos, paraSalvar, resultadosAte, rodadasPreenchidas, rodadasSimulaveis, rodadaVigente, simulaveis,
  type Placares, type RodadaSimulavel,
} from '../simulacao.ts';
import { MOTIVOS, semResultados } from '../textos.ts';

const ID_RODADA = 'rodada';
const ID_MATA_MATA = 'mata-mata';
/** Sem rodada a simular, a página começa pelo mata-mata. */
const tituloInicial = ({ rodadaAbertura }: DadosSimulador) => (rodadaAbertura === null ? ID_MATA_MATA : ID_RODADA);

export function Simulador() {
  const { consulta, tentarNovamente } = useConsulta(buscarSimulador);
  const atualizou = useRef(false);
  const atualizarJogos = () => {
    atualizou.current = true;
    rascunho.esquecerFalha();
    tentarNovamente();
  };
  useEffect(() => {
    // O botão de atualizar some com a consulta: o foco vai para o primeiro título.
    if (!atualizou.current || consulta.fase !== 'pronta') return;
    atualizou.current = false;
    irPara(tituloInicial(consulta.dados));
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
  return regulamento && <Simulacao dados={dados} regulamento={regulamento} atualizarJogos={atualizarJogos} />;
}

function Simulacao({ dados, regulamento, atualizarJogos }: Props & { regulamento: Regulamento }) {
  const { conteudo, guardado } = useRascunho();
  const { rodadaAbertura: abertura, rodadaDisputada, totalRodadas, clubes, jogos, fontes } = dados;

  const placares = dosJogos(conteudo.placares, jogos);
  const mataMata = doRegulamento(conteudo.mataMata, dados.mataMata, clubes);
  const montagem = dados.mataMata && montar({ ...dados, fases: dados.mataMata, regulamento }, placares, mataMata);
  const rodadas = rodadasSimulaveis(jogos, placares);
  const escolhida = abertura === null ? totalRodadas : rodadaVigente(conteudo.rodada, rodadas, abertura);
  const substituidos = contarSubstituidos(jogos, placares);

  const ateAtual = considerada(abertura ?? totalRodadas, rodadaDisputada);
  const { oficiais } = resultadosAte(dados, {}, ateAtual);
  const atual = classificar(clubes, oficiais, regulamento);

  const comecarNova = () => {
    // O título precisa mostrar a rodada de abertura antes de receber o foco.
    flushSync(rascunho.novo);
    irPara(tituloInicial(dados));
  };
  const apagarSubstituidos = () => {
    if (!window.confirm('Apagar os seus placares dos jogos que já têm resultado oficial?')) return;
    rascunho.mudarPlacares(limparSubstituidos(placares, jogos));
    irPara(tituloInicial(dados));
  };
  const limparMataMata = () => {
    if (!window.confirm('Apagar os placares e as escolhas do mata-mata?')) return;
    rascunho.mudarMataMata(MATA_MATA_VAZIO);
    irPara(ID_MATA_MATA);
  };
  return (
    <>
      <p>
        {abertura === null
          ? 'A primeira fase terminou, e todos os jogos dela têm resultado oficial. Informe os placares do mata-mata, montado a partir deles. Nada aqui altera os dados oficiais.'
          : `Informe os placares das rodadas e veja como fica a classificação. A conta soma os resultados oficiais aos seus placares até a rodada escolhida, e nada aqui altera os dados oficiais.${montagem ? ' Com a primeira fase completa, você simula também o mata-mata.' : ''}`}
        {guardado && ` ${montagem ? 'Os placares e as escolhas' : 'Os placares'} ficam nesta aba do navegador e se perdem quando ela é fechada.`}
      </p>
      {!guardado && (
        <p className="alert alert-warning">
          O navegador não permite guardar os placares nesta aba. Eles se perdem ao recarregar a página ou ao sair do portal para entrar com o Google.
        </p>
      )}
      <div className="row">
        <div className="col-xl-5">
          <SalvarSimulacao
            dados={{ rodada: escolhida, placares: paraSalvar(placares), mataMata: mantemMataMataSalvo({ ...conteudo, placares }, !montagem) ? undefined : mataMataParaSalvar(mataMata) }}
            incompletos={contarIncompletos(jogos, placares) + (montagem?.incompletos ?? 0)}
            aoComecarNova={comecarNova} aoAtualizarJogos={atualizarJogos}
          />
        </div>
      </div>
      <Avisos dados={dados} />
      {substituidos > 0 && (
        <div className="alert alert-info">
          <p>
            {substituidos === 1 ? '1 placar da simulação deu lugar ao resultado oficial do jogo.' : `${substituidos} placares da simulação deram lugar aos resultados oficiais dos jogos.`}
          </p>
          <button type="button" className="btn btn-outline-danger" onClick={apagarSubstituidos}>{substituidos === 1 ? 'Apagar esse placar' : 'Apagar esses placares'}</button>
        </div>
      )}
      {abertura !== null && (
        <Rodada
          dados={dados} regulamento={regulamento} placares={placares} rodadas={rodadas} escolhida={escolhida}
          atual={atual} oficiaisNaAtual={oficiais.length} comMataMata={temMataMata(mataMata)}
        />
      )}
      {montagem && <MataMataSimulado id={ID_MATA_MATA} montagem={montagem} preenchido={mataMata} totalRodadas={totalRodadas} aoMudar={rascunho.mudarMataMata} aoLimpar={limparMataMata} />}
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

interface PropsDaRodada {
  dados: DadosSimulador;
  regulamento: Regulamento;
  placares: Placares;
  rodadas: RodadaSimulavel[];
  escolhida: number;
  atual: LinhaClassificacao[];
  oficiaisNaAtual: number;
  /** Há algo preenchido no mata-mata, que a limpeza de todas as rodadas também apaga. */
  comMataMata: boolean;
}

/** Os jogos da rodada escolhida e a classificação que resulta deles. */
function Rodada({ dados, regulamento, placares, rodadas, escolhida, atual, oficiaisNaAtual, comMataMata }: PropsDaRodada) {
  const { rodadaDisputada, totalRodadas, clubes, jogos } = dados;
  const preenchidas = rodadasPreenchidas(jogos, placares);
  const { completos = 0, total = 0 } = rodadas.find((r) => r.rodada === escolhida) ?? {};
  const daRodada = jogos.filter((j) => j.rodada === escolhida);
  const encerrados = daRodada.filter((j) => j.situacao === 'encerrada');

  const ate = considerada(escolhida, rodadaDisputada);
  const { oficiais, simulados } = resultadosAte(dados, placares, ate);
  const simulada = classificar(clubes, [...oficiais, ...simulados], regulamento);

  const limparTodas = () => {
    if (!window.confirm(comMataMata ? 'Apagar os placares de todas as rodadas e também os placares e as escolhas do mata-mata?' : 'Apagar os placares de todas as rodadas?')) return;
    rascunho.limpar();
    irPara(ID_RODADA);
  };
  const irParaRodada = (rodada: number) => {
    // O título e os jogos da nova rodada precisam estar na tela antes de o foco se mover.
    flushSync(() => rascunho.mudarRodada(rodada));
    irPara(ID_RODADA);
  };
  return (
    <div className="row g-4 mt-0 mb-4">
      <section className="col-xl-5">
        <h2 id={ID_RODADA} className="ancora" tabIndex={-1}>Rodada {escolhida}</h2>
        <p role="status">
          Rodada {escolhida} de {totalRodadas}: {completos} de {total} {total === 1 ? 'placar completo' : 'placares completos'}
        </p>
        <PlacaresSimulados jogos={simulaveis(daRodada)} placares={placares} aoMudar={rascunho.mudarPlacares} />
        <div className="linha-com-acao mt-3">
          <PassadorDeRodadas rodadas={rodadas} escolhida={escolhida} aoAvancar={irParaRodada} aoEscolher={rascunho.mudarRodada} />
          <button type="button" className="btn btn-outline-danger" disabled={!preenchidas.has(escolhida)} onClick={() => rascunho.mudarPlacares(limparRodada(placares, jogos, escolhida))}>
            Limpar resultados
          </button>
        </div>
        {[...preenchidas].some((r) => r !== escolhida) && (
          <button type="button" className="btn btn-outline-danger w-100 mt-2" onClick={limparTodas}>
            Limpar todas as rodadas
          </button>
        )}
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
          <h2>Classificação simulada</h2>
          <p className="mb-2">
            <strong>Até a rodada {ate}.</strong> {descreverSimulada(simulada, simulados.length, oficiais.length - oficiaisNaAtual)}
          </p>
          <ForaDaConta {...contarFora(jogos, placares, escolhida, ate)} ate={ate} />
          <TabelaClassificacao
            titulo="Classificação simulada" linhas={simulada} clubes={clubes} zonas={regulamento.zonas} avisarEmpates={temJogo(simulada)} atual={atual}
          />
          <p className="small text-body-secondary mb-0">
            O simulador recebe só placares, sem cartões. Por isso, empates que dependam de cartões ou de sorteio continuam pendentes.
            {dados.mataMata && ' No mata-mata, você escolhe a ordem dos que interferem nos confrontos.'}
          </p>
        </section>
      </div>
    </div>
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

function Avisos({ dados: { jogosSemResultado, publicada, mataMata } }: { dados: DadosSimulador }) {
  return (
    <>
      <AvisoDesatualizado jogosSemResultado={jogosSemResultado} />
      {publicada?.aviso === 'diverge' && (
        <p className="alert alert-warning">
          A tabela publicada pela FPF para a rodada {publicada.rodada} difere do cálculo pelos resultados. A simulação parte do cálculo e não desconta pontos
          perdidos por punição.{mataMata && ' Por isso, os confrontos do mata-mata também podem ser outros.'} <Link to="/classificacao">Ver a classificação</Link>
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
