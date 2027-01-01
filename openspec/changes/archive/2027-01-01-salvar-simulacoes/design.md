# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). Situação atual:

- `simulacao`, `simulacao_jogo` e `simulacao_classificacao` existem desde a fundação, sem nenhum código que grave nelas. `simulacao` exige `visitante_id`, um identificador anônimo que nunca foi criado.
- Os placares vivem no estado de `pages/Simulador.tsx`, como texto, em um mapa pelo id do jogo. O cálculo já ignora os placares de jogos encerrados, pois parte de `simulaveis`.
- A entrada com o Google sai do portal e volta: todo o estado da página se perde.
- O cookie, a conferência de `Origin`, o `no-store` e o registro sem dados pessoais estão dentro de `conta-routes.ts` e só valem ali.

## Goals / Non-Goals

**Goals:**

- Nunca perder placares por causa do login, da sessão vencida ou de uma falha ao salvar.
- Ter uma só fonte para o que está no simulador, aberto do zero ou a partir de uma simulação salva.

**Non-Goals:**

- Resolver edições simultâneas em dois aparelhos ou abas: vale a última gravação.
- Endereço próprio para cada simulação.

## Decisions

### 1. Rascunho na aba, em `sessionStorage`

`client/rascunho.ts` é o único dono do que está no simulador. O rascunho vive na memória do módulo, fora dos componentes, e cada mudança é copiada para `sessionStorage`. As páginas leem dali com `useSyncExternalStore`. Ele guarda:

- os textos dos campos, inclusive os de placares incompletos;
- a rodada escolhida;
- o nome digitado, mesmo antes de salvar;
- `simulacao`: id e nome da simulação salva que está aberta, ou nulo;
- `alterado`: se há algo a perder.

| `alterado` | Quando |
| --- | --- |
| verdadeiro | um campo de gols muda, mesmo que o placar fique incompleto |
| verdadeiro | o nome muda, com uma simulação aberta |
| verdadeiro | a ligação é desfeita, se houver algum campo preenchido |
| falso | a gravação dá certo, nada mudou desde o envio e não há placar incompleto |
| falso | uma simulação é aberta ou uma nova é começada |
| falso | todos os campos ficam vazios, sem simulação aberta |

Trocar só de rodada não altera essa marca. Um placar incompleto não é salvo; por isso, continua contando como alteração depois da gravação.

O simulador sempre abre a partir do rascunho. Isso cobre o login pelo painel, pelo cabeçalho, pelo Google e pelo código, além da recarga e da ida a outra página, sem tratar cada caminho. `sessionStorage` é próprio de cada aba, resiste à ida ao Google na mesma aba e some ao fechá-la.

O conteúdo lido é validado com Zod, e um rascunho ilegível é ignorado. Jogos que não existem mais são descartados, e uma rodada que não está mais no passador dá lugar à de abertura. Isso só acontece quando a API entrega os jogos: com a fase encerrada ou sem dados, a lista vem vazia, e o rascunho não é tocado.

Se o navegador recusar o armazenamento, a cópia em memória mantém os placares entre as páginas do portal, e "Abrir" continua funcionando. Eles só se perdem ao recarregar a página ou ir ao Google, e o simulador avisa isso.

*Alternativas:* guardar só ao clicar em "Entrar para salvar" perderia os placares de quem usa o "Entrar" do cabeçalho. `localStorage` deixaria os placares no aparelho por tempo indefinido e os misturaria entre abas.

### 2. Abrir copia a simulação para o rascunho

"Abrir", em `/simulacoes`, busca a simulação, grava o rascunho e leva a `/simulador`. Uma falha aparece na própria lista, sem tocar no rascunho. Se `alterado` for verdadeiro, pede confirmação antes.

Só vale a resposta do último "Abrir", com a pessoa ainda na lista. Sair da página, abrir outra ou excluir uma cancela o pedido em andamento, com `AbortController`. Como o rascunho só muda no simulador e em "Minha conta", nada digitado depois do clique pode ser substituído. O pedido tem prazo de 10 segundos, tratado como falha.

Com a primeira fase encerrada, o simulador mostra só o aviso atual, de que não há rodada a simular. A simulação continua na lista.

*Alternativa:* `/simulador?simulacao=<id>`. Exigiria decidir, a cada abertura, entre o endereço e o rascunho, e tratar carregamento e falha em mais uma página. O ganho seria um favorito, que não foi pedido.

