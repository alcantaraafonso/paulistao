import { eq, lte } from 'drizzle-orm';
import type { Banco } from '../db/conexao.ts';
import { sessao, usuario } from '../db/schema.ts';

export type UsuarioRegistrado = typeof usuario.$inferSelect;
export type SessaoRegistrada = typeof sessao.$inferSelect;

export interface ContasRepository {
  buscarPorEmail(email: string): UsuarioRegistrado | undefined;
  buscarPorGoogle(googleId: string): UsuarioRegistrado | undefined;
  criar(novo: UsuarioRegistrado): void;
  atualizar(id: string, dados: Partial<Pick<UsuarioRegistrado, 'email' | 'googleId'>>): void;
  /** Exclui a conta e, com ela, as suas sessões. */
  excluir(id: string): void;
  buscarSessao(tokenHash: string): (SessaoRegistrada & { usuario: UsuarioRegistrado }) | undefined;
  criarSessao(nova: SessaoRegistrada): void;
  excluirSessao(tokenHash: string): void;
  excluirSessoesDe(usuarioId: string): void;
  excluirSessoesVencidas(agora: string): void;
  /** Grava tudo o que `operacao` fizer, ou nada. */
  emTransacao<T>(operacao: () => T): T;
}

export function criarContasRepository(banco: Banco): ContasRepository {
  return {
    buscarPorEmail: (email) => banco.select().from(usuario).where(eq(usuario.email, email)).get(),
    buscarPorGoogle: (googleId) => banco.select().from(usuario).where(eq(usuario.googleId, googleId)).get(),
    criar: (novo) => { banco.insert(usuario).values(novo).run(); },
    atualizar: (id, dados) => { banco.update(usuario).set(dados).where(eq(usuario.id, id)).run(); },
    excluir: (id) => { banco.delete(usuario).where(eq(usuario.id, id)).run(); },
    buscarSessao(tokenHash) {
      const linha = banco.select().from(sessao).innerJoin(usuario, eq(usuario.id, sessao.usuarioId)).where(eq(sessao.tokenHash, tokenHash)).get();
      return linha && { ...linha.sessao, usuario: linha.usuario };
    },
    criarSessao: (nova) => { banco.insert(sessao).values(nova).run(); },
    excluirSessao: (tokenHash) => { banco.delete(sessao).where(eq(sessao.tokenHash, tokenHash)).run(); },
    excluirSessoesDe: (usuarioId) => { banco.delete(sessao).where(eq(sessao.usuarioId, usuarioId)).run(); },
    excluirSessoesVencidas: (agora) => { banco.delete(sessao).where(lte(sessao.expiraEm, agora)).run(); },
    // Há uma só conexão: tudo o que `operacao` grava entra na transação.
    emTransacao: (operacao) => banco.transaction(() => operacao()),
  };
}
