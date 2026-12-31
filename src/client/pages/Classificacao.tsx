import { useEffect, useState } from 'react';
import { DESEMPATES } from '../../shared/classificacao/criterios.ts';
import type { Classificacao as DadosClassificacao, Divergencia, Fonte, Regulamento, RodadaClassificacao } from '../../shared/types/classificacao.ts';
import type { Clube } from '../../shared/types/inicio.ts';
import { TabelaClassificacao } from '../components/TabelaClassificacao.tsx';
import { formatarDia } from '../formatacao.ts';
import { buscarClassificacao } from '../services/classificacao.ts';

type Consulta = { fase: 'carregando' } | { fase: 'erro' } | { fase: 'pronta'; dados: DadosClassificacao };

const MOTIVOS: Record<NonNullable<DadosClassificacao['motivo']>, string> = {
  'sem-regulamento': 'O regulamento de 2027 ainda não foi carregado. Sem ele, não há pontuação nem critérios de desempate para calcular a classificação.',
  'sem-clubes': 'A lista de clubes participantes ainda não foi carregada.',
  'sem-jogos': 'Os jogos da primeira fase ainda não foram carregados.',
};

const CAMPOS: Record<Divergencia['campo'], string> = {
  posicao: 'posição', pontos: 'pontos', jogos: 'jogos', vitorias: 'vitórias', empates: 'empates', derrotas: 'derrotas',
  golsPro: 'gols pró', golsContra: 'gols contra', saldoGols: 'saldo de gols',
};

export function Classificacao() {
  const [consulta, setConsulta] = useState<Consulta>({ fase: 'carregando' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controle = new AbortController();
    buscarClassificacao(controle.signal).then(
      (dados) => setConsulta({ fase: 'pronta', dados }),
      () => { if (!controle.signal.aborted) setConsulta({ fase: 'erro' }); },
    );
    return () => controle.abort();
  }, [tentativa]);

  const tentarNovamente = () => {
    setConsulta({ fase: 'carregando' });
    setTentativa((n) => n + 1);
  };

  return (
    <>
      <h1>Classificação</h1>
      {consulta.fase === 'carregando' && <p role="status">Carregando a classificação…</p>}
      {consulta.fase === 'erro' && (
        <div className="alert alert-danger" role="alert">
          <p>Não foi possível carregar a classificação.</p>
          <button type="button" className="btn btn-primary" onClick={tentarNovamente}>
            Tentar novamente
          </button>
        </div>
      )}
      {consulta.fase === 'pronta' && <Conteudo dados={consulta.dados} />}
    </>
  );
}

function Conteudo({ dados: { motivo, regulamento, rodadaInicial, clubes, rodadas, fontes } }: { dados: DadosClassificacao }) {
  const [escolhida, setEscolhida] = useState(rodadaInicial);
  const atual = rodadas.find((r) => r.rodada === escolhida);
  return (
    <>
      {motivo && <p className="alert alert-warning">{MOTIVOS[motivo]}</p>}
      {atual && regulamento && (
        <section className="mb-5">
          {atual.rodada !== null && <EscolhaDeRodada rodadas={rodadas} escolhida={atual.rodada} aoEscolher={setEscolhida} />}
          <p role="status">{descrever(atual, clubes.length)}</p>
          <AvisosDaPublicada rodada={atual} clubes={clubes} />
          <TabelaClassificacao
            titulo={atual.rodada === null ? 'Classificação da primeira fase' : `Classificação até a rodada ${atual.rodada}`}
            linhas={atual.linhas}
            clubes={clubes}
            zonas={regulamento.zonas}
            avisarEmpates={atual.rodada !== null}
          />
          {atual.tipo === 'publicada' && <Origem nome="Classificação publicada" fonte={fontes.classificacaoPublicada} />}
          <Origem nome="Jogos" fonte={fontes.jogos} />
          <Origem nome="Regras" fonte={fontes.regulamento} />
        </section>
      )}
      {regulamento && <Regras regulamento={regulamento} />}
    </>
  );
}

function descrever({ rodada, tipo, jogosPendentes: faltam }: RodadaClassificacao, clubes: number): string {
  if (rodada === null) return `Ainda não há resultados: os ${clubes} clubes estão zerados e empatados, em ordem alfabética.`;
  const tabela = tipo === 'publicada' ? `Classificação publicada pela FPF para a rodada ${rodada}.` : `Classificação calculada com os resultados registrados até a rodada ${rodada}.`;
  if (!faltam) return tabela;
  return `${tabela} ${faltam === 1 ? 'Falta 1 jogo' : `Faltam ${faltam} jogos`} até essa rodada.`;
}

function EscolhaDeRodada({ rodadas, escolhida, aoEscolher }: { rodadas: RodadaClassificacao[]; escolhida: number; aoEscolher: (rodada: number) => void }) {
  return (
    <div className="mb-3">
      <label className="form-label small mb-1" htmlFor="rodada">
        Classificação até
      </label>
      <select id="rodada" className="form-select w-auto" value={escolhida} onChange={(e) => aoEscolher(Number(e.target.value))}>
        {rodadas.flatMap(({ rodada }) => rodada ?? []).reverse().map((rodada) => (
          <option key={rodada} value={rodada}>
            Rodada {rodada}
          </option>
        ))}
      </select>
    </div>
  );
}

function AvisosDaPublicada({ rodada: { rodada, tipo, comResultado, divergencias }, clubes }: { rodada: RodadaClassificacao; clubes: Clube[] }) {
  if (tipo !== 'publicada') return null;
  if (!comResultado) {
    return <p className="alert alert-warning">Os resultados da rodada {rodada} ainda não foram carregados. Por isso, a tabela publicada não foi comparada com o cálculo.</p>;
  }
  if (!divergencias.length) return null;
  const nome = (id: string) => clubes.find((c) => c.id === id)?.nome ?? id;
  return (
    <div className="alert alert-warning">
      <strong>A tabela publicada pela FPF difere do cálculo pelos resultados.</strong> A publicada prevalece.
      <ul className="mb-0 mt-2">
        {divergencias.map((d) => (
          <li key={`${d.clubeId}-${d.campo}`}>
            {nome(d.clubeId)}, {CAMPOS[d.campo]}: {d.publicada} na publicada, {d.calculada} no cálculo
          </li>
        ))}
      </ul>
    </div>
  );
}

function Origem({ nome, fonte }: { nome: string; fonte: Fonte }) {
  if (!fonte?.origem) return null;
  return (
    <p className="small text-body-secondary mb-1">
      {nome}: {fonte.origem}.{fonte.coletadoEm && ` Coleta em ${formatarDia(fonte.coletadoEm)}.`}
      {fonte.dataReferencia && ` Referência em ${formatarDia(fonte.dataReferencia)}.`}
    </p>
  );
}

function Regras({ regulamento: { versao, pontos, criteriosDesempate } }: { regulamento: Regulamento }) {
  return (
    <section>
      <h2>Pontuação e desempate</h2>
      <p>
        Vitória vale {pontos.vitoria}, empate {pontos.empate} e derrota {pontos.derrota}. Com os mesmos pontos, os critérios são aplicados nesta ordem:
      </p>
      <ol>
        {criteriosDesempate.map((criterio) => <li key={criterio}>{DESEMPATES[criterio].nome}</li>)}
      </ol>
      <p className="small text-body-secondary">Regulamento usado: {versao}.</p>
    </section>
  );
}
