import type { FastifyPluginAsync } from 'fastify';
import type { JogosService } from '../services/jogos-service.ts';

export function jogosRoutes(service: JogosService): FastifyPluginAsync {
  return async (app) => {
    app.get('/jogos', async () => service.consultar());
  };
}
