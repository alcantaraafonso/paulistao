import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { Slide, toast, ToastContainer } from 'react-toastify/unstyled';
import { avisar } from '../avisos.ts';

const DURACAO = 6000;

/** Onde aparecem os avisos de `avisos.ts`. Fica sempre na página: leitores de tela só anunciam mudanças em uma região que já existe. */
export function AvisosTemporarios() {
  const area = useRef<HTMLDivElement>(null);
  const porToque = useRef(false);
  // A pausa é decidida só aqui. A da biblioteca ignora o foco, e a retomada dela, ao fim da animação de entrada ou ao voltar à janela, ignora o ponteiro.
  // Um clique ou um toque não prendem o aviso na tela: só conta o foco do teclado, e depois de um toque o navegador mantém o `:hover`.
  const ajustar = () => {
    const comPonteiro = !porToque.current && area.current?.querySelector(':hover');
    const comFoco = area.current?.querySelector(':focus-visible');
    if (comPonteiro || comFoco || !document.hasFocus()) toast.pause();
    else toast.play();
  };
  const aoApontar = (e: PointerEvent) => {
    porToque.current = e.pointerType === 'touch';
    ajustar();
  };
  const aoTeclar = (e: KeyboardEvent) => { if (e.key === 'Escape') fechar(); };
  useEffect(() => {
    window.addEventListener('focus', ajustar);
    window.addEventListener('blur', ajustar);
    return () => {
      window.removeEventListener('focus', ajustar);
      window.removeEventListener('blur', ajustar);
    };
  }, []);
  return (
    <div
      ref={area} onPointerOver={aoApontar} onPointerUp={ajustar} onMouseLeave={ajustar}
      onFocus={ajustar} onBlur={ajustar} onKeyDown={aoTeclar} onAnimationEnd={ajustar}
    >
      <ToastContainer
        aria-label="Avisos" position="bottom-right" theme="colored" transition={Slide} autoClose={DURACAO} hideProgressBar closeButton={BotaoFechar}
        pauseOnHover={false} pauseOnFocusLoss={false}
      />
    </div>
  );
}

function fechar() {
  // O foco está no aviso, que vai sumir: sem isto, ele se perderia.
  document.getElementById('conteudo')?.focus({ preventScroll: true });
  avisar.limpar();
}

const BotaoFechar = () => <button type="button" className="btn-close btn-close-white" aria-label="Fechar" onClick={fechar} />;
