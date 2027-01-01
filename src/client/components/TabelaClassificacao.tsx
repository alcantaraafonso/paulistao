import type { CriterioDesempate } from '../../shared/classificacao/criterios.ts';
import { zonaDe } from '../../shared/classificacao/classificar.ts';
import type { LinhaClassificacao, Zona } from '../../shared/types/classificacao.ts';
import type { Clube } from '../../shared/types/comum.ts';
import { formatarFaixa } from '../formatacao.ts';
import { Cabecalho } from './Cabecalho.tsx';
import { Escudo } from './Escudo.tsx';

const comSinal = (n: number) => n.toLocaleString('pt-BR', { signDisplay: 'exceptZero' });

const COLUNAS: { sigla: string; nome: string; valor: (l: LinhaClassificacao) => string | number }[] = [
  { sigla: 'PTS', nome: 'Pontos', valor: (l) => l.pontos },
  { sigla: 'J', nome: 'Jogos', valor: (l) => l.jogos },
  { sigla: 'V', nome: 'Vitórias', valor: (l) => l.vitorias },
  { sigla: 'E', nome: 'Empates', valor: (l) => l.empates },
  { sigla: 'D', nome: 'Derrotas', valor: (l) => l.derrotas },
  { sigla: 'GP', nome: 'Gols pró', valor: (l) => l.golsPro },
  { sigla: 'GC', nome: 'Gols contra', valor: (l) => l.golsContra },
  { sigla: 'SG', nome: 'Saldo de gols', valor: (l) => comSinal(l.saldoGols) },
];

interface Props {
  titulo: string;
  linhas: LinhaClassificacao[];
  clubes: Clube[];
  zonas: Zona[];
  /** Falso quando o empate já está explicado fora da tabela. */
  avisarEmpates?: boolean;
  /** Linhas antes da simulação. Com elas, a tabela ganha a coluna com a posição anterior. */
  anteriores?: LinhaClassificacao[];
}

export function TabelaClassificacao({ titulo, linhas, clubes, zonas, avisarEmpates = true, anteriores }: Props) {
  const porId = new Map(clubes.map((c) => [c.id, c]));
  const posicaoAnterior = new Map(anteriores?.map((l) => [l.clubeId, formatarFaixa(l.posicao, l.posicaoFim)]));
  return (
    <>
      <div className="rolagem" tabIndex={0} role="region" aria-label={titulo}>
        <table className="table classificacao">
          <caption className="visually-hidden">{titulo}</caption>
          <thead>
            <tr>
              <Cabecalho sigla="Pos." nome="Posição" />
              <th scope="col">Clube</th>
              {COLUNAS.map(({ sigla, nome }) => <Cabecalho key={sigla} sigla={sigla} nome={nome} />)}
              {anteriores && <Cabecalho sigla="Ant." nome="Posição antes da simulação" />}
            </tr>
          </thead>
          <tbody>
            {linhas.map((linha) => {
              const zona = zonaDe(zonas, linha);
              const clube = porId.get(linha.clubeId);
              return (
                <tr key={linha.clubeId} className={zona ? `zona-${zona.tipo}` : undefined}>
                  <td>
                    {formatarFaixa(linha.posicao, linha.posicaoFim)}
                    {zona && <span className="visually-hidden">, zona: {zona.nome}</span>}
                  </td>
                  <th scope="row">
                    {clube && (
                      <span className="d-flex align-items-center gap-2">
                        <Escudo clube={clube} />
                        {clube.nome}
                      </span>
                    )}
                  </th>
                  {COLUNAS.map(({ sigla, valor }) => <td key={sigla}>{valor(linha)}</td>)}
                  {anteriores && <td className="text-nowrap">{posicaoAnterior.get(linha.clubeId)}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {zonas.length > 0 && <Legenda zonas={zonas} />}
      {avisarEmpates && <EmpatesPendentes linhas={linhas} />}
    </>
  );
}

function Legenda({ zonas }: { zonas: Zona[] }) {
  return (
    <div className="small mt-2">
      <ul className="legenda">
        {zonas.map((z) => (
          <li key={z.nome} className={`zona-${z.tipo}`}>
            {z.nome} ({z.de}º a {z.ate}º)
          </li>
        ))}
      </ul>
      <p className="text-body-secondary mb-2">As zonas indicam a posição na rodada, e não vaga ou rebaixamento confirmado.</p>
    </div>
  );
}

function motivoDoEmpate(criterio: CriterioDesempate | null): string {
  if (criterio === 'menosVermelhos' || criterio === 'menosAmarelos') return 'faltam dados de cartões';
  if (criterio === 'sorteio') return 'o desempate depende de sorteio da FPF';
  return 'a tabela publicada mantém o empate';
}

function EmpatesPendentes({ linhas }: { linhas: LinhaClassificacao[] }) {
  const faixas = new Map(linhas.filter((l) => l.posicaoFim > l.posicao).map((l) => [formatarFaixa(l.posicao, l.posicaoFim), motivoDoEmpate(l.criterioPendente)]));
  if (!faixas.size) return null;
  return (
    <div className="small mb-3">
      <strong>Empates pendentes</strong>, com os clubes em ordem alfabética:
      <ul className="mb-0">
        {[...faixas].map(([faixa, motivo]) => <li key={faixa}>{faixa}: {motivo}.</li>)}
      </ul>
    </div>
  );
}
