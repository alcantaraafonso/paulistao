import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** Raiz do projeto, tanto a partir de src/server quanto do arquivo compilado em dist/server. */
function localizarRaiz(pasta: string): string {
  if (existsSync(join(pasta, 'package.json'))) return pasta;
  const acima = dirname(pasta);
  if (acima === pasta) throw new Error('Raiz do projeto não encontrada.');
  return localizarRaiz(acima);
}

export const RAIZ = localizarRaiz(import.meta.dirname);
