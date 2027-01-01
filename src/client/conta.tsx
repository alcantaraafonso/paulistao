import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Conta } from '../shared/types/conta.ts';
import type { Consulta } from './consulta.ts';
import { buscarConta } from './services/conta.ts';

interface ContaDoVisitante {
  consulta: Consulta<Conta>;
  /** Consulta de novo após uma ação, com os dados anteriores na tela. Uma falha leva ao estado de erro. */
  atualizar: () => Promise<void>;
  /** Consulta de novo após uma falha, mostrando o carregamento. */
  tentarNovamente: () => void;
  /** Pede que "Minha conta" encerre a sessão. Quem pede leva a pessoa até lá. */
  pedirSaida: () => void;
  /** Muda a cada pedido de saída. */
  pedidosDeSaida: number;
  /** Diz se há um pedido a atender. Cada pedido só é atendido uma vez. */
  atenderSaida: () => boolean;
}

const Contexto = createContext<ContaDoVisitante | null>(null);

/** Consulta a conta uma vez, ao abrir o portal, para todas as páginas. */
export function ProvedorDaConta({ children }: { children: ReactNode }) {
  const [consulta, setConsulta] = useState<Consulta<Conta>>({ fase: 'carregando' });
  const pedidoAtual = useRef<AbortController>(null);
  const saidaPedida = useRef(false);
  const [pedidosDeSaida, setPedidosDeSaida] = useState(0);

  const atualizar = useCallback(async () => {
    // Só a resposta do pedido mais recente vale.
    pedidoAtual.current?.abort();
    const controle = new AbortController();
    pedidoAtual.current = controle;
    const nova = await buscarConta(controle.signal).then((dados): Consulta<Conta> => ({ fase: 'pronta', dados }), (): Consulta<Conta> => ({ fase: 'erro' }));
    if (!controle.signal.aborted) setConsulta(nova);
  }, []);

  useEffect(() => {
    void atualizar();
    return () => pedidoAtual.current?.abort();
  }, [atualizar]);

  const pedirSaida = useCallback(() => {
    saidaPedida.current = true;
    setPedidosDeSaida((n) => n + 1);
  }, []);
  const atenderSaida = useCallback(() => {
    const pedida = saidaPedida.current;
    saidaPedida.current = false;
    return pedida;
  }, []);

  const valor = useMemo(() => ({
    consulta,
    atualizar,
    tentarNovamente: () => { setConsulta({ fase: 'carregando' }); void atualizar(); },
    pedirSaida,
    pedidosDeSaida,
    atenderSaida,
  }), [consulta, atualizar, pedirSaida, pedidosDeSaida, atenderSaida]);
  return <Contexto value={valor}>{children}</Contexto>;
}

export function useConta(): ContaDoVisitante {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useConta precisa do ProvedorDaConta.');
  return valor;
}
