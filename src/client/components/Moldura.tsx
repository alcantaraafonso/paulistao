import { useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { areaDe, AREAS } from '../areas.ts';

/** Cabeçalho, menu e rodapé comuns a todas as páginas. */
export function Moldura() {
  const { pathname } = useLocation();
  const area = areaDe(pathname);
  const conteudo = useRef<HTMLElement>(null);
  const menu = useRef<HTMLElement>(null);
  const anterior = useRef(pathname);

  useEffect(() => {
    document.title = `${area?.nome ?? 'Página não encontrada'} | Portal Paulistão 2027`;
    // No celular o menu rola: mantém a área atual à vista.
    menu.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (anterior.current === pathname) return;
    anterior.current = pathname;
    window.scrollTo(0, 0);
    conteudo.current?.focus({ preventScroll: true });
  }, [pathname, area]);

  return (
    <>
      <a className="visually-hidden-focusable position-absolute top-0 start-0 m-2 p-2 bg-white text-dark" href="#conteudo">
        Ir para o conteúdo
      </a>
      <header className="topo">
        <div className="container">
          <Link to="/" className="marca">
            Paulistão <span>2027</span>
          </Link>
          <nav ref={menu} className="menu" aria-label="Principal">
            {AREAS.map(({ caminho, nome }) => (
              <Link key={caminho} to={caminho} aria-current={caminho === area?.caminho ? 'page' : undefined}>
                {nome}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="conteudo" ref={conteudo} tabIndex={-1} className="container py-4">
        <Outlet />
      </main>
      <footer className="container border-top py-3 small text-body-secondary">
        Portal informativo. Cada bloco indica a origem e a data dos dados.
      </footer>
    </>
  );
}
