import type { Status } from '../../shared/types/status.ts';
import type { StatusRepository } from '../repositories/status-repository.ts';

export interface StatusService {
  consultar(): Status;
}

export function criarStatusService(repositorio: StatusRepository): StatusService {
  return { consultar: () => ({ situacao: 'ok', totais: repositorio.contar() }) };
}
