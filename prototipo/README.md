# Paulistão 2027: protótipo

Protótipo do produto descrito em `../docs/PRD.md`, com as fontes de `../fontes/fontes.md`. Requer Node 20 ou mais novo e não tem dependências.

Este protótipo é a referência de telas e regras do Portal Paulistão 2027, que fica na raiz do projeto. Execute os comandos dentro da pasta `prototipo/`:

```sh
npm start     # aplicativo, em http://localhost:3027
npm run demo  # demonstração com dados fictícios, em http://localhost:3028
npm test
```

As páginas só mostram dados importados das fontes e informam o que falta. A demonstração usa outra porta, outra base e um aviso fixo na tela.

## Dados já convertidos (30/12/2026)

| Arquivo em `../fontes/dados/` | Origem |
|---|---|
| `fpf/regulamento.json`, `fpf/clubes.json` | `../fontes/regulamento_paulista_2027.md` |
| `fpf/jogos.json` | `../fontes/tabela-do-paulistão-2027.md`; 15 dos 64 jogos têm estádio, conforme sites dos clubes e o Terra |
| `clubes/institucional.json`, `clubes/escudos/` | regulamento, sites oficiais dos clubes e `../fontes/elencos.md` |
| `cbf/ranking.json` | `../fontes/ranking-da-fpf-e-clubes-paulistas-2027.md`: pontuação do Ranking Nacional de Clubes da CBF, exibida como "Ranking FPF" |
| `rsssf/historico.json` | RSSSF Brasil, que permite a cópia com crédito ao autor |

O histórico cobre 2020 a 2024 e 2026, só entre clubes da edição de 2027. Em cada edição, os resultados extraídos reproduzem a tabela da primeira fase publicada no próprio arquivo. A edição de 2025 ficou de fora porque o arquivo do RSSSF para na 6ª rodada.

Os confrontos da tabela são os mesmos do regulamento. O site do Palmeiras traz Primavera x Palmeiras em 17/01 e o do Mirassol traz Mirassol x Ferroviária em 13/01; vale a tabela (16/01 e 14/01).

Os 16 clubes têm elenco:

- Palmeiras, Santos, São Paulo, Botafogo, Mirassol, Novorizontino e Red Bull Bragantino: jogadores do site oficial, com idade (e número, quando o site não traz) de `../fontes/elencos.md`.
- Os outros nove: `../fontes/elencos.md`. Ficaram de fora quatro nomes que já mudaram de clube: Fabrício Daniel, Felipe Garcia e Echaporã (São Bernardo) e Gabriel Pires (Portuguesa).
- Lucas Fernandes (Noroeste e São Bernardo) e Pedro Vitor (Ferroviária e São Bernardo) aparecem em dois clubes; podem ser a mesma pessoa, e isso não foi confirmado.
- Os técnicos seguem `../fontes/elencos.md`; o arquivo não traz os de Capivariano e Juventus. O site do São Paulo ainda mostra Dorival Júnior e a comissão dele; só o técnico foi trocado.
- A idade é a de 2026. Os gols de 2026 do arquivo não foram importados, porque quase todos estão como N/D.

Os elencos são de dezembro de 2026 e podem mudar até a estreia. Faltam a artilharia e a classificação publicada, que dependem do início do campeonato.

### Acesso aos sites

| Site | robots.txt | Termos | Situação |
|---|---|---|---|
| futebolpaulista.com.br (FPF) | não existe | não acessíveis | recusa acesso automático (403) |
| corinthians.com.br | recusado (403) | não acessíveis | recusa acesso automático (403) |
| palmeiras.com.br | permite as páginas públicas | sem termos de uso localizados; "todos os direitos reservados" | elenco, escudo e informações importados |
| santosfc.com.br | permite | sem termos de uso localizados; "todos os direitos reservados" | elenco, escudo e informações importados |
| saopaulofc.net | permite | sem termos de uso localizados; "todos os direitos reservados" | elenco, escudo e informações importados |
| botafogofutebolsa.com.br | não existe | "todos os direitos reservados" | elenco importado |
| mirassolfc.com.br, gremionovorizontino.com.br, redbullbragantino.com | permitem as páginas usadas | não verificados | elenco importado |
| juventus.com.br, capivarianofc.com.br | permitem | não verificados | sem elenco; só informações institucionais |
| guaranifc.com.br | permite | só termos da loja | a página de elenco leva a uma notícia antiga; nada importado além do endereço |
| portuguesa.com.br | permite | não verificados | sem elenco na página inicial |
| Ferroviária, Noroeste, Primavera, São Bernardo | - | - | site oficial não localizado |
| rsssfbrasil.com | não existe | cópia permitida com crédito | usado no histórico |

Os escudos de Juventus e São Paulo vêm dos próprios sites; os demais, do site do Palmeiras. Os escudos são marcas dos clubes: antes de publicar a plataforma, confirme o direito de uso.

