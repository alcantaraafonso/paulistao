import { Link, Navigate, useSearchParams } from 'react-router';
import { resolverRetorno } from '../../shared/retorno.ts';
import type { Conta, ErroDeEntrada } from '../../shared/types/conta.ts';
import { BotaoGoogle } from '../components/BotaoGoogle.tsx';
import { EntradaPorEmail } from '../components/EntradaPorEmail.tsx';
import { EstadoConsulta } from '../components/EstadoConsulta.tsx';
import { useConta } from '../conta.tsx';
import { LOGIN_INDISPONIVEL } from '../textos.ts';
import { useTitulo } from '../titulo.ts';

export function Entrar() {
  useTitulo('Entrar');
  const { consulta, tentarNovamente } = useConta();
  return (
    <>
      <h1>Entrar</h1>
      <EstadoConsulta consulta={consulta} carregando="Carregando as formas de entrada…" erro="Não foi possível carregar as formas de entrada." tentarNovamente={tentarNovamente} />
      {consulta.fase === 'pronta' && <Conteudo conta={consulta.dados} />}
    </>
  );
}

function Conteudo({ conta: { usuario, formas, codigoPendente } }: { conta: Conta }) {
  const [parametros] = useSearchParams();
  const voltar = resolverRetorno(parametros.get('voltar'), window.location.origin);
  const erro = parametros.get('erro');
  // É também por aqui que termina a entrada com o código.
  if (usuario) return <Navigate to={voltar} replace />;
  if (!formas.google && !formas.email) return <p className="alert alert-warning">{LOGIN_INDISPONIVEL}</p>;
  return (
    <div className="entrada">
      <p>A entrada é opcional: consultar o portal e simular não exigem conta.</p>
      {erro !== null && <p className="alert alert-warning" role="alert">{descreverErro(erro, formas.email)}</p>}
      {formas.google && <BotaoGoogle voltar={voltar} />}
      {formas.google && formas.email && <p className="ou">ou com um código por e-mail</p>}
      {formas.email && <EntradaPorEmail pendente={codigoPendente} />}
      <p className="small text-body-secondary mt-4 mb-0">
        A conta guarda o seu e-mail{formas.google && ', o identificador da sua conta Google, se você a usar,'} e as simulações que você salvar. Ela é criada no primeiro acesso.{' '}
        <Link to="/privacidade">Ver a página de privacidade</Link>
      </p>
    </div>
  );
}

const ERROS: Record<Exclude<ErroDeEntrada, 'sem-garantia'>, string> = {
  cancelado: 'A entrada com o Google não foi concluída. Você pode tentar de novo.',
  falhou: 'Não foi possível entrar com o Google. Tente de novo em alguns instantes.',
  'outra-conta': 'O e-mail desta conta Google já está ligado a outra conta Google no portal. Entre com a conta Google usada antes.',
};

function descreverErro(erro: string, temCodigo: boolean): string {
  if (erro === 'sem-garantia') {
    return `O Google não garante que o e-mail desta conta é seu, porque ele é de outro provedor. ${temCodigo ? 'Entre com o código por e-mail.' : 'Use uma conta do Gmail.'}`;
  }
  return erro === 'cancelado' || erro === 'outra-conta' ? ERROS[erro] : ERROS.falhou;
}
