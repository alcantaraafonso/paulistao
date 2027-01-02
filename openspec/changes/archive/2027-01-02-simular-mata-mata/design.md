# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). Situação atual:

- `pages/Simulador.tsx` calcula tudo no navegador: `resultadosAte` junta os resultados oficiais e os placares completos, e `classificar()` recebe a lista. Os resultados aceitam qualquer jogo entre dois clubes, inclusive do mata-mata.
- `classificar()` devolve os empates pendentes como uma faixa (`posicao` a `posicaoFim`). Como os jogos simulados não têm cartões, um empate entre clubes com jogo simulado para sempre em `menosVermelhos`.
- O regulamento importado traz as fases, os confrontos e `jogosPorConfronto` (nulo na final), mas os participantes são texto: "1º colocado", "Melhor campanha".
- `rascunho.ts` guarda o que está no simulador em `sessionStorage` e descarta tudo se o conteúdo não passar no schema.
- `/api/simulador` responde `sem-rodada`, com os campos vazios, quando todos os jogos da primeira fase estão encerrados.
- Salvar exige ao menos um placar das rodadas, no contrato e na gravação em `simulacao_jogo`.
- A tabela `jogo` não guarda quem venceu nos pênaltis.

## Goals / Non-Goals

**Goals:**

- Uma só regra de montagem para as três fases.
- Nunca atribuir a um clube um placar informado para outro.
- Nenhuma ordem, formato ou vencedor nos pênaltis decidido pelo portal.

**Non-Goals:**

- Estrutura para juntar jogos oficiais e simulados no mata-mata.

## Decisions

### 1. Posições no regulamento importado

Cada confronto ganha `posicoes: [n, m]`: o lugar de cada participante entre os clubes que chegam à fase, da melhor para a pior campanha. O primeiro é o mandante do jogo único ou da volta.

A posição não corresponde ao texto de mesma ordem. Na final, o primeiro texto é "Vencedor da semifinal entre a melhor e a 4ª melhor campanha", que pode não ter a melhor campanha entre os finalistas. Por isso, os textos só aparecem enquanto o confronto não tem clubes, e nunca ao lado de um.

| Fase | `posicoes` |
| --- | --- |
| Quartas de Final | 1-8, 2-7, 3-6, 4-5 |
| Semifinal | 1-4, 2-3 |
| Fase Final | 1-2 |

A mesma regra serve para as três, porque a campanha antes das quartas é a própria classificação da primeira fase. Quantos clubes se classificam também sai daí: é a maior posição da primeira fase do mata-mata.

- `validar.ts` exige, em cada fase, as posições de 1 a 2 x o número de confrontos, sem repetição e com a menor primeiro, e que esse total seja igual ao número de confrontos da fase anterior. Na primeira, não pode passar do total de clubes. `jogosPorConfronto` passa a aceitar só 1, 2 ou nulo.
- O campo fica no JSON que já existe em `regulamento.mata_mata`, sem migration. Um banco ainda não recarregado não o tem: em `faseMataMataSchema` ele é opcional, e o simulador fica sem a seção.
- Os textos continuam, para a página de Jogos e para os confrontos ainda sem clubes.
- O formato de `mataMata` está documentado em `prototipo/README.md`, que o `README.md` indica para quem atualiza os dados: o campo novo entra lá também.

Continua no código, por ser igual em todas as fases, como um confronto se decide: mais pontos nos jogos dele, com a pontuação do regulamento, e pênaltis em caso de igualdade. Em jogo único, isso equivale a fazer mais gols.

*Alternativa:* interpretar os textos ("4ª melhor campanha"). Quebraria com qualquer mudança de redação.

### 2. API do simulador

`/api/simulador` ganha `mataMata: FaseMataMata[] | null`. É nulo quando o regulamento não traz confrontos, falta `posicoes` em algum ou a tabela já tem jogo de uma dessas fases.

Com a primeira fase toda encerrada:

| `mataMata` | Resposta |
| --- | --- |
| nulo | `motivo: 'sem-rodada'` e campos vazios, como hoje |
| preenchido | `motivo` nulo, `rodadaAbertura` nula e os demais campos completos, com os 64 resultados |

