import type { Descricao } from '../formatacao.ts';

/** Mostra um texto e, se for diferente, entrega outro aos leitores de tela. */
export function Valor({ visivel, lido }: Descricao) {
  if (visivel === lido) return visivel;
  return (
    <>
      <span aria-hidden="true">{visivel}</span>
      <span className="visually-hidden">{lido}</span>
    </>
  );
}
