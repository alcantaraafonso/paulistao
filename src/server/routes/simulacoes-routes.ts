import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { dadosSimulacaoSchema, type DadosSimulacao } from '../../shared/types/simulacoes.ts';
import type { ContaService } from '../services/conta-service.ts';
import { LIMITE_DE_SIMULACOES, type Gravacao, type SimulacoesService } from '../services/simulacoes-service.ts';

const SEM_SESSAO = { error: 'É preciso entrar.' };
const NAO_ENCONTRADA = { error: 'Simulação não encontrada' };
const INVALIDA = { error: 'Simulação inválida' };
const idSchema = z.object({ id: z.string() });

interface Dependencias {
  conta: Pick<ContaService, 'identificar'>;
  simulacoes: SimulacoesService;
}

/** Registradas dentro de `areaDaConta`, que lê os cookies e confere a origem. */
export function simulacoesRoutes({ conta, simulacoes }: Dependencias): FastifyPluginAsync {
  const quem = (req: FastifyRequest) => conta.identificar(req.cookies.sessao);
  const idDe = (req: FastifyRequest) => idSchema.parse(req.params).id;

  function salvar(req: FastifyRequest, reply: FastifyReply, codigo: number, gravar: (usuarioId: string, dados: DadosSimulacao) => Gravacao) {
    const usuarioId = quem(req);
    if (!usuarioId) return reply.code(401).send(SEM_SESSAO);
    const corpo = dadosSimulacaoSchema.safeParse(req.body);
    if (!corpo.success) return reply.code(400).send(INVALIDA);
    const r = gravar(usuarioId, corpo.data);
    if (r.tipo === 'salva') return reply.code(codigo).send(r.simulacao);
    if (r.tipo === 'limite') return reply.code(409).send({ error: `Limite de ${LIMITE_DE_SIMULACOES} simulações atingido` });
    return r.tipo === 'invalida' ? reply.code(400).send(INVALIDA) : reply.code(404).send(NAO_ENCONTRADA);
  }

  return async (app) => {
    app.get('/simulacoes', async (req, reply) => {
      const usuarioId = quem(req);
      return usuarioId ? simulacoes.listar(usuarioId) : reply.code(401).send(SEM_SESSAO);
    });

    app.get('/simulacoes/:id', async (req, reply) => {
      const usuarioId = quem(req);
      if (!usuarioId) return reply.code(401).send(SEM_SESSAO);
      return simulacoes.buscar(usuarioId, idDe(req)) ?? reply.code(404).send(NAO_ENCONTRADA);
    });

    app.post('/simulacoes', async (req, reply) => salvar(req, reply, 201, simulacoes.criar));

    app.put('/simulacoes/:id', async (req, reply) => salvar(req, reply, 200, (usuarioId, dados) => simulacoes.substituir(usuarioId, idDe(req), dados)));

    app.delete('/simulacoes/:id', async (req, reply) => {
      const usuarioId = quem(req);
      if (!usuarioId) return reply.code(401).send(SEM_SESSAO);
      return simulacoes.excluir(usuarioId, idDe(req)) ? reply.code(204).send() : reply.code(404).send(NAO_ENCONTRADA);
    });
  };
}