### 3. O que é salvo

Nome, rodada escolhida e placares completos de todas as rodadas. Os incompletos não são enviados, e a página informa quantos ficaram de fora; eles continuam nos campos.

Os placares de jogos já encerrados continuam na simulação e são regravados como estão. Assim, salvar de novo não apaga o palpite, e o servidor não precisa recusar um placar cujo resultado entrou enquanto a página estava aberta. Eles não entram na conta nem na contagem de placares da rodada, e a página informa quantos deram lugar ao resultado oficial.

- "Limpar esta rodada" e "Limpar todas as rodadas" apagam também esses placares. A primeira fica ativa se houver qualquer campo preenchido na rodada, e a segunda aparece se houver algum em outra rodada, contando os substituídos. Hoje as duas só olham jogos sem resultado.
- Só contam como incompletos os placares de jogos sem resultado, que têm campo na tela.

**Destaque do incompleto.** Com só um dos dois campos preenchido e o foco fora do jogo, o campo vazio fica com borda vermelha (`is-invalid`, do Bootstrap, sem o ícone, que não cabe no campo) e `aria-invalid`. Enquanto a pessoa está no jogo, não há borda, para não acusar erro entre um campo e o outro. Como a regra depende só do conteúdo e do foco, ela vale também ao trocar de rodada, recarregar a página ou voltar do login. O texto atual, "Falta um dos placares", continua: o aviso não depende só da cor. A borda some ao completar o placar ou esvaziar os dois campos.

O nome é obrigatório, tem de 1 a 60 caracteres, sem contar espaços nas pontas, e vem preenchido com "Simulação de DD/MM/AAAA". Nomes repetidos são aceitos: as datas distinguem as simulações.

### 4. Classificação simulada sai do banco

`simulacao_classificacao` é removida. A tabela sempre pode ser recalculada a partir dos placares, e uma cópia gravada ficaria errada no primeiro resultado oficial novo, já que o oficial prevalece ao reabrir. Nenhuma tela a mostraria. Mantê-la exigiria levar ao servidor a regra da rodada considerada, hoje só no cliente.

Isso muda a regra de `docs/estrutura-dados.md` que manda o servidor recalcular e gravar a classificação, e a frase equivalente de `docs/regulamento.md`. O cálculo continua em um só lugar, `src/shared/classificacao`.

*Alternativa:* manter a tabela e gravá-la a cada salvamento, como previsto antes do login. Só valeria a pena com uma tela que mostrasse "como estava ao salvar".

### 5. Banco

- `simulacao`: `id` (UUID), `usuario_id` com exclusão em cascata, `nome` obrigatório, `rodada`, `criada_em` e `atualizada_em`. Índice por `usuario_id`.
- `simulacao_jogo`: como hoje, com o limite de 99 gols também no banco.

São duas migrations geradas em sequência, sem editar o SQL: a primeira com as três tabelas retiradas do schema, e a segunda com as duas novas. Em uma só, o `drizzle-kit` perguntaria se `visitante_id` foi renomeada, o que falha fora de um terminal interativo. Gerar as duas pelo comando mantém os arquivos de `migrations/meta` corretos. O caminho foi testado em uma cópia do projeto: as duas foram geradas sem pergunta, `db:generate` não achou mudança depois, e um banco da versão atual foi migrado com os 64 jogos.

Não há o que converter: um identificador anônimo não corresponde a nenhuma conta, e nenhuma tela gravou nessas tabelas.

### 6. Carga com jogo em uso

`carga.ts` deixa de conferir os clubes usados na tabela removida. Os clubes de jogos simulados continuam protegidos, porque o jogo não pode sair.

Um jogo usado em simulações que saia dos arquivos continua impedindo a carga, e a mensagem passa a citar também a opção `npm run db:seed -- --retirar-simulados`. Com ela, a mesma transação retira das simulações só os placares desses jogos, e o comando informa os jogos e quantos placares saíram. As simulações permanecem, mesmo sem nenhum placar, e a data da última alteração não muda.

*Alternativa:* retirar sempre, só com um aviso. Um erro nos arquivos apagaria placares dos visitantes antes de alguém perceber.

### 7. API

