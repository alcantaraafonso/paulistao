import type { FastifyPluginAsync } from 'fastify';
import type { SimuladorService } from '../services/simulador-service.ts';

export function simuladorRoutes(service: SimuladorService): FastifyPluginAsync {
  return async (app) => {
    app.get('/simulador', async () => service.consultar());
  };
}
