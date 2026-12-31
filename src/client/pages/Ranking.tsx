import type { Ranking as DadosRanking } from '../../shared/types/ranking.ts';
import { EstadoConsulta } from '../components/EstadoConsulta.tsx';
import { Origem } from '../components/Origem.tsx';
import { TabelaRanking } from '../components/TabelaRanking.tsx';
import { useConsulta } from '../consulta.ts';
import { buscarRanking } from '../services/ranking.ts';

export function Ranking() {
  const { consulta, tentarNovamente } = useConsulta(buscarRanking);
  return (
    <>
      <h1>Ranking FPF</h1>
      <EstadoConsulta consulta={consulta} carregando="Carregando o ranking…" erro="Não foi possível carregar o ranking." tentarNovamente={tentarNovamente} />
      {consulta.fase === 'pronta' && <Conteudo dados={consulta.dados} />}
    </>
  );
}

function Conteudo({ dados: { linhas, semPontuacao, fonte } }: { dados: DadosRanking }) {
  if (!linhas.length) return <p className="alert alert-warning">O ranking ainda não foi carregado.</p>;
  return (
    <>
      <p>
        A pontuação é do Ranking Nacional de Clubes da CBF: a FPF não publica um ranking próprio. A tabela traz os clubes paulistas citados na
        fonte, que podem não ser todos os do estado. O ranking não interfere na classificação, nos desempates nem no simulador.
      </p>
      <TabelaRanking titulo="Ranking dos clubes paulistas em 2027" linhas={linhas} />
      {semPontuacao.length > 0 && (
        <p>Participantes do Paulistão 2027 sem pontuação informada na fonte: {new Intl.ListFormat('pt-BR').format(semPontuacao)}.</p>
      )}
      <Origem nome="Ranking" fonte={fonte} />
    </>
  );
}
