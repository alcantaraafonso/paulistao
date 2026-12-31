# Proposal

## Why

A área Jogos está em construção, e a página inicial mostra só 8 partidas. Os 64 jogos da primeira fase já estão no banco, mas o visitante não tem onde consultar a tabela completa, como pede a seção 5.2 do PRD.

## What Changes

- Criar a página `/jogos`, com todas as partidas em ordem de data, agrupadas por dia.
- Mostrar em cada partida data, horário, clubes, placar, estádio, fase, rodada e situação, com a mesma lista da página inicial.
- Filtrar por fase, rodada, clube e data. Os filtros ficam no endereço da página, para que uma consulta possa ser compartilhada.
- Oferecer o botão "Ir para os próximos jogos", para quem abre a página com o campeonato em andamento.
- Informar a origem dos dados, quantos jogos estão sem estádio e quantos com data passada estão sem resultado.
- Criar a rota `GET /api/jogos`.
- Criar um tratamento reutilizável de carregamento e erro, usado nesta página.

### Fora desta mudança

- Usar o novo tratamento de carregamento e erro em Início e Classificação, que já estão prontas. Será uma mudança própria.
- Árbitro e estatísticas da partida: as fontes atuais não os trazem, e o banco não os prevê.
- Cartões: há campos no banco, mas nenhum jogo tem o dado. Entram quando houver.
- Pênaltis: o banco não os prevê. Serão necessários antes de carregar resultados do mata-mata.
- Endereço, cidade e capacidade dos estádios: as fontes trazem só o nome.
- Transmissão: está na tabela de origem, mas não no PRD.
- Página individual da partida, descartada pelo PRD.

## Capabilities

### New Capabilities

- `jogos`: consulta das partidas do campeonato, com filtros, situação, estádio e origem dos dados.

### Modified Capabilities

Nenhuma. As páginas Início e Classificação mantêm os requisitos atuais.

## Impact

- **API:** nova rota `GET /api/jogos`.
- **Servidor:** novo serviço de jogos. A ordenação e a identificação dos próximos jogos e dos jogos sem resultado saem do serviço da página inicial para um módulo comum.
- **Interface:** nova página; `ListaJogos` passa a poder mostrar a fase; o aviso de dados desatualizados da página inicial vira um componente comum. A aparência da página inicial não muda.
- **Tipos comuns:** clube, jogo e fonte passam para um arquivo próprio em `shared/types`, o que altera só os imports de quem os usa.
- **Banco e carga:** sem mudança.
- **Dependências:** nenhuma nova.
- **Documentação:** `CLAUDE.md` e `README.md`.
