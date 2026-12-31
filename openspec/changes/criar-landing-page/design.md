# Design

## Context

Motivação e escopo: `proposal.md`. Arquitetura, camadas e tecnologias: `CLAUDE.md`.

Situação observada:

- `/api/status` é a única rota, e exercita as três camadas. `criarApp` recebe `banco`, `clientDir` e `logger`.
- `main.tsx` tem duas rotas dentro de um único contêiner, sem cabeçalho. Não há CSS próprio nem `components/`.
- O Início do protótipo (`prototipo/public/paginas.js`) mostra a rodada atual inteira. As cores e a tipografia estão em `prototipo/public/estilo.css`.
- Dos 64 jogos, 63 têm horário e 15 têm estádio. Nenhum clube tem sigla.
- Os quatro clubes em destaque têm pontuação no ranking.
- O Vitest roda em ambiente Node, sem DOM.

## Goals / Non-Goals

**Goals:**

- Regras de escolha dos jogos e da rodada em funções puras, testáveis com uma data fixa.
- Moldura e componentes que as próximas páginas aproveitem sem mudança.

**Non-Goals:**

- Compartilhar código com o protótipo: a aparência é refeita em React e Bootstrap.
- Testar componentes React automaticamente. Exigiria um DOM simulado e outras dependências, fora da tabela do `CLAUDE.md`.
- Preparar a API para as páginas de Jogos e Ranking, que terão suas próprias rotas.

## Decisions

### 1. Uma rota para a página

`GET /api/inicio` devolve tudo em uma resposta, com o schema em `src/shared/types/inicio.ts`:

| Campo | Conteúdo |
| --- | --- |
| `resumo` | fase, rodada, jogos encerrados, total de jogos, gols, clubes e adiados; nulo sem jogos |
| `jogos` | `tipo` (`proximos` ou `ultimos`), até 8 itens, origem e data da coleta |
| `jogosSemResultado` | quantidade de jogos com data passada e sem resultado |
| `ranking` | clubes em destaque com pontuação, nomes dos que não têm, origem e data de referência |

A página tem assim um único estado de carregamento e de erro, e o navegador não recebe os 64 jogos para mostrar 8.

*Alternativa:* `/api/jogos` e `/api/ranking`, combinadas no cliente. Descartada porque levaria para o cliente as regras de rodada e de próximos jogos, e definiria agora contratos que pertencem às outras páginas.

### 2. Camadas

- `repositories/jogos-repository.ts` lê os jogos com clubes e estádio. `repositories/ranking-repository.ts` lê a pontuação. A procedência vem de `conjunto_dados`, em `repositories/procedencia-repository.ts`.
- O texto de origem no banco cita arquivos do projeto ("conforme fontes/…"). O serviço retira esse trecho da resposta; o banco guarda o texto completo.
- `services/inicio-service.ts` escolhe os jogos, calcula a rodada e o resumo, e monta a resposta. Recebe os repositórios e `agora: () => Date`.
- `criarApp` aceita `agora` opcional, com padrão `() => new Date()`, para testar a rota em uma data fixa.

### 3. "Próximo" é decidido pelo dia em São Paulo

A comparação usa a coluna `data`, que já guarda o dia do jogo em São Paulo, com o dia atual no mesmo fuso. Todo jogo pendente cai assim em exatamente um lado: próximo, se o dia não passou, ou sem resultado, se passou. Os 8 jogos escolhidos são ordenados por dia, horário e nome do mandante.

Um jogo de hoje não some da página enquanto acontece, e jogos sem horário não precisam de tratamento especial.

O protótipo dá 24 horas de tolerância antes do aviso. Aqui ele aparece na virada do dia, para não haver um intervalo em que o jogo suma sem explicação.

*Alternativa:* comparar com `inicio_utc`. Descartada porque o jogo sairia da lista ao começar, e um deles não tem horário.

### 4. Oito jogos, e não a rodada inteira

O bloco se chama "Próximos jogos", então a escolha é por data. Antes da estreia, o resultado é igual ao do protótipo: os 8 jogos da rodada 1. No meio de uma rodada, a lista é completada com jogos da seguinte, e por isso cada jogo mostra sua rodada.

A rodada do resumo segue a regra da próxima rodada do `CLAUDE.md`, por situação dos jogos. A ordem das fases vem do regulamento.

