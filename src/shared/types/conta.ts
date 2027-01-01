import { z } from 'zod';

const segundos = z.number().int().nonnegative();

/** Endereço de e-mail em minúsculas e sem espaços nas pontas: a mesma pessoa chega sempre à mesma conta. */
export const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());
export const codigoSchema = z.string().trim().regex(/^\d{6}$/);

export const contaSchema = z.object({
  usuario: z
    .object({
      email: z.string(),
      /** O e-mail atual da conta Google pertence a outra conta do portal. */
      emailGoogleEmUso: z.boolean(),
    })
    .nullable(),
  /** Formas de entrada configuradas no servidor. */
  formas: z.object({ google: z.boolean(), email: z.boolean() }),
  contato: z.string().nullable(),
  /** Código enviado a este navegador e ainda válido. */
  codigoPendente: z.object({ email: z.string(), esperaSegundos: segundos }).nullable(),
});

/** Corpo de um envio recusado por limite. */
export const esperaSchema = z.object({ error: z.string(), esperaSegundos: segundos });

/** Corpo de um código recusado. */
export const codigoRecusadoSchema = z.discriminatedUnion('motivo', [
  z.object({ error: z.string(), motivo: z.literal('codigo-errado'), restantes: z.number().int().positive() }),
  z.object({ error: z.string(), motivo: z.literal('codigo-invalido') }),
]);

/** Por que a entrada com o Google não foi concluída. */
export type ErroDeEntrada = 'cancelado' | 'falhou' | 'sem-garantia' | 'outra-conta';
export type Conta = z.infer<typeof contaSchema>;
export type CodigoRecusado = z.infer<typeof codigoRecusadoSchema>;
