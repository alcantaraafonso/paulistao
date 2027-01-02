# Portal Paulistão 2027

Portal informativo do Campeonato Paulista 2027. Nesta etapa existem o servidor, o banco com os dados oficiais, a página inicial, com os próximos jogos e os principais clubes do Ranking FPF, a tabela de jogos, com filtros, a classificação da primeira fase, com consulta por rodada, o Ranking FPF completo, os clubes, com elenco e comissão técnica, o simulador da primeira fase e do mata-mata e a entrada opcional, com o Google ou com um código por e-mail, para salvar simulações. As demais áreas do menu estão em construção. O escopo e as regras estão em [CLAUDE.md](CLAUDE.md) e em [docs/PRD.md](docs/PRD.md).

## Como executar

Requer Node.js 24 ou superior.

```sh
npm install
npm run db:migrate   # cria o banco
npm run db:seed      # carrega os dados oficiais
npm run dev          # desenvolvimento, em http://localhost:5173
```

Para executar a versão compilada, em http://localhost:3000:

```sh
npm run build
npm start
```

## Comandos

| Comando | Função |
| --- | --- |
| `npm run dev` | Sobe a interface e a API juntas |
| `npm run build` | Compila a interface e o servidor em `dist/` |
| `npm start` | Executa a versão compilada |
| `npm run db:generate` | Gera uma migration a partir do schema |
| `npm run db:migrate` | Cria o banco e aplica as migrations pendentes |
| `npm run db:seed:gerar` | Converte `fontes/dados` nos arquivos do seed e copia os escudos |
| `npm run db:seed` | Carrega ou atualiza os dados oficiais e avisa o que falta |
| `npm run typecheck` | Verifica os tipos |
| `npm test` | Executa os testes |

## Atualizar os dados

1. Altere os arquivos em `fontes/dados/`. O formato está no [README do protótipo](prototipo/README.md#como-carregar-dados).
2. Execute `npm run db:seed:gerar` e `npm run db:seed`.

A carga pode ser repetida: ela não duplica registros nem apaga simulações. Se um arquivo for inválido, nada é gravado.

Se um jogo usado em simulações salvas sair dos arquivos, a carga termina com erro e cita o jogo. Confira primeiro se a falta dele não é um engano. Se a retirada estiver certa, execute:

```sh
npm run db:seed -- --retirar-simulados
```

Só os placares desses jogos saem das simulações, e o comando informa quantos foram. As pessoas que os salvaram não são avisadas.

## Variáveis de ambiente

Podem ficar em um arquivo `.env` na raiz, criado a partir do [.env.example](.env.example). Ele fica fora do git: **nunca envie valores reais ao repositório, que é público**. Uma variável vazia equivale a ausente.

| Variável | Padrão | Uso |
| --- | --- | --- |
| `PORT` | `3000` | Porta do portal |
| `DATABASE_PATH` | `./data/portalpaulistao2027.db` | Arquivo do banco |
| `PORTAL_URL` | `http://localhost:5173` em desenvolvimento e `http://localhost:<PORT>` compilado | Endereço em que o portal é aberto |
| `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` | | Entrada com o Google |
| `SMTP_URL` e `EMAIL_REMETENTE` | | Entrada com código por e-mail |
| `EMAIL_CONTATO` | | Contato da página de privacidade. Obrigatório no portal compilado, se houver alguma forma de entrada |

## Login

O login é opcional. Sem configurá-lo, o portal compilado funciona sem ele. Em `npm run dev`, a entrada por e-mail já funciona, e o código aparece no terminal.

Abra o portal pelo mesmo endereço de `PORTAL_URL`. Em `http://127.0.0.1:3000`, por exemplo, as ações da conta são recusadas, porque a origem é diferente de `http://localhost:3000`.

### Google

1. No [Google Cloud Console](https://console.cloud.google.com/), crie um projeto e configure a tela de consentimento, com público externo. Os escopos usados são só `openid` e `email`.
2. Crie uma credencial do tipo "ID do cliente OAuth", para aplicativo da Web.
3. Cadastre um URI de redirecionamento autorizado para cada endereço usado, exatamente assim:
   - `http://localhost:5173/api/entrar/google/retorno`, para o desenvolvimento
   - `http://localhost:3000/api/entrar/google/retorno`, para a versão compilada
4. Preencha `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` no `.env`.

Fora de `localhost`, o Google exige HTTPS, domínio próprio e uma política de privacidade publicada.

### E-mail

Serve qualquer provedor com SMTP. Preencha no `.env`, com os dados dele:

```sh
SMTP_URL=smtps://usuario:senha@smtp.exemplo.com:465
EMAIL_REMETENTE="Portal Paulistão <portal@exemplo.com>"
```

Caracteres especiais no usuário e na senha precisam ser codificados: `@` vira `%40`, por exemplo. Fora de `localhost`, a conexão sempre exige cifra. O remetente precisa ser um endereço aceito pelo provedor.

## Protótipo

A referência de telas e regras fica em [prototipo/](prototipo/README.md), com comandos próprios.
