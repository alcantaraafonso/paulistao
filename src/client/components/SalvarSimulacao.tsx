import { useEffect, useRef, useState, type ReactNode, type Ref, type SubmitEvent } from 'react';
import { Link } from 'react-router';
import { dadosSimulacaoSchema, TAMANHO_DO_NOME, type DadosSimulacao } from '../../shared/types/simulacoes.ts';
import { avisar } from '../avisos.ts';
import { useConta } from '../conta.tsx';
import { podeTrocar, rascunho, useRascunho, type FalhaAoSalvar } from '../rascunho.ts';
import { CampoComErro } from './CampoComErro.tsx';
import { EstadoConsulta } from './EstadoConsulta.tsx';

interface Props {
  /** O que está no simulador: a rodada escolhida, só os placares completos e as escolhas do mata-mata. */
  dados: Omit<DadosSimulacao, 'nome'>;
  incompletos: number;
  aoComecarNova: () => void;
  aoAtualizarJogos: () => void;
}

/** Salva na conta o que está no simulador. Sem sessão, oferece a entrada, se houver alguma forma configurada. */
export function SalvarSimulacao({ dados, incompletos, aoComecarNova, aoAtualizarJogos }: Props) {
  const { consulta, atualizar, tentarNovamente } = useConta();
  const { falha } = useRascunho();
  const bloco = useRef<HTMLElement>(null);
  const alerta = useRef<HTMLDivElement>(null);
  const salvou = useRef(false);
  const conta = consulta.fase === 'pronta' ? consulta.dados : null;
  const temEntrada = conta !== null && (conta.formas.google || conta.formas.email);
  // Depois de entrar de novo, o aviso de que a sessão terminou não vale mais.
  const visivel = falha === 'sem-sessao' && conta?.usuario ? null : falha;

  useEffect(() => {
    if (!salvou.current || !alerta.current) return;
    salvou.current = false;
    // Nestes dois casos o botão usado some. Quem já está em um campo de gols continua nele.
    const foco = document.activeElement;
    const livre = !foco || foco === document.body || bloco.current?.contains(foco);
    if (livre && (visivel === 'sem-sessao' || visivel === 'nao-encontrada')) alerta.current.focus();
  });

  const salvar = async (nome: string) => {
    salvou.current = true;
    if (await rascunho.salvar({ ...dados, nome }, incompletos)) avisar.sucesso('Simulação salva com sucesso');
    else if (rascunho.ler().falha === 'sem-sessao') await atualizar();
  };
  return (
    <section ref={bloco} className="salvar" aria-label="Salvar a simulação">
      {visivel && <Falha ref={alerta} tipo={visivel} semEntrada={conta !== null && !temEntrada} aoAtualizarJogos={aoAtualizarJogos} />}
      {consulta.fase === 'erro' && (
        <EstadoConsulta consulta={consulta} carregando="" erro="Não foi possível consultar a sua conta, e por isso não dá para salvar agora." tentarNovamente={tentarNovamente} />
      )}
      {conta?.usuario && <Formulario incompletos={incompletos} temPlacar={dados.placares.length + (dados.mataMata?.placares.length ?? 0) > 0} aoSalvar={salvar} aoComecarNova={aoComecarNova} />}
      {conta && !conta.usuario && temEntrada && (
        <p><Link to="/entrar?voltar=%2Fsimulador" className="btn btn-outline-dark">Entrar para salvar</Link></p>
      )}
    </section>
  );
}

interface PropsDoFormulario extends Pick<Props, 'incompletos' | 'aoComecarNova'> {
  temPlacar: boolean;
  aoSalvar: (nome: string) => Promise<void>;
}

