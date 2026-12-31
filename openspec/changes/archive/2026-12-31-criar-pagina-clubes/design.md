# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). Situação atual:

- `clube` tem nome no regulamento, cidade, site, fundação e escudo. Faltam 12 fundações e 4 sites.
- `jogador` tem 398 linhas, todas com posição, em 22 grafias. O número existe para 265 jogadores, e 5 clubes não têm nenhum. Data de nascimento, gols e participações estão nulos em todas.
- A comissão técnica está em `institucional.json` (92 pessoas de 14 clubes), mas a conversão a ignora e não há tabela para ela. Dessas pessoas, 50 serão carregadas (decisão 1).
- `Moldura` define o título da aba só pela área do menu.
- No cliente já existem `useConsulta`, `EstadoConsulta`, `Origem`, `Escudo` e o filtro de jogos por clube no endereço.

## Goals / Non-Goals

**Goals:**

- Mostrar o que as fontes trazem sobre cada clube e dizer o que falta.
- Reaproveitar os componentes e a carga existentes.

**Non-Goals:**

- Obter dados novos na internet ou corrigir os que já foram convertidos.
- Padronizar no banco as grafias das posições.

## Decisions

### 1. Banco e carga

Nova tabela `comissao`: `clubeId`, `ordem` (a partir de 1), `nome` e `funcao`, com chave primária por clube e ordem. É criada por migration.

Novo conjunto `comissao` no seed, com `comissao.json` e procedência própria, gerado de `institucional.json`. A tabela é apagada e regravada a cada carga, como `jogador`: nenhuma outra aponta para ela.

**São Paulo:** o README do protótipo registra que o site do clube ainda mostrava a comissão de Dorival Júnior e que só o técnico foi trocado, por Rafael Guanaes. Nada confirma os outros 42 nomes, e o PRD (6.5) pede fontes confiáveis. Por decisão do responsável pelo projeto, `converter.ts` mantém uma lista de clubes com comissão não confirmada, hoje só `sao-paulo`, dos quais grava apenas o técnico. `npm run db:seed:gerar` avisa quantos ficaram de fora. Os arquivos de `fontes/` e o protótipo não mudam; quando a fonte for atualizada, basta retirar o clube da lista.

*Alternativa:* uma coluna JSON em `clube`. Evitaria a tabela, mas misturaria a procedência da comissão com a do clube.

### 2. API

- `GET /api/clubes`: `clubes` (`clubeSchema` e `cidade`), em ordem alfabética, e `fonte`.
- `GET /api/clubes/:id`: `clube` (`clubeSchema`, `nomeOficial`, `cidade`, `fundacao`, `site`), `jogadores` (`id`, `nome`, `posicao`, `numero`, `idade`, `gols`, `participacoes`), `comissao` (`nome`, `funcao`, na ordem da fonte) e `fontes` (`clubes`, `jogadores`, `comissao`).
- Clube inexistente: o serviço devolve `undefined`, e a rota responde 404 com `{ "error": "Clube não encontrado" }`.

Schemas em `shared/types/clubes.ts`. Camadas: `clubes-routes.ts`, `clubes-service.ts` e `clubes-repository.ts`. A rota lê `id` com Zod como texto, sem exigir um formato: qualquer valor sem clube correspondente, inclusive malformado, recebe o mesmo 404. Recusar o formato geraria um 400, que o cliente mostraria como falha.

Com o banco vazio, a resposta também é 404. A mensagem da página, "não encontrado entre os participantes carregados no portal", vale para os dois casos, e a lista explica que falta a carga. Assim, a API não precisa de um segundo tipo de erro.

A idade é calculada no serviço, com a data atual injetada e o dia em São Paulo, por `diaEmSaoPaulo`. Hoje ela é nula para todos; a API já a entrega porque o `CLAUDE.md` a inclui no escopo e a coluna do banco existe.

### 3. Origem sem caminhos

