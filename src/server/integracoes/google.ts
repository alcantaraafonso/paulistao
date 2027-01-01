import { createHash } from 'node:crypto';
import { z } from 'zod';
import { FalhaExterna } from './falha-externa.ts';

const AUTORIZACAO = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN = 'https://oauth2.googleapis.com/token';
const EMISSORES = ['https://accounts.google.com', 'accounts.google.com'];

export interface IdentidadeGoogle {
  /** Identificador permanente da conta Google. */
  id: string;
  email: string;
  /** O Google garante que o endereço é desta pessoa. */
  emailGarantido: boolean;
}

/** Valores de um pedido de entrada, guardados no navegador até a volta. */
export interface PedidoGoogle {
  state: string;
  nonce: string;
  verificador: string;
}

export interface Google {
  enderecoDeEntrada(pedido: PedidoGoogle): string;
  /** Troca o código da volta pela identidade. Lança `FalhaExterna` se não conseguir. */
  identificar(codigo: string, pedido: PedidoGoogle): Promise<IdentidadeGoogle>;
}

interface Opcoes {
  clientId: string;
  clientSecret: string;
  /** Endereço da volta, igual ao cadastrado no Google. */
  retorno: string;
  agora?: () => Date;
  buscar?: typeof fetch;
  limiteMs?: number;
}

const respostaSchema = z.object({ id_token: z.string() });
const identidadeSchema = z.object({
  iss: z.string(),
  aud: z.string(),
  exp: z.number(),
  nonce: z.string(),
  sub: z.string().min(1),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  email_verified: z.union([z.boolean(), z.stringbool()]).default(false),
  hd: z.string().optional(),
});

export function criarGoogle({ clientId, clientSecret, retorno, agora = () => new Date(), buscar = fetch, limiteMs = 10_000 }: Opcoes): Google {
  async function trocar(codigo: string, verificador: string): Promise<string> {
    const signal = AbortSignal.timeout(limiteMs);
    let resposta: Response;
    let corpo: unknown;
    try {
      resposta = await buscar(TOKEN, {
        method: 'POST',
        signal,
        body: new URLSearchParams({
          grant_type: 'authorization_code', code: codigo, code_verifier: verificador, client_id: clientId, client_secret: clientSecret, redirect_uri: retorno,
        }),
      });
      corpo = await resposta.json();
    } catch {
      throw new FalhaExterna('google', signal.aborted ? 'demora' : 'sem-resposta');
    }
    if (!resposta.ok) throw new FalhaExterna('google', codigoDoErro(corpo) ?? `status-${resposta.status}`);
    const lida = respostaSchema.safeParse(corpo);
    if (!lida.success) throw new FalhaExterna('google', 'resposta-invalida');
    return lida.data.id_token;
  }

  return {
    enderecoDeEntrada({ state, nonce, verificador }) {
      const parametros = new URLSearchParams({
        response_type: 'code', client_id: clientId, redirect_uri: retorno, scope: 'openid email', prompt: 'select_account', state, nonce,
        code_challenge: createHash('sha256').update(verificador).digest('base64url'), code_challenge_method: 'S256',
      });
      return `${AUTORIZACAO}?${parametros}`;
    },

    async identificar(codigo, { nonce, verificador }) {
      // A assinatura não é conferida: o token vem direto do Google, por HTTPS, com o segredo do cliente.
      const lida = identidadeSchema.safeParse(lerCorpo(await trocar(codigo, verificador)));
      if (!lida.success) throw new FalhaExterna('google', 'identidade-invalida');
      const { iss, aud, exp, nonce: recebido, sub, email, email_verified, hd } = lida.data;
      if (!EMISSORES.includes(iss) || aud !== clientId || recebido !== nonce || exp * 1000 <= agora().getTime()) {
        throw new FalhaExterna('google', 'identidade-recusada');
      }
      // O Google só responde pela posse de endereços do Gmail e de organizações que o usam.
      return { id: sub, email, emailGarantido: email_verified && (email.endsWith('@gmail.com') || Boolean(hd)) };
    },
  };
}

/** Conteúdo de um JWT; indefinido se o texto não for um. */
function lerCorpo(token: string): unknown {
  try {
    return JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString());
  } catch {
    return undefined;
  }
}

/** Código padronizado do OAuth, como `invalid_grant`. Qualquer outro texto é descartado. */
function codigoDoErro(corpo: unknown): string | undefined {
  const lido = z.object({ error: z.string().regex(/^[a-z_]{1,40}$/) }).safeParse(corpo);
  return lido.success ? lido.data.error : undefined;
}
