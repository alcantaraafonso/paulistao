import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ } from '../../raiz.ts';
import { executar } from '../executar.ts';
import { lerFontes, PASTA_FONTES, PASTA_SEED } from './arquivos.ts';
import { converter, integrantesNaoConfirmados } from './converter.ts';
import { NOMES } from './esquemas.ts';
import { validarConjuntos } from './validar.ts';

const PASTA_ESCUDOS = join(RAIZ, 'src/client/public/escudos');

executar(() => {
  const fontes = lerFontes();
  const conjuntos = validarConjuntos(converter(fontes));
  for (const nome of NOMES) writeFileSync(join(PASTA_SEED, `${nome}.json`), `${JSON.stringify(conjuntos[nome], null, 2)}\n`);

  const escudos = conjuntos.clubes.dados.flatMap((c) => c.escudo ?? []);
  mkdirSync(PASTA_ESCUDOS, { recursive: true });
  for (const escudo of escudos) copyFileSync(join(PASTA_FONTES, 'clubes/escudos', escudo), join(PASTA_ESCUDOS, escudo));
  console.log(`${NOMES.length} arquivos gerados em src/server/db/seed e ${escudos.length} escudos copiados.`);
  for (const { clube, total } of integrantesNaoConfirmados(fontes)) {
    console.warn(`Comissão técnica de ${clube}: ${total} integrantes não confirmados ficaram de fora.`);
  }
});