`rodadaAbertura` nula com `motivo` nulo passa a significar que só resta o mata-mata. A página mostra então um aviso de que a primeira fase terminou, o bloco de salvar, o mata-mata e a classificação atual. A simulada não aparece, porque seria igual. Ao salvar, a rodada enviada é a última.

*Alternativa:* fechar o simulador junto com a primeira fase, como hoje. Os confrontos sumiriam quando passam a ser os reais, e o mata-mata das simulações salvas não poderia mais ser visto.

### 3. Montagem em `client/mata-mata.ts`

Funções puras, só no cliente, que usam `classificar()` sem alterá-la:

1. Se algum jogo da primeira fase não tem resultado nem placar completo, a montagem devolve só quantos faltam.
2. Para cada fase, na ordem do regulamento: classifica os 16 clubes com os resultados de todas as fases anteriores, mantém só os que chegaram à fase e renumera as posições entre eles. Clubes de mesma faixa formam um grupo empatado.
3. Resolve os grupos com as escolhas do visitante (decisão 4). Uma posição sem dono deixa o confronto a definir.
4. Define os jogos de cada confronto e lê os placares que valem para eles (decisão 5).
5. Com todos os vencedores da fase, passa à seguinte. Sem isso, as fases seguintes mostram os textos do regulamento.

A conta usa sempre os jogos de todas as rodadas, e não os da rodada escolhida. **Interpretação do portal, confirmada pelo dono do projeto:** o regulamento (seção 6.3) manda somar os pontos de todas as fases e usar os mesmos desempates, mas não diz como contar um jogo decidido nos pênaltis. Ele entra na campanha como empate, com 1 ponto para cada clube, e as vitórias, o saldo e os gols do mata-mata entram no desempate. `docs/regulamento.md` registra isso nas regras do portal, e não nas do campeonato, e a seção avisa o visitante. Se a FPF esclarecer o ponto, vale o que ela disser.

*Alternativa:* pôr em `shared`. O servidor não monta confrontos; `shared` é para o que os dois lados usam.

### 4. Ordem dos empates

Uma escolha é `{ fase, entre, ordem }`: `entre` são os ids dos empatados, em ordem alfabética, e `ordem`, os já escolhidos, do primeiro em diante.

- Vale enquanto houver, naquela fase, um grupo com exatamente os clubes de `entre`. Ela guarda a ordem dentro do grupo, e não a posição na tabela: se o mesmo grupo passar do 2º-4º para o 3º-5º, a ordem entre eles não muda.
- As posições são pedidas uma de cada vez, em um `select` com os clubes restantes do grupo. A última do grupo sai por exclusão. Nas quartas, só se pede até a 8ª. Trocar um clube já escolhido apaga as escolhas seguintes do grupo.
- Ao gravar a escolha de um grupo, saem as outras da mesma fase que tenham algum desses clubes. Como os grupos de uma classificação não se cruzam, um clube está no máximo em uma escolha por fase, e a quantidade fica limitada.
- Na final, o empate não muda os participantes, só o mando: a tela mostra os dois finalistas, pede a ordem e só então os campos.
- A ordem da primeira fase não é reaproveitada na semifinal nem na final: pelo regulamento, seria outro desempate.
- A tabela de classificação continua com a faixa, porque a escolha não é um resultado do regulamento.

*Alternativas:* guardar o clube de cada posição deixaria uma escolha antiga valer no lugar errado quando a faixa se desloca. Ordenar a lista com botões de subir e descer teria uma ordem inicial, que pareceria decidida pelo portal.

### 5. Placares por lugar e por confronto

Um placar é `{ fase, confronto, jogo, mandanteId, visitanteId, gols dos dois, vencedorId }`. `fase`, `confronto` e `jogo` (1 ou 2) formam o lugar, e há um só por lugar. `confronto` é a ordem dele na fase do regulamento, a partir de 1: o nome não serve, porque é nulo na final. Ele vale se o jogo daquele lugar tiver os mesmos clubes e o mesmo mando.

