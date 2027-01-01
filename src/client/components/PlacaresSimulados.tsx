import type { Jogo } from '../../shared/types/comum.ts';
import { formatarInicio } from '../formatacao.ts';
import { aceitaGols, incompleto, placarDe, type Placar, type Placares } from '../simulacao.ts';
import { SITUACOES } from '../textos.ts';
import { Time } from './Time.tsx';

interface Props {
  jogos: Jogo[];
  placares: Placares;
  aoMudar: (placares: Placares) => void;
}

/** Jogos da rodada com um campo de gols para cada clube. */
export function PlacaresSimulados({ jogos, placares, aoMudar }: Props) {
  return (
    <ul className="list-group placares">
      {jogos.map((jogo) => (
        <li key={jogo.id} className="list-group-item py-3">
          <CamposDoJogo jogo={jogo} placar={placarDe(placares, jogo.id)} aoMudar={(placar) => aoMudar({ ...placares, [jogo.id]: placar })} />
        </li>
      ))}
    </ul>
  );
}

function CamposDoJogo({ jogo: { id, data, inicioUtc, situacao, mandante, visitante }, placar, aoMudar }: { jogo: Jogo; placar: Placar; aoMudar: (placar: Placar) => void }) {
  const idDoAviso = `aviso-${id}`;
  const faltaUm = incompleto(placar);
  const campo = (lado: keyof Placar, nome: string) => (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      className="form-control d-inline-block gols"
      aria-label={`Gols: ${nome}`}
      aria-describedby={faltaUm ? idDoAviso : undefined}
      value={placar[lado]}
      onChange={(e) => { if (aceitaGols(e.target.value)) aoMudar({ ...placar, [lado]: e.target.value }); }}
    />
  );
  return (
    <div role="group" aria-label={`${mandante.nome} x ${visitante.nome}`}>
      <div className="d-flex flex-wrap column-gap-3 small text-body-secondary">
        <span>{formatarInicio(data, inicioUtc)}</span>
        <strong className="text-body">{SITUACOES[situacao]}</strong>
      </div>
      <div className="confronto my-1">
        <Time clube={mandante} />
        <span className="placar">
          {campo('mandante', mandante.nome)} × {campo('visitante', visitante.nome)}
        </span>
        <Time clube={visitante} />
      </div>
      {faltaUm && <div id={idDoAviso} className="small text-center">Falta um dos placares: este jogo ainda não entra na conta.</div>}
    </div>
  );
}
