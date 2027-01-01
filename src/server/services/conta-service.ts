import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { Conta } from '../../shared/types/conta.ts';
import type { ContasRepository, UsuarioRegistrado } from '../repositories/contas-repository.ts';

export const DURACAO_DA_SESSAO = 30 * 24 * 60 * 60 * 1000;

/** Quem entrou com o Google, e se ele garante a posse do e-mail. */
interface Identidade {
  id: string;
  email: string;
  emailGarantido: boolean;
}

export type EntradaGoogle = { tipo: 'entrou'; token: string } | { tipo: 'sem-garantia' } | { tipo: 'outra-conta' };

export interface ContaService {
  consultar(token: string | undefined): Conta['usuario'];
  /** Identificador interno da conta da sessão; nulo se ela não vale. */
  identificar(token: string | undefined): string | null;
  /** Inicia uma sessão na conta do e-mail, criando-a se preciso. O endereço já deve estar confirmado. */
  entrarPorEmail(email: string, tokenAnterior?: string): string;
  entrarPorGoogle(identidade: Identidade, tokenAnterior?: string): EntradaGoogle;
  sair(token: string | undefined): void;
  /** Exclui a conta da sessão. Falso se a sessão não vale. */
  excluir(token: string | undefined): boolean;
  limparVencidas(): void;
}

interface Dependencias {
  contas: ContasRepository;
  agora: () => Date;
}

/** O banco guarda só o resumo: quem o lê não consegue usar a sessão de ninguém. */
const resumir = (token: string) => createHash('sha256').update(token).digest('hex');

export function criarContaService({ contas, agora }: Dependencias): ContaService {
  const buscarSessao = (token: string | undefined) => {
    const sessao = token === undefined ? undefined : contas.buscarSessao(resumir(token));
    return sessao && sessao.expiraEm > agora().toISOString() ? sessao : undefined;
  };

  function iniciarSessao(usuarioId: string, tokenAnterior: string | undefined, emailGoogleEmUso = false): string {
    if (tokenAnterior !== undefined) contas.excluirSessao(resumir(tokenAnterior));
    const token = randomBytes(32).toString('base64url');
    const inicio = agora();
    contas.criarSessao({
      tokenHash: resumir(token), usuarioId, criadaEm: inicio.toISOString(), expiraEm: new Date(inicio.getTime() + DURACAO_DA_SESSAO).toISOString(), emailGoogleEmUso,
    });
    return token;
  }

  function criarUsuario(email: string, googleId: string | null): string {
    const id = randomUUID();
    contas.criar({ id, email, googleId, criadoEm: agora().toISOString() });
    return id;
  }

  /** Conta já ligada: acompanha a troca de e-mail no Google, se a posse for garantida e o endereço estiver livre. */
  function entrarNaLigada(usuario: UsuarioRegistrado, { email, emailGarantido }: Identidade, tokenAnterior: string | undefined): string {
    if (email === usuario.email || !emailGarantido) return iniciarSessao(usuario.id, tokenAnterior);
    if (contas.buscarPorEmail(email)) return iniciarSessao(usuario.id, tokenAnterior, true);
    contas.atualizar(usuario.id, { email });
    // Quem entrou pelo endereço antigo perde o acesso na hora.
    contas.excluirSessoesDe(usuario.id);
    return iniciarSessao(usuario.id, tokenAnterior);
  }

  return {
    consultar(token) {
      const sessao = buscarSessao(token);
      return sessao ? { email: sessao.usuario.email, emailGoogleEmUso: sessao.emailGoogleEmUso } : null;
    },

    identificar: (token) => buscarSessao(token)?.usuarioId ?? null,

    entrarPorEmail: (email, tokenAnterior) =>
      contas.emTransacao(() => iniciarSessao(contas.buscarPorEmail(email)?.id ?? criarUsuario(email, null), tokenAnterior)),

    entrarPorGoogle: (identidade, tokenAnterior) =>
      contas.emTransacao((): EntradaGoogle => {
        const ligada = contas.buscarPorGoogle(identidade.id);
        if (ligada) return { tipo: 'entrou', token: entrarNaLigada(ligada, identidade, tokenAnterior) };
        if (!identidade.emailGarantido) return { tipo: 'sem-garantia' };
        const doEmail = contas.buscarPorEmail(identidade.email);
        if (doEmail?.googleId) return { tipo: 'outra-conta' };
        if (doEmail) contas.atualizar(doEmail.id, { googleId: identidade.id });
        return { tipo: 'entrou', token: iniciarSessao(doEmail?.id ?? criarUsuario(identidade.email, identidade.id), tokenAnterior) };
      }),

    sair(token) {
      if (token !== undefined) contas.excluirSessao(resumir(token));
    },

    excluir(token) {
      const sessao = buscarSessao(token);
      if (sessao) contas.excluir(sessao.usuarioId);
      return sessao !== undefined;
    },

    limparVencidas: () => contas.excluirSessoesVencidas(agora().toISOString()),
  };
}
