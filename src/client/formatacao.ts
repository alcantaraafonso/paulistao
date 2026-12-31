/** Data de calendário (AAAA-MM-DD) por extenso curto, sem conversão de fuso. */
export const formatarDia = (data: string) => data.split('-').reverse().join('/');

/** Faixa de posições: "3º", ou "3º–4º" quando há empate pendente. */
export const formatarFaixa = (inicio: number, fim: number) => (fim > inicio ? `${inicio}º–${fim}º` : `${inicio}º`);

/** Data e horário de um jogo, no fuso do navegador. O fuso só é informado nos testes. */
export function formatarInicio(data: string | null, inicioUtc: string | null, fuso?: string): string {
  if (inicioUtc) {
    return new Date(inicioUtc).toLocaleString('pt-BR', {
      timeZone: fuso, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }
  return data ? `${formatarDia(data)}, horário a definir` : 'Data a definir';
}
