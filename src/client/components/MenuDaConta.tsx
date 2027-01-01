import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useConta } from '../conta.tsx';
import { nomeDoEmail } from '../formatacao.ts';

const CONTA = '/conta';
const LINKS = [{ caminho: CONTA, nome: 'Minha conta' }, { caminho: '/simulacoes', nome: 'Minhas simulações' }];

/** Saudação que abre um menu com o que é do visitante. São links e um botão comuns, percorridos com Tab. */
export function MenuDaConta({ email }: { email: string }) {
  const { pedirSaida } = useConta();
  const { pathname } = useLocation();
  const navegar = useNavigate();
  const id = useId();
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);

  // Cobre também os botões Voltar e Avançar do navegador.
  useEffect(() => setAberto(false), [pathname]);
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setAberto(false);
      botao.current?.focus();
    };
    const aoApontar = (e: PointerEvent) => { if (!raiz.current?.contains(e.target as Node)) setAberto(false); };
    document.addEventListener('keydown', aoTeclar);
    document.addEventListener('pointerdown', aoApontar);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      document.removeEventListener('pointerdown', aoApontar);
    };
  }, [aberto]);

  /** Ao mudar de página, quem move o foco é a moldura. */
  const fechar = (destino: string) => {
    setAberto(false);
    if (destino === pathname) botao.current?.focus();
  };
  const sair = () => {
    fechar(CONTA);
    pedirSaida();
    if (pathname !== CONTA) void navegar(CONTA);
  };
  return (
    <div
      ref={raiz}
      className="dropdown"
      // Sem destino conhecido, não fecha: no Safari, clicar em um botão não lhe dá o foco, e o clique em "Sair" se perderia.
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setAberto(false); }}
    >
      <button ref={botao} type="button" className="saudacao dropdown-toggle" aria-expanded={aberto} aria-controls={id} onClick={() => setAberto(!aberto)}>
        <span>Olá, {nomeDoEmail(email)}</span>
      </button>
      <ul id={id} className={`dropdown-menu${aberto ? ' show' : ''}`}>
        {LINKS.map(({ caminho, nome }) => (
          <li key={caminho}>
            <Link to={caminho} className="dropdown-item" aria-current={caminho === pathname ? 'page' : undefined} onClick={() => fechar(caminho)}>{nome}</Link>
          </li>
        ))}
        <li><hr className="dropdown-divider" /></li>
        <li><button type="button" className="dropdown-item" onClick={sair}>Sair</button></li>
      </ul>
    </div>
  );
}
