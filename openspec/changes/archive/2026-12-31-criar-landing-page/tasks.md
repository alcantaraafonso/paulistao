# Tasks

## 1. API da página inicial

- [x] 1.1 Criar `src/shared/types/inicio.ts` com os schemas Zod e os tipos da resposta; verificar com `npm run typecheck`
- [x] 1.2 Criar os repositórios de jogos, ranking e procedência; verificar com testes sobre o seed em memória: 64 jogos com nomes e estádios, os pontos dos quatro clubes em destaque e a origem dos dois conjuntos
- [x] 1.3 Criar `clubes-destaque.ts` e `inicio-service.ts` com rodada atual, resumo, próximos ou últimos jogos, contagem de jogos sem resultado, ranking e origem sem caminhos de arquivos; verificar com testes de data fixa para cada cenário de `pagina-inicial` que trate dessas regras
- [x] 1.4 Criar a rota `GET /api/inicio` e montá-la em `app.ts`, com `agora` opcional; verificar com testes de rota para banco carregado, banco vazio e falha interna, validando a resposta com o schema

## 2. Moldura e navegação

- [x] 2.1 Criar `estilo.css` com as cores e os títulos do protótipo, inclusive os botões em vermelho; verificar que o build termina sem erro e que o CSS está em `dist/client`
- [x] 2.2 Criar `areas.ts`, `Moldura.tsx` e `EmConstrucao.tsx`, com título da aba e foco no conteúdo, e ligar as rotas em `main.tsx`; verificar no navegador as sete áreas, `/clubes/santos` com Clubes como área atual, o atalho para o conteúdo e a página não encontrada

## 3. Componentes

- [x] 3.1 Criar a formatação de data e horário como função pura; verificar com testes em dois fusos, com horário, só com data e sem data
- [x] 3.2 Criar `Escudo.tsx` e `ListaJogos.tsx`; verificar no navegador um jogo com estádio, um sem estádio, um com placar e um escudo que não carrega
- [x] 3.3 Instalar o `chart.js` e criar `BarChart.tsx`; verificar no navegador os valores visíveis, a tabela para leitores de tela e nenhum erro ao sair da página e voltar, e que o componente não cita ranking

## 4. Página inicial

- [x] 4.1 Criar `services/inicio.ts` e reescrever `pages/Inicio.tsx` com o hero, o aviso de resultados pendentes, os jogos, o ranking e a chamada para o simulador; verificar no navegador os valores dos cenários com os dados iniciais
- [x] 4.2 Tratar carregamento, erro com nova tentativa e banco vazio; verificar cada estado no navegador, inclusive ranking carregado sem jogos
- [x] 4.3 Remover `services/status.ts` do cliente, que fica sem uso; verificar que `/api/status` continua com seus testes passando
- [x] 4.4 Atualizar a estrutura de pastas no `CLAUDE.md` e a descrição da página no `README.md`; verificar que as pastas citadas existem

## 5. Verificação integrada

- [x] 5.1 Executar `npm run typecheck`, `npm test` e `npm run build`, e registrar o tamanho do build antes e depois do Chart.js
- [x] 5.2 Conferir o build de produção no navegador em 360 px e 1240 px: sem rolagem horizontal, sem erros no console e com aparência coerente com o Início do protótipo
- [x] 5.3 Conferir no navegador, com um banco temporário, a página com jogos encerrados, com jogos vencidos sem resultado e com a tabela inteira encerrada; verificar que o banco padrão não mudou
