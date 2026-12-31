import fastifyStatic from '@fastify/static';
import Fastify, { type FastifyError, type FastifyInstance, type FastifyServerOptions } from 'fastify';
import type { Banco } from './db/conexao.ts';
import { criarStatusRepository } from './repositories/status-repository.ts';
import { statusRoutes } from './routes/status-routes.ts';
import { criarStatusService } from './services/status-service.ts';

interface Opcoes {
  banco: Banco;
  /** Pasta da interface compilada. Em desenvolvimento, quem a entrega é o Vite. */
  clientDir?: string;
  logger?: FastifyServerOptions['logger'];
}

/** Monta o servidor e suas dependências, sem abrir porta. */
export function criarApp({ banco, clientDir, logger = false }: Opcoes): FastifyInstance {
  const app = Fastify({ logger });
  const statusService = criarStatusService(criarStatusRepository(banco));

  app.setErrorHandler((erro: FastifyError, req, reply) => {
    const codigo = erro.statusCode ?? 500;
    if (codigo < 500) return reply.code(codigo).send({ error: 'Requisição inválida' });
    req.log.error(erro);
    return reply.code(500).send({ error: 'Erro interno. Tente novamente mais tarde.' });
  });

  app.register(statusRoutes(statusService), { prefix: '/api' });
  if (clientDir) app.register(fastifyStatic, { root: clientDir });

  app.setNotFoundHandler((req, reply) => {
    if (!clientDir || req.method !== 'GET' || req.url.startsWith('/api')) {
      return reply.code(404).send({ error: 'Recurso não encontrado' });
    }
    return reply.sendFile('index.html');
  });

  return app;
}
