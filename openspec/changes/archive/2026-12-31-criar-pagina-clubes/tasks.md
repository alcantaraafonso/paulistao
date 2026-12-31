# Tasks

## 1. Comissão técnica no banco

- [x] 1.1 Criar a tabela `comissao` em `schema.ts` e gerar a migration; verificar em um banco temporário que a migration anterior e a nova são aplicadas em sequência, preservando os dados
- [x] 1.2 Acrescentar o conjunto `comissao` à conversão, aos esquemas, à validação, à carga e aos avisos, e gerar `comissao.json`; verificar com testes: 50 integrantes de 14 clubes, 14 técnicos, só Rafael Guanaes no São Paulo e aviso dos 42 não confirmados, clube inexistente recusado, integrante retirado some, simulações preservadas e aviso de Capivariano e Juventus; conferir que os demais arquivos do seed e os de `fontes/` não mudaram

## 2. API

- [x] 2.1 Ampliar `semCaminhos` para caminhos soltos; verificar com testes as origens atuais de jogos, ranking e clubes
- [x] 2.2 Criar `shared/types/clubes.ts`, `clubes-repository.ts` e `clubes-service.ts`; verificar com testes: 16 clubes em ordem alfabética, 35 jogadores do Santos, nulos preservados, idade na véspera e no dia do aniversário, zero gols preservado e clube inexistente ou malformado
- [x] 2.3 Criar `GET /api/clubes` e `GET /api/clubes/:id` e montá-las em `app.ts`; verificar com testes: dados iniciais, banco vazio, 404 para `ituano`, para `Santos!` e, com o banco vazio, para `santos`, falha com resposta 500 sem detalhes e ausência de caminhos de arquivos

## 3. Interface

- [x] 3.1 Criar `client/elenco.ts`; verificar com testes: as 22 grafias atuais em um dos quatro grupos, posição ausente ou desconhecida, ordem por número e nome, inclusive os números repetidos do Mirassol, colunas e nota, e funções da comissão, com a grafia exibida
- [x] 3.2 Criar `useTitulo` e usá-la em `Moldura.tsx` e `NaoEncontrada.tsx`; verificar no navegador os títulos das páginas existentes, o foco após a troca e a primeira abertura
- [x] 3.3 Criar `services/clubes.ts` e `pages/Clubes.tsx` e incluir `/clubes` entre as rotas prontas; verificar no navegador a lista, o banco vazio e a falha com nova tentativa
- [x] 3.4 Extrair `Valor` de `TabelaRanking.tsx` e criar `TabelaElenco.tsx`, com a classe `.elenco` em `estilo.css`; verificar com `npm run typecheck` e, no navegador, que o Ranking continua igual
- [x] 3.5 Criar `pages/Clube.tsx`, com informações, link para os jogos, elenco, comissão e origem, com a busca estável por `id`; verificar no navegador os cenários da spec, os títulos da aba em cada estado e que cada abertura faz uma única consulta por clube no build de produção
- [x] 3.6 Atualizar `README.md`, `docs/estrutura-dados.md` e a estrutura de pastas do `CLAUDE.md`

## 4. Verificação integrada

- [x] 4.1 Executar `npm run typecheck`, `npm test` e `npm run build`, e registrar o tamanho do JavaScript antes e depois
- [x] 4.2 Conferir o build de produção em 360 px e 1240 px, nos 16 clubes com os dados atuais e com bancos temporários vazio, sem comissão e com idade, gols e participações preenchidos: sem rolagem horizontal da página, sem erros no console e uso pelo teclado
- [x] 4.3 Aplicar a migration e a carga ao banco padrão, com o portal parado, e conferir que os dados anteriores não mudaram
