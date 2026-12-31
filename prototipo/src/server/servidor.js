import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { atualizar, lerBase } from './base.js';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };

export function criarServidor(config, raiz = RAIZ) {
  const pastaFontes = resolve(raiz, config.pastaFontes);
  const pastaBase = resolve(raiz, config.pastaBase);
  let emCurso = null; // cliques simultâneos compartilham a mesma atualização
  const estado = (base) => ({
    base,
    config: { titulo: config.titulo, demonstracao: config.demonstracao, dataReferencia: config.dataReferencia ?? null, clubesDestaque: config.clubesDestaque, projecao: config.projecao, fontes: config.fontes },
  });

  return createServer(async (req, res) => {
    const json = (codigo, corpo) => { res.writeHead(codigo, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(corpo)); };
    try {
      const caminho = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (caminho === '/api/base' && req.method === 'GET') return json(200, estado(await lerBase(pastaBase)));
      if (caminho === '/api/atualizar' && req.method === 'POST') {
        if (req.headers['x-paulistao'] !== '1') return json(403, { erro: 'Requisição não permitida.' });
        emCurso ??= atualizar({ config, pastaFontes, pastaBase }).finally(() => { emCurso = null; });
        return json(200, estado(await emCurso));
      }
      if (req.method !== 'GET') return json(405, { erro: 'Método não permitido.' });
      const [pasta, relativo] = caminho.startsWith('/shared/') ? [join(RAIZ, 'src/shared'), caminho.slice(8)]
        : caminho.startsWith('/escudos/') ? [join(pastaFontes, 'clubes/escudos'), caminho.slice(9)]
        : [join(RAIZ, 'public'), caminho === '/' ? 'index.html' : caminho.slice(1)];
      const arquivo = resolve(pasta, relativo);
      if (!arquivo.startsWith(pasta + sep) || !TIPOS[extname(arquivo)]) return json(404, { erro: 'Não encontrado.' });
      const conteudo = await readFile(arquivo);
      res.writeHead(200, { 'content-type': TIPOS[extname(arquivo)], 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline'" });
      res.end(conteudo);
    } catch (e) {
      if (e.code === 'ENOENT') return json(404, { erro: 'Não encontrado.' });
      if (e instanceof URIError) return json(400, { erro: 'Endereço inválido.' });
      console.error(e);
      json(500, { erro: e.message });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const config = JSON.parse(await readFile(resolve(process.argv[2] ?? join(RAIZ, 'config/plataforma.json')), 'utf8'));
  const porta = Number(process.env.PORT ?? config.porta);
  criarServidor(config).listen(porta, '127.0.0.1', () => console.log(`${config.titulo}: http://localhost:${porta}`));
}
