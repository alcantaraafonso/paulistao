import { Link } from 'react-router';
import type { Conta } from '../../shared/types/conta.ts';
import { LOGIN_INDISPONIVEL } from '../textos.ts';

interface Props extends Pick<Conta, 'formas'> {
  motivo: string;
  /** Página a que o visitante volta depois de entrar. */
  voltar: string;
}

/** Ocupa o lugar de uma página que exige sessão. */
export function PedirEntrada({ formas, motivo, voltar }: Props) {
  if (!formas.google && !formas.email) return <p>{LOGIN_INDISPONIVEL}</p>;
  return (
    <>
      <p>{motivo}</p>
      <Link to={`/entrar?voltar=${encodeURIComponent(voltar)}`} className="btn btn-primary">Entrar</Link>
    </>
  );
}
