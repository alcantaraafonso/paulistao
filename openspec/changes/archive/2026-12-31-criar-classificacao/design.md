# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). O que já existe e condiciona a solução:

- As tabelas `regulamento`, `jogo` (com cartões) e `classificacao_publicada` já existem. Hoje não há resultados, cartões nem tabela publicada.
- `src/shared` só pode importar Zod. A lista de critérios está em `src/server/db/seed/esquemas.ts`, fora do alcance dele.
- `jogos-repository` não lê cartões, e sua resposta vai direto para `/api/inicio`.
- O protótipo tem o mesmo cálculo validado, em `prototipo/src/shared/dominio.js`. Ele serve de referência de comportamento, sem importação de código.
- O arquivo de origem guarda a tabela publicada de **uma** rodada, e cada carga substitui a anterior.

## Goals / Non-Goals

**Goals:**

- Um cálculo puro, que o servidor use agora e o simulador use depois no navegador, sem alteração.
- Uma única consulta à API por visita: trocar de rodada não refaz a busca.

**Non-Goals:**

- Guardar no banco a classificação calculada.
- Preparar parâmetros ou telas exclusivos do simulador.

## Decisions

### 1. O cálculo recebe resultados, não jogos

`src/shared/classificacao/`:

| Arquivo | Conteúdo |
| --- | --- |
| `criterios.ts` | Lista de critérios, com o nome exibido e a forma de comparar cada um; tipo `CriterioDesempate` |
| `classificar.ts` | `classificar(clubes, resultados, regulamento)`, `zonaDe(zonas, linha)` e seus tipos |

Um resultado tem mandante, visitante, gols e cartões, que podem ser nulos. Quem chama escolhe quais jogos entram: o serviço filtra fase, situação e rodada. O simulador acrescentará os placares simulados, com cartões nulos, e o desempate parará nos cartões, como manda o `CLAUDE.md`.

*Alternativa:* passar jogos, rodada e simulações, como no protótipo. Mistura seleção com cálculo e criaria um parâmetro sem uso agora.

### 2. Desempate por separação sucessiva

O grupo de empatados é dividido por um critério de cada vez, e cada subgrupo segue para o próximo. Se um valor do grupo for nulo, ou o critério for sorteio, o grupo para ali. Cada linha sai com `posicao`, `posicaoFim` e `criterioPendente`, que explica a pendência na tela. Os cartões de um clube são nulos se faltarem em qualquer jogo contado dele.

*Alternativa:* um `sort` com comparação par a par. Com dado ausente em só um dos clubes, a ordem deixaria de ser consistente.

### 3. Os critérios passam a morar em `shared`

A validação do seed importa a lista de `shared/classificacao/criterios.ts`, e a coluna `criterios_desempate` ganha esse tipo. É só mudança de tipo: `npm run db:generate` não deve gerar migration.

### 4. Uma resposta com todas as rodadas

`GET /api/classificacao`, com schema em `src/shared/types/classificacao.ts`:

```
motivo:       null | 'sem-regulamento' | 'sem-clubes' | 'sem-jogos'
regulamento:  null | { versao, pontos, criteriosDesempate, zonas }
rodadaInicial: null | número
clubes:       [{ id, nome, sigla, escudo }]
rodadas:      [{ rodada, tipo: 'calculada' | 'publicada', jogosPendentes, comResultado,
                 linhas: [{ clubeId, posicao, posicaoFim, criterioPendente, pontos, jogos, ... }],
                 divergencias: [{ clubeId, campo, publicada, calculada }] }]
fontes:       { jogos, regulamento, classificacaoPublicada }   cada uma: null | { origem, coletadoEm, dataReferencia }
```

- `rodadas` vem em ordem crescente. Antes da estreia, traz um único item com `rodada: null`. Com `motivo`, vem vazia.
- `rodadaInicial` é a rodada em que a página abre, escolhida pelo serviço: a última antes da primeira sem resultado nem publicação ou, se a rodada 1 não tiver nenhum, a mais recente disponível. É nula antes da estreia e quando há `motivo`.
- São no máximo 8 rodadas de 16 linhas, então não há paginação nem parâmetro.
- A zona não vai na resposta: a tabela a obtém com `zonaDe`, e o simulador fará o mesmo.
- Os textos dos motivos ficam na interface.

*Alternativas:* uma rota por rodada exigiria uma consulta a cada troca e várias para comparar rodadas. Calcular no cliente a partir dos jogos exigiria enviar jogos, cartões e a regra da tabela publicada.

### 5. Tabela publicada

- O serviço usa a publicada na rodada dela e a compara com a calculada. Posição só diverge se estiver fora da faixa calculada.
- Rodada publicada sem jogo encerrado entra na lista com `comResultado: false` e sem divergências.
- Posições repetidas na publicação viram uma faixa, com a mesma regra das zonas e um aviso sem critério: a tabela da FPF mantém o empate.
- Como só a última publicação fica guardada, as rodadas anteriores são calculadas com os resultados atuais. Isso atende à regra do regulamento de respeitar as decisões posteriores.
- O protótipo mostra a tabela publicada mesmo sem regulamento. No portal esse caso não ocorre, porque a carga exige o regulamento; vale o motivo.

### 6. Camadas no servidor

- `classificacao-repository.ts`: clubes, regulamento, jogos da fase de classificação com cartões e linhas publicadas. Um repositório próprio evita levar cartões para `/api/inicio`.
- `classificacao-service.ts`: escolhe rodadas, chama o cálculo, compara e monta a resposta.
- `classificacao-routes.ts`: só HTTP.
- `procedencia-repository.ts` passa a aceitar `regulamento` e `classificacao-publicada`.
- `semCaminhos` sai de `inicio-service.ts` para `services/origem.ts`, usado pelos dois serviços.

### 7. Interface

- `pages/Classificacao.tsx`: estados, escolha da rodada e textos. A mudança de rodada é anunciada por `role="status"`.
- `components/TabelaClassificacao.tsx`: tabela, zonas, legenda e aviso de empate. Recebe linhas, clubes e zonas; será reutilizada pelo simulador.
- A faixa aparece como "3º–4º". As zonas têm uma barra lateral, as posições na legenda e um texto para leitores de tela.
- A tabela rola dentro de uma área focável, com as duas primeiras colunas fixas.
- Em `main.tsx`, `/classificacao` sai da lista de áreas em construção e passa a ser um endereço exato.
- `areas.ts` ganha uma marca opcional para áreas sem páginas internas, usada pelo Início e pela Classificação. `areaDe` e o menu a respeitam: em `/classificacao/qualquer-coisa`, o título da aba é "Página não encontrada" e nenhuma área fica marcada como atual.

## Risks / Trade-offs

- [Um jogo antecipado da rodada 8 deixa essa rodada disponível quase sem jogos] → A página não abre nela, e quem a escolher vê quantos jogos faltam. O protótipo abriria na 8; a diferença é intencional.
- [Sem cartões nas fontes, empates comuns nas primeiras rodadas ficam pendentes] → O aviso diz que faltam dados de cartões. Basta incluí-los nos arquivos do seed.
- [Não há resultados reais para conferir a página] → Bancos temporários com resultados fictícios, fora do repositório e do banco padrão.

## Migration Plan

Sem migration e sem nova carga. Basta publicar o build. Para voltar atrás, reverter o commit.