function Formulario({ incompletos, temPlacar, aoSalvar, aoComecarNova }: PropsDoFormulario) {
  const { conteudo: { nome: digitado, simulacao, alterado }, gravando } = useRascunho();
  const [erroNoNome, setErroNoNome] = useState<string | null>(null);
  const [esperando, setEsperando] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const montado = useRef(false);
  useEffect(() => {
    montado.current = true;
    return () => { montado.current = false; };
  }, []);
  const nome = digitado ?? simulacao?.nome ?? `Simulação de ${new Date().toLocaleDateString('pt-BR')}`;

  const aoEnviar = (e: SubmitEvent) => {
    e.preventDefault();
    if (gravando) return;
    // Um acerto anterior, ainda na tela, não pode ser confundido com o resultado deste pedido.
    avisar.limpar();
    const lido = dadosSimulacaoSchema.shape.nome.safeParse(nome);
    setErroNoNome(lido.success ? null : `O nome precisa ter de 1 a ${TAMANHO_DO_NOME} caracteres.`);
    if (!temPlacar) avisar.erro('Nada foi salvo: informe ao menos um placar completo.');
    if (!lido.success) return campo.current?.focus();
    if (temPlacar) void aoSalvar(lido.data);
  };
  const comecarNova = async () => {
    if (esperando) return;
    setEsperando(true);
    const segue = await podeTrocar('Começar uma simulação nova e apagar os placares e as escolhas do simulador?', () => !montado.current);
    setEsperando(false);
    if (!segue) return;
    setErroNoNome(null);
    aoComecarNova();
  };
  return (
    <form noValidate onSubmit={aoEnviar}>
      <CampoComErro
        rotulo="Nome da simulação" erro={erroNoNome} ref={campo} type="text" autoComplete="off" value={nome}
        onChange={(e) => { setErroNoNome(null); rascunho.mudarNome(e.target.value); }}
        acao={<button type="submit" className="btn btn-primary">{gravando ? 'Salvando…' : simulacao ? 'Salvar alterações' : 'Salvar'}</button>}
      />
      {simulacao && (
        <div className="d-flex flex-wrap align-items-center justify-content-between column-gap-3 row-gap-2 mb-3">
          <p className="mb-0">{alterado ? descreverAlteracoes(incompletos) : 'Sem alterações nos placares, nas escolhas ou no nome.'}</p>
          <button type="button" className="btn btn-outline-dark" onClick={() => void comecarNova()}>{esperando && gravando ? 'Aguardando a gravação…' : 'Nova simulação'}</button>
        </div>
      )}
    </form>
  );
}

const descreverAlteracoes = (incompletos: number) =>
  incompletos === 0 ? 'Há alterações não salvas.'
    : `Há alterações não salvas, e ${incompletos === 1 ? '1 placar incompleto não pode ser salvo' : `${incompletos} placares incompletos não podem ser salvos`}.`;

const FALHAS: Record<FalhaAoSalvar, ReactNode> = {
  invalida: 'Nada foi salvo: a tabela de jogos mudou desde que esta página foi aberta. Atualize os jogos e salve de novo. Os demais placares são mantidos.',
  'sem-sessao': 'Nada foi salvo: a sua sessão terminou. Entre de novo para salvar. Os placares continuam nos campos.',
  'nao-encontrada': 'Esta simulação não está mais na sua conta. Os placares continuam nos campos, e você pode salvá-los como uma simulação nova.',
  limite: <>Nada foi salvo: a conta chegou ao limite de simulações. Exclua uma em <Link to="/simulacoes">Minhas simulações</Link> e salve de novo.</>,
  falha: 'Não foi possível salvar. Os placares continuam nos campos. Tente de novo.',
};
const SEM_ENTRADA = 'Nada foi salvo: a sua sessão terminou, e o login não está disponível. Os placares continuam nesta aba.';

function Falha({ ref, tipo, semEntrada, aoAtualizarJogos }: { ref: Ref<HTMLDivElement>; tipo: FalhaAoSalvar; semEntrada: boolean; aoAtualizarJogos: () => void }) {
  return (
    <div ref={ref} tabIndex={-1} className="alert alert-danger" role="alert">
      <p className="mb-0">{tipo === 'sem-sessao' && semEntrada ? SEM_ENTRADA : FALHAS[tipo]}</p>
      {tipo === 'invalida' && <button type="button" className="btn btn-primary mt-3" onClick={aoAtualizarJogos}>Atualizar os jogos</button>}
    </div>
  );
}
