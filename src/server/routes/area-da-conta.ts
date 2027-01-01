import fastifyCookie from '@fastify/cookie';
import type { FastifyError, FastifyPluginAsync, FastifyRequest } from 'fastify';
import { FalhaExterna } from '../integracoes/falha-externa.ts';

/** Reúne as rotas que dependem da sessão, com a mesma proteção para todas. As demais rotas da API não mudam. */
export function areaDaConta(portal: string, rotas: FastifyPluginAsync[]): FastifyPluginAsync {
  return async (app) => {
    await app.register(fastifyCookie);

    app.addHook('onRequest', async (req, reply) => {
      reply.header('cache-control', 'no-store');
      // Com o SameSite dos cookies, impede que outro site aja em nome do visitante.
      if (req.method !== 'GET' && req.method !== 'HEAD' && req.headers.origin !== portal) return reply.code(403).send({ error: 'Pedido recusado' });
    });

    app.setErrorHandler((erro: FastifyError, req, reply) => {
      if (erro.statusCode !== undefined && erro.statusCode < 500) return reply.code(erro.statusCode).send({ error: 'Requisição inválida' });
      registrarFalha(req, erro);
      return reply.code(500).send({ error: 'Erro interno. Tente novamente mais tarde.' });
    });

    for (const rota of rotas) await app.register(rota);
  };
}

/** Registra o tipo da falha e onde ocorreu. A mensagem fica de fora: as do banco e do SMTP podem conter dados do visitante. */
export function registrarFalha(req: FastifyRequest, erro: unknown): void {
  if (erro instanceof FalhaExterna) {
    req.log.error({ servico: erro.servico, codigo: erro.codigo }, 'Falha em serviço externo');
    return;
  }
  const { name, code, cause, stack } = erro as Partial<FastifyError & { cause: { code?: string } }>;
  const pilha = stack?.split('\n').filter((linha) => /^\s+at /.test(linha));
  req.log.error({ tipo: name, codigo: code ?? cause?.code, pilha }, 'Falha na conta');
}
