import type { ReactNode } from 'react';
import { escolherOrdem, mudarGols, mudarPlacar, temMataMata, type ConfrontoMontado, type FaseMontada, type JogoMontado, type MataMata, type Montagem } from '../mata-mata.ts';
import type { Placar } from '../simulacao.ts';
import { CamposDoPlacar } from './CamposDoPlacar.tsx';
import { OrdemDosEmpates } from './OrdemDosEmpates.tsx';

interface Props {
  /** Id do título, que recebe o foco. */
  id: string;
  montagem: Montagem;
  preenchido: MataMata;
  totalRodadas: number;
  aoMudar: (preenchido: MataMata) => void;
  aoLimpar: () => void;
}

/** Fases do mata-mata, montadas a partir da classificação simulada, até o campeão. */
export function MataMataSimulado({ id, montagem, preenchido, totalRodadas, aoMudar, aoLimpar }: Props) {
  const { faltam, fases, campeao, foraDaConta } = montagem;
  return (
    <section className="simulada mb-4">
      <h2 id={id} className="ancora" tabIndex={-1}>Mata-mata simulado</h2>
      <p role="status" className="fw-bold mb-2">{descreverAndamento(montagem)}</p>
      <p className="small">
        Os confrontos, os vencedores e o campeão são da sua simulação, e não da FPF. A conta usa os jogos das {totalRodadas} rodadas da primeira fase.
        {faltam > 0 && temMataMata(preenchido) && ' O mata-mata que você preencheu continua guardado e volta quando nenhum jogo estiver sem placar.'}
      </p>
      {foraDaConta > 0 && (
        <p className="alert alert-info">
          {foraDaConta === 1
            ? '1 placar do mata-mata não entra na conta agora. Ele volta se o confronto voltar a ser o mesmo.'
            : `${foraDaConta} placares do mata-mata não entram na conta agora. Eles voltam se o confronto voltar a ser o mesmo.`}
        </p>
      )}
      {fases.map((fase, i) => (
        <div key={fase.fase} className="mb-4">
          <h3 className="h5">{fase.fase}</h3>
          {i === 1 && fase.aberta && (
            <p className="small">
              Na campanha, que define os confrontos e os mandos daqui em diante, o portal conta como empate o jogo decidido nos pênaltis, porque o regulamento não trata desse ponto.
            </p>
          )}
          <OrdemDosEmpates
            fase={fase.fase} pelaClassificacao={i === 0} empates={fase.empates}
            aoEscolher={(entre, n, clubeId) => aoMudar(escolherOrdem(preenchido, fase.fase, entre, n, clubeId))}
          />
          {fase.aberta && fase.escolheFormato && <Formato fase={fase.fase} escolhido={preenchido.jogosNaFinal} aoEscolher={(jogosNaFinal) => aoMudar({ ...preenchido, jogosNaFinal })} />}
          <ul className="row row-cols-1 row-cols-lg-2 g-3 list-unstyled placares mb-0">
            {fase.confrontos.map((confronto) => (
              <li key={confronto.numero} className="col">
                <div className="card card-body h-100">
                  <Confronto
                    fase={fase.fase} confronto={confronto} ehCampeao={campeao !== null && campeao === confronto.vencedor && fase === fases.at(-1)}
                    aoMudarGols={(placar, gols) => aoMudar(mudarGols(preenchido, placar, gols))} aoEscolherVencedor={(placar, vencedorId) => aoMudar(mudarPlacar(preenchido, { ...placar, vencedorId }))}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {temMataMata(preenchido) && <button type="button" className="btn btn-outline-danger" onClick={aoLimpar}>Limpar mata-mata</button>}
    </section>
  );
}

function descreverAndamento({ faltam, fases, campeao }: Montagem): string {
  if (faltam) return `${faltam === 1 ? 'Falta 1 jogo' : `Faltam ${faltam} jogos`} da primeira fase para montar o mata-mata.`;
  if (campeao) return `Campeão na sua simulação: ${campeao.nome}`;
  const atual = fases.findLast((f: FaseMontada) => f.aberta);
  if (!atual) return '';
  const total = atual.confrontos.length;
  return `${atual.fase}: ${atual.confrontos.filter((c) => c.vencedor).length} de ${total} ${total === 1 ? 'confronto definido' : 'confrontos definidos'}`;
}

interface PropsDoConfronto {
  fase: string;
  confronto: ConfrontoMontado;
  ehCampeao: boolean;
  aoMudarGols: (placar: JogoMontado['placar'], gols: Placar) => void;
  aoEscolherVencedor: (placar: JogoMontado['placar'], clubeId: string) => void;
}

function Confronto({ fase, confronto: { numero, nome, participantes, clubes, mandoPendente, jogos, nosPenaltis, vencedor }, ehCampeao, aoMudarGols, aoEscolherVencedor }: PropsDoConfronto) {
  const [um, outro] = clubes;
  const titulo = nome && <h4 className="h6">{nome}</h4>;
  const ultimo = jogos.at(-1);
  if (!ultimo) {
    // Os textos do regulamento não seguem a ordem do mando: nunca aparecem ao lado de um clube.
    const lados = um || outro ? [um?.nome ?? 'A definir', outro?.nome ?? 'A definir'] : participantes;
    return (
      <>
        {titulo}
        <p className="mb-0">{lados[0]} <strong>x</strong> {lados[1]}</p>
        {mandoPendente && <p className="small mt-2 mb-0">O mando depende da ordem entre os dois, pedida acima.</p>}
      </>
    );
  }
  const descricao = `${fase}${nome ? `, ${nome}` : ''}`;
  return (
    <>
      {titulo}
      {jogos.map(({ jogo, mandante, visitante, placar }) => {
        const etapa = jogos.length === 1 ? null : jogo === 1 ? 'Ida' : 'Volta';
        return (
          <CamposDoPlacar
            key={jogo} rotulo={`${descricao}${etapa ? `, ${etapa.toLowerCase()}` : ''}: ${mandante.nome} x ${visitante.nome}`}
            mandante={mandante} visitante={visitante} placar={placar} aoMudar={(gols) => aoMudarGols(placar, gols)}
          >
            {etapa && <div className="small fw-bold">{etapa}</div>}
          </CamposDoPlacar>
        );
      })}
      {nosPenaltis && (
        <div className="mt-3">
          <Opcoes
            nome={`penaltis-${fase}-${numero}`} pergunta="Quem venceu nos pênaltis?" contexto={`${descricao}: ${ultimo.mandante.nome} x ${ultimo.visitante.nome}`}
            opcoes={[ultimo.mandante, ultimo.visitante].map((c) => ({ valor: c.id, texto: c.nome }))} escolhida={vencedor?.id ?? null}
            aoEscolher={(clubeId) => aoEscolherVencedor(ultimo.placar, clubeId)}
          />
        </div>
      )}
      {vencedor && <p className="text-center mt-2 mb-0">{ehCampeao ? 'Campeão na sua simulação' : 'Vencedor'}: <strong>{vencedor.nome}</strong></p>}
    </>
  );
}

const FORMATOS = [{ valor: 1, texto: 'Jogo único' }, { valor: 2, texto: 'Ida e volta' }] as const;

function Formato({ fase, escolhido, aoEscolher }: { fase: string; escolhido: MataMata['jogosNaFinal']; aoEscolher: (jogos: 1 | 2) => void }) {
  return (
    <div className="card card-body mb-3">
      <Opcoes nome={`formato-${fase}`} pergunta="Qual é o formato da final?" contexto={fase} opcoes={FORMATOS} escolhida={escolhido} aoEscolher={aoEscolher}>
        <p className="small mb-2">O regulamento ainda não define o formato, que será confirmado pela FPF. Em ida e volta, valem os pontos dos dois jogos, e não o saldo de gols.</p>
      </Opcoes>
    </div>
  );
}

interface PropsDasOpcoes<T> {
  nome: string;
  pergunta: string;
  /** A que a pergunta se refere, para quem usa leitor de tela. */
  contexto: string;
  opcoes: readonly { valor: T; texto: string }[];
  escolhida: T | null;
  aoEscolher: (valor: T) => void;
  children?: ReactNode;
}

function Opcoes<T extends string | number>({ nome, pergunta, contexto, opcoes, escolhida, aoEscolher, children }: PropsDasOpcoes<T>) {
  return (
    <fieldset>
      <legend className="h6 float-none mb-1">{pergunta}<span className="visually-hidden"> {contexto}</span></legend>
      {children}
      <div className="d-flex flex-wrap column-gap-4">
        {opcoes.map(({ valor, texto }) => (
          <label key={valor} className="form-check opcao">
            <input type="radio" className="form-check-input" name={nome} checked={escolhida === valor} onChange={() => aoEscolher(valor)} /> {texto}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
