import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import type { Conta } from '../../shared/types/conta.ts';
import { EstadoConsulta } from '../components/EstadoConsulta.tsx';
import { PedirEntrada } from '../components/PedirEntrada.tsx';
import { useConta } from '../conta.tsx';
import { rascunho, useRascunho } from '../rascunho.ts';
import { excluirConta, sair } from '../services/conta.ts';
import { useTitulo } from '../titulo.ts';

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
      {consulta.fase === 'pronta' && (consulta.dados.usuario
        ? <Dados usuario={consulta.dados.usuario} aoConcluir={concluir} />
        : <PedirEntrada formas={consulta.dados.formas} motivo="É preciso entrar para ver a sua conta." voltar="/conta" />)}
    </>
  );
}

function Dados({ usuario, aoConcluir }: { usuario: NonNullable<Conta['usuario']>; aoConcluir: (mensagem: string) => Promise<void> }) {
  const [erro, setErro] = useState<string | null>(null);
  const [executando, setExecutando] = useState<'sair' | 'excluir' | null>(null);
  const { gravando } = useRascunho();

  async function executar(nome: 'sair' | 'excluir', acao: () => Promise<void>) {
    if (executando) return;
    setExecutando(nome);
    setErro(null);
    // Uma simulação que está sendo salva ainda é desta conta.
    await rascunho.aguardarGravacao();
    await acao();
    setExecutando(null);
  }
  const aoSair = () => executar('sair', async () => {
    if (await sair()) {
      rascunho.desligar();
      return aoConcluir('Você saiu da conta neste navegador.');
    }
    setErro('Não foi possível sair. Você continua na conta. Tente de novo.');
  });
  const aoExcluir = () => {
    if (!window.confirm('Excluir a conta? Os dados dela e as simulações salvas serão apagados, e não há como desfazer.')) return;
    void executar('excluir', async () => {
      const r = await excluirConta();
      if (r === 'excluida') {
        rascunho.desligar();
        return aoConcluir('A conta e as simulações salvas foram excluídas.');
      }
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
      <p>A conta guarda as simulações que você salvar. <Link to="/simulacoes">Minhas simulações</Link></p>
      {erro && <p className="alert alert-danger" role="alert">{erro}</p>}
      <div className="d-flex flex-wrap gap-2 mb-4">
        <button type="button" className="btn btn-primary" onClick={() => void aoSair()}>{executando === 'sair' && gravando ? 'Aguardando a gravação…' : 'Sair'}</button>
        <button type="button" className="btn btn-outline-danger" onClick={aoExcluir}>{executando === 'excluir' && gravando ? 'Aguardando a gravação…' : 'Excluir a conta'}</button>
      </div>
      <p className="small text-body-secondary">
        Sair encerra a sessão só neste navegador. <Link to="/privacidade">Ver os dados guardados</Link>
      </p>
    </>
  );
}
