# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). Situação atual:

- Um processo Node, sem proxy obrigatório, com SQLite. O servidor escuta só em `localhost`.
- Não há cookies, sessão, variáveis secretas nem rota que grave dados.
- `carga.ts` não toca em tabelas que não conhece; as de conta ficam fora dela.
- `Moldura.tsx` é o único componente comum a todas as páginas. `useTitulo` já dá título a páginas fora do menu.
- `.env` não está no `.gitignore`, e o repositório é público.

## Goals / Non-Goals

**Goals:**

- Guardar o mínimo de dados e nenhuma senha.
- Testar tudo sem acessar o Google nem enviar e-mail.

**Non-Goals:**

- Vários processos do servidor ao mesmo tempo.
- Estrutura para outros provedores de login ou para permissões.

## Decisions

### 1. Sessão no banco, com cookie

A entrada gera 32 bytes aleatórios. O cookie `sessao` leva esse valor; o banco guarda só o SHA-256 dele. Cookie `HttpOnly`, `SameSite=Lax`, `Path=/`, 30 dias e `Secure` quando `PORTAL_URL` usa `https`. A validade é conferida no servidor, e as sessões vencidas são apagadas ao iniciar o portal e a cada minuto, pelo mesmo temporizador da decisão 2. Entrar encerra no servidor a sessão que aquele navegador já tinha; sair e excluir a conta também apagam o cookie.

*Alternativa:* JWT. Não permite encerrar a sessão no servidor sem uma lista à parte.

### 2. Código por e-mail em memória

Os pedidos ficam em memória, em um mapa com chave aleatória, que vai no cookie `entrada` (10 minutos, mesmas proteções). Cada um guarda e-mail, código, validade e tentativas. O código vem de `crypto.randomInt` e é comparado com `timingSafeEqual`. Os contadores dos limites também ficam em memória. Um temporizador por minuto, encerrado junto com o servidor, retira o que venceu: códigos após 10 minutos e contadores após 1 hora. A página de privacidade informa esse prazo.

Como existe um só processo, isso basta, e o e-mail de quem não concluiu a entrada nunca chega ao disco. Reiniciar o servidor invalida os códigos pendentes e zera os limites; basta pedir outro código.

Os limites são reservados **antes** do envio, de forma síncrona, para que pedidos simultâneos não passem. Se o envio falhar, só o intervalo de 1 minuto é desfeito; o pedido continua contando para os limites por hora.

O código novo substitui o anterior do mesmo navegador só depois de o envio dar certo: um 429 ou uma falha não invalida um código ainda válido. Os de outros navegadores não mudam, para que ninguém cancele o código de outra pessoa.

*Alternativa:* tabela no banco. Sobreviveria a reinícios, mas guardaria e-mails não confirmados.

### 3. Google: fluxo de código no servidor

`GET /api/entrar/google` redireciona ao Google com `scope=openid email`, `prompt=select_account`, `state`, `nonce` e PKCE (S256). Sem `prompt`, o Google poderia reutilizar a mesma conta depois de "Sair" ou de uma recusa. Esses valores e a página de retorno ficam no cookie `google` (10 minutos, mesmas proteções). `SameSite=Lax` permite que ele volte no redirecionamento. O retorno compara o `state`, troca o código por um `id_token` com `fetch` (limite de 10 segundos) e apaga o cookie em todos os desfechos, inclusive nos erros.

Do `id_token` são conferidos `iss`, `aud`, `exp` e `nonce`. A assinatura não é conferida: a documentação do Google dispensa isso quando o token vem direto dele, por HTTPS, com o segredo do cliente. Nenhum token do Google é guardado, e `access_type=offline` não é pedido.

O Google recomenda usar `sub` como chave e só considera garantida a posse do e-mail quando `email_verified` é verdadeiro e o endereço é `@gmail.com` ou há o campo `hd`. Ordem da decisão no retorno:

