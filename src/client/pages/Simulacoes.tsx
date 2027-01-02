import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import type { ResumoSimulacao } from '../../shared/types/simulacoes.ts';
import { avisar as avisarPorUmTempo } from '../avisos.ts';
import { EstadoConsulta } from '../components/EstadoConsulta.tsx';
import { PedirEntrada } from '../components/PedirEntrada.tsx';
import { useConsulta } from '../consulta.ts';
import { useConta } from '../conta.tsx';
import { formatarInicio } from '../formatacao.ts';
import { podeTrocar, rascunho, useRascunho } from '../rascunho.ts';
import { abrirSimulacao, excluirSimulacao, listarSimulacoes, type Recusa } from '../services/simulacoes.ts';
import { useTitulo } from '../titulo.ts';

/** `falha`: a ação pode ser repetida, e o foco continua no botão dela. Nos demais casos, o botão some. */
interface Mensagem {
  tipo: 'resultado' | 'falha';
  texto: string;
}

export function Simulacoes() {
  useTitulo('Minhas simulações');
  const { consulta, atualizar, tentarNovamente } = useConta();
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (mensagem?.tipo === 'resultado') aviso.current?.focus(); }, [mensagem]);

  const aoPerderSessao = useCallback(async () => {
    await atualizar();
    setMensagem({ tipo: 'resultado', texto: 'A sua sessão terminou. Nada mudou na conta.' });
  }, [atualizar]);
  return (
    <>
      <h1>Minhas simulações</h1>
      {mensagem && (
        <p ref={aviso} tabIndex={-1} className={`alert text-break ${mensagem.tipo === 'falha' ? 'alert-danger' : 'alert-info'}`} role={mensagem.tipo === 'falha' ? 'alert' : 'status'}>
          {mensagem.texto}
        </p>
      )}
      <EstadoConsulta consulta={consulta} carregando="Carregando a conta…" erro="Não foi possível carregar a conta." tentarNovamente={tentarNovamente} />
      {consulta.fase === 'pronta' && (consulta.dados.usuario
        ? <Lista avisar={setMensagem} aoPerderSessao={aoPerderSessao} />
        : <PedirEntrada formas={consulta.dados.formas} motivo="É preciso entrar para ver as suas simulações." voltar="/simulacoes" />)}
    </>
  );
}

interface PropsDaLista {
  avisar: (mensagem: Mensagem | null) => void;
  aoPerderSessao: () => Promise<void>;
}
type Acao = 'abrir' | 'excluir';

function Lista({ avisar, aoPerderSessao }: PropsDaLista) {
  const { consulta, tentarNovamente } = useConsulta(listarSimulacoes);
  const { gravando } = useRascunho();
  const navegar = useNavigate();
  const [retiradas, setRetiradas] = useState<string[]>([]);
  const [emCurso, setEmCurso] = useState<{ id: string; acao: Acao } | null>(null);
  const excluindo = useRef(false);
  // Só vale o último "Abrir", e com a pessoa ainda nesta página.
  const abertura = useRef<AbortController>(null);
  useEffect(() => () => abertura.current?.abort(), []);

  const semSessao = consulta.fase === 'pronta' && consulta.dados === null;
  useEffect(() => { if (semSessao) void aoPerderSessao(); }, [semSessao, aoPerderSessao]);

  /** Tira da lista uma simulação que já não existe. Se era a do simulador, a confirmação de que foi salva deixa de valer. */
  function retirar(id: string) {
    if (rascunho.ler().conteudo.simulacao?.id === id) avisarPorUmTempo.limpar();
    rascunho.desligar(id);
    setRetiradas((ids) => [...ids, id]);
  }

  async function tratarRecusa(tipo: Recusa['tipo'], { id, nome }: ResumoSimulacao, acao: Acao) {
    if (tipo === 'sem-sessao') return aoPerderSessao();
    if (tipo !== 'nao-encontrada') return avisar({ tipo: 'falha', texto: `"${nome}" não foi ${acao === 'abrir' ? 'aberta' : 'excluída'}, por uma falha. Tente de novo.` });
    retirar(id);
    avisar({ tipo: 'resultado', texto: `"${nome}" já não existe e saiu da lista.` });
  }

  async function abrir(simulacao: ResumoSimulacao) {
    if (excluindo.current) return;
    abertura.current?.abort();
    const controle = new AbortController();
    abertura.current = controle;
    avisar(null);
    setEmCurso({ id: simulacao.id, acao: 'abrir' });
    const segue = await podeTrocar(`Abrir "${simulacao.nome}" e substituir os placares e as escolhas do simulador?`, () => controle.signal.aborted);
    const r = segue ? await abrirSimulacao(simulacao.id, controle.signal) : null;
    if (controle.signal.aborted) return;
    setEmCurso(null);
    if (r?.tipo === 'aberta') {
      rascunho.abrir(r.simulacao);
      void navegar('/simulador');
    } else if (r) {
      await tratarRecusa(r.tipo, simulacao, 'abrir');
    }
  }

  async function excluir(simulacao: ResumoSimulacao) {
    const { id, nome } = simulacao;
    if (excluindo.current || !window.confirm(`Excluir "${nome}"? Não há como desfazer.`)) return;
    abertura.current?.abort();
    excluindo.current = true;
    avisar(null);
    setEmCurso({ id, acao: 'excluir' });
    await rascunho.aguardarGravacao();
    const r = await excluirSimulacao(id);
    excluindo.current = false;
    setEmCurso(null);
    if (r.tipo !== 'excluida') return tratarRecusa(r.tipo, simulacao, 'excluir');
    retirar(id);
    avisar({ tipo: 'resultado', texto: `"${nome}" foi excluída.` });
  }

  const simulacoes = (consulta.fase === 'pronta' && consulta.dados ? consulta.dados : []).filter((s) => !retiradas.includes(s.id));
  const rotulo = (id: string, acao: Acao, parado: string, andamento: string) => {
    if (emCurso?.id !== id || emCurso.acao !== acao) return parado;
    return gravando ? 'Aguardando a gravação…' : andamento;
  };
  return (
    <>
      <EstadoConsulta consulta={consulta} carregando="Carregando as simulações…" erro="Não foi possível carregar as suas simulações." tentarNovamente={tentarNovamente} />
      {consulta.fase === 'pronta' && consulta.dados && !simulacoes.length && <p className="vazio">Você não tem simulações salvas. Informe placares no simulador e salve para vê-los aqui.</p>}
      {simulacoes.length > 0 && (
        <ul className="list-group mb-3">
          {simulacoes.map((simulacao) => {
            const { id, nome, rodada, placares, atualizadaEm } = simulacao;
            return (
              <li key={id} className="list-group-item py-3">
                <h2 className="h5 text-break mb-1">{nome}</h2>
                <p className="small text-body-secondary mb-2">
                  Rodada {rodada}, {placares === 1 ? '1 placar' : `${placares} placares`}. Última alteração: {formatarInicio(null, atualizadaEm)}
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <button type="button" className="btn btn-primary" onClick={() => void abrir(simulacao)}>
                    {rotulo(id, 'abrir', 'Abrir', 'Abrindo…')}<span className="visually-hidden"> {nome}</span>
                  </button>
                  <button type="button" className="btn btn-outline-danger" onClick={() => void excluir(simulacao)}>
                    {rotulo(id, 'excluir', 'Excluir', 'Excluindo…')}<span className="visually-hidden"> {nome}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p><Link to="/simulador">Ir para o simulador</Link></p>
    </>
  );
}