| Rota | Resposta |
| --- | --- |
| `GET /api/simulacoes` | lista de `{ id, nome, rodada, placares, criadaEm, atualizadaEm }`, com `placares` em quantidade, da alterada mais recentemente para a mais antiga |
| `GET /api/simulacoes/:id` | os mesmos dados, com `placares` como lista de `{ jogoId, golsMandante, golsVisitante }` |
| `POST /api/simulacoes` | recebe `{ nome, rodada, placares }`; 201 com o item da lista |
| `PUT /api/simulacoes/:id` | recebe o mesmo corpo e substitui tudo; 200 com o item da lista |
| `DELETE /api/simulacoes/:id` | 204 |

Erros, sempre com o campo `error`: 400 para corpo inválido, 401 sem sessão, 403 para outra origem, 404 para simulação inexistente ou de outra conta, sem distinguir os casos, e 409 ao passar de 50 simulações na conta. O limite evita que uma conta encha o banco.

O Zod valida o formato: nome, gols inteiros de 0 a 99, ao menos um placar. O serviço valida com o banco: cada jogo é da primeira fase, sem repetição, e a rodada existe nela. A fase vem do regulamento importado.

### 8. Camadas

- `routes/area-da-conta.ts`: recebe de `conta-routes.ts` o cookie, a conferência de `Origin`, o `no-store` e o tratamento de erro, e registra dentro dela as rotas de conta e de simulações. O tratamento geral registraria o erro inteiro do banco, com o nome dado pelo visitante.
- `routes/simulacoes-routes.ts`: validação e respostas. Obtém a conta com `contaService.identificar(token)`, método novo que devolve o id da conta ou nulo.
- `services/simulacoes-service.ts`: regras da decisão 7. Recebe o id da conta, sem conhecer cookies.
- `repositories/simulacoes-repository.ts`: toda consulta filtra pela conta. Gravação em uma transação.
- `shared/types/simulacoes.ts`: schemas da API.
- `client/services/simulacoes.ts`: chamadas, com os resultados `invalida`, `sem-sessao`, `nao-encontrada`, `limite` e `falha`.
- `client/simulacao.ts`: conversão entre textos e placares salvos, e a contagem de placares substituídos pelo oficial.

### 9. Bloco para salvar

`components/SalvarSimulacao.tsx`, no simulador, entre a introdução e as rodadas:

| Situação | O que mostra |
| --- | --- |
| Conta carregando | nada; o espaço não é reservado |
| Sem sessão e sem forma de entrada configurada | nada |
| Falha na consulta da conta | aviso e "Tentar novamente" |
| Sem sessão, com forma configurada | "Entrar para salvar", que leva a `/entrar` com retorno ao simulador |
| Com sessão, simulação nova | nome e "Salvar" |
| Com sessão, simulação aberta | nome, se há alterações não salvas, "Salvar alterações" e "Salvar como nova" |

O resultado da última gravação aparece em qualquer uma dessas situações.

A sessão vem antes da configuração: se o login for desativado, quem ainda tem sessão continua salvando e abrindo as suas simulações, aqui e na lista.

Com sessão, há também o link "Minhas simulações". "Nova simulação" aparece quando há uma aberta: esvazia os campos, volta à rodada de abertura e desfaz a ligação, com confirmação se houver alterações.

- Depois do login, nada é salvo sozinho: a pessoa confere o nome e salva.
- "Salvar alterações" fica sempre disponível com uma simulação aberta. Assim, também é possível salvar só a troca de rodada.
- A gravação é feita pelo módulo do rascunho, com prazo de 10 segundos, tratado como falha. Ela continua se a pessoa for a outra página, e um segundo acionamento é ignorado nesse tempo.
- **Nada troca a simulação durante a gravação.** "Abrir", "Nova simulação", "Excluir", "Sair" e "Excluir a conta" esperam a gravação terminar, mostram que estão aguardando e só então seguem. Se ela falhar, `alterado` continua verdadeiro, e "Abrir" e "Nova simulação" pedem a confirmação dizendo que os placares não foram salvos. Como nada troca o rascunho nesse intervalo, a resposta sempre se refere ao que está nele.
- O módulo guarda o resultado da última gravação até a próxima gravação, abertura ou simulação nova, e quem foi a outra página o encontra ao voltar. A confirmação de que salvou some antes, na primeira mudança de placar ou nome.
- O que for digitado durante a gravação continua como alteração não salva: compara-se o que foi enviado com o que está no rascunho.
- Com incompletos, a confirmação diz quantos ficaram de fora, e a marca de alterações não salvas cita esse motivo.
- 400: algum jogo ou rodada mudou na tabela com a página aberta. A página explica isso e oferece "Atualizar os jogos", que consulta o simulador de novo, sem recarregar a página nem perder o rascunho. Os jogos que não existem mais saem dele.
- 401: a conta é consultada de novo, o bloco volta a "Entrar para salvar", com a explicação, e os placares ficam. Sem forma de entrada configurada, a explicação diz que a sessão terminou, que o login não está disponível e que os placares continuam na aba.
- 404: a página informa que a simulação não está mais na conta e desfaz a ligação, mantendo o nome digitado; o próximo salvamento cria uma nova.
- O resultado vai a uma região `role="status"`, e os erros, a `role="alert"`. O foco não sai do botão, salvo quando ele some: depois de "Nova simulação" e de "Atualizar os jogos", vai ao título da rodada, como em "Limpar todas as rodadas"; depois do 401 e do 404, à mensagem, se a pessoa não estiver em um campo de gols.

