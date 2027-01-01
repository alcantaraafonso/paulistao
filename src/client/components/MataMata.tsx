import type { Jogos } from '../../shared/types/jogos.ts';
import { Origem } from './Origem.tsx';

/** Confrontos previstos no regulamento para as fases que ainda não têm todos os jogos na tabela. */
export function MataMata({ id, mataMata: { fases, fonte } }: { id: string; mataMata: Jogos['mataMata'] }) {
  return (
    <section className="mb-4">
      <h2 id={id} className="ancora" tabIndex={-1}>
        Mata-mata
      </h2>
      <p>Clubes, datas e horários serão definidos ao longo do campeonato. Os confrontos já definidos aparecem na lista de jogos.</p>
      <div className="row row-cols-1 row-cols-lg-3 g-3 mb-2">
        {fases.map(({ fase, confrontos, regras }) => (
          <div key={fase} className="col">
            <div className="card card-body h-100">
              <h3 className="h5">{fase}</h3>
              <ul className="list-unstyled">
                {confrontos.map(({ nome, participantes }) => (
                  <li key={participantes.join()} className="mb-2">
                    {nome && <span className="d-block small text-body-secondary">{nome}</span>}
                    {/* Sem nome de grupo, os participantes são descritos por extenso: o x separa as duas linhas. */}
                    {participantes[0]} <strong className={nome ? undefined : 'd-block'}>x</strong> {participantes[1]}
                  </li>
                ))}
              </ul>
              <ul className="small text-body-secondary ps-3 mb-0 mt-auto">
                {regras.map((regra) => <li key={regra}>{regra}</li>)}
              </ul>
            </div>
          </div>
        ))}
      </div>
      <Origem nome="Regras" fonte={fonte} />
    </section>
  );
}
