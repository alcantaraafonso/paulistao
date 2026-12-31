/** A origem gravada cita os arquivos do projeto, cujos caminhos não interessam ao visitante. */
export const semCaminhos = (origem: string | null | undefined) =>
  origem?.replace(/,? conforme fontes\/[^\s;,]+/g, '').replace(/fontes\/[^\s;,]+/g, 'arquivo do projeto') ?? null;
