import { useEffect } from 'react';
import { useOutletContext } from 'react-router';

export type DefinirTitulo = (titulo: string | null) => void;

/** Título da aba enquanto a página estiver aberta. Sem ele, vale o nome da área. */
export function useTitulo(titulo: string | null): void {
  const definir = useOutletContext<DefinirTitulo>();
  useEffect(() => {
    definir(titulo);
    return () => definir(null);
  }, [definir, titulo]);
}
