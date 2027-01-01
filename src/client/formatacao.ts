/** Data de calendário (AAAA-MM-DD) por extenso curto, sem conversão de fuso. */
export const formatarDia = (data: string) => data.split('-').reverse().join('/');

/** Dia de calendário com o dia da semana: "sábado, 09/01/2027". */
export const formatarDiaDaSemana = (data: string) =>
  `${new Date(`${data}T12:00:00Z`).toLocaleDateString('pt-BR', { weekday: 'long', timeZone: 'UTC' })}, ${formatarDia(data)}`;

/** Dia (AAAA-MM-DD) em que o jogo é exibido: o do início no fuso do navegador ou, sem horário, a data registrada. */
export const diaExibido = (data: string | null, inicioUtc: string | null, fuso?: string) =>
  inicioUtc ? new Date(inicioUtc).toLocaleDateString('sv-SE', { timeZone: fuso }) : data;

/** Faixa de posições: "3º", ou "3º–4º" quando há empate pendente. */
export const formatarFaixa = (inicio: number, fim: number) => (fim > inicio ? `${inicio}º–${fim}º` : `${inicio}º`);

/** Texto exibido e o seu equivalente para leitores de tela. */
export interface Descricao {
  visivel: string;
  lido: string;
}

const NAO_DISPONIVEL: Descricao = { visivel: 'n/d', lido: 'não disponível' };

export function descreverNumero(numero: number | null): Descricao {
  return numero === null ? NAO_DISPONIVEL : { visivel: `${numero}`, lido: `${numero}` };
}

export function descreverPosicao(posicao: number | null): Descricao {
  return posicao === null ? NAO_DISPONIVEL : { visivel: `${posicao}º`, lido: `${posicao}º` };
}

/** Posições ganhas (valor positivo) ou perdidas (negativo). O espaço não separa o símbolo do número em telas estreitas. */
export function descreverVariacao(variacao: number | null): Descricao {
  if (variacao === null) return NAO_DISPONIVEL;
  if (variacao === 0) return { visivel: '=', lido: 'sem mudança' };
  const n = Math.abs(variacao);
  const posicoes = n === 1 ? '1 posição' : `${n} posições`;
  return variacao > 0 ? { visivel: `▲\u00a0${n}`, lido: `subiu ${posicoes}` } : { visivel: `▼\u00a0${n}`, lido: `caiu ${posicoes}` };
}

/** Data e horário de um jogo, no fuso do navegador. O fuso só é informado nos testes. */
export function formatarInicio(data: string | null, inicioUtc: string | null, fuso?: string): string {
  if (inicioUtc) {
    return new Date(inicioUtc).toLocaleString('pt-BR', {
      timeZone: fuso, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }
  return data ? `${formatarDia(data)}, horário a definir` : 'Data a definir';
}

/** Começo do e-mail, sem a parte depois do `+`, que é uma etiqueta. Não tenta adivinhar o nome da pessoa. */
export function nomeDoEmail(email: string): string {
  const [local = ''] = email.split('@');
  return local.split('+')[0] || local;
}

/** Tempo de espera em segundos ou, a partir de 1 minuto, em minutos inteiros, arredondados para cima. */
export function formatarEspera(segundos: number): string {
  if (segundos < 60) return segundos === 1 ? '1 segundo' : `${segundos} segundos`;
  const minutos = Math.ceil(segundos / 60);
  return minutos === 1 ? '1 minuto' : `${minutos} minutos`;
}