As duas regras podem divergir quando faltam resultados: a rodada depende da situação dos jogos, e a lista, do dia. A regra da rodada não muda, porque é a do `CLAUDE.md` e a mesma do simulador. O aviso de resultados pendentes fica junto da rodada e explica a diferença.

### 5. Clubes em destaque

Lista de identificadores em `src/server/clubes-destaque.ts`: Corinthians, Palmeiras, Santos e São Paulo, a mesma já aprovada no protótipo. É uma escolha editorial, não um dado oficial, por isso não vai para o seed. A ordem no gráfico é a da pontuação.

### 6. Moldura e áreas em construção

`components/Moldura.tsx` contém o cabeçalho, o menu, a área de conteúdo e o rodapé, e envolve todas as rotas. As áreas ficam em uma única lista, `src/client/areas.ts`, usada pelo menu e pelas rotas. As que ainda não existem usam `pages/EmConstrucao.tsx`; cada mudança futura troca só a página da sua área.

O menu usa `NavLink`, que marca a área atual com `aria-current`. Em telas pequenas ele rola dentro da própria faixa, como no protótipo, sem o JavaScript do Bootstrap.

O título da aba e o foco são tratados na moldura, a partir da lista de áreas. As rotas de área cobrem também os endereços abaixo delas, como `/clubes/santos`.

O botão "Atualizar dados" não aparece até funcionar.

*Alternativa:* mostrar no menu só o que existe. Descartada porque a chamada para o simulador, obrigatória, ficaria sem destino.

### 7. Aparência

Grid, cartões, avisos e botões são do Bootstrap. `src/client/estilo.css` traz só o que ele não cobre: as cores do protótipo aplicadas às variáveis do Bootstrap, a fonte dos títulos, a faixa vermelha do cabeçalho e o alinhamento dos confrontos. As fontes são as do sistema, sem arquivo externo.

Os botões principais usam o vermelho do protótipo (`#c8102e`, contraste de 5,88 com branco). O azul (`#257de0`) fica só no gráfico: com texto branco, seu contraste é 4,13, abaixo do mínimo de 4,5. O `.btn-primary` do Bootstrap tem cores próprias, então elas são trocadas nas variáveis `--bs-btn-*` da classe.

Só o tema claro nesta mudança.

### 8. Gráfico

`components/BarChart.tsx` recebe `titulo`, `rotulos` e `valores`, e não conhece o ranking. Registra somente `BarController`, `BarElement`, `CategoryScale`, `LinearScale` e `Tooltip`, e destrói a instância ao desmontar.

- Barras horizontais, como no protótipo: os nomes cabem inteiros no celular.
- Eixo a partir do zero, uma só cor e sem legenda, porque há uma única série.
- Os valores são escritos ao lado das barras por um pequeno plugin local, sem a dependência `chartjs-plugin-datalabels`.
- O `canvas` recebe nome acessível, e uma tabela visível só para leitores de tela traz os mesmos dados.
- Sem animação: durante ela, os valores passariam por cima dos nomes.

### 9. Escudos

`components/Escudo.tsx` mostra a imagem local. Se ela faltar, mostra a sigla; sem sigla, um espaço neutro. O protótipo mostra as iniciais do nome, mas o `CLAUDE.md` pede para não inventar siglas. O nome do clube está sempre ao lado, então a imagem é decorativa (`alt=""`).

### 10. Verificação

- **Serviço:** testes com repositórios falsos e data fixa, cobrindo cada cenário de rodada, próximos, últimos e pendentes.
- **Rota:** testes com `app.inject` e o seed em memória.
- **Datas:** a formatação é uma função pura, testada em mais de um fuso.
- **Interface:** conferência no navegador do build de produção, em 360 px e 1240 px, nos estados normal, carregando, erro e vazio.

## Risks / Trade-offs

- [O menu mostra seis áreas em construção] → A página avisa isso com clareza e volta ao início. Cada mudança seguinte troca uma delas.
- [O Chart.js aumenta o arquivo da página] → Registrar só os módulos usados e informar o tamanho do build antes e depois.
- [Fora do fuso de São Paulo, o dia exibido pode diferir do usado na escolha dos jogos] → É o efeito de exibir no fuso do navegador, pedido no `CLAUDE.md`. Jogos sem horário mostram a data da fonte, sem conversão.
- [Sem testes automáticos de componentes] → As regras ficam fora dos componentes, e a interface é conferida no navegador.
