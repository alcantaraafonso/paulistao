import { createTransport } from 'nodemailer';
import { FalhaExterna } from './falha-externa.ts';

/** Entrega o código de entrada ao endereço. Lança `FalhaExterna` se não conseguir. */
export type EnviarCodigo = (email: string, codigo: string) => Promise<void>;

interface Opcoes {
  smtpUrl: string;
  remetente: string;
  /** Limite para o envio inteiro. */
  limiteMs?: number;
}

const LOCAIS = ['localhost', '127.0.0.1', '[::1]'];

const corpo = (codigo: string) => `Seu código para entrar no Portal Paulistão 2027 é ${codigo}.

Ele vale por 10 minutos, uma única vez, no navegador em que foi pedido.

Se você não pediu este código, ignore esta mensagem. Ninguém entra na sua conta sem ele.
`;

export function criarEnvioPorSmtp({ smtpUrl, remetente, limiteMs = 10_000 }: Opcoes): EnviarCodigo {
  // Fora desta máquina, o código e a senha do servidor de e-mail nunca trafegam sem cifra.
  const transporte = createTransport({ url: smtpUrl, requireTLS: !LOCAIS.includes(new URL(smtpUrl).hostname) });
  return async (email, codigo) => {
    const signal = AbortSignal.timeout(limiteMs);
    try {
      await transporte.sendMail({
        from: remetente, to: { name: '', address: email }, subject: `${codigo} é o seu código de entrada`, text: corpo(codigo), signal,
      });
    } catch (erro) {
      // A mensagem original pode conter o endereço do destinatário.
      const { code, responseCode } = erro as { code?: string; responseCode?: number };
      throw new FalhaExterna('email', signal.aborted ? 'demora' : [code ?? 'desconhecido', responseCode].filter(Boolean).join(' '));
    }
  };
}

/** Só para desenvolvimento: mostra o código no terminal em vez de enviá-lo. */
export const mostrarNoTerminal: EnviarCodigo = async (email, codigo) => {
  console.log(`\nCódigo de entrada de ${email}: ${codigo}\n`);
};