| Situação | Resultado |
| --- | --- |
| `sub` já ligado, mesmo e-mail ou posse não garantida | entra nela; o e-mail guardado não muda |
| `sub` já ligado, e-mail novo garantido e livre | entra nela, atualiza o e-mail e encerra as outras sessões |
| `sub` já ligado, e-mail novo garantido, mas de outra conta | entra nela sem mudar nada e marca a sessão com o aviso |
| `sub` não ligado e posse não garantida | recusa e orienta a usar o código |
| E-mail com conta sem `sub` | liga o `sub` e entra |
| E-mail com conta ligada a outro `sub` | recusa |
| E-mail sem conta | cria a conta |

Atualizar o e-mail evita uma segunda conta para a mesma pessoa e impede que quem assuma o endereço antigo entre na conta dela. Encerrar as outras sessões tira na hora quem tinha entrado pelo endereço antigo; em troca, a própria pessoa entra de novo nos outros aparelhos. Contas nunca são unidas automaticamente.

O aviso fica na sessão, e não em um desvio: a situação se repete a cada entrada, e o desvio faria a pessoa perder sempre a página de origem.

*Alternativas:* a biblioteca do Google no navegador carregaria um script de terceiros em uma página que hoje não tem nenhum. Uma biblioteca de autenticação traria muito mais do que duas chamadas HTTP.

### 4. Envio por SMTP, com `nodemailer`

SMTP funciona com qualquer provedor, inclusive gratuitos, sem prender o projeto a um. `nodemailer` não tem dependências próprias e já traz os tipos. Tempo limite de 10 segundos para o envio inteiro, controlado em `integracoes/email.ts` com um `AbortSignal`, que a biblioteca aceita e que fecha a conexão ao vencer. Se a mensagem chegar mesmo assim, o código dela não vale, e a pessoa usa o do pedido seguinte. Fora de `localhost`, a conexão exige TLS: `smtps://` ou `smtp://` com `requireTLS`. A mensagem é texto simples, com o código, a validade e o aviso para ignorá-la se a pessoa não pediu.

Em `npm run dev` sem SMTP, uma implementação que escreve o código no terminal ocupa o lugar do envio. O portal compilado nunca faz isso.

### 5. Configuração

| Variável | Uso |
| --- | --- |
| `PORTAL_URL` | endereço público; define o retorno do Google, a origem aceita e o `Secure`. Padrão: `http://localhost:5173` em desenvolvimento e `http://localhost:<PORT>` compilado |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | juntas habilitam o Google |
| `SMTP_URL`, `EMAIL_REMETENTE` | juntas habilitam o e-mail |
| `EMAIL_CONTATO` | contato da página de privacidade; obrigatória no portal compilado se houver alguma forma de entrada |

`server/configuracao.ts` lê e valida com Zod, e uma falha vira `ErroOperacional`. Um valor vazio equivale a ausente, para que copiar o `.env.example` não mude nada. Isso inclui `PORT`, cuja leitura sai de `index.ts` para `configuracao.ts` e muda também em `vite.config.ts`: hoje, vazia, ela vira 0, e o sistema escolhe uma porta qualquer. `DATABASE_PATH` já funciona assim. Os scripts `dev`, `start`, `db:migrate` e `db:seed` usam `--env-file-if-exists=.env`, recurso do próprio Node: assim, `DATABASE_PATH` vale para todos. Em `dev`, a opção vai nos dois processos iniciados por `dev.ts`. `.env` entra no `.gitignore` antes de tudo, e `.env.example` lista as variáveis sem valores.

### 6. API

| Rota | Resposta |
| --- | --- |
| `GET /api/conta` | `{ usuario: { email, emailGoogleEmUso } \| null, formas: { google, email }, contato: texto \| null, codigoPendente: { email, esperaSegundos } \| null }`, com 200 com ou sem sessão |
| `POST /api/entrar/codigo` | recebe `{ email }`; 204, 400, 429 com `esperaSegundos` ou 502 |
| `POST /api/entrar/codigo/confirmar` | recebe `{ codigo }`; 204 ou 400 com `motivo` |
| `GET /api/entrar/google?voltar=` | 302 ao Google |
| `GET /api/entrar/google/retorno` | 302 à página de origem ou a `/entrar?erro=<motivo>&voltar=<origem>` |
| `POST /api/sair` | 204 |
| `DELETE /api/conta` | 204, ou 401 sem sessão |

