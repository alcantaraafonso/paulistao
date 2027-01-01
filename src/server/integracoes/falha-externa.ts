/** Falha de um serviço externo. Traz só o serviço e um código curto, sem dados do visitante: pode ir para o registro. */
export class FalhaExterna extends Error {
  readonly servico: 'google' | 'email';
  readonly codigo: string;

  constructor(servico: 'google' | 'email', codigo: string) {
    super(`Falha em ${servico}: ${codigo}`);
    this.servico = servico;
    this.codigo = codigo;
  }
}
