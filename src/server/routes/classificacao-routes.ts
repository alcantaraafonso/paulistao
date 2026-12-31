import type { FastifyPluginAsync } from 'fastify';
import type { ClassificacaoService } from '../services/classificacao-service.ts';

export function classificacaoRoutes(service: ClassificacaoService): FastifyPluginAsync {
  return async (app) => {
    app.get('/classificacao', async () => service.consultar());
  };
}
