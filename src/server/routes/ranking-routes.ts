import type { FastifyPluginAsync } from 'fastify';
import type { RankingService } from '../services/ranking-service.ts';

export function rankingRoutes(service: RankingService): FastifyPluginAsync {
  return async (app) => {
    app.get('/ranking', async () => service.consultar());
  };
}
