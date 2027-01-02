# Tasks

## 1. Interface

- [x] 1.1 Renomear `.campo-com-acao` para `.linha-com-acao`, com os botões na largura toda abaixo de 576 px, e pôr o bloco de salvar em uma coluna `col-xl-5`, sem largura máxima; verificar no navegador, em 360, 768, 1200, 1240 e 1440 px, que ele tem a largura da lista de jogos em uma simulação nova, com uma aberta, com erro no nome e com aviso de falha, e que "Entrar para salvar" não muda
- [x] 1.2 Pôr o passador e "Limpar resultados" na mesma linha, com o passador mais compacto, e "Limpar todas as rodadas" na linha de baixo; verificar no navegador, nas mesmas larguras, o alinhamento, o texto da rodada inteiro com folga, as setas com ao menos 44 px, uma única rodada a simular, a ordem do foco, e que cada botão limpa o mesmo que antes
- [x] 1.3 Usar `btn-outline-danger` nos dois botões de limpar e `--vermelho` nessa classe, em `estilo.css`; verificar contraste de pelo menos 4,5 para 1 em "Limpar resultados", "Limpar todas as rodadas", "Excluir" e "Excluir a conta", também sob o ponteiro, e "Limpar filtros" sem mudança

## 2. Avisos temporários

- [x] 2.1 Instalar `react-toastify`, criar `avisos.ts` e `AvisosTemporarios.tsx` com os ajustes da decisão 4 e usá-lo em `Moldura.tsx`, no lugar de `Toast.tsx` e `ConfirmacaoDaSimulacao.tsx`, que saem com o seu CSS; verificar no navegador: cores e contraste, pausa com o ponteiro e com o foco, "Fechar" por ponteiro e teclado, um aviso por vez, sumiço em 6 segundos, também com movimento reduzido, e largura em 360 px
- [x] 2.2 Fazer `rascunho.salvar` informar se deu certo e retirar `salva` e `fecharConfirmacao`, com os testes de `rascunho.test.ts` atualizados; verificar no navegador o aviso verde ao criar, ao alterar, em outra página e ao sair da conta durante a gravação, e nenhum aviso verde em cada tipo de falha
- [x] 2.3 Trocar o `alert` fixo de placar completo pelo aviso vermelho; verificar no navegador: sem placar, só com placar incompleto, acionado várias vezes, com o nome também inválido e seguido de uma gravação que dá certo

## 3. Documentos e verificação

- [x] 3.1 Atualizar em `CLAUDE.md` a tabela de tecnologias, a estrutura física, a confirmação do simulador e a regra sobre o vermelho dos botões; verificar que o texto confere com a interface
- [x] 3.2 Executar `npm run typecheck`, `npm test` e `npm run build` e conferir o build em 360 px e 1240 px: sem rolagem horizontal nem erros no console, com salvar, trocar de rodada e limpar funcionando, e as demais páginas iguais às da `main`, salvo o tom de vermelho

## 4. Correções da revisão de código

- [x] 4.1 Reunir em `AvisosTemporarios.tsx` a decisão de pausar a contagem, sem as pausas da biblioteca, e fechar com Esc; verificar no navegador: toque no texto e durante a entrada, mouse depois de um toque, deslizar, Esc com o foco dentro e fora do aviso, e volta à janela com e sem o ponteiro no aviso
- [x] 4.2 Dispensar o aviso ao sair da conta, ao excluir a conta e ao excluir a simulação aberta; verificar no navegador os três casos, com gravação em andamento nos dois primeiros, e que excluir outra simulação mantém o aviso
