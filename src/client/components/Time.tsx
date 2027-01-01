import type { Clube } from '../../shared/types/comum.ts';
import { Escudo } from './Escudo.tsx';

/** Escudo e nome de um dos clubes de um confronto. */
export function Time({ clube }: { clube: Clube }) {
  return (
    <span className="time">
      <Escudo clube={clube} />
      <span>{clube.nome}</span>
    </span>
  );
}