A origem de clubes, jogadores e comissão termina com "sites oficiais dos clubes e fontes/elencos.md". `semCaminhos` só retira trechos do tipo ", conforme fontes/…". Ela passa a trocar também um caminho solto por "arquivo do projeto", para não atribuir aos sites oficiais o que veio do arquivo de elencos.

### 4. Elenco

`client/elenco.ts`, com funções puras:

- `agruparElenco(jogadores)`: ordena por número e, no empate ou sem número, por nome. Para o grupo, usa o início da posição, sem diferenciar maiúsculas. Goleiro; zagueiro, lateral e defensor; volante, meia e meio; atacante, centro-avante e extremo. O resto vai para "Outras posições". A posição exibida é sempre a da fonte.
- `colunasDoElenco(jogadores)`: separa os dados que ao menos um jogador tem, que viram colunas, dos que faltam a todos, que vão para a nota.
- `agruparComissao(integrantes)`: junta as funções iguais, sem diferenciar maiúsculas, com "Técnico" em primeiro. O título do grupo é a primeira grafia da fonte. Quando o técnico é o único integrante, a página informa que só ele está confirmado nas fontes.

`components/TabelaElenco.tsx` mostra uma tabela única, com um `tbody` e um título por grupo, dentro de `.rolagem`. O estilo é próprio, na classe `.elenco` de `estilo.css`, sem colunas fixas: `.classificacao` reserva a primeira coluna para a posição, mas em 5 clubes a coluna de número não existe e a primeira é o nome. O texto "n/d" reaproveita o tratamento do ranking: o componente `Valor`, hoje interno a `TabelaRanking.tsx`, vai para `components/Valor.tsx`.

*Alternativa:* mostrar sempre todas as colunas. Com os dados atuais, idade, gols e participações seriam três colunas de "n/d" para 398 jogadores.

### 5. Páginas

- `pages/Clubes.tsx`: grade do Bootstrap, com um link por clube.
- `pages/Clube.tsx`: informações, elenco e comissão. É remontada a cada `id`, por `key`, para não mostrar dados do clube anterior. Como `useConsulta` repete a consulta quando a função muda, a busca é mantida estável com `useCallback`, dependente só do `id`. O comentário de `useConsulta` passa a citar esse caso.
- `services/clubes.ts`: `buscarClubes(signal)` e `buscarClube(id, signal)`. A segunda codifica o `id` no endereço e devolve `null` para o 404, separando "não encontrado" de falha.
- `/clubes` sai das áreas em construção e continua com páginas internas em `areas.ts`.

### 6. Título da aba

A página informa o título à `Moldura` pelo contexto do `Outlet`, com a função `useTitulo(titulo)`. A página o retira ao ser desmontada, e a `Moldura` volta ao nome da área. `NaoEncontrada` também o usa, para `/clubes/santos/nao-existe`.

| Estado da página do clube | Título |
| --- | --- |
| Carregando ou falha | Clubes |
| Pronta | nome do clube |
| 404 | Clube não encontrado |

*Alternativa:* cada página alterar `document.title`. Os efeitos da `Moldura` rodam depois dos da página e desfariam a mudança.

## Risks / Trade-offs

- [Os elencos são de dezembro de 2026 e a janela de transferências está aberta] → A página mostra a data da coleta e avisa que o elenco e a comissão podem ter mudado.
- [Com a migration nova, o portal não inicia até `db:migrate`] → O README já orienta, e a mensagem de erro também. A migration só cria uma tabela.
- [Entre `db:migrate` e `db:seed`, a comissão fica vazia] → A página informa que ela não está disponível, sem erro.
- [Uma posição nova pode não ser reconhecida] → O jogador aparece em "Outras posições", sem sumir.

## Migration Plan

1. `npm run db:generate` cria a migration com a tabela `comissao`.
2. `npm run db:seed:gerar` cria `comissao.json`. Os demais arquivos do seed não podem mudar.
3. No banco padrão, com o portal parado: `npm run db:migrate` e `npm run db:seed`.

Para voltar atrás, reverter o commit e apagar o banco, que é recriado pela carga; as simulações salvas seriam perdidas. Hoje não há nenhuma, porque o simulador não existe.
