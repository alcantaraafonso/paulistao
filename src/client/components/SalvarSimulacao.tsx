import { useEffect, useRef, useState, type Ref, type SubmitEvent } from 'react';
import { Link } from 'react-router';
import { dadosSimulacaoSchema, TAMANHO_DO_NOME, type DadosSimulacao } from '../../shared/types/simulacoes.ts';
import { useConta } from '../conta.tsx';
import { podeTrocar, rascunho, useRascunho, type ResultadoDaGravacao } from '../rascunho.ts';
import { CampoComErro } from './CampoComErro.tsx';
import { EstadoConsulta } from './EstadoConsulta.tsx';

interface Props {
  /** O que está no simulador: a rodada escolhida e só os placares completos. */
  dados: Omit<DadosSimulacao, 'nome'>;
  incompletos: number;
  aoComecarNova: () => void;
  aoAtualizarJogos: () => void;
}

/** Salva na conta o que está no simulador. Sem sessão, oferece a entrada, se houver alguma forma configurada. */
export function SalvarSimulacao({ dados, incompletos, aoComecarNova, aoAtualizarJogos }: Props) {
  const { consulta, atualizar, tentarNovamente } = useConta();
  const { resultado } = useRascunho();
  const bloco = useRef<HTMLElement>(null);
  const alerta = useRef<HTMLDivElement>(null);
  const salvou = useRef(false);
  const conta = consulta.fase === 'pronta' ? consulta.dados : null;
  const temEntrada = conta !== null && (conta.formas.google || conta.formas.email);
  // Depois de entrar de novo, o aviso de que a sessão terminou não vale mais.
  const visivel = resultado?.tipo === 'sem-sessao' && conta?.usuario ? null : resultado;

  useEffect(() => {
    if (!salvou.current || !alerta.current) return;
    salvou.current = false;
    // Nestes dois casos o botão usado some. Quem já está em um campo de gols continua nele.
    const foco = document.activeElement;
    const livre = !foco || foco === document.body || bloco.current?.contains(foco);
    if (livre && (visivel?.tipo === 'sem-sessao' || visivel?.tipo === 'nao-encontrada')) alerta.current.focus();
  });

  const salvar = async (nome: string, comoNova: boolean) => {
    salvou.current = true;
    await rascunho.salvar({ ...dados, nome }, { incompletos, comoNova });
    if (rascunho.ler().resultado?.tipo === 'sem-sessao') await atualizar();
  };
  return (
    <section ref={bloco} className="salvar" aria-label="Salvar a simulação">
      {visivel && visivel.tipo !== 'salva' && <Falha ref={alerta} tipo={visivel.tipo} semEntrada={conta !== null && !temEntrada} aoAtualizarJogos={aoAtualizarJogos} />}
      {consulta.fase === 'erro' && (
        <EstadoConsulta consulta={consulta} carregando="" erro="Não foi possível consultar a sua conta, e por isso não dá para salvar agora." tentarNovamente={tentarNovamente} />
      )}
      {conta?.usuario && <Formulario incompletos={incompletos} temPlacar={dados.placares.length > 0} aoSalvar={salvar} aoComecarNova={aoComecarNova} />}
      {conta && !conta.usuario && temEntrada && (
        <p><Link to="/entrar?voltar=%2Fsimulador" className="btn btn-outline-dark">Entrar para salvar</Link></p>
      )}
      <p role="status" className="text-break">{visivel?.tipo === 'salva' && descreverSalva(visivel)}</p>
    </section>
  );
}

interface PropsDoFormulario extends Pick<Props, 'incompletos' | 'aoComecarNova'> {
  temPlacar: boolean;
  aoSalvar: (nome: string, comoNova: boolean) => Promise<void>;
}

