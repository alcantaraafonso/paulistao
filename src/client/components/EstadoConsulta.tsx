import type { Consulta } from '../consulta.ts';

interface Props {
  consulta: Consulta<unknown>;
  carregando: string;
  erro: string;
  tentarNovamente: () => void;
}

/** Mensagens de carregamento e de falha. Não mostra nada quando os dados estão prontos. */
export function EstadoConsulta({ consulta: { fase }, carregando, erro, tentarNovamente }: Props) {
  if (fase === 'carregando') return <p role="status">{carregando}</p>;
  if (fase === 'pronta') return null;
  return (
    <div className="alert alert-danger" role="alert">
      <p>{erro}</p>
      <button type="button" className="btn btn-primary" onClick={tentarNovamente}>
        Tentar novamente
      </button>
    </div>
  );
}
