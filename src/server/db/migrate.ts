import { caminhoDoBanco, migrarBanco } from './conexao.ts';
import { executar } from './executar.ts';

executar(() => {
  const caminho = caminhoDoBanco();
  migrarBanco(caminho).$client.close();
  console.log(`Migrations aplicadas em ${caminho}`);
});
