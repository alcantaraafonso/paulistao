# Tasks

## 1. Imagem no hero

- [x] 1.1 Copiar `marca-paulistao-2027.png`, da pasta desta mudança, para `src/client/public/`; verificar que os dois arquivos são idênticos e que `/marca-paulistao-2027.png` responde 200 no build de produção
- [x] 1.2 Reorganizar o `Hero` em duas colunas, com a imagem decorativa, dimensões reservadas e tratamento de falha, e ajustar `estilo.css`; verificar com `npm run typecheck` e `npm run build`
- [x] 1.3 Aplicar o degradê ao cabeçalho e ao hero em `estilo.css`, com foco branco no cabeçalho, e remover a variável `--topo`; verificar no navegador `/` e `/jogos`, e calcular o contraste dos textos e do foco no tom mais claro

## 2. Verificação integrada

- [x] 2.1 Executar `npm run typecheck` e `npm test`
- [x] 2.2 Conferir no navegador, em 360, 768 e 1240 px, a imagem inteira, sem distorção, sem rolagem horizontal e sem erros no console
- [x] 2.3 Conferir no navegador os demais estados: aviso de resultados pendentes, sem jogos, carregando, erro na consulta e imagem indisponível
