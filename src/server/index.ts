import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { criarApp } from './app.ts';
import { abrirBanco, caminhoDoBanco, ErroOperacional } from './db/conexao.ts';
import { RAIZ } from './raiz.ts';

const COMPILADO = import.meta.dirname === join(RAIZ, 'dist/server');

function lerPorta(): number {
  const porta = Number(process.env.PORT ?? 3000);
  if (!Number.isInteger(porta) || porta < 0 || porta > 65535) throw new ErroOperacional(`PORT inválida: "${process.env.PORT}"`);
  return porta;
}

try {
  const porta = lerPorta();
  const clientDir = COMPILADO ? join(RAIZ, 'dist/client') : undefined;
  if (clientDir && !existsSync(join(clientDir, 'index.html'))) throw new ErroOperacional('Interface não compilada. Execute "npm run build".');
  const banco = abrirBanco(caminhoDoBanco());
  const app = criarApp({ banco, clientDir, logger: { level: 'warn' } });

  for (const sinal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(sinal, async () => {
      await app.close();
      banco.$client.close();
      process.exit(0);
    });
  }
  await app.listen({ port: porta });
  console.log(`${clientDir ? 'Portal' : 'API'} em http://localhost:${porta}`);
} catch (erro) {
  console.error(erro instanceof ErroOperacional ? `Erro: ${erro.message}` : erro);
  process.exit(1);
}
