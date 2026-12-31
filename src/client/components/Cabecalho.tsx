/** Cabeçalho de coluna abreviado, com o nome completo para leitores de tela. */
export function Cabecalho({ sigla, nome }: { sigla: string; nome: string }) {
  return (
    <th scope="col" title={nome}>
      <span aria-hidden="true">{sigla}</span>
      <span className="visually-hidden">{nome}</span>
    </th>
  );
}
