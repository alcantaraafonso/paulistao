import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { RAIZ } from './raiz.ts';

const ENV = '--env-file-if-exists=.env';

/** Sobe a API e o Vite juntos. Quando um termina, o outro também é encerrado. */
const processos = [
  [ENV, '--watch', 'src/server/index.ts'],
  [ENV, join(RAIZ, 'node_modules/vite/bin/vite.js')],
].map((argumentos) => spawn(process.execPath, argumentos, { cwd: RAIZ, stdio: 'inherit' }));

const encerrar = () => { for (const p of processos) p.kill(); };

for (const p of processos) {
  p.once('exit', (codigo) => {
    process.exitCode ??= codigo ?? 0;
    encerrar();
  });
}
for (const sinal of ['SIGINT', 'SIGTERM'] as const) process.on(sinal, encerrar);
