import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

const SEGUNDO = 1000;
const MINUTO = 60 * SEGUNDO;
const HORA = 60 * MINUTO;
const TENTATIVAS = 5;
export const VALIDADE_DO_CODIGO = 10 * MINUTO;
const INTERVALO = MINUTO;
const POR_EMAIL = 5;
const POR_REDE = 20;

interface Pedido {
  email: string;
  rede: string;
  codigo: string;
  expiraEm: number;
  restantes: number;
}

export type Confirmacao = { tipo: 'certo'; email: string } | { tipo: 'errado'; restantes: number } | { tipo: 'invalido' };

export interface CodigosService {
  /** Envia um código. Se o envio falhar, lança o erro dele, e a chave anterior continua valendo. */
  pedir(email: string, rede: string, chaveAnterior?: string): Promise<{ tipo: 'enviado'; chave: string } | { tipo: 'espera'; segundos: number }>;
  pendente(chave: string | undefined): { email: string; esperaSegundos: number } | null;
  confirmar(chave: string | undefined, codigo: string): Confirmacao;
  /** Retira da memória o que venceu. */
  limpar(): void;
}

interface Dependencias {
  enviar: (email: string, codigo: string) => Promise<void>;
  agora: () => Date;
  gerarCodigo?: () => string;
}

/**
 * Códigos de entrada e limites de envio, só em memória: o e-mail de quem não concluiu a entrada nunca chega ao disco.
 * Reiniciar o servidor invalida os códigos pendentes.
 */
export function criarCodigosService({ enviar, agora, gerarCodigo = () => String(randomInt(1_000_000)).padStart(6, '0') }: Dependencias): CodigosService {
  const pedidos = new Map<string, Pedido>();
  const ultimoEnvio = new Map<string, number>();
  const porEmail = criarContador(POR_EMAIL);
  const porRede = criarContador(POR_REDE);

  const buscar = (chave: string | undefined) => {
    const pedido = chave === undefined ? undefined : pedidos.get(chave);
    return pedido && pedido.expiraEm > agora().getTime() ? pedido : undefined;
  };
  const espera = (email: string, rede: string) => {
    const instante = agora().getTime();
    const livreEm = Math.max((ultimoEnvio.get(email) ?? -INTERVALO) + INTERVALO, porEmail.livreEm(email, instante), porRede.livreEm(rede, instante));
    return Math.max(0, Math.ceil((livreEm - instante) / SEGUNDO));
  };

  return {
    async pedir(email, rede, chaveAnterior) {
      const segundos = espera(email, rede);
      if (segundos > 0) return { tipo: 'espera', segundos };
      // Reserva os limites antes de enviar: pedidos simultâneos não passam.
      const instante = agora().getTime();
      porEmail.registrar(email, instante);
      porRede.registrar(rede, instante);
      ultimoEnvio.set(email, instante);

      const codigo = gerarCodigo();
      try {
        await enviar(email, codigo);
      } catch (erro) {
        if (ultimoEnvio.get(email) === instante) ultimoEnvio.delete(email);
        throw erro;
      }
      const chave = randomBytes(32).toString('base64url');
      if (chaveAnterior !== undefined) pedidos.delete(chaveAnterior);
      pedidos.set(chave, { email, rede, codigo, expiraEm: agora().getTime() + VALIDADE_DO_CODIGO, restantes: TENTATIVAS });
      return { tipo: 'enviado', chave };
    },

    pendente(chave) {
      const pedido = buscar(chave);
      return pedido ? { email: pedido.email, esperaSegundos: espera(pedido.email, pedido.rede) } : null;
    },

    confirmar(chave, codigo) {
      const pedido = buscar(chave);
      if (!pedido || chave === undefined) return { tipo: 'invalido' };
      // Um código com outro tamanho é erro de digitação, e não uma tentativa.
      if (codigo.length !== pedido.codigo.length) return { tipo: 'errado', restantes: pedido.restantes };
      if (timingSafeEqual(Buffer.from(codigo), Buffer.from(pedido.codigo))) {
        pedidos.delete(chave);
        return { tipo: 'certo', email: pedido.email };
      }
      pedido.restantes -= 1;
      if (pedido.restantes > 0) return { tipo: 'errado', restantes: pedido.restantes };
      pedidos.delete(chave);
      return { tipo: 'invalido' };
    },

    limpar() {
      const instante = agora().getTime();
      for (const [chave, { expiraEm }] of pedidos) if (expiraEm <= instante) pedidos.delete(chave);
      for (const [email, envio] of ultimoEnvio) if (envio + INTERVALO <= instante) ultimoEnvio.delete(email);
      porEmail.limpar(instante);
      porRede.limpar(instante);
    },
  };
}

/** Conta os envios da última hora por chave. */
function criarContador(limite: number) {
  const envios = new Map<string, number[]>();
  const recentes = (chave: string, instante: number) => (envios.get(chave) ?? []).filter((envio) => envio + HORA > instante);
  return {
    livreEm(chave: string, instante: number): number {
      const lista = recentes(chave, instante);
      return lista.length < limite ? instante : (lista.at(-limite) ?? instante) + HORA;
    },
    registrar: (chave: string, instante: number) => { envios.set(chave, [...recentes(chave, instante), instante]); },
    limpar(instante: number) {
      for (const chave of envios.keys()) if (!recentes(chave, instante).length) envios.delete(chave);
    },
  };
}
