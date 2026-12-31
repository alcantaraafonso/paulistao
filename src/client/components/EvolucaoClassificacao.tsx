import { useMemo, useState } from 'react';
import type { Fonte, RodadaClassificacao } from '../../shared/types/classificacao.ts';
import type { Clube } from '../../shared/types/inicio.ts';
import { alternarDestaque, destaquesIniciais, linhasDoClube, montarEvolucao, type RodadaDaEvolucao } from '../evolucao.ts';
import { formatarFaixa } from '../formatacao.ts';
import { LineChart, type Serie } from './LineChart.tsx';
import { Origem } from './Origem.tsx';

/** Aparência de cada lugar de destaque. As cores foram conferidas para os tipos comuns de daltonismo. */
const LUGARES = [
  { cor: '#1f6fcc', marcador: 'circulo', simbolo: '●' },
  { cor: '#d9600f', marcador: 'quadrado', simbolo: '■' },
  { cor: '#00997c', marcador: 'triangulo', simbolo: '▲' },
] as const;

const formatarPosicao = (posicao: number) => formatarFaixa(posicao, posicao);
const enumerar = (rodadas: RodadaDaEvolucao[]) => new Intl.ListFormat('pt-BR').format(rodadas.map((r) => String(r.rodada)));

interface Props {
  rodadas: RodadaClassificacao[];
  rodadaInicial: number | null;
  clubes: Clube[];
  fontePublicada: Fonte;
}

export function EvolucaoClassificacao({ rodadas, rodadaInicial, clubes, fontePublicada }: Props) {
  const [destaques, setDestaques] = useState(() => destaquesIniciais(rodadas, rodadaInicial));
  const evolucao = useMemo(() => montarEvolucao(rodadas), [rodadas]);
  const rotulos = useMemo(() => evolucao.map((r) => r.rotulo), [evolucao]);
  const series = useMemo(
    () => clubes.map(({ id, nome }): Serie => ({
      nome,
      valores: linhasDoClube(evolucao, id).map((l) => l?.posicao ?? null),
      destaque: LUGARES[destaques.indexOf(id)],
    })),
    [clubes, evolucao, destaques],
  );

  return (
    <section className="mb-5">
      <h2>Evolução da classificação</h2>
      {evolucao.length === 0 ? (
        <p className="vazio">O gráfico aparece após a primeira rodada com resultado.</p>
      ) : (
        <>
          <p id="ajuda-destaques" className="mb-2">Destaque até três clubes. Ao escolher um quarto, ele substitui o terceiro.</p>
          <div className="d-flex flex-wrap gap-2 mb-3" role="group" aria-label="Clubes em destaque no gráfico" aria-describedby="ajuda-destaques">
            {clubes.map(({ id, nome }) => {
              const lugar = LUGARES[destaques.indexOf(id)];
              return (
                <button
                  key={id}
                  type="button"
                  className="btn btn-sm destaque"
                  style={{ borderColor: lugar?.cor }}
                  aria-pressed={lugar !== undefined}
                  onClick={() => setDestaques((atuais) => alternarDestaque(atuais, id))}
                >
                  {lugar && <span style={{ color: lugar.cor }} aria-hidden="true">{lugar.simbolo} </span>}
                  {nome}
                </button>
              );
            })}
          </div>
          <div className="bg-white border rounded p-2 mb-2">
            <LineChart
              titulo="Posição de cada clube por rodada. Os mesmos dados estão na tabela de posições, abaixo."
              rotulos={rotulos}
              series={series}
              eixo={{ minimo: 1, maximo: clubes.length, invertido: true }}
              formatar={formatarPosicao}
            />
          </div>
          <Observacoes evolucao={evolucao} />
          {evolucao.some((r) => r.tipo === 'publicada') && <Origem nome="Classificação publicada" fonte={fontePublicada} />}
          <details className="mt-3">
            <summary>Ver posições em tabela</summary>
            <TabelaPosicoes evolucao={evolucao} clubes={clubes} />
          </details>
        </>
      )}
    </section>
  );
}

function Observacoes({ evolucao }: { evolucao: RodadaDaEvolucao[] }) {
  const publicadas = evolucao.filter((r) => r.tipo === 'publicada');
  const haCalculadas = evolucao.some((r) => r.tipo === 'calculada');
  const incompletas = evolucao.filter((r) => r.faltam > 0);
  const haEmpate = evolucao.some((r) => r.linhas.some((l) => l.posicaoFim > l.posicao));
  return (
    <div className="small">
      {publicadas.length > 0 && (
        <p className="mb-1">
          {publicadas.length === 1 ? 'A rodada' : 'As rodadas'} {enumerar(publicadas)} {publicadas.length === 1 ? 'usa' : 'usam'} a tabela publicada pela FPF.
          {haCalculadas && ' As demais posições são calculadas com os resultados registrados.'}
        </p>
      )}
      {publicadas.length === 0 && <p className="mb-1">Posições calculadas com os resultados registrados até cada rodada.</p>}
      {incompletas.length > 0 && (
        <p className="mb-1">
          * Jogos que faltam até a rodada: {incompletas.map((r) => `${r.faltam} na R${r.rodada}`).join('; ')}.
        </p>
      )}
      {haEmpate && <p className="mb-1">Clubes empatados ficam no mesmo ponto do gráfico, na primeira posição da faixa. A tabela de posições mostra a faixa inteira.</p>}
    </div>
  );
}

function TabelaPosicoes({ evolucao, clubes }: { evolucao: RodadaDaEvolucao[]; clubes: Clube[] }) {
  return (
    <div className="rolagem mt-2" tabIndex={0} role="region" aria-label="Posição por rodada">
      <table className="table posicoes">
        <caption className="visually-hidden">Posição de cada clube por rodada</caption>
        <thead>
          <tr>
            <th scope="col">Clube</th>
            {evolucao.map(({ rodada, rotulo, faltam }) => (
              <th key={rodada} scope="col">
                <span aria-hidden="true">{rotulo}</span>
                <span className="visually-hidden">Rodada {rodada}{faltam > 0 && ', incompleta'}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {clubes.map(({ id, nome }) => (
            <tr key={id}>
              <th scope="row">{nome}</th>
              {linhasDoClube(evolucao, id).map((linha, i) => (
                <td key={evolucao[i]?.rodada}>{linha ? formatarFaixa(linha.posicao, linha.posicaoFim) : <span aria-label="sem dados">–</span>}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
