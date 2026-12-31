import { useEffect, useState } from 'react';

export type Consulta<T> = { fase: 'carregando' } | { fase: 'erro' } | { fase: 'pronta'; dados: T };

/** Consulta a API ao abrir a página. `buscar` deve ser estável, pois a consulta se repete quando ela muda: declarada fora do componente ou, se depender de um parâmetro, com `useCallback`. */
export function useConsulta<T>(buscar: (signal: AbortSignal) => Promise<T>): { consulta: Consulta<T>; tentarNovamente: () => void } {
  const [consulta, setConsulta] = useState<Consulta<T>>({ fase: 'carregando' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controle = new AbortController();
    buscar(controle.signal).then(
      (dados) => setConsulta({ fase: 'pronta', dados }),
      () => { if (!controle.signal.aborted) setConsulta({ fase: 'erro' }); },
    );
    return () => controle.abort();
  }, [buscar, tentativa]);

  const tentarNovamente = () => {
    setConsulta({ fase: 'carregando' });
    setTentativa((n) => n + 1);
  };
  return { consulta, tentarNovamente };
}
