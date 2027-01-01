import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { criarApp, type Login } from './app.ts';
import { lerConfiguracao, type Configuracao } from './configuracao.ts';
import { abrirBanco, caminhoDoBanco, ErroOperacional } from './db/conexao.ts';
import { criarEnvioPorSmtp, mostrarNoTerminal } from './integracoes/email.ts';
import { criarGoogle } from './integracoes/google.ts';
import { RAIZ } from './raiz.ts';

const COMPILADO = import.meta.dirname === join(RAIZ, 'dist/server');

function montarLogin({ portal, google, email, contato }: Configuracao): Login {
  return {
    portal,
    contato,
    google: google && criarGoogle({ ...google, retorno: `${portal}/api/entrar/google/retorno` }),
    // O portal compilado nunca mostra códigos no terminal.
    enviarCodigo: email ? criarEnvioPorSmtp(email) : COMPILADO ? null : mostrarNoTerminal,
  };
}

try {
  const configuracao = lerConfiguracao(process.env, { compilado: COMPILADO });
  const { porta } = configuracao;
  const clientDir = COMPILADO ? join(RAIZ, 'dist/client') : undefined;
  if (clientDir && !existsSync(join(clientDir, 'index.html'))) throw new ErroOperacional('Interface não compilada. Execute "npm run build".');
  const banco = abrirBanco(caminhoDoBanco());
  const app = criarApp({ banco, clientDir, logger: { level: 'warn' }, login: montarLogin(configuracao) });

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
