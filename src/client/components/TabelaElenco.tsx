import type { Jogador } from '../../shared/types/clubes.ts';
import { agruparElenco, dadosDoElenco, type DadoOpcional } from '../elenco.ts';
import { descreverNumero } from '../formatacao.ts';
import { Cabecalho } from './Cabecalho.tsx';
import { Valor } from './Valor.tsx';

const COLUNAS: Record<Exclude<DadoOpcional, 'numero'>, { sigla: string; nome: string }> = {
  idade: { sigla: 'Idade', nome: 'Idade' },
  gols: { sigla: 'Gols', nome: 'Gols no Paulistão' },
  participacoes: { sigla: 'Part.', nome: 'Participações no Paulistão' },
};

const NA_NOTA: Record<DadoOpcional, string> = {
  numero: 'número',
  idade: 'data de nascimento',
  gols: 'gols no Paulistão',
  participacoes: 'participações no Paulistão',
};

export function TabelaElenco({ titulo, jogadores }: { titulo: string; jogadores: Jogador[] }) {
  const { presentes, ausentes } = dadosDoElenco(jogadores);
  const comNumero = presentes.includes('numero');
  const colunas = presentes.filter((d) => d !== 'numero');
  const faltaAlgum = jogadores.some((j) => presentes.some((d) => j[d] === null));
  return (
    <>
      <div className="rolagem" tabIndex={0} role="region" aria-label={titulo}>
        <table className="table elenco">
          <caption className="visually-hidden">{titulo}</caption>
          <thead>
            <tr>
              {comNumero && <Cabecalho sigla="Nº" nome="Número" />}
              <th scope="col">Jogador</th>
              <th scope="col">Posição</th>
              {colunas.map((d) => <Cabecalho key={d} {...COLUNAS[d]} />)}
            </tr>
          </thead>
          {agruparElenco(jogadores).map((grupo) => (
            <tbody key={grupo.nome}>
              <tr>
                <th scope="rowgroup" colSpan={2 + presentes.length} className="setor">
                  {grupo.nome} ({grupo.itens.length})
                </th>
              </tr>
              {grupo.itens.map((j) => (
                <tr key={j.id}>
                  {comNumero && <td><Valor {...descreverNumero(j.numero)} /></td>}
                  <th scope="row">{j.nome}</th>
                  <td>{j.posicao ?? <Valor {...descreverNumero(null)} />}</td>
                  {colunas.map((d) => <td key={d}><Valor {...descreverNumero(j[d])} /></td>)}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <p className="small text-body-secondary mt-2 mb-1">
        {faltaAlgum && 'n/d: não disponível na fonte. '}
        {ausentes.length > 0 && `A fonte não traz, para nenhum jogador deste elenco: ${new Intl.ListFormat('pt-BR').format(ausentes.map((d) => NA_NOTA[d]))}.`}
      </p>
    </>
  );
}
