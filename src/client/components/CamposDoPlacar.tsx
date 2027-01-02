import { useId, useState, type ReactNode } from 'react';
import type { Clube } from '../../shared/types/comum.ts';
import { aceitaGols, incompleto, type Placar } from '../simulacao.ts';
import { Time } from './Time.tsx';

interface Props {
  /** Como o jogo é identificado para quem usa leitor de tela. */
  rotulo: string;
  mandante: Clube;
  visitante: Clube;
  placar: Placar;
  aoMudar: (placar: Placar) => void;
  /** O que aparece acima dos clubes. */
  children?: ReactNode;
}

/** Um jogo com um campo de gols para cada clube. */
export function CamposDoPlacar({ rotulo, mandante, visitante, placar, aoMudar, children }: Props) {
  const idDoAviso = useId();
  const faltaUm = incompleto(placar);
  // Com o foco no jogo, a pessoa ainda pode estar indo de um campo ao outro.
  const [emFoco, setEmFoco] = useState(false);
  const campo = (lado: 'mandante' | 'visitante', nome: string) => {
    const pendente = faltaUm && !emFoco && placar[lado] === '';
    return (
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        className={`form-control d-inline-block gols${pendente ? ' is-invalid' : ''}`}
        aria-label={`Gols: ${nome}`}
        aria-invalid={pendente}
        aria-describedby={faltaUm ? idDoAviso : undefined}
        value={placar[lado]}
        onChange={(e) => { if (aceitaGols(e.target.value)) aoMudar({ mandante: placar.mandante, visitante: placar.visitante, [lado]: e.target.value }); }}
      />
    );
  };
  return (
    <div
      role="group"
      aria-label={rotulo}
      onFocus={() => setEmFoco(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setEmFoco(false); }}
    >
      {children}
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
