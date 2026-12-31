# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). Já existem:

- a tabela `ranking_fpf`, com `nome`, `clubeId` (nulo para quem não disputa o campeonato), `posicaoSp`, `posicaoBr`, `pontos` e `variacao`. Só `pontos` é obrigatório entre os números;
- `RankingRepository`, com `buscarPontuacao`, usado pela página inicial, e a procedência do conjunto `ranking-fpf`;
- no cliente, `useConsulta`, `EstadoConsulta`, `Origem` e `Escudo`;
- em `estilo.css`, a classe `.classificacao`, que fixa as duas primeiras colunas, e `.rolagem` e `.legenda`.

O banco tem 19 linhas: 15 completas e 4 só com pontos. Dos 16 participantes, 13 têm pontuação.

## Goals / Non-Goals

**Goals:**

- Mostrar o ranking como está na fonte, sem calcular posições.
- Reaproveitar a tabela, a origem e o tratamento de carregamento e erro.

**Non-Goals:**

- Mudar o gráfico ou os textos do ranking na página inicial.

## Decisions

### 1. API

`GET /api/ranking` responde:

- `linhas`, já ordenadas: `nome`, `clube` (nulo se não disputa o campeonato), `posicaoSp`, `posicaoBr`, `pontos` e `variacao`;
- `semPontuacao`: nomes dos participantes que não constam no ranking, em ordem alfabética, ou lista vazia se não houver nenhuma linha;
- `fonte`: origem, sem caminhos de arquivos, e datas.

O schema fica em `shared/types/ranking.ts` e usa `clubeSchema` e `fonteSchema`, de `comum.ts`.

### 2. Camadas

- `ranking-repository.ts` ganha `listar()`, com o clube vinculado, e `listarSemPontuacao()`. `buscarPontuacao` não muda.
- `ranking-service.ts` escolhe o nome (o do portal para participantes, o da fonte para os demais), ordena e trata a origem com `semCaminhos`. Recebe os repositórios por parâmetro.
- `ranking-routes.ts` só expõe a rota. A montagem fica em `app.ts`.

A ordenação usa `posicaoSp` da fonte. Posição ausente não é calculada pela pontuação, porque a fonte não diz se a lista está completa.

### 3. Tabela

- `components/TabelaRanking.tsx`, com as colunas SP, Clube, Pontos, Brasil e Var., nessa ordem.
- Usa a classe `.classificacao`, dentro de `.rolagem`: as duas primeiras colunas também são posição e clube, e a terceira também é a pontuação.
- O cabeçalho com abreviação e nome completo sai de `TabelaClassificacao.tsx` para `components/Cabecalho.tsx`, usado pelas duas tabelas.
- Nomes completos: SP, "Posição entre os clubes paulistas"; Brasil, "Posição no ranking nacional"; Var., "Variação no ranking nacional em relação a 2026". Clube e Pontos não são abreviados.
- `Escudo` passa a aceitar um clube nulo e mostra então o espaço neutro que já usa quando faltam imagem e sigla.

*Alternativa:* uma tabela genérica para classificação e ranking. As linhas têm zonas, faixas de empate e colunas diferentes, e a abstração teria muitas opções para dois usos.

### 4. Destaque dos participantes

Uma barra azul à esquerda da linha, como a das zonas da classificação, com legenda. A presença da barra, e não só a cor, distingue os participantes. Em `estilo.css`, uma classe própria, `.participante`, define a variável `--zona` com o azul `#257de0`, o mesmo das barras do ranking na página inicial, e aproveita a regra que desenha a barra e a legenda. Nenhuma classe `.zona-*` é usada: elas indicam zonas da classificação.

Um texto oculto na linha informa "disputa o Paulistão 2027" ao leitor de tela.

*Alternativa:* um selo em cada linha. Repetiria o texto 13 vezes e ocuparia a largura do celular.

### 5. Posições, variação e dados ausentes

`formatacao.ts` ganha duas funções puras, que devolvem o texto visível e o lido:

| Função | Valor | Visível | Lido |
| --- | --- | --- | --- |
| `descreverPosicao` | 1 | "1º" | "1º" |
| `descreverVariacao` | 9, -5, 0 | "▲ 9", "▼ 5", "=" | "subiu 9 posições", "caiu 5 posições", "sem mudança" |
| as duas | nulo | "n/d" | "não disponível" |

O caso nulo é uma constante única, usada pelas duas. A nota "n/d: não disponível na fonte" aparece só se alguma linha tiver posição ou variação nula.

Os símbolos usam a cor do texto: verde e vermelho já significam zonas no portal.

**A variação é a do ranking nacional.** A fonte não diz isso, mas os números só permitem essa leitura: o São Paulo é o 3º em São Paulo e caiu 5, o que daria uma posição anterior impossível entre os paulistas. No ranking nacional, os 15 clubes com variação resultam em posições anteriores possíveis e sem repetição. Um texto visível junto da tabela informa o ranking a que ela se refere, pois o nome completo da coluna pode não ser percebido no celular.

### 6. Textos de origem

- **Fixos, em `pages/Ranking.tsx`:** a pontuação é do Ranking Nacional de Clubes da CBF, a FPF não publica um ranking próprio, o ranking não interfere na classificação, nos desempates nem no simulador, e a tabela traz os clubes citados na fonte.
- **Vindos de `fonte`, por `Origem`:** a origem registrada e as datas. Se faltarem, só esta parte some.

Os dois aparecem só com o ranking carregado: sem linhas, não há pontuação a atribuir, e a página mostra apenas o aviso.

## Risks / Trade-offs

- [O nome "Ranking FPF" sugere que a pontuação é da FPF] → O texto de origem fica antes da tabela, e não no fim da página.
- [Extrair o cabeçalho e aceitar clube nulo no `Escudo` toca componentes em uso] → Sem mudança visual; a verificação inclui a Classificação e a página inicial.
- [O link "Ver ranking completo" já existe] → Passa a levar à página nova, sem alteração na página inicial.

## Migration Plan

Sem migration e sem nova carga. Para voltar atrás, reverter o commit.
