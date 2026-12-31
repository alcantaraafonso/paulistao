import type { LinhaRanking } from '../../shared/types/ranking.ts';
import { descreverPosicao, descreverVariacao, type Descricao } from '../formatacao.ts';
import { Cabecalho } from './Cabecalho.tsx';
import { Escudo } from './Escudo.tsx';

export function TabelaRanking({ titulo, linhas }: { titulo: string; linhas: LinhaRanking[] }) {
  const faltaDado = linhas.some((l) => l.posicaoSp === null || l.posicaoBr === null || l.variacao === null);
  return (
    <>
      <div className="rolagem" tabIndex={0} role="region" aria-label={titulo}>
        <table className="table classificacao">
          <caption className="visually-hidden">{titulo}</caption>
          <thead>
            <tr>
              <Cabecalho sigla="SP" nome="Posição entre os clubes paulistas" />
              <th scope="col">Clube</th>
              <th scope="col">Pontos</th>
              <Cabecalho sigla="Brasil" nome="Posição no ranking nacional" />
              <Cabecalho sigla="Var." nome="Variação no ranking nacional em relação a 2026" />
            </tr>
          </thead>
          <tbody>
            {linhas.map(({ nome, clube, posicaoSp, posicaoBr, pontos, variacao }) => (
              <tr key={nome} className={clube ? 'participante' : undefined}>
                <td><Valor {...descreverPosicao(posicaoSp)} /></td>
                <th scope="row">
                  <span className="d-flex align-items-center gap-2">
                    <Escudo clube={clube} />
                    <span>
                      {nome}
                      {clube && <span className="visually-hidden">, disputa o Paulistão 2027</span>}
                    </span>
                  </span>
                </th>
                <td>{pontos.toLocaleString('pt-BR')}</td>
                <td><Valor {...descreverPosicao(posicaoBr)} /></td>
                <td><Valor {...descreverVariacao(variacao)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="small mt-2 mb-3">
        <ul className="legenda">
          <li className="participante">Disputa o Paulistão 2027</li>
        </ul>
        <p className="text-body-secondary mb-0">
          Var.: variação de posições no ranking nacional em relação a 2026.
          {faltaDado && ' n/d: não disponível na fonte.'}
        </p>
      </div>
    </>
  );
}

function Valor({ visivel, lido }: Descricao) {
  if (visivel === lido) return visivel;
  return (
    <>
      <span aria-hidden="true">{visivel}</span>
      <span className="visually-hidden">{lido}</span>
    </>
  );
}
