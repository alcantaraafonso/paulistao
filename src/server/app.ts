import fastifyStatic from '@fastify/static';
import Fastify, { type FastifyError, type FastifyInstance, type FastifyServerOptions } from 'fastify';
import { CLUBES_DESTAQUE } from './clubes-destaque.ts';
import type { Banco } from './db/conexao.ts';
import type { EnviarCodigo } from './integracoes/email.ts';
import type { Google } from './integracoes/google.ts';
import { criarClassificacaoRepository } from './repositories/classificacao-repository.ts';
import { criarClubesRepository } from './repositories/clubes-repository.ts';
import { criarContasRepository } from './repositories/contas-repository.ts';
import { criarJogosRepository } from './repositories/jogos-repository.ts';
import { criarProcedenciaRepository } from './repositories/procedencia-repository.ts';
import { criarRankingRepository } from './repositories/ranking-repository.ts';
import { criarSimulacoesRepository } from './repositories/simulacoes-repository.ts';
import { criarStatusRepository } from './repositories/status-repository.ts';
import { areaDaConta } from './routes/area-da-conta.ts';
import { classificacaoRoutes } from './routes/classificacao-routes.ts';
import { clubesRoutes } from './routes/clubes-routes.ts';
import { contaRoutes } from './routes/conta-routes.ts';
import { inicioRoutes } from './routes/inicio-routes.ts';
import { jogosRoutes } from './routes/jogos-routes.ts';
import { rankingRoutes } from './routes/ranking-routes.ts';
import { simulacoesRoutes } from './routes/simulacoes-routes.ts';
import { simuladorRoutes } from './routes/simulador-routes.ts';
import { statusRoutes } from './routes/status-routes.ts';
import { criarClassificacaoService } from './services/classificacao-service.ts';
import { criarClubesService } from './services/clubes-service.ts';
import { criarCodigosService } from './services/codigos.ts';
import { criarContaService } from './services/conta-service.ts';
import { criarInicioService } from './services/inicio-service.ts';
import { criarJogosService } from './services/jogos-service.ts';
import { criarRankingService } from './services/ranking-service.ts';
import { criarSimulacoesService } from './services/simulacoes-service.ts';
import { criarSimuladorService } from './services/simulador-service.ts';
import { criarStatusService } from './services/status-service.ts';

/** Formas de entrada. Sem elas, o portal funciona sem login. */
export interface Login {
  google: Google | null;
  enviarCodigo: EnviarCodigo | null;
  contato: string | null;
  /** Origem em que o portal é aberto. */
  portal: string;
}

const SEM_LOGIN: Login = { google: null, enviarCodigo: null, contato: null, portal: 'http://localhost:3000' };
const MINUTO = 60 * 1000;

interface Opcoes {
  banco: Banco;
  /** Pasta da interface compilada. Em desenvolvimento, quem a entrega é o Vite. */
  clientDir?: string;
  logger?: FastifyServerOptions['logger'];
  /** Data atual; os testes a fixam. */
  agora?: () => Date;
  login?: Login;
}

/** Monta o servidor e suas dependências, sem abrir porta. */
export function criarApp({ banco, clientDir, logger = false, agora = () => new Date(), login = SEM_LOGIN }: Opcoes): FastifyInstance {
  const app = Fastify({ logger });
  const statusService = criarStatusService(criarStatusRepository(banco));
  const procedencia = criarProcedenciaRepository(banco);
  const classificacao = criarClassificacaoRepository(banco);
  const classificacaoService = criarClassificacaoService(classificacao, procedencia);
  const clubesService = criarClubesService(criarClubesRepository(banco), procedencia, agora);
  const jogos = criarJogosRepository(banco);
  const jogosService = criarJogosService(jogos, procedencia, agora);
  const simuladorService = criarSimuladorService({ classificacao: classificacaoService, registros: classificacao, jogos, agora });
  const ranking = criarRankingRepository(banco);
  const rankingService = criarRankingService(ranking, procedencia);
  const inicioService = criarInicioService({
    jogos,
    ranking,
    procedencia,
    clubesDestaque: CLUBES_DESTAQUE,
    agora,
  });

  const contaService = criarContaService({ contas: criarContasRepository(banco), agora });
  const simulacoesService = criarSimulacoesService({ simulacoes: criarSimulacoesRepository(banco), registros: classificacao, jogos, agora });
  const codigosService = login.enviarCodigo && criarCodigosService({ enviar: login.enviarCodigo, agora });

  const limpar = () => {
    try {
      codigosService?.limpar();
      contaService.limparVencidas();
    } catch (erro) {
      // O banco pode estar ocupado por uma carga: a próxima limpeza resolve.
      app.log.error({ tipo: (erro as Error).name }, 'Falha ao limpar sessões vencidas');
    }
  };
  limpar();
  const limpeza = setInterval(limpar, MINUTO).unref();
  app.addHook('onClose', async () => clearInterval(limpeza));

  app.setErrorHandler((erro: FastifyError, req, reply) => {
    const codigo = erro.statusCode ?? 500;
    if (codigo < 500) return reply.code(codigo).send({ error: 'Requisição inválida' });
    req.log.error(erro);
    return reply.code(500).send({ error: 'Erro interno. Tente novamente mais tarde.' });
  });

  app.register(statusRoutes(statusService), { prefix: '/api' });
  app.register(inicioRoutes(inicioService), { prefix: '/api' });
  app.register(jogosRoutes(jogosService), { prefix: '/api' });
  app.register(classificacaoRoutes(classificacaoService), { prefix: '/api' });
  app.register(simuladorRoutes(simuladorService), { prefix: '/api' });
  app.register(clubesRoutes(clubesService), { prefix: '/api' });
  app.register(rankingRoutes(rankingService), { prefix: '/api' });
  app.register(areaDaConta(login.portal, [
    contaRoutes({ conta: contaService, codigos: codigosService, google: login.google, contato: login.contato, portal: login.portal, agora }),
    simulacoesRoutes({ conta: contaService, simulacoes: simulacoesService }),
  ]), { prefix: '/api' });
  if (clientDir) app.register(fastifyStatic, { root: clientDir });

  app.setNotFoundHandler((req, reply) => {
    if (!clientDir || req.method !== 'GET' || req.url.startsWith('/api')) {
      return reply.code(404).send({ error: 'Recurso não encontrado' });
    }
    return reply.sendFile('index.html');
  });

  return app;
}
