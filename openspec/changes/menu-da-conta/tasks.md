# Tasks

## 1. Base

- [x] 1.1 Criar `nomeDoEmail` em `formatacao.ts`; verificar com testes: e-mail comum, com `+`, com `+` no início e com pontos
- [x] 1.2 Criar em `conta.tsx` o pedido de saída da decisão 3, consumi-lo em `MinhaConta.tsx` e avisar da gravação que falhou; verificar no navegador: saída pedida de outra página e da própria `/conta`, pedido executado uma só vez, recarga e botão Voltar depois dele sem encerrar uma sessão nova, pedido durante a exclusão da conta, falha ao sair, gravação em andamento que dá certo e que falha, e placares mantidos sem a ligação

## 2. Interface

- [x] 2.1 Criar `MenuDaConta.tsx` e usá-lo em `AcessoConta.tsx`; verificar no navegador cada forma de fechar e "Sair" a partir do simulador, de `/simulacoes` com uma abertura em andamento, de `/conta` e de uma área comum, além de: foco visível no botão e nos itens, clique em "Sair" depois de abrir pelo teclado, perda de foco sem destino, página atual marcada, botão Voltar do navegador com o menu aberto, só teclado, e-mail com 64 caracteres antes do `@` em 360 px, "Entrar" e falha na consulta como hoje, e cabeçalho com a mesma altura antes e depois de carregar
- [x] 2.2 Retirar o link do bloco de salvar e colocá-lo na mensagem de limite; verificar no navegador o limite, com o link, e a chegada à lista pelo menu, inclusive com o login desativado e uma sessão válida
- [x] 2.3 Atualizar `Privacidade.tsx`; verificar no navegador que o texto cita o começo do e-mail no cabeçalho

## 3. Documentos e verificação

- [x] 3.1 Atualizar `docs/PRD.md` (seções 4 e 5.8) e `CLAUDE.md` (conta); verificar que os textos conferem com a interface
- [x] 3.2 Executar `npm run typecheck`, `npm test` e `npm run build` e conferir o build em 360 px e 1240 px: sem rolagem horizontal nem erros no console, com o menu inteiro dentro da tela, contraste de 4,5 para 1 nos textos, portal sem login configurado igual ao da `main` e as demais áreas iguais, salvo o acesso no cabeçalho
