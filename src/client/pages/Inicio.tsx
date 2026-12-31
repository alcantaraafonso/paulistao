import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import type { Inicio as DadosInicio, Resumo } from '../../shared/types/inicio.ts';
import { BarChart } from '../components/BarChart.tsx';
import { ListaJogos } from '../components/ListaJogos.tsx';
import { formatarDia } from '../formatacao.ts';
import { buscarInicio } from '../services/inicio.ts';

type Consulta = { fase: 'carregando' } | { fase: 'erro' } | { fase: 'pronta'; dados: DadosInicio };

export function Inicio() {
  const [consulta, setConsulta] = useState<Consulta>({ fase: 'carregando' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controle = new AbortController();
    buscarInicio(controle.signal).then(
      (dados) => setConsulta({ fase: 'pronta', dados }),
      () => { if (!controle.signal.aborted) setConsulta({ fase: 'erro' }); },
    );
    return () => controle.abort();
  }, [tentativa]);

  const tentarNovamente = () => {
    setConsulta({ fase: 'carregando' });
    setTentativa((n) => n + 1);
  };

  const dados = consulta.fase === 'pronta' ? consulta.dados : null;
  return (
    <>
      <Hero resumo={dados?.resumo ?? null} jogosSemResultado={dados?.jogosSemResultado ?? 0} />
      {consulta.fase === 'carregando' && <p role="status">Carregando os dados do campeonato…</p>}
      {consulta.fase === 'erro' && (
        <div className="alert alert-danger" role="alert">
          <p>Não foi possível carregar os dados do campeonato.</p>
          <button type="button" className="btn btn-primary" onClick={tentarNovamente}>
            Tentar novamente
          </button>
        </div>
      )}
      {dados && <Conteudo dados={dados} />}
    </>
  );
}

function Hero({ resumo, jogosSemResultado }: { resumo: Resumo | null; jogosSemResultado: number }) {
  const [semMarca, setSemMarca] = useState(false);
  return (
    <section className="hero mb-4">
      <div className="row g-4 align-items-center">
        <div className={semMarca ? 'col-12' : 'col-lg-7'}>
          <h1>Campeonato Paulista 2027</h1>
          {resumo && <Andamento resumo={resumo} jogosSemResultado={jogosSemResultado} />}
        </div>
        {!semMarca && (
          <div className="col-lg-5 order-first order-lg-last">
            <img className="img-fluid" src="/marca-paulistao-2027.png" width={872} height={103} alt="" onError={() => setSemMarca(true)} />
          </div>
        )}
      </div>
    </section>
  );
}

function Andamento({ resumo, jogosSemResultado: pendentes }: { resumo: Resumo; jogosSemResultado: number }) {
  return (
    <>
      <p className="hero-rodada">
        {resumo.fase}, rodada {resumo.rodada}
      </p>
      {pendentes > 0 && (
        <p className="alert alert-warning" role="note">
          <strong>Os dados podem estar desatualizados.</strong>{' '}
          {pendentes === 1 ? '1 jogo com data passada está sem resultado.' : `${pendentes} jogos com data passada estão sem resultado.`}
        </p>
      )}
      <dl className="numeros">
        <Numero rotulo="Jogos encerrados" valor={`${resumo.jogosEncerrados} de ${resumo.totalJogos}`} />
        <Numero rotulo="Gols" valor={resumo.gols} />
        <Numero rotulo="Clubes" valor={resumo.clubes} />
        <Numero rotulo="Adiados" valor={resumo.adiados} />
      </dl>
    </>
  );
}

function Numero({ rotulo, valor }: { rotulo: string; valor: string | number }) {
  return (
    <div>
      <dt>{rotulo}</dt>
      <dd>{valor}</dd>
    </div>
  );
}

function Conteudo({ dados: { resumo, jogos, ranking } }: { dados: DadosInicio }) {
  const semDados = !resumo && !ranking.itens.length;
  return (
    <>
      {semDados && <p className="alert alert-warning">Os dados do campeonato ainda não foram carregados.</p>}
      <div className="row g-4">
        {!semDados && (
          <div className="col-lg-7">
            <Jogos jogos={jogos} />
          </div>
        )}
        <div className={semDados ? 'col-12' : 'col-lg-5'}>
          {!semDados && <Ranking ranking={ranking} />}
          <ChamadaSimulador />
        </div>
      </div>
    </>
  );
}

function Jogos({ jogos: { tipo, itens, origem, coletadoEm } }: { jogos: DadosInicio['jogos'] }) {
  return (
    <section>
      <h2>{tipo === 'ultimos' && itens.length ? 'Últimos resultados' : 'Próximos jogos'}</h2>
      {itens.length ? <ListaJogos jogos={itens} /> : <p className="vazio">Não há jogos para exibir.</p>}
      {itens.length > 0 && origem && (
        <p className="small text-body-secondary mt-2">
          Fonte: {origem}
          {coletadoEm && `. Coleta em ${formatarDia(coletadoEm)}`}.
        </p>
      )}
    </section>
  );
}

function Ranking({ ranking: { itens, semPontuacao, origem, dataReferencia } }: { ranking: DadosInicio['ranking'] }) {
  const rotulos = useMemo(() => itens.map((i) => i.clube.nome), [itens]);
  const valores = useMemo(() => itens.map((i) => i.pontos), [itens]);
  return (
    <section className="mb-4">
      <h2>Ranking FPF</h2>
      {itens.length ? (
        <>
          <div className="card card-body">
            <BarChart titulo="Pontuação dos principais clubes no ranking" rotulos={rotulos} valores={valores} />
          </div>
          {semPontuacao.length > 0 && <p className="small mt-2 mb-0">{semPontuacao.join(', ')}: sem pontuação informada.</p>}
          <p className="small text-body-secondary mt-2">
            {origem && `Pontuação: ${origem}`}
            {origem && dataReferencia && `, com referência em ${formatarDia(dataReferencia)}`}
            {origem && '. '}A FPF não publica um ranking próprio.
          </p>
          <Link to="/ranking">Ver ranking completo</Link>
        </>
      ) : (
        <p className="vazio">O ranking não está disponível.</p>
      )}
    </section>
  );
}

function ChamadaSimulador() {
  return (
    <section className="card card-body chamada">
      <h2>E se o seu time vencer?</h2>
      <p>No simulador, você informa os placares da próxima rodada e vê como fica a classificação.</p>
      <Link to="/simulador" className="btn btn-primary align-self-start">
        Abrir o simulador
      </Link>
    </section>
  );
}
