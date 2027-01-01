const PADRAO = '/conta';
const dentroDe = (caminho: string, rota: string) => caminho === rota || caminho.startsWith(`${rota}/`);

/**
 * Página a que o visitante volta depois de entrar. Só aceita páginas do portal e devolve o caminho já resolvido,
 * nunca o texto recebido: `/.//outro.com` mantém a origem, mas resulta em `//outro.com`, que leva a outro site.
 */
export function resolverRetorno(destino: string | null | undefined, origem: string): string {
  if (!destino || !URL.canParse(destino, origem)) return PADRAO;
  const url = new URL(destino, origem);
  const { pathname, search } = url;
  if (url.origin !== origem || pathname.startsWith('//') || dentroDe(pathname, '/api') || dentroDe(pathname, '/entrar')) return PADRAO;
  return pathname + search;
}
