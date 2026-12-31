import { Link } from 'react-router';
import type { Clubes as DadosClubes } from '../../shared/types/clubes.ts';
import { Escudo } from '../components/Escudo.tsx';
import { EstadoConsulta } from '../components/EstadoConsulta.tsx';
import { Origem } from '../components/Origem.tsx';
import { useConsulta } from '../consulta.ts';
import { buscarClubes } from '../services/clubes.ts';

export function Clubes() {
  const { consulta, tentarNovamente } = useConsulta(buscarClubes);
  return (
    <>
      <h1>Clubes</h1>
      <EstadoConsulta consulta={consulta} carregando="Carregando os clubes…" erro="Não foi possível carregar os clubes." tentarNovamente={tentarNovamente} />
      {consulta.fase === 'pronta' && <Conteudo dados={consulta.dados} />}
    </>
  );
}

function Conteudo({ dados: { clubes, fonte } }: { dados: DadosClubes }) {
  if (!clubes.length) return <p className="alert alert-warning">A lista de clubes ainda não foi carregada.</p>;
  return (
    <>
      <p>Os {clubes.length} participantes do Paulistão 2027.</p>
      <ul className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3 list-unstyled">
        {clubes.map((clube) => (
          <li key={clube.id} className="col">
            <Link to={`/clubes/${clube.id}`} className="card card-body h-100 flex-row align-items-center gap-3 text-decoration-none">
              <Escudo clube={clube} />
              <span>
                <strong className="d-block">{clube.nome}</strong>
                {clube.cidade && <span className="small text-body-secondary">{clube.cidade}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Origem nome="Clubes" fonte={fonte} />
    </>
  );
}
