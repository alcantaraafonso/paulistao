import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { areaDe, AREAS } from '../areas.ts';
import type { DefinirTitulo } from '../titulo.ts';
import { AcessoConta } from './AcessoConta.tsx';
import { ConfirmacaoDaSimulacao } from './ConfirmacaoDaSimulacao.tsx';

/** Cabeçalho, menu e rodapé comuns a todas as páginas. */
export function Moldura() {
  const { pathname } = useLocation();
  const area = areaDe(pathname);
  const [tituloDaPagina, definirTitulo] = useState<string | null>(null);
  const titulo = tituloDaPagina ?? area?.nome ?? 'Página não encontrada';
  const conteudo = useRef<HTMLElement>(null);
  const menu = useRef<HTMLElement>(null);
  const anterior = useRef(pathname);

  useEffect(() => {
    document.title = `${titulo} | Portal Paulistão 2027`;
  }, [titulo]);

  useEffect(() => {
    // No celular o menu rola: mantém a área atual à vista.
    menu.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (anterior.current === pathname) return;
    anterior.current = pathname;
    window.scrollTo(0, 0);
    conteudo.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      <a className="visually-hidden-focusable position-absolute top-0 start-0 m-2 p-2 bg-white text-dark" href="#conteudo">
        Ir para o conteúdo
      </a>
      <header className="topo">
        <div className="container">
          <div className="d-flex align-items-center justify-content-between gap-3">
            <Link to="/" className="marca">
              Paulistão <span>2027</span>
            </Link>
            <div className="acesso">
              <AcessoConta />
            </div>
          </div>
          <nav ref={menu} className="menu" aria-label="Principal">
            {AREAS.map(({ caminho, nome }) => (
              <Link key={caminho} to={caminho} aria-current={caminho === area?.caminho ? 'page' : undefined}>
                {nome}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <ConfirmacaoDaSimulacao />
      <main id="conteudo" ref={conteudo} tabIndex={-1} className="container py-4">
        <Outlet context={definirTitulo satisfies DefinirTitulo} />
      </main>
      <footer className="container border-top py-3 small text-body-secondary">
        Portal informativo. Cada bloco indica a origem e a data dos dados. <Link to="/privacidade">Privacidade</Link>
      </footer>
    </>
  );
}
