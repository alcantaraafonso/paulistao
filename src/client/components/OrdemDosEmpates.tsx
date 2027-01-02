import type { Empate } from '../mata-mata.ts';
import { motivoDoEmpate } from '../textos.ts';

interface Props {
  fase: string;
  /** Nas quartas, as posições são da classificação; nas fases seguintes, da campanha de quem avançou. */
  pelaClassificacao: boolean;
  empates: Empate[];
  /** `n`: ordem da posição no grupo, a partir de 0. */
  aoEscolher: (entre: string[], n: number, clubeId: string | null) => void;
}

/** Pede a ordem dos empates que impedem a definição de um participante ou do mando. Nada vem escolhido. */
export function OrdemDosEmpates({ fase, pelaClassificacao, empates, aoEscolher }: Props) {
  const posicao = (n: number) => (pelaClassificacao ? `${n}º lugar` : n === 1 ? 'Melhor campanha' : `${n}ª melhor campanha`);
  return empates.map(({ entre, criterio, pedidas }) => {
    const nomes = pedidas[0]?.opcoes.map((c) => c.nome) ?? [];
    return (
      <div key={entre.join()} className="card card-body mb-3">
        <fieldset>
          <legend className="h6 float-none mb-1"><span className="visually-hidden">{fase}: </span>Empate entre {nomes.length} clubes</legend>
          <p className="small mb-2">
            {new Intl.ListFormat('pt-BR').format(nomes)}: {motivoDoEmpate(criterio)}. A ordem abaixo é escolhida por você, e não pela FPF, e não muda a tabela.
          </p>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-2">
            {pedidas.map(({ posicao: n, escolhido, opcoes }, i) => (
              <label key={n} className="col small">
                {posicao(n)}
                <select className="form-select" value={escolhido ?? ''} onChange={(e) => aoEscolher(entre, i, e.target.value || null)}>
                  <option value="">Escolha o clube</option>
                  {opcoes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    );
  });
}
