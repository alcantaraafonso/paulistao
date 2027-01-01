import { z } from 'zod';
import { emailSchema } from '../shared/types/conta.ts';
import { ErroOperacional } from './db/conexao.ts';

export interface Configuracao {
  porta: number;
  /** Origem em que o portal é aberto, sem barra no fim. */
  portal: string;
  google: { clientId: string; clientSecret: string } | null;
  email: { smtpUrl: string; remetente: string } | null;
  contato: string | null;
}

const PORTA_PADRAO = 3000;
const PORTA_DO_VITE = 5173;

const portaSchema = z.coerce.number().int().min(0).max(65535);
const origemSchema = z
  .url({ protocol: /^https?$/, abort: true })
  .refine((texto) => { const { pathname, search, hash } = new URL(texto); return pathname === '/' && !search && !hash; })
  .transform((texto) => new URL(texto).origin);
const smtpSchema = z.url({ protocol: /^smtps?$/, abort: true }).refine((texto) => new URL(texto).hostname !== '');
/** Só o endereço, ou "Nome <endereço>". */
const remetenteSchema = z.string().refine((texto) => emailSchema.safeParse(/^[^<>]*<([^<>]+)>$/.exec(texto)?.[1] ?? texto).success);

/** Lê as variáveis de ambiente. As mensagens citam só o nome da variável: o valor pode ser um segredo. */
export function lerConfiguracao(env: NodeJS.ProcessEnv, { compilado }: { compilado: boolean }): Configuracao {
  const ler = (nome: string) => env[nome]?.trim() || null;
  const validar = <T>(nome: string, schema: z.ZodType<T>, exemplo: string): T | null => {
    const valor = ler(nome);
    if (valor === null) return null;
    const lido = schema.safeParse(valor);
    if (!lido.success) throw new ErroOperacional(`${nome} inválida. Exemplo: ${exemplo}`);
    return lido.data;
  };
  const exigirPar = (a: string, b: string) => {
    if ((ler(a) === null) === (ler(b) === null)) return;
    const [presente, ausente] = ler(a) === null ? [b, a] : [a, b];
    throw new ErroOperacional(`${presente} foi informada sem ${ausente}. Preencha as duas ou nenhuma.`);
  };

  const porta = validar('PORT', portaSchema, '3000') ?? PORTA_PADRAO;
  const portal = validar('PORTAL_URL', origemSchema, 'https://portal.exemplo.com') ?? `http://localhost:${compilado ? porta : PORTA_DO_VITE}`;

  exigirPar('GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET');
  const [clientId, clientSecret] = [ler('GOOGLE_CLIENT_ID'), ler('GOOGLE_CLIENT_SECRET')];
  const google = clientId && clientSecret ? { clientId, clientSecret } : null;

  exigirPar('SMTP_URL', 'EMAIL_REMETENTE');
  const smtpUrl = validar('SMTP_URL', smtpSchema, 'smtps://usuario:senha@smtp.exemplo.com:465');
  const remetente = validar('EMAIL_REMETENTE', remetenteSchema, 'Portal Paulistão <portal@exemplo.com>');
  const email = smtpUrl && remetente ? { smtpUrl, remetente } : null;

  const contato = validar('EMAIL_CONTATO', emailSchema, 'contato@exemplo.com');
  if (compilado && (google || email) && !contato) {
    throw new ErroOperacional('EMAIL_CONTATO não foi informada. Com o login configurado, a página de privacidade precisa de um contato.');
  }
  return { porta, portal, google, email, contato };
}