- Ao mudar um confronto, o placar fica guardado e volta se a mudança for desfeita. Digitar no novo confronto ocupa o lugar. Assim, são no máximo 8 placares, sem acúmulo.
- `vencedorId` é quem venceu nos pênaltis. Fica no último jogo do confronto e é ignorado quando não há igualdade. Mudar os gols de qualquer jogo do confronto o apaga: a escolha era para outro placar, e um novo empate pede outra.
- O aviso conta os placares guardados, mesmo que de um lado só, que nenhum jogo montado usa. As causas são várias: outro confronto, outro mando, vencedor anterior a definir ou formato da final trocado. O texto é neutro: "2 placares do mata-mata não entram na conta agora. Eles voltam se o confronto voltar a ser o mesmo."
- Com a primeira fase incompleta, o aviso dá lugar à informação de que o mata-mata preenchido continua guardado.
- No jogo único, o mandante é o de melhor campanha; na ida, o outro. Por isso, trocar o formato sempre esvazia o primeiro jogo. Preencher o jogo único ocupa o lugar da ida, e só a volta reaparece ao desfazer a troca.
- `jogosNaFinal` (1, 2 ou nulo) só é usado quando o regulamento traz `jogosPorConfronto` nulo.

*Alternativa:* guardar só pelo lugar. Um 2 x 1 do Palmeiras passaria a ser de outro clube sem o visitante perceber.

### 6. Rascunho e gravação

- `rascunho.ts` ganha `mataMata: { placares, escolhas, jogosNaFinal }` e `mudarMataMata`. No schema, o campo tem valor padrão vazio: sem isso, a atualização do portal apagaria os placares das abas abertas.
- `alterado` passa a considerar o mata-mata, inclusive ao mudar durante uma gravação e ao sair da conta.
- `simulacao` ganha a coluna `mata_mata`, JSON, nula quando não há nada preenchido. A migration só acrescenta a coluna.
- `mataMataAlterado` registra se o mata-mata mudou desde que a simulação foi aberta ou salva (ver o envio com a seção oculta, abaixo).
- No contrato, `mataMata` ausente e nulo são diferentes: ausente mantém o que está gravado, e nulo apaga. Uma aba aberta antes da atualização não envia o campo e, assim, não apaga o que outra aba salvou.
- Salvar passa a exigir ao menos um placar completo, das rodadas ou do mata-mata. O repositório não insere em `simulacao_jogo` quando não há placares das rodadas.
- A quantidade de placares da lista soma os do mata-mata, contados pelo banco dentro do JSON.
- Ao salvar, vão todos os placares completos, inclusive os que estão fora da conta, como já ocorre com o palpite de um jogo encerrado. Antes disso, o navegador descarta os placares e as escolhas de clubes, fases ou confrontos que não existem mais. Com `mataMata` nulo na API, ele não tem com o que comparar e não descarta nada. Ao alterar uma simulação cujo mata-mata não mudou na aba, ele então não envia o campo, e o servidor mantém o que está gravado: enviar um item que deixou de existir faria o servidor recusar também os placares das rodadas.
  - O que mudou na aba é enviado, para não se perder, e também o mata-mata de uma simulação nova ou sem placares das rodadas, porque o pedido precisa ter ao menos um. Nesses casos, a recusa continua possível se um item citar algo que deixou de existir.
  - *Alternativa:* o servidor descartar esses itens. Ele apagaria parte do pedido sem informar.
- `simulacoes-service.ts` confere o que limita o tamanho e a coerência de cada registro. Não refaz os confrontos: quem decide o que vale é a montagem, ao abrir.
  - Placares: fase e confronto existem no regulamento, `jogo` é 1 ou 2, não há dois no mesmo lugar, os clubes existem e são diferentes, e `vencedorId` é nulo ou um deles. O jogo 2 é aceito mesmo com jogo único definido, para uma simulação antiga poder ser salva de novo.
  - Escolhas: fase existente, `entre` com ao menos dois clubes existentes e sem repetição, `ordem` com ao menos um e sem repetição, todos de `entre`, e nenhum clube em duas escolhas da mesma fase.

*Alternativa:* tabelas próprias, como `simulacao_jogo`. Nenhuma consulta procura dentro do mata-mata, e seriam duas tabelas e mais uma coluna para ler e gravar sempre juntas.

