import { useState } from 'react';
import type { Clube } from '../../shared/types/comum.ts';

/** Imagem decorativa: o nome do clube deve estar sempre ao lado. Sem clube, ocupa o mesmo espaço. */
export function Escudo({ clube }: { clube: Clube | null }) {
  const [falhou, setFalhou] = useState(false);
  if (!clube?.escudo || falhou) {
    return <span className="escudo escudo-ausente" aria-hidden="true">{clube?.sigla}</span>;
  }
  return <img className="escudo" src={`/escudos/${encodeURIComponent(clube.escudo)}`} alt="" onError={() => setFalhou(true)} />;
}
