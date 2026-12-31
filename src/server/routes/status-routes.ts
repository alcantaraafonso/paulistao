import type { FastifyPluginAsync } from 'fastify';
import type { StatusService } from '../services/status-service.ts';

export function statusRoutes(service: StatusService): FastifyPluginAsync {
  return async (app) => {
    app.get('/status', async () => service.consultar());
  };
}