Os corpos de erro mantêm o campo `error` das outras rotas. Na confirmação, `motivo` é:

- `codigo-errado`, com `restantes`: a página permite corrigir. Um código sem 6 algarismos recebe a mesma resposta, sem gastar tentativa.
- `codigo-invalido`: vencido, já usado, de outro navegador ou anulado pela 5ª tentativa errada. A página orienta a pedir outro.

Os motivos de `/entrar?erro=` são `cancelado`, `falhou`, `sem-garantia` e `outra-conta`. Um valor desconhecido mostra o texto de `falhou`. Qualquer falha inesperada no retorno do Google, inclusive do banco, também leva a `/entrar?erro=falhou`, nunca a um JSON.

Uma forma não configurada responde 404. As respostas usam `Cache-Control: no-store`. Em `POST` e `DELETE`, o cabeçalho `Origin` precisa ser a origem de `PORTAL_URL`; caso contrário, 403. A conferência vale só para as rotas de conta, para não mudar o 404 das demais. Com `SameSite=Lax`, são duas proteções contra pedidos de outros sites.

O endereço de retorno é aceito só se, resolvido contra a origem do portal, mantiver a mesma origem, não tiver caminho iniciado por `//`, não começar por `/api` e não for `/entrar`. A função devolve caminho e consulta já resolvidos, nunca o texto recebido, ou `/conta`. Conferir só a origem não basta: `/.//outro.com` mantém a origem, mas o caminho resolvido é `//outro.com`, que levaria a outro site. A função fica em `shared`, porque o cliente a usa na entrada por código e o servidor, na do Google.

### 7. Camadas

- `routes/conta-routes.ts`: cookies, origem, validação e redirecionamentos. Tem o próprio tratamento de erro, que registra só o tipo e o código da falha: o geral registra o erro inteiro, e os de SMTP e do banco podem conter o e-mail.
- `shared/types/conta.ts`: schemas da API.
- `services/conta-service.ts`: contas, sessões e a tabela da decisão 3.
- `services/codigos.ts`: códigos e limites em memória, com o relógio recebido por parâmetro.
- `repositories/contas-repository.ts`: tabelas `usuario` e `sessao`.
- `integracoes/google.ts` e `integracoes/email.ts`: pasta nova, único lugar que acessa serviços externos. Os serviços recebem interfaces, e os testes, implementações falsas.
- `app.ts` monta tudo. `criarApp` recebe a configuração e, como opção, as integrações; `index.ts` passa as reais. Assim a conferência no navegador usa o build da interface com um Google falso, sem variável que troque os endereços do Google no portal publicado.

### 8. Banco

- `usuario`: `id` (UUID), `email` único, em minúsculas e sem espaços nas pontas, `google_id` único e nulo, `criado_em`.
- `sessao`: `token_hash` como chave, `usuario_id` com exclusão em cascata, `criada_em`, `expira_em` e `email_google_em_uso`, falso por padrão.

`simulacao` não muda. A proposta do salvamento troca `visitante_id` pela conta e inclui as simulações na exclusão.

### 9. Interface