### 10. Sair, excluir a conta e excluir a simulação aberta

Nos três casos, o rascunho só perde a ligação e o nome: os placares continuam na aba, como uma simulação não salva. Como a aba pode ter a única cópia deles, `alterado` passa a verdadeiro se houver algum campo preenchido, inclusive no 404 da decisão 9, e abrir outra simulação pede confirmação. Apagar os placares poderia surpreender quem ainda estava simulando. Se a sessão terminar de outro modo e outra pessoa entrar na mesma aba, salvar responde 404 e segue a decisão 9.

### 11. Página "Minhas simulações"

`pages/Simulacoes.tsx`, em `/simulacoes`, com acesso pelo simulador e por "Minha conta". Fica fora do menu, que tem sete áreas fixas. Cada item mostra nome, rodada, quantidade de placares e data da última alteração, com "Abrir" e "Excluir", esta com confirmação. Os botões são identificados pelo nome da simulação para tecnologias assistivas. Depois de excluir, o foco vai para a mensagem de resultado.

Estados da página: carregando, falha, sem sessão, com "Entrar" e retorno à lista, login indisponível (sem sessão e sem forma configurada) e lista vazia, com link ao simulador.

| Falha em "Abrir" ou "Excluir" | O que acontece |
| --- | --- |
| Rede ou erro do servidor | a página informa que a ação não foi concluída; a lista e o rascunho ficam como estão |
| 401 | a conta é consultada de novo, e a página passa a pedir a entrada, com a explicação; sem forma de entrada configurada, informa que a sessão terminou e que o login não está disponível |
| 404 | a simulação sai da lista, e a página informa que ela já não existe; se for a aberta no simulador, perde a ligação |

## Risks / Trade-offs

- [Uma simulação salva impede a carga que retire aquele jogo dos arquivos] → É a regra atual, e agora qualquer visitante pode provocar isso. Os ids dos jogos não mudam com data, horário ou estádio, só se a FPF alterar a rodada ou o confronto. A mensagem cita os jogos e a opção da decisão 6. Quem tinha o placar retirado não é avisado.
- [Dois aparelhos alteram a mesma simulação] → Vale a última gravação, sem aviso.
- [A resposta do salvamento se perde na rede, ou a página é recarregada durante a gravação] → Salvar de novo pode criar uma repetida, que a pessoa exclui na lista.
- [Aba fechada sem salvar] → Os placares se perdem. A página informa isso.
- [Aba duplicada ou reaberta pelo navegador] → O navegador pode copiar ou restaurar o rascunho, com a ligação. As duas abas alteram então a mesma simulação, e vale a última gravação. A página de privacidade cita essa possibilidade.
- [Aparelho compartilhado] → Os placares continuam na aba depois de sair, sem o nome nem a ligação com a conta.

## Migration Plan

1. Parar o portal e copiar o arquivo do banco, com os arquivos `-wal` e `-shm` de mesmo nome, se existirem: o `-wal` pode ter dados que ainda não estão no principal.
2. Executar `npm run db:migrate` e iniciar o portal. Ele não inicia com uma migration pendente e orienta o comando. Dados oficiais, contas e sessões não mudam.
3. Para voltar, parar o portal, apagar os três arquivos, restaurar a cópia e usar a versão anterior do código: as migrations não têm volta automática.
