# Proposal

## Why

O menu leva a Clubes, que ainda está em construção, e o portal não mostra os 398 jogadores que já estão no banco. A seção 5.6 do PRD pede uma página para cada um dos 16 participantes. As fontes também trazem a comissão técnica de 14 clubes, que o portal ainda não armazena.

## What Changes

- Criar `/clubes`, com a lista dos 16 clubes.
- Criar `/clubes/:id`, com informações do clube, elenco e comissão técnica.
- Carregar no banco a comissão técnica que já existe em `fontes/dados/clubes/institucional.json`. Do São Paulo, só o técnico, Rafael Guanaes: os outros 42 nomes vêm de uma página que ainda mostrava a comissão do técnico anterior.
- Identificar o que a fonte não informa, sem estimar.
- Mostrar o nome do clube no título da aba do navegador.
- Criar as rotas `GET /api/clubes` e `GET /api/clubes/:id`.

### Fora desta mudança

- **Histórico do clube no Paulistão:** pede uma proposta própria, porque `fontes/dados/rsssf/historico.json` ainda não é carregado e não cobre 2025.
- **Desempenho no campeonato e estatísticas** dentro da página do clube, que o PRD também pede: ainda não há resultados.
- **Próximos jogos e últimos resultados** dentro da página do clube, também pedidos pelo PRD: ficam para outra proposta, para manter esta pequena. Até lá, a página oferece um link para a página de jogos, já filtrada pelo clube.
- **Links a partir de outras páginas** (ranking, classificação e jogos): alteram três capacidades existentes.
- **Idade em 2026:** não permite calcular a idade atual, e as regras de dados mandam não estimar a data de nascimento.
- **Estádio e presidente do clube:** a fonte os traz, para 7 clubes e para 1, mas não há onde guardá-los no banco. A fundação entra, embora só exista para 4 clubes, porque já está armazenada.

## Capabilities

### New Capabilities

- `clubes`: lista dos participantes e página de cada clube, com informações, elenco e comissão técnica.

### Modified Capabilities

- `dados-campeonato`: a carga passa a incluir a comissão técnica e a avisar quais clubes estão sem ela.
- `aplicacao-web`: uma página interna pode ter título próprio na aba, em vez do nome da área.

## Impact

- **Banco:** nova tabela, por migration. Depois de atualizar o portal, é preciso executar `npm run db:migrate` e `npm run db:seed`: com migration pendente, ele não inicia. As simulações não mudam.
- **Carga:** novo arquivo `comissao.json` no seed.
- **API:** duas rotas novas.
- **Interface:** duas páginas novas. A moldura passa a aceitar o título informado pela página.
- **Dependências:** nenhuma nova.
- **Documentação:** `README.md`, `docs/estrutura-dados.md` e a estrutura de pastas do `CLAUDE.md`.
