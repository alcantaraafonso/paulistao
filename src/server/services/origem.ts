/** A origem gravada cita os arquivos do projeto, que não interessam ao visitante. */
export const semCaminhos = (origem: string | null | undefined) => origem?.replace(/,? conforme fontes\/[^\s;,]+/g, '') ?? null;
