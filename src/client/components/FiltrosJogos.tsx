import { useId } from 'react';
import { SEM_FILTROS, type Filtros, type Opcoes } from '../filtros-jogos.ts';
import { formatarDia } from '../formatacao.ts';

interface Props {
  filtros: Filtros;
  opcoes: Opcoes;
  aoMudar: (filtros: Filtros) => void;
}

export function FiltrosJogos({ filtros, opcoes: { fases, rodadas, clubes, dias }, aoMudar }: Props) {
  const mudar = (campo: keyof Filtros) => (valor: string) => aoMudar({ ...filtros, [campo]: valor });
  return (
    <div className="row g-2 align-items-end mb-3" role="group" aria-label="Filtros">
      <Lista rotulo="Fase" todos="Todas" valor={filtros.fase} opcoes={fases.map((f) => [f, f])} aoMudar={mudar('fase')} />
      <Lista rotulo="Rodada" todos="Todas" valor={filtros.rodada} opcoes={rodadas.map((r) => [r, `Rodada ${r}`])} aoMudar={mudar('rodada')} />
      <Lista rotulo="Clube" todos="Todos" valor={filtros.clube} opcoes={clubes.map((c) => [c.id, c.nome])} aoMudar={mudar('clube')} />
      <Lista rotulo="Data" todos="Todas" valor={filtros.data} opcoes={dias.map((d) => [d, formatarDia(d)])} aoMudar={mudar('data')} />
      <div className="col-12 col-lg-auto">
        <button type="button" className="btn btn-outline-dark" onClick={() => aoMudar(SEM_FILTROS)}>
          Limpar filtros
        </button>
      </div>
    </div>
  );
}

interface PropsDaLista {
  rotulo: string;
  /** Texto da opção sem filtro. */
  todos: string;
  valor: string;
  opcoes: [valor: string, texto: string][];
  aoMudar: (valor: string) => void;
}

function Lista({ rotulo, todos, valor, opcoes, aoMudar }: PropsDaLista) {
  const id = useId();
  return (
    <div className="col-6 col-lg">
      <label className="form-label small mb-1" htmlFor={id}>
        {rotulo}
      </label>
      <select id={id} className="form-select" value={valor} onChange={(e) => aoMudar(e.target.value)}>
        <option value="">{todos}</option>
        {opcoes.map(([v, texto]) => (
          <option key={v} value={v}>
            {texto}
          </option>
        ))}
      </select>
    </div>
  );
}