### 7. Interface

- `MataMataSimulado.tsx` é a seção, entre a linha da rodada com a classificação simulada e a "Classificação atual", na largura da página e com a borda tracejada de `.simulada`. As fases ficam uma abaixo da outra, e os confrontos em duas colunas a partir de 992 px.
- `OrdemDosEmpates.tsx` traz os `select`, com "Ordem escolhida por você, e não pela FPF".
- Os campos de gols saem de `PlacaresSimulados.tsx` para um componente comum, `CamposDoPlacar.tsx`, usado pelas rodadas e pelo mata-mata, com a mesma borda vermelha e os mesmos textos.
- Pênaltis e formato da final são grupos de opções (`fieldset` com `radio`), sem opção marcada.
- Um texto em `role="status"` informa o andamento: quantos jogos faltam, quantos confrontos da fase em aberto estão definidos ou o campeão.
- "Limpar mata-mata" é vermelho e pede confirmação, porque apaga placares de mais de uma fase. Aparece quando há algo guardado, inclusive com a primeira fase incompleta. "Limpar todas as rodadas" continua aparecendo nas mesmas condições.
- Os incompletos do mata-mata somam aos das rodadas no bloco de salvar, inclusive os que não estão na tela: eles podem voltar a ela, não são salvos e se perderiam ao abrir outra simulação.
- O aviso de placares substituídos por resultados oficiais ganha um botão que apaga só esses placares, com confirmação. Depois do fim da primeira fase, não há outro jeito de apagá-los.
- O parágrafo de abertura do Simulador e o texto sobre cartões passam a citar o mata-mata.

### 8. Documentos

- `docs/PRD.md`: seções 2, 4, 5.4, 7 e 8.3.
- `docs/regulamento.md`: Mata-mata, Regulamento como dado e Simulador, com a interpretação da decisão 3.
- `docs/estrutura-dados.md`: Persistência e Simulações.
- `README.md`: apresentação. `prototipo/README.md`: formato de `mataMata`.
- `CLAUDE.md`: Simulador, estrutura física e fora do escopo.
- `openspec/specs/simulador/spec.md`: o propósito, que o arquivamento não altera, passa a citar o mata-mata.

`fontes/regulamento_paulista_2027.md` não muda.

## Risks / Trade-offs

- [A seção sai quando o primeiro jogo oficial do mata-mata entra na tabela] → A partir daí, o regulamento exige saber quem venceu nos pênaltis, e a tabela ainda não guarda isso. O mata-mata das simulações salvas continua na conta, e fica para outra proposta voltar a mostrá-lo.
- [É preciso preencher até 64 placares para chegar ao mata-mata] → A seção informa quantos faltam, e o número cai a cada rodada disputada.
- [Muitos empates iguais, como 1 x 0 em todos os jogos, pedem até 8 escolhas] → Só são pedidas as posições que interferem, uma de cada vez.
- [A tabela e os confrontos podem parecer diferentes em uma rodada anterior à última] → A seção informa que usa todas as rodadas.
- [A tabela publicada pela FPF pode ter punições que o simulador não desconta] → O aviso de divergência que já existe continua na página, inclusive depois do fim da primeira fase, e passa a citar os confrontos.
- [O bloco de salvar fica no alto, longe da final] → O mata-mata fica guardado na aba até o visitante subir e salvar.
- [Portal atualizado sem a migration] → As rotas de simulações salvas falham até executar `npm run db:migrate`, como em qualquer mudança do schema. O restante do portal e o próprio simulador funcionam.
- [Portal atualizado sem repetir a carga] → O simulador funciona sem a seção. O mata-mata das simulações salvas é preservado (decisão 6).

## Migration Plan

1. `npm run db:migrate`, obrigatório antes de iniciar o portal. Acrescenta a coluna e não altera as simulações salvas.
2. `npm run db:seed`, que traz `posicoes`.
3. Reiniciar o portal. Para voltar à versão anterior, basta o código antigo: ele ignora a coluna e o campo. Uma simulação só com placares do mata-mata apareceria nele sem placares.