function Formulario({ incompletos, temPlacar, aoSalvar, aoComecarNova }: PropsDoFormulario) {
  const { conteudo: { nome: digitado, simulacao, alterado }, gravando } = useRascunho();
  const [erroNoNome, setErroNoNome] = useState<string | null>(null);
  const [faltouPlacar, setFaltouPlacar] = useState(false);
  const [acao, setAcao] = useState<'salvar' | 'como-nova' | 'nova'>('salvar');
  const campo = useRef<HTMLInputElement>(null);
  const montado = useRef(false);
  useEffect(() => {
    montado.current = true;
    return () => { montado.current = false; };
  }, []);
  const nome = digitado ?? simulacao?.nome ?? `Simulação de ${new Date().toLocaleDateString('pt-BR')}`;

  const salvar = (comoNova: boolean) => {
    if (gravando) return;
    const lido = dadosSimulacaoSchema.shape.nome.safeParse(nome);
    setErroNoNome(lido.success ? null : `O nome precisa ter de 1 a ${TAMANHO_DO_NOME} caracteres.`);
    setFaltouPlacar(!temPlacar);
    if (!lido.success) return campo.current?.focus();
    if (!temPlacar) return;
    setAcao(comoNova ? 'como-nova' : 'salvar');
    void aoSalvar(lido.data, comoNova);
  };
  const aoEnviar = (e: SubmitEvent) => {
    e.preventDefault();
    salvar(false);
  };
  const comecarNova = async () => {
    if (gravando && acao === 'nova') return;
    setAcao('nova');
    if (!(await podeTrocar('Começar uma simulação nova e apagar os placares dos campos?', () => !montado.current))) return;
    setErroNoNome(null);
    setFaltouPlacar(false);
    aoComecarNova();
  };
  return (
    <form noValidate onSubmit={aoEnviar}>
      {simulacao && (
        <p className="text-break">
          Simulação aberta: <strong>{simulacao.nome}</strong>. {alterado ? descreverAlteracoes(incompletos) : 'Sem alterações nos placares ou no nome.'}
        </p>
      )}
      <CampoComErro
        rotulo="Nome da simulação" ajuda={`Até ${TAMANHO_DO_NOME} caracteres.`} erro={erroNoNome} ref={campo} type="text" autoComplete="off" value={nome}
        onChange={(e) => { setErroNoNome(null); rascunho.mudarNome(e.target.value); }}
      />
      {faltouPlacar && !temPlacar && <p className="alert alert-danger" role="alert">Nada foi salvo: informe ao menos um placar completo.</p>}
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <button type="submit" className="btn btn-primary">{gravando && acao !== 'como-nova' ? 'Salvando…' : simulacao ? 'Salvar alterações' : 'Salvar'}</button>
        {simulacao && (
          <>
            <button type="button" className="btn btn-outline-dark" onClick={() => salvar(true)}>{gravando && acao === 'como-nova' ? 'Salvando…' : 'Salvar como nova'}</button>
            <button type="button" className="btn btn-outline-dark" onClick={() => void comecarNova()}>{gravando && acao === 'nova' ? 'Aguardando a gravação…' : 'Nova simulação'}</button>
          </>
        )}
        <Link to="/simulacoes">Minhas simulações</Link>
      </div>
    </form>
  );
}

const descreverAlteracoes = (incompletos: number) =>
  incompletos === 0 ? 'Há alterações não salvas.'
    : `Há alterações não salvas, e ${incompletos === 1 ? '1 placar incompleto não pode ser salvo' : `${incompletos} placares incompletos não podem ser salvos`}.`;

function descreverSalva({ nome, incompletos }: Extract<ResultadoDaGravacao, { tipo: 'salva' }>): string {
  const fora = incompletos === 1 ? ' 1 placar incompleto ficou de fora e continua no campo.' : ` ${incompletos} placares incompletos ficaram de fora e continuam nos campos.`;
  return `"${nome}" foi salva na sua conta.${incompletos ? fora : ''}`;
}

type TipoDeFalha = Exclude<ResultadoDaGravacao['tipo'], 'salva'>;

const FALHAS: Record<TipoDeFalha, string> = {
  invalida: 'Nada foi salvo: a tabela de jogos mudou desde que esta página foi aberta. Atualize os jogos e salve de novo. Os demais placares são mantidos.',
  'sem-sessao': 'Nada foi salvo: a sua sessão terminou. Entre de novo para salvar. Os placares continuam nos campos.',
  'nao-encontrada': 'Esta simulação não está mais na sua conta. Os placares continuam nos campos, e você pode salvá-los como uma simulação nova.',
  limite: 'Nada foi salvo: a conta chegou ao limite de simulações. Exclua uma em "Minhas simulações" e salve de novo.',
  falha: 'Não foi possível salvar. Os placares continuam nos campos. Tente de novo.',
};
const SEM_ENTRADA = 'Nada foi salvo: a sua sessão terminou, e o login não está disponível. Os placares continuam nesta aba.';

function Falha({ ref, tipo, semEntrada, aoAtualizarJogos }: { ref: Ref<HTMLDivElement>; tipo: TipoDeFalha; semEntrada: boolean; aoAtualizarJogos: () => void }) {
  return (
    <div ref={ref} tabIndex={-1} className="alert alert-danger" role="alert">
      <p className="mb-0">{tipo === 'sem-sessao' && semEntrada ? SEM_ENTRADA : FALHAS[tipo]}</p>
      {tipo === 'invalida' && <button type="button" className="btn btn-primary mt-3" onClick={aoAtualizarJogos}>Atualizar os jogos</button>}
    </div>
  );
}
