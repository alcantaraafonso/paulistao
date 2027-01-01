import { Link, useLocation } from 'react-router';
import { useConta } from '../conta.tsx';

/** "Entrar" ou "Minha conta", no cabeçalho. Não aparece enquanto carrega nem quando o portal não tem login. */
export function AcessoConta() {
  const { consulta } = useConta();
  const { pathname, search } = useLocation();
  if (consulta.fase === 'carregando') return null;
  const conta = consulta.fase === 'pronta' ? consulta.dados : null;
  if (conta?.usuario) return <Link to="/conta" aria-current={pathname === '/conta' ? 'page' : undefined}>Minha conta</Link>;
  if (conta && !conta.formas.google && !conta.formas.email) return null;
  // Na própria página de entrada, mantém a origem que ela já conhece.
  const naEntrada = pathname === '/entrar';
  return (
    <Link to={naEntrada ? pathname + search : `/entrar?${new URLSearchParams({ voltar: pathname + search })}`} aria-current={naEntrada ? 'page' : undefined}>
      Entrar
    </Link>
  );
}