## Como carregar dados

`../fontes/fontes.md` lista fontes a validar, sem API ou coleta automatizada autorizada. Por isso, o protótipo lê arquivos JSON padronizados em `../fontes/dados/`. Depois de criá-los, clique em **Atualizar dados**.

| Arquivo | Conteúdo de `dados` |
|---|---|
| `fpf/regulamento.json` | `{fases, faseClassificacao, pontos: {vitoria, empate, derrota}, criteriosDesempate, zonas: [{nome, tipo, de, ate}], mataMata}`. `mataMata` é usado só pelo portal: `[{fase, jogosPorConfronto, confrontos: [{nome, participantes, posicoes}], regras}]`, com `jogosPorConfronto` 1, 2 ou nulo, se o formato não estiver definido. `participantes` são os textos exibidos, e `posicoes`, os lugares dos dois clubes entre os que chegam à fase, da melhor para a pior campanha, com o mandante do jogo único ou da volta primeiro, como `[1, 8]` |
| `fpf/clubes.json` | `[{id, nome, sigla?}]` |
| `fpf/jogos.json` | `[{id, fase, rodada, data, mandante, visitante, situacao, placar, penaltis?, cartoes?, estadio?, arbitro?, remarcada?}]` |
| `fpf/classificacao.json` | `{rodada, linhas: [{clube, posicao, pontos, j, v, e, d, gp, gc, sg}]}` |
| `fpf/artilharia.json` | `[{nome, clube, gols}]` |
| `sportradar/estatisticas.json` | `{partidas: [{jogo, indicadores: [{nome, mandante, visitante}]}], jogadores: [{nome, clube, assistencias}]}` |
| `rsssf/historico.json` | `{campanhas: [{clube, ano, resultado}], confrontos: [{data, competicao, mandante, visitante, placar}]}` |
| `clubes/institucional.json` | `[{clube, fonteUrl?, escudo?, informacoes?: [{rotulo, valor}], elenco?: [{nome, posicao?, numero?, idade?}], comissao?: [{nome, funcao}]}]` |
| `cbf/ranking.json` | `{nome, referencia, linhas: [{nome, clube?, posicaoSP, posicaoBR, pontos, variacao}]}` |

Todo arquivo tem o mesmo envelope:

```json
{ "origem": "nome do documento de origem", "coletadoEm": "AAAA-MM-DD", "dados": {} }
```

- `mandante`, `visitante` e `clube` usam o `id` de `clubes.json`.
- `situacao`: `agendada`, `em_andamento`, `encerrada` ou `adiada`. `placar` é `{mandante, visitante}` ou `null`.
- `data`: `AAAA-MM-DD`, `AAAA-MM-DDTHH:MM:SS-03:00` ou `null`.
- `cartoes`: `{mandante: {amarelos, vermelhos}, visitante: {amarelos, vermelhos}}`.
- `remarcada: true` evita que um jogo atrasado de rodada antiga volte a definir a "próxima rodada".
- `criteriosDesempate`, na ordem do regulamento: `vitorias`, `saldoGols`, `golsPro`, `golsContra`, `menosVermelhos`, `menosAmarelos`, `sorteio`. Outro critério é recusado, em vez de ignorado.
- `zonas.tipo`: `classificacao`, `rebaixamento` ou `outra`.
- No ranking, `clube` só aparece para participantes do campeonato. Posições e `variacao` são `null` quando a fonte não informa; `variacao` 0 corresponde a "–" na fonte.
- Escudos ficam em `../fontes/dados/clubes/escudos/`.

`npm run demo` gera exemplos completos em `demo/fontes/`.

## Configuração

Em `config/plataforma.json`:

- `clubesDestaque`: ids dos "principais clubes" da página inicial, usados também no gráfico do ranking.
- `projecao.minimoJogosPorClube`: amostra mínima para exibir projeções. O valor 4 é uma escolha do protótipo, não vem do PRD.
- `fontes`: fontes consultadas. A Sportradar está inativa até a validação de acesso e licença.

## Estrutura

- `src/shared/`: regras de classificação e projeção, usadas no servidor, no navegador e nos testes.
- `src/server/`: importação, validação, base interna e servidor HTTP.
- `public/`: interface.
- `dados/`: base interna e versões anteriores, criadas na primeira atualização.

Para ligar uma API, passe outro leitor à função `atualizar`, em `src/server/base.js`. Ele só precisa devolver o envelope acima.

## Limites conhecidos

- A classificação supõe uma tabela única. Se o regulamento prever grupos, será preciso adaptar o código.
- Punições em pontos só aparecem pela classificação publicada em `classificacao.json`. Nesse caso, o simulador avisa sobre a diferença e as projeções ficam suspensas.
