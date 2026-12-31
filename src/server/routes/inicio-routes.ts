import type { FastifyPluginAsync } from 'fastify';
import type { InicioService } from '../services/inicio-service.ts';

export function inicioRoutes(service: InicioService): FastifyPluginAsync {
  return async (app) => {
    app.get('/inicio', async () => service.consultar());
  };
}
