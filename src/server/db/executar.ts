import { ErroOperacional } from './conexao.ts';

/** Executa um comando de terminal; falha operacional mostra só a mensagem. */
export function executar(comando: () => void): void {
  try {
    comando();
  } catch (erro) {
    console.error(erro instanceof ErroOperacional ? `Erro: ${erro.message}` : erro);
    process.exitCode = 1;
  }
}
