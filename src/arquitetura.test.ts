import { globSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { expect, test } from 'vitest';

const RAIZ = resolve(import.meta.dirname);
const IMPORT = /(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g;

/** Imports de cada arquivo da camada; os internos viram caminhos relativos a src. */
function importsDe(camada: string): { arquivo: string; destino: string }[] {
  return globSync(`${camada}/**/*.{ts,tsx}`, { cwd: RAIZ }).flatMap((arquivo) =>
    [...readFileSync(resolve(RAIZ, arquivo), 'utf8').matchAll(IMPORT)].map(([, alvo = '']) => ({
      arquivo,
      destino: alvo.startsWith('.') ? relative(RAIZ, resolve(RAIZ, dirname(arquivo), alvo)) : alvo,
    })),
  );
}

test('client e server não importam um do outro', () => {
  expect(importsDe('client').filter((i) => i.destino.startsWith('server/'))).toEqual([]);
  expect(importsDe('server').filter((i) => i.destino.startsWith('client/'))).toEqual([]);
});

test('shared só importa de si mesmo e do Zod', () => {
  const externos = importsDe('shared').filter((i) => !i.destino.startsWith('shared/'));
  expect(externos.filter((i) => i.destino !== 'zod' && i.destino !== 'vitest')).toEqual([]);
});

test('nenhum arquivo do portal importa do protótipo', () => {
  expect([...importsDe('client'), ...importsDe('server'), ...importsDe('shared')].filter((i) => i.destino.includes('prototipo'))).toEqual([]);
});
