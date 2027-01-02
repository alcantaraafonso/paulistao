import { toast, type ToastOptions } from 'react-toastify/unstyled';

/** Um aviso por vez: o novo toma o lugar do anterior, para um erro antigo não ficar ao lado de um acerto. */
function mostrar(tipo: 'success' | 'error', texto: string, opcoes: ToastOptions) {
  avisar.limpar();
  toast[tipo](texto, opcoes);
}

/** Avisos que somem sozinhos, em qualquer página. Não servem para o que pede uma ação do visitante. */
export const avisar = {
  limpar: () => toast.dismiss(),
  sucesso: (texto: string) => mostrar('success', texto, { role: 'status' }),
  erro: (texto: string) => mostrar('error', texto, { role: 'alert' }),
};