- `services/conta.ts`, no cliente: chamadas à API. `conta.tsx`: contexto React com a conta e a função de atualizar, montado em volta das rotas. Consulta a API ao abrir o portal e após cada ação. A atualização mantém na tela os dados anteriores; só a primeira consulta e a nova tentativa após falha mostram o carregamento. Se a atualização falhar, a conta passa ao estado de erro, com "Tentar novamente", em vez de manter dados antigos. Isso difere do `tentarNovamente` de `useConsulta`, que sempre mostra o carregamento.
- Enquanto a consulta não termina, o espaço do acesso no cabeçalho fica reservado, para o menu não se mover. Depois de uma falha, mostra "Entrar".
- O acesso fica na linha da marca, e não no menu, que já rola em 360 px.
- `/entrar`, `/conta` e `/privacidade` usam o `EstadoConsulta` para carregamento e falha. Na privacidade, só o contato depende da consulta. O texto é fixo e descreve o que é guardado de quem entra: dizer que nada é guardado sem login configurado poderia ser falso, se já houvesse contas. Sem contato configurado, essa parte não aparece.
- `/entrar` leva a origem no parâmetro `voltar`, inclusive após um erro. Com sessão, vai para ela ou para `/conta`; é esse mesmo redirecionamento que conclui a entrada por código.
- `/entrar` tem dois passos para o e-mail. O passo atual vem de `codigoPendente`, e por isso resiste a recarregar a página. "Usar outro e-mail" volta ao primeiro passo só na tela: o código enviado continua valendo até outro substituí-lo, e o link "Já tenho um código" ou recarregar a página voltam ao passo do código. O campo do código usa `autocomplete="one-time-code"` e teclado numérico, recebe o foco na passagem de um passo ao outro, e não quando a página abre já nele, como exige `aplicacao-web`. A espera para reenviar vem de `esperaSegundos`.
- O botão do Google segue as regras da marca: logotipo nas cores originais, texto "Continuar com o Google" e destaque igual ou maior que o da outra forma.
- A exclusão confirma com `window.confirm`, como no Simulador.

### 10. Documentos

- **PRD:** seções 4, 5 (nova página de conta) e 7, e a 6 com a privacidade.
- **`CLAUDE.md`:** tecnologias (`nodemailer`), estrutura de pastas, variáveis e escopo. "Integração com APIs externas" passa a se referir aos dados do campeonato.
- **`docs/estrutura-dados.md`:** tabelas de conta e a frase "Como não há login".
- **`README.md`:** como criar as credenciais do Google e configurar o SMTP, o endereço de retorno a cadastrar para cada porta usada e o aviso de abrir o portal por `localhost`, e não por `127.0.0.1`, que a conferência de origem recusa.

## Risks / Trade-offs

- [Segredo enviado ao repositório público] → `.env` ignorado na primeira tarefa, `.env.example` sem valores e conferência antes do commit.
- [Alguém esgota os envios de um e-mail alheio] → O dono fica sem código enquanto o ataque continuar, mas as sessões abertas e o Google continuam funcionando.
- [Limite por endereço de rede atrás de um proxy conta todos como um só] → Tratar ao publicar, com a opção de proxy confiável do Fastify.
- [Um e-mail novo que o Google não garante mantém o antigo na conta] → Quem perder o endereço antigo continua entrando pelo Google, mas o endereço ainda dá acesso à conta. Trocar o e-mail pelo portal fica para depois.
- [`GET /api/entrar/google` pode ser aberto por um link de outro site] → A entrada seria na conta do próprio visitante, que continua dependendo do Google.
- [E-mail cai no spam] → A página orienta a conferir. Remetente e domínio dependem do provedor.
- [Publicar o login com Google exige domínio próprio, HTTPS, página inicial e política de privacidade] → Em `localhost` funciona sem isso. A página de privacidade já fica pronta.
- [Texto de privacidade não é parecer jurídico] → Descreve só o que o código faz. Revisar antes de publicar.
- [Até o salvamento existir, a conta não oferece nada além dela mesma] → A página da conta informa que ela servirá para guardar simulações. Implementar o salvamento logo em seguida.

## Migration Plan

Executar `npm install`, `npm run db:migrate` e reiniciar. O portal não inicia com a migration pendente, como hoje. Para voltar atrás, basta retornar ao commit anterior: as tabelas novas não são usadas por ele.

## Open Questions

- Qual endereço usar como contato na página de privacidade? Ele fica em `EMAIL_CONTATO`, fora do repositório, e não impede a implementação.
