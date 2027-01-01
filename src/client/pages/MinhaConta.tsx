import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import type { Conta } from '../../shared/types/conta.ts';
import { EstadoConsulta } from '../components/EstadoConsulta.tsx';
import { useConta } from '../conta.tsx';
import { excluirConta, sair } from '../services/conta.ts';
import { useTitulo } from '../titulo.ts';

const ENTRAR = '/entrar?voltar=%2Fconta';

export function MinhaConta() {
  useTitulo('Minha conta');
  const { consulta, atualizar, tentarNovamente } = useConta();
  const [mensagem, setMensagem] = useState<string | null>(null);
  const aviso = useRef<HTMLParagraphElement>(null);
  // Os botões somem depois da ação: o foco passa para o resultado dela.
  useEffect(() => { if (mensagem) aviso.current?.focus(); }, [mensagem]);

  const concluir = async (texto: string) => {
    await atualizar();
    setMensagem(texto);
  };
  return (
    <>
      <h1>Minha conta</h1>
      {mensagem && <p ref={aviso} tabIndex={-1} className="alert alert-info" role="status">{mensagem}</p>}
      <EstadoConsulta consulta={consulta} carregando="Carregando a conta…" erro="Não foi possível carregar a conta." tentarNovamente={tentarNovamente} />
      {consulta.fase === 'pronta' && (consulta.dados.usuario ? <Dados usuario={consulta.dados.usuario} aoConcluir={concluir} /> : <SemSessao formas={consulta.dados.formas} />)}
    </>
  );
}

function SemSessao({ formas }: Pick<Conta, 'formas'>) {
  if (!formas.google && !formas.email) return <p>O login não está disponível. Você pode consultar o portal e usar o simulador sem entrar.</p>;
  return (
    <>
      <p>É preciso entrar para ver a sua conta.</p>
      <Link to={ENTRAR} className="btn btn-primary">Entrar</Link>
    </>
  );
}

function Dados({ usuario, aoConcluir }: { usuario: NonNullable<Conta['usuario']>; aoConcluir: (mensagem: string) => Promise<void> }) {
  const [erro, setErro] = useState<string | null>(null);
  const [executando, setExecutando] = useState(false);

  async function executar(acao: () => Promise<void>) {
    if (executando) return;
    setExecutando(true);
    setErro(null);
    await acao();
    setExecutando(false);
  }
  const aoSair = () => executar(async () => {
    if (await sair()) return aoConcluir('Você saiu da conta neste navegador.');
    setErro('Não foi possível sair. Você continua na conta. Tente de novo.');
  });
  const aoExcluir = () => {
    if (!window.confirm('Excluir a conta? Os dados dela serão apagados, e não há como desfazer.')) return;
    void executar(async () => {
      const r = await excluirConta();
      if (r === 'excluida') return aoConcluir('A conta foi excluída.');
      if (r === 'sem-sessao') return aoConcluir('A sessão já não valia, e nada foi excluído. Entre de novo para excluir a conta.');
      setErro('Não foi possível excluir a conta. Nada foi apagado. Tente de novo.');
    });
  };
  return (
    <>
      <p className="text-break">Você entrou como <strong>{usuario.email}</strong>.</p>
      {usuario.emailGoogleEmUso && (
        <p className="alert alert-warning">
          O e-mail atual da sua conta Google já pertence a outra conta do portal. Por isso, esta conta continua com o e-mail acima.
        </p>
      )}
      <p>A conta servirá para guardar as suas simulações, o que ainda não está disponível.</p>
      {erro && <p className="alert alert-danger" role="alert">{erro}</p>}
      <div className="d-flex flex-wrap gap-2 mb-4">
        <button type="button" className="btn btn-primary" onClick={() => void aoSair()}>Sair</button>
        <button type="button" className="btn btn-outline-danger" onClick={aoExcluir}>Excluir a conta</button>
      </div>
      <p className="small text-body-secondary">
        Sair encerra a sessão só neste navegador. <Link to="/privacidade">Ver os dados guardados</Link>
      </p>
    </>
  );
}
