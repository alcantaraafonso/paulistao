import { rascunho, useRascunho } from '../rascunho.ts';
import { Toast } from './Toast.tsx';

/** Avisa que a simulação foi salva, em qualquer página. As falhas ficam no simulador. */
export function ConfirmacaoDaSimulacao() {
  const { salva } = useRascunho();
  return <Toast texto={salva && descrever(salva)} aoFechar={rascunho.fecharConfirmacao} />;
}

function descrever({ nome, incompletos }: { nome: string; incompletos: number }): string {
  const fora = incompletos === 1 ? ' 1 placar incompleto ficou de fora e continua no campo.' : ` ${incompletos} placares incompletos ficaram de fora e continuam nos campos.`;
  return `"${nome}" foi salva na sua conta.${incompletos ? fora : ''}`;
}
