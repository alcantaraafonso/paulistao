import { Link } from 'react-router';
import { useTitulo } from '../titulo.ts';

export function NaoEncontrada() {
  useTitulo('Página não encontrada');
  return (
    <>
      <h1>Página não encontrada</h1>
      <p>O endereço informado não existe no portal.</p>
      <Link to="/" className="btn btn-primary">
        Ir para o início
      </Link>
    </>
  );
}
