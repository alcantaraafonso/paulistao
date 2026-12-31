import { Link } from 'react-router';

export function EmConstrucao({ titulo }: { titulo: string }) {
  return (
    <>
      <h1>{titulo}</h1>
      <p>Esta área do portal está em construção.</p>
      <Link to="/" className="btn btn-primary">
        Ir para o início
      </Link>
    </>
  );
}
