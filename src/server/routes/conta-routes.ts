import { randomBytes } from 'node:crypto';
import fastifyCookie, { type CookieSerializeOptions } from '@fastify/cookie';
import type { FastifyError, FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { resolverRetorno } from '../../shared/retorno.ts';
import { codigoSchema, emailSchema, type CodigoRecusado, type Conta, type ErroDeEntrada } from '../../shared/types/conta.ts';
import { FalhaExterna } from '../integracoes/falha-externa.ts';
import type { Google, PedidoGoogle } from '../integracoes/google.ts';
import { VALIDADE_DO_CODIGO, type CodigosService } from '../services/codigos.ts';
import { DURACAO_DA_SESSAO, type ContaService } from '../services/conta-service.ts';

interface Dependencias {
  conta: ContaService;
  /** Nulo quando a entrada por e-mail não está configurada. */
  codigos: CodigosService | null;
  /** Nulo quando a entrada com o Google não está configurada. */
  google: Google | null;
  contato: string | null;
  /** Origem em que o portal é aberto. */
  portal: string;
  agora: () => Date;
}

const VALIDADE_DO_PEDIDO = 10 * 60 * 1000;
const NAO_ENCONTRADO = { error: 'Recurso não encontrado' };

const pedidoSchema = z.object({ state: z.string(), nonce: z.string(), verificador: z.string(), voltar: z.string(), feitoEm: z.number() });
type PedidoGuardado = z.infer<typeof pedidoSchema>;
const consultaSchema = z.object({ voltar: z.string().optional() });
const voltaSchema = z.object({ state: z.string().optional(), code: z.string().optional(), error: z.string().optional() });

export function contaRoutes({ conta, codigos, google, contato, portal, agora }: Dependencias): FastifyPluginAsync {
  const protecao: CookieSerializeOptions = { path: '/', httpOnly: true, sameSite: 'lax', secure: portal.startsWith('https:') };
  const guardar = (reply: FastifyReply, nome: string, valor: string, duracaoMs: number) =>
    reply.setCookie(nome, valor, { ...protecao, maxAge: duracaoMs / 1000 });
  const apagar = (reply: FastifyReply, nome: string) => reply.clearCookie(nome, protecao);

  return async (app) => {
    await app.register(fastifyCookie);

    app.addHook('onRequest', async (req, reply) => {
      reply.header('cache-control', 'no-store');
      // Com o SameSite dos cookies, impede que outro site aja em nome do visitante.
      if (req.method !== 'GET' && req.method !== 'HEAD' && req.headers.origin !== portal) return reply.code(403).send({ error: 'Pedido recusado' });
    });

    app.setErrorHandler((erro: FastifyError, req, reply) => {
      if (erro.statusCode !== undefined && erro.statusCode < 500) return reply.code(erro.statusCode).send({ error: 'Requisição inválida' });
      registrarFalha(req, erro);
      return reply.code(500).send({ error: 'Erro interno. Tente novamente mais tarde.' });
    });

    app.get('/conta', async (req): Promise<Conta> => ({
      usuario: conta.consultar(req.cookies.sessao),
      formas: { google: google !== null, email: codigos !== null },
      contato,
      codigoPendente: codigos?.pendente(req.cookies.entrada) ?? null,
    }));

    app.delete('/conta', async (req, reply) => {
      const excluida = conta.excluir(req.cookies.sessao);
      apagar(reply, 'sessao');
      return excluida ? reply.code(204).send() : reply.code(401).send({ error: 'É preciso entrar de novo.' });
    });

    app.post('/sair', async (req, reply) => {
      conta.sair(req.cookies.sessao);
      return apagar(reply, 'sessao').code(204).send();
    });

    if (codigos) rotasDoCodigo(codigos);
    else for (const url of ['/entrar/codigo', '/entrar/codigo/confirmar']) app.post(url, async (_, reply) => reply.code(404).send(NAO_ENCONTRADO));
    if (google) rotasDoGoogle(google);

    function rotasDoCodigo(codigos: CodigosService) {
      app.post('/entrar/codigo', async (req, reply) => {
        const corpo = z.object({ email: emailSchema }).safeParse(req.body);
        if (!corpo.success) return reply.code(400).send({ error: 'E-mail inválido' });
        try {
          const r = await codigos.pedir(corpo.data.email, req.ip, req.cookies.entrada);
          if (r.tipo === 'espera') return reply.code(429).send({ error: 'Limite de envios atingido', esperaSegundos: r.segundos });
          return guardar(reply, 'entrada', r.chave, VALIDADE_DO_CODIGO).code(204).send();
        } catch (erro) {
          if (!(erro instanceof FalhaExterna)) throw erro;
          registrarFalha(req, erro);
          return reply.code(502).send({ error: 'Não foi possível enviar o código' });
        }
      });

      app.post('/entrar/codigo/confirmar', async (req, reply) => {
        const corpo = z.object({ codigo: z.string().max(100) }).safeParse(req.body);
        if (!corpo.success) return reply.code(400).send({ error: 'Requisição inválida' });
        const lido = codigoSchema.safeParse(corpo.data.codigo);
        const r = codigos.confirmar(req.cookies.entrada, lido.success ? lido.data : '');
        if (r.tipo === 'certo') {
          const token = conta.entrarPorEmail(r.email, req.cookies.sessao);
          apagar(reply, 'entrada');
          return guardar(reply, 'sessao', token, DURACAO_DA_SESSAO).code(204).send();
        }
        if (r.tipo === 'invalido') apagar(reply, 'entrada');
        return reply.code(400).send(
          (r.tipo === 'errado'
            ? { error: 'Código incorreto', motivo: 'codigo-errado', restantes: r.restantes }
            : { error: 'Código inválido ou vencido', motivo: 'codigo-invalido' }) satisfies CodigoRecusado,
        );
      });
    }

    function rotasDoGoogle(google: Google) {
      app.get('/entrar/google', async (req, reply) => {
        const consulta = consultaSchema.safeParse(req.query);
        const aleatorio = () => randomBytes(32).toString('base64url');
        const pedido: PedidoGoogle = { state: aleatorio(), nonce: aleatorio(), verificador: aleatorio() };
        const voltar = resolverRetorno(consulta.data?.voltar, portal);
        guardar(reply, 'google', codificar({ ...pedido, voltar, feitoEm: agora().getTime() }), VALIDADE_DO_PEDIDO);
        return reply.redirect(google.enderecoDeEntrada(pedido));
      });

      app.get('/entrar/google/retorno', async (req, reply) => {
        const pedido = decodificar(req.cookies.google);
        const volta = voltaSchema.safeParse(req.query);
        apagar(reply, 'google');
        const voltar = resolverRetorno(pedido?.voltar, portal);
        const recusar = (erro: ErroDeEntrada) => reply.redirect(`/entrar?${new URLSearchParams({ erro, voltar })}`);

        const daqui = pedido && volta.success && volta.data.state === pedido.state && agora().getTime() - pedido.feitoEm <= VALIDADE_DO_PEDIDO;
        if (!daqui) return recusar('falhou');
        if (volta.data.error === 'access_denied') return recusar('cancelado');
        if (!volta.data.code) return recusar('falhou');
        try {
          const r = conta.entrarPorGoogle(await google.identificar(volta.data.code, pedido), req.cookies.sessao);
          if (r.tipo !== 'entrou') return recusar(r.tipo);
          return guardar(reply, 'sessao', r.token, DURACAO_DA_SESSAO).redirect(voltar);
        } catch (erro) {
          // O navegador veio direto para cá: uma resposta em JSON apareceria crua para o visitante.
          registrarFalha(req, erro);
          return recusar('falhou');
        }
      });
    }
  };
}

const codificar = (pedido: PedidoGuardado) => Buffer.from(JSON.stringify(pedido)).toString('base64url');

function decodificar(cookie: string | undefined): PedidoGuardado | null {
  try {
    return pedidoSchema.parse(JSON.parse(Buffer.from(cookie ?? '', 'base64url').toString()));
  } catch {
    return null;
  }
}

/** Registra o tipo da falha e onde ocorreu. A mensagem fica de fora: as do banco e do SMTP podem conter o e-mail. */
function registrarFalha(req: FastifyRequest, erro: unknown): void {
  if (erro instanceof FalhaExterna) {
    req.log.error({ servico: erro.servico, codigo: erro.codigo }, 'Falha em serviço externo');
    return;
  }
  const { name, code, cause, stack } = erro as Partial<FastifyError & { cause: { code?: string } }>;
  const pilha = stack?.split('\n').filter((linha) => /^\s+at /.test(linha));
  req.log.error({ tipo: name, codigo: code ?? cause?.code, pilha }, 'Falha na conta');
}
