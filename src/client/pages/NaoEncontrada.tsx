import { Link } from 'react-router';

export function NaoEncontrada() {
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
