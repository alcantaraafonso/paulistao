import type { Jogo } from '../../shared/types/comum.ts';
import { formatarInicio } from '../formatacao.ts';
import { placarDe, type Placares } from '../simulacao.ts';
import { SITUACOES } from '../textos.ts';
import { CamposDoPlacar } from './CamposDoPlacar.tsx';

interface Props {
  jogos: Jogo[];
  placares: Placares;
  aoMudar: (placares: Placares) => void;
}

/** Jogos da rodada com um campo de gols para cada clube. */
export function PlacaresSimulados({ jogos, placares, aoMudar }: Props) {
  return (
    <ul className="list-group placares">
      {jogos.map(({ id, data, inicioUtc, situacao, mandante, visitante }) => (
        <li key={id} className="list-group-item py-3">
          <CamposDoPlacar
            rotulo={`${mandante.nome} x ${visitante.nome}`} mandante={mandante} visitante={visitante}
            placar={placarDe(placares, id)} aoMudar={(placar) => aoMudar({ ...placares, [id]: placar })}
          >
            <div className="d-flex flex-wrap column-gap-3 small text-body-secondary">
              <span>{formatarInicio(data, inicioUtc)}</span>
              <strong className="text-body">{SITUACOES[situacao]}</strong>
            </div>
          </CamposDoPlacar>
        </li>
      ))}
    </ul>
  );
}
