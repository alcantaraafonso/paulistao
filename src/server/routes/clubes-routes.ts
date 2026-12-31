import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import type { ClubesService } from '../services/clubes-service.ts';

/** Sem exigir formato: um id malformado é só um clube que não existe. */
const parametros = z.object({ id: z.string() });

export function clubesRoutes(service: ClubesService): FastifyPluginAsync {
  return async (app) => {
    app.get('/clubes', async () => service.listar());
    app.get('/clubes/:id', async (req, reply) => {
      const clube = service.buscar(parametros.parse(req.params).id);
      return clube ?? reply.code(404).send({ error: 'Clube não encontrado' });
    });
  };
}
