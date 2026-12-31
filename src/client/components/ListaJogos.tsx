import type { Clube, Jogo } from '../../shared/types/comum.ts';
import { formatarInicio } from '../formatacao.ts';
import { Escudo } from './Escudo.tsx';

const SITUACOES: Record<Jogo['situacao'], string> = {
  agendada: 'Agendado',
  em_andamento: 'Em andamento',
  encerrada: 'Encerrado',
  adiada: 'Adiado',
};

export function ListaJogos({ jogos, mostrarFase = false }: { jogos: Jogo[]; mostrarFase?: boolean }) {
  return (
    <ul className="list-group">
      {jogos.map((jogo) => (
        <li key={jogo.id} className="list-group-item py-3">
          <div className="d-flex flex-wrap column-gap-3 small text-body-secondary">
            <span>{formatarInicio(jogo.data, jogo.inicioUtc)}</span>
            <span>{mostrarFase ? `${jogo.fase}, rodada ${jogo.rodada}` : `Rodada ${jogo.rodada}`}</span>
            <strong className="text-body">{SITUACOES[jogo.situacao]}</strong>
          </div>
          <div className="confronto my-1">
            <Time clube={jogo.mandante} />
            <span className="placar">
              {jogo.golsMandante} × {jogo.golsVisitante}
            </span>
            <Time clube={jogo.visitante} />
          </div>
          {jogo.estadio && <div className="small text-body-secondary">{jogo.estadio}</div>}
        </li>
      ))}
    </ul>
  );
}

function Time({ clube }: { clube: Clube }) {
  return (
    <span className="time">
      <Escudo clube={clube} />
      <span>{clube.nome}</span>
    </span>
  );
}
