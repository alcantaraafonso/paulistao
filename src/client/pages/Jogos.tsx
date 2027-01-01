import { useSearchParams } from 'react-router';
import type { Jogos as DadosJogos } from '../../shared/types/jogos.ts';
import { AvisoDesatualizado } from '../components/AvisoDesatualizado.tsx';
import { EstadoConsulta } from '../components/EstadoConsulta.tsx';
import { FiltrosJogos } from '../components/FiltrosJogos.tsx';
import { ListaJogos } from '../components/ListaJogos.tsx';
import { MataMata } from '../components/MataMata.tsx';
import { Origem } from '../components/Origem.tsx';
import { useConsulta } from '../consulta.ts';
import { agruparPorDia, escreverFiltros, filtrar, grupoDosProximos, lerFiltros, listarOpcoes, type GrupoDeJogos } from '../filtros-jogos.ts';
import { formatarDiaDaSemana } from '../formatacao.ts';
import { buscarJogos } from '../services/jogos.ts';

const ID_MATA_MATA = 'mata-mata';

export function Jogos() {
  const { consulta, tentarNovamente } = useConsulta(buscarJogos);
  return (
    <>
      <h1>Jogos</h1>
      <EstadoConsulta consulta={consulta} carregando="Carregando os jogos…" erro="Não foi possível carregar os jogos." tentarNovamente={tentarNovamente} />
      {consulta.fase === 'pronta' && <Conteudo dados={consulta.dados} />}
    </>
  );
}

function Conteudo({ dados: { fases, jogos, proximos, jogosSemResultado, fonte, mataMata } }: { dados: DadosJogos }) {
  const [parametros, setParametros] = useSearchParams();
  if (!jogos.length) return <p className="alert alert-warning">A tabela de jogos ainda não foi carregada.</p>;

  const ler = (origem: URLSearchParams) => lerFiltros(origem, jogos, fases);
  const filtros = ler(parametros);
  const encontrados = filtrar(jogos, filtros);
  const grupos = agruparPorDia(encontrados);
  const destino = grupoDosProximos(grupos, proximos);
  const semEstadio = jogos.filter((j) => !j.estadio).length;
  return (
    <>
      <AvisoDesatualizado jogosSemResultado={jogosSemResultado} />
      <FiltrosJogos
        filtros={filtros}
        opcoes={listarOpcoes(jogos, fases, filtros.fase)}
        // Lê de novo o que vai gravar: trocar a fase pode invalidar a rodada escolhida.
        aoMudar={(novos) => setParametros(escreverFiltros(ler(escreverFiltros(novos))), { replace: true })}
      />
      <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
        <p className="mb-0" role="status">
          {encontrados.length === 1 ? '1 jogo' : `${encontrados.length} jogos`}
        </p>
        {destino && (
          <button type="button" className="btn btn-primary" onClick={() => irPara(idDoGrupo(destino))}>
            Ir para os próximos jogos
          </button>
        )}
        {mataMata.fases.length > 0 && (
          <button type="button" className="btn btn-outline-dark" onClick={() => irPara(ID_MATA_MATA)}>
            Ver mata-mata
          </button>
        )}
      </div>
      {!grupos.length && <p className="vazio">Nenhum jogo corresponde aos filtros.</p>}
      {grupos.map((grupo) => (
        <section key={idDoGrupo(grupo)} className="mb-4">
          <h2 id={idDoGrupo(grupo)} className="dia" tabIndex={-1}>
            {grupo.dia ? formatarDiaDaSemana(grupo.dia) : 'Data a definir'}
          </h2>
          <ListaJogos jogos={grupo.jogos} mostrarFase />
        </section>
      ))}
      {mataMata.fases.length > 0 && <MataMata id={ID_MATA_MATA} mataMata={mataMata} />}
      {semEstadio > 0 && (
        <p className="small text-body-secondary mb-1">
          {semEstadio} dos {jogos.length} jogos {semEstadio === 1 ? 'está' : 'estão'} sem estádio informado na fonte.
        </p>
      )}
      <Origem nome="Jogos" fonte={fonte} />
    </>
  );
}

const idDoGrupo = ({ dia }: GrupoDeJogos) => `dia-${dia ?? 'a-definir'}`;

/** Leva a um título da página e move o foco para ele. */
function irPara(id: string) {
  const titulo = document.getElementById(id);
  titulo?.focus({ preventScroll: true });
  titulo?.scrollIntoView();
}
