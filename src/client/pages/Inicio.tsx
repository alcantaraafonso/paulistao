import { useEffect, useState } from 'react';
import type { Status, Totais } from '../../shared/types/status.ts';
import { buscarStatus } from '../services/status.ts';

type Consulta = { fase: 'carregando' } | { fase: 'erro' } | { fase: 'pronta'; status: Status };

const ROTULOS: Record<keyof Totais, string> = {
  clubes: 'Clubes',
  jogadores: 'Jogadores',
  jogos: 'Jogos',
  rodadas: 'Rodadas',
  clubesNoRanking: 'Clubes no ranking',
};

/** Página provisória: confirma a comunicação com a API até a Landing Page existir. */
export function Inicio() {
  const [consulta, setConsulta] = useState<Consulta>({ fase: 'carregando' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controle = new AbortController();
    buscarStatus(controle.signal).then(
      (status) => setConsulta({ fase: 'pronta', status }),
      () => { if (!controle.signal.aborted) setConsulta({ fase: 'erro' }); },
    );
    return () => controle.abort();
  }, [tentativa]);

  const tentarNovamente = () => {
    setConsulta({ fase: 'carregando' });
    setTentativa((n) => n + 1);
  };

  return (
    <>
      <h1>Portal Paulistão 2027</h1>
      <p className="lead">As páginas do portal ainda estão em construção.</p>
      {consulta.fase === 'carregando' && <p role="status">Consultando a API…</p>}
      {consulta.fase === 'erro' && (
        <div className="alert alert-danger" role="alert">
          <p>Não foi possível consultar a API.</p>
          <button type="button" className="btn btn-danger" onClick={tentarNovamente}>
            Tentar novamente
          </button>
        </div>
      )}
      {consulta.fase === 'pronta' && <Resultado totais={consulta.status.totais} />}
    </>
  );
}

function Resultado({ totais }: { totais: Totais }) {
  const vazio = Object.values(totais).every((n) => n === 0);
  return (
    <>
      <p role="status">A API está disponível.</p>
      {vazio ? (
        <div className="alert alert-warning">
          Os dados iniciais ainda não foram carregados. Execute <code>npm run db:seed</code> e recarregue a página.
        </div>
      ) : (
        <dl className="row row-cols-2 row-cols-md-5 g-3">
          {(Object.keys(ROTULOS) as (keyof Totais)[]).map((chave) => (
            <div className="col" key={chave}>
              <div className="border rounded p-3 h-100">
                <dt className="fw-normal text-body-secondary">{ROTULOS[chave]}</dt>
                <dd className="fs-2 fw-semibold mb-0">{totais[chave].toLocaleString('pt-BR')}</dd>
              </div>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}
