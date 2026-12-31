import { useCallback, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import type { InformacoesClube, Integrante, PaginaClube } from '../../shared/types/clubes.ts';
import { Escudo } from '../components/Escudo.tsx';
import { EstadoConsulta } from '../components/EstadoConsulta.tsx';
import { Origem } from '../components/Origem.tsx';
import { TabelaElenco } from '../components/TabelaElenco.tsx';
import { useConsulta } from '../consulta.ts';
import { agruparComissao, soTecnico } from '../elenco.ts';
import { buscarClube } from '../services/clubes.ts';
import { useTitulo } from '../titulo.ts';

/** Remontada a cada clube, para não mostrar os dados do anterior. */
export function Clube() {
  const { id = '' } = useParams();
  return <Pagina key={id} id={id} />;
}

function Pagina({ id }: { id: string }) {
  const { consulta, tentarNovamente } = useConsulta(useCallback((signal: AbortSignal) => buscarClube(id, signal), [id]));
  const pronta = consulta.fase === 'pronta';
  useTitulo(pronta ? (consulta.dados?.clube.nome ?? 'Clube não encontrado') : null);
  return (
    <>
      {!pronta && <h1>Clubes</h1>}
      <EstadoConsulta consulta={consulta} carregando="Carregando o clube…" erro="Não foi possível carregar o clube." tentarNovamente={tentarNovamente} />
      {pronta && (consulta.dados ? <Conteudo dados={consulta.dados} /> : <NaoEncontrado />)}
    </>
  );
}

function NaoEncontrado() {
  return (
    <>
      <h1>Clube não encontrado</h1>
      <p>Este clube não foi encontrado entre os participantes carregados no portal.</p>
      <Link to="/clubes" className="btn btn-primary">
        Ver todos os clubes
      </Link>
    </>
  );
}

function Conteudo({ dados: { clube, jogadores, comissao, fontes } }: { dados: PaginaClube }) {
  return (
    <>
      <h1 className="d-flex align-items-center gap-3">
        <Escudo clube={clube} />
        {clube.nome}
      </h1>
      <Informacoes clube={clube} />
      <p className="d-flex flex-wrap gap-3 mb-5">
        <Link to={`/jogos?clube=${clube.id}`} className="btn btn-primary">
          Ver jogos do clube
        </Link>
        <Link to="/clubes" className="align-self-center">
          Todos os clubes
        </Link>
      </p>
      <section className="mb-5">
        <h2>Elenco</h2>
        {jogadores.length ? <TabelaElenco titulo={`Elenco: ${clube.nome}`} jogadores={jogadores} /> : <p className="vazio">O elenco não está disponível na fonte.</p>}
      </section>
      <section className="mb-5">
        <h2>Comissão técnica</h2>
        {comissao.length ? <Comissao comissao={comissao} /> : <p className="vazio">A comissão técnica não está disponível na fonte.</p>}
      </section>
      {(jogadores.length > 0 || comissao.length > 0) && <p className="small mb-2">O elenco e a comissão técnica podem ter mudado desde a coleta.</p>}
      <Origem nome="Informações do clube" fonte={fontes.clubes} />
      <Origem nome="Elenco" fonte={fontes.jogadores} />
      <Origem nome="Comissão técnica" fonte={fontes.comissao} />
    </>
  );
}

function Informacoes({ clube: { nomeOficial, cidade, fundacao, site } }: { clube: InformacoesClube }) {
  const itens: [string, ReactNode][] = [
    ['Nome no regulamento', nomeOficial],
    ['Cidade', cidade],
    ['Fundação', fundacao],
    ['Site oficial', site && <a href={site}>{new URL(site).hostname.replace(/^www\./, '')}</a>],
  ];
  return (
    <dl className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 mb-3">
      {itens.map(([rotulo, valor]) => (
        <div key={rotulo} className="col mb-2">
          <dt className="small text-body-secondary">{rotulo}</dt>
          <dd className="mb-0">{valor ?? <span className="text-body-secondary">não disponível na fonte</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

function Comissao({ comissao }: { comissao: Integrante[] }) {
  return (
    <>
      <dl className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 mb-0">
        {agruparComissao(comissao).map(({ nome, itens }) => (
          <div key={nome} className="col mb-3">
            <dt>{nome}</dt>
            {itens.map((i) => <dd key={i.nome} className="mb-0">{i.nome}</dd>)}
          </div>
        ))}
      </dl>
      {soTecnico(comissao) && <p className="small text-body-secondary mb-0">Só o técnico está confirmado nas fontes.</p>}
    </>
  );
}
