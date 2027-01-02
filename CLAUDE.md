# Portal Paulistão 2027

Portal informativo do Campeonato Paulista 2027 (Paulistão): consulta de jogos, classificação, clubes, análises e Ranking FPF, com simulação dos resultados das rodadas da primeira fase e do mata-mata.

---

## Tecnologias

| Camada | Escolha |
| --- | --- |
| Runtime | Node.js LTS (24 ou superior) |
| Linguagem | TypeScript em modo `strict`, no cliente e no servidor |
| Backend | Fastify, `@fastify/static`, `@fastify/cookie` |
| Envio de e-mail | `nodemailer`, por SMTP, só para o código de entrada |
| Banco | SQLite com `better-sqlite3` e Drizzle ORM (migrations com `drizzle-kit`) |
| Frontend | React, Vite e React Router |
| UI | Bootstrap 5 |
| Avisos temporários | `react-toastify` |
| Gráficos | Chart.js |
| Validação | Zod |
| Testes | Vitest |

Não adicionar outras dependências sem necessidade clara. Perguntar antes de trocar qualquer item desta tabela. Instalar cada biblioteca só quando uma funcionalidade a usar.

---

## Arquitetura

Um único projeto, com um único `package.json` (o protótipo, em pasta própria, mantém o dele). Em produção, **um único processo Node** serve a API e a SPA na mesma porta. Não há API Gateway, proxy reverso obrigatório nem CORS.

### Produção

```
Navegador ──> Fastify (:3000)
                ├── /api/*          → rotas da API (JSON)
                ├── /assets/* etc.  → arquivos do build do Vite (dist/client)
                └── demais rotas    → index.html (o React Router resolve)
```

### Desenvolvimento

```
Navegador ──> Vite (:5173, com hot reload)
                └── /api/*  → proxy para o Fastify (:3000)
```

### Regras

- Toda rota do backend começa com `/api`. Nenhuma rota da SPA pode usar esse prefixo.
- O cliente chama a API sempre por caminho relativo (`/api/jogos`), nunca com host e porta.
- Rota `/api/*` inexistente responde 404 em JSON, nunca o `index.html`.
- Não configurar CORS: a origem é a mesma nos dois ambientes.

Referência para servir a SPA:

```ts
app.register(apiRoutes, { prefix: '/api' });
app.register(fastifyStatic, { root: clientDir });

app.setNotFoundHandler((req, reply) => {
  if (req.method !== 'GET' || req.url.startsWith('/api')) {
    return reply.code(404).send({ error: 'Recurso não encontrado' });
  }
  return reply.sendFile('index.html');
});
```

### Camadas do backend

`routes` → `services` → `repositories` → banco

- **routes**: HTTP e validação da entrada com Zod. Sem regra de negócio.
- **services**: regras de negócio. Não conhecem Fastify nem Drizzle.
- **repositories**: único lugar que acessa o banco.
- **integracoes**: único lugar que acessa serviços externos (Google e SMTP), usados só na entrada. Os serviços recebem interfaces, e os testes, implementações falsas.

Injeção de dependência manual, por parâmetro de construtor ou de função, montada em `app.ts`. Não usar framework de DI.

---

## Estrutura Física

Todo o código-fonte do portal fica em `src/`. Na raiz ficam apenas arquivos de configuração, a documentação, as fontes e o protótipo.

```
.
├── CLAUDE.md
├── README.md
├── package.json
├── .env.example           # variáveis de ambiente, sem valores
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── drizzle.config.ts
├── docs/                  # PRD, regras e estrutura de dados
├── fontes/                # documentos de origem e dados convertidos
├── openspec/              # specs e mudanças
├── prototipo/             # protótipo, com package.json próprio
├── data/                  # arquivo SQLite (fora do git)
├── dist/                  # build (fora do git)
└── src/
    ├── arquitetura.test.ts # limites entre as camadas
    ├── client/
    │   ├── index.html
    │   ├── main.tsx       # rotas da interface
    │   ├── areas.ts       # áreas do menu
    │   ├── formatacao.ts  # datas, horários e faixas de posições
    │   ├── evolucao.ts    # posições por rodada e clubes em destaque
    │   ├── filtros-jogos.ts # filtros e agrupamento da página de jogos
    │   ├── elenco.ts      # jogadores por setor e comissão por função
    │   ├── simulacao.ts   # placares digitados no simulador
    │   ├── mata-mata.ts   # confrontos, empates e campeão simulados
    │   ├── rascunho.ts    # o que está no simulador, guardado na aba
    │   ├── rolagem.ts     # leva a um título da página, com o foco
    │   ├── avisos.ts      # avisos que somem sozinhos, de sucesso e de erro
    │   ├── textos.ts      # textos usados por mais de uma página
    │   ├── titulo.ts      # título da aba definido pela página
    │   ├── consulta.ts    # consulta à API, com carregamento e erro
    │   ├── conta.tsx      # conta do visitante, para todas as páginas
    │   ├── estilo.css     # identidade visual, além do Bootstrap
    │   ├── public/        # arquivos estáticos (escudos)
    │   ├── pages/
    │   ├── components/    # moldura das páginas e componentes reutilizáveis
    │   └── services/      # chamadas à API
    ├── server/
    │   ├── index.ts       # inicia o servidor
    │   ├── app.ts         # monta o Fastify e as dependências
    │   ├── dev.ts         # sobe Vite e Fastify juntos
    │   ├── raiz.ts        # localiza a raiz do projeto
    │   ├── configuracao.ts # variáveis de ambiente
    │   ├── clubes-destaque.ts # clubes em destaque na página inicial
    │   ├── routes/
    │   ├── services/
    │   ├── repositories/
    │   ├── integracoes/   # serviços externos: Google e SMTP
    │   └── db/
    │       ├── schema.ts
    │       ├── conexao.ts
    │       ├── migrate.ts
    │       ├── executar.ts    # tratamento de erro dos comandos
    │       ├── migrations/
    │       └── seed/      # arquivos JSON e scripts de geração e carga
    └── shared/            # usado pelos dois lados
        ├── retorno.ts     # página a que o visitante volta depois de entrar
        ├── types/         # tipos e schemas Zod da API
        └── classificacao/ # critérios de desempate e cálculo da classificação
```

- `client` e `server` podem importar de `shared`, nunca um do outro.
- `shared` contém só código puro: sem React, Node ou banco.
- O portal não importa código do protótipo, nem o contrário.
- Os testes ficam ao lado do código, com o sufixo `.test.ts`.
- Criar cada pasta só quando houver código para ela.

---

## Comandos

Criar e manter estes scripts no `package.json` do portal. O protótipo tem os seus: `npm start`, `npm run demo` e `npm test`.

| Comando | Função |
| --- | --- |
| `npm run dev` | Sobe Vite e Fastify juntos |
| `npm run build` | Gera `dist/client` (Vite) e `dist/server` (esbuild) |
| `npm start` | Executa o build de produção |
| `npm run db:generate` | Gera migrations a partir do schema |
| `npm run db:migrate` | Aplica as migrations |
| `npm run db:seed:gerar` | Converte `fontes/dados` nos JSON do seed e copia os escudos |
| `npm run db:seed` | Carrega os dados iniciais |
| `npm run typecheck` | Verifica os tipos |
| `npm test` | Executa os testes |

Antes de concluir uma tarefa, executar `npm run typecheck` e `npm test`.

Variáveis de ambiente: `PORT` (padrão `3000`) e `DATABASE_PATH` (padrão `./data/portalpaulistao2027.db`). As do login estão no `README.md`. Uma variável vazia equivale a ausente.

Os segredos ficam no arquivo `.env`, fora do git. O repositório é público: nunca colocar valores reais em `.env.example`, em testes ou na documentação.

---

## Escopo

### Landing Page (`/`)

- Hero Section
- Próximos jogos; se não houver jogos futuros, exibir os últimos realizados
- Gráfico de barras com os principais clubes e sua pontuação no Ranking FPF, com a origem da pontuação
- Chamada para o simulador

### Jogos (`/jogos`)

- Listagem de todas as partidas, ordenada por data e agrupada por dia
- Placar, situação, fase, rodada e estádio, quando conhecidos
- Filtros por fase, rodada, clube e data, guardados no endereço da página
- Acesso direto aos próximos jogos
- Confrontos do mata-mata previstos no regulamento, enquanto não estiverem na tabela
- Origem dos dados e aviso sobre o que falta

### Classificação (`/classificacao`)

- Tabela única da primeira fase, com os 16 clubes: pontos, jogos, vitórias, empates, derrotas, gols pró, gols contra e saldo
- Zonas de classificação e de rebaixamento, com legenda
- Critérios de desempate na ordem do regulamento
- Consulta da classificação ao fim de cada rodada já disputada
- Gráfico de linhas com a evolução da posição de cada clube, destaque para até três e os mesmos dados em tabela
- Rodada considerada, origem e data dos dados

### Clubes (`/clubes` e `/clubes/:id`)

- Informações do clube, elenco e comissão técnica
- Histórico do clube no Campeonato Paulista
- Dados dos jogadores: nome, posição, idade, gols marcados e participações no Paulistão

### Análises (`/analises`)

Conforme a seção 5.5 do PRD:

- Estatísticas dos clubes e dos jogadores
- Histórico: confrontos diretos e campanhas anteriores
- Projeções, identificadas como estimativas, com metodologia, período, fontes e data. Não exibir sem dados suficientes

### Atualizar dados

Botão global, conforme as seções 6.3 e 6.4 do PRD:

- Importa os dados somente quando o usuário pede, a partir dos arquivos do projeto, sem acessar APIs externas
- Informa o resultado por fonte e a data da última atualização válida
- Preserva os últimos dados válidos em caso de falha

### Ranking FPF (`/ranking`)

- Exibição do ranking dos clubes paulistas: posição em SP, posição no Brasil, clube, pontos e variação em relação a 2026
- Destaque para os clubes que disputam o Paulistão 2027
- Origem e data de referência dos dados

### Simulador (`/simulador`)

- Simulação dos resultados de todas as rodadas da primeira fase com jogos sem resultado, inclusive adiados, com um passador entre elas, depois dos jogos
- Classificação até a rodada escolhida, atualizada na tela a cada placar informado e identificada como simulada
- Mata-mata montado com a primeira fase completa: placares, pênaltis, ordem dos empates e formato da final escolhidos pelo visitante, até o campeão. Sai da página quando o mata-mata oficial entra na tabela
- Placares e escolhas não salvos guardados só na aba do navegador, e borda vermelha nos incompletos
- Salvar na conta, listar (`/simulacoes`), reabrir, alterar e excluir simulações. O resultado oficial prevalece ao reabrir
- Avisos temporários (`avisos.ts`) ao salvar, em verde, e ao tentar salvar sem placar completo, em vermelho. As demais falhas ficam fixas na página

### Conta (`/entrar`, `/conta` e `/privacidade`)

- Entrada com o Google ou com um código enviado por e-mail, sem senha; só aparecem as formas configuradas
- Consultar o portal e simular continuam sem login, que só é pedido para salvar simulações
- Saída e exclusão da conta, e página com os dados guardados
- Menu "Olá, <começo do e-mail>" no cabeçalho, com "Minha conta", "Minhas simulações" e "Sair". Nenhum nome é pedido nem guardado

### Fora do escopo da primeira versão

- Simulação do mata-mata depois do início dos jogos oficiais dele
- Área administrativa
- Senhas, perfis, permissões e gestão de usuários
- Integração com APIs externas para os dados do campeonato
- Atualização automática dos resultados

---

## Regras Críticas

Valem para qualquer tarefa. Os detalhes estão nos documentos citados no fim deste arquivo.

- Não inventar dados nem supor regras. Se as fontes não responderem, deixar o dado nulo e avisar, ou perguntar.
- Pontuação, critérios de desempate e zonas vêm do regulamento importado, nunca de constantes no código.
- O cálculo da classificação existe em um só lugar: `src/shared/classificacao`.
- Resultados simulados nunca alteram os dados oficiais.
- Guardar do visitante só o e-mail, o identificador do Google, as datas da conta e das sessões e as simulações que ele salvar. Ao mudar isso, mudar também a página de privacidade. Nunca registrar e-mail, código, nome de simulação ou segredo no log.
- Alterar o schema somente por migration.

---

## Gráficos

- Usar Chart.js diretamente, encapsulado em componentes React reutilizáveis que recebem rótulos e valores por props: `components/BarChart.tsx` (barras) e `components/LineChart.tsx` (linhas).
- Os componentes de gráfico não conhecem o Ranking FPF nem a classificação, para servir a outras estatísticas.
- Destruir a instância do gráfico ao desmontar o componente.
- Registrar somente os módulos do Chart.js utilizados.

---

## Diretrizes de Desenvolvimento

- Priorizar legibilidade e manutenção. Evitar duplicação e abstrações sem uso atual.
- Seguir princípios SOLID quando aplicável.
- Não usar `any`. Derivar os tipos da API dos schemas Zod em `shared`.
- Usar `async/await` em operações assíncronas. O `better-sqlite3` é síncrono: não o envolver em Promises artificiais.
- Criar componentes React funcionais, pequenos e reutilizáveis.
- Tratar os estados de carregamento, erro e lista vazia em toda tela que consome a API.
- Manter a interface responsiva, com o grid e os componentes do Bootstrap antes de CSS próprio.
- Textos da interface em português do Brasil.
- Botões principais em azul (`btn-primary`). Nos botões, o vermelho é só para excluir e para limpar placares.

## OpenSpec

As mudanças devem:

- Manter escopo reduzido por change
- Cada change deve possuir um objetivo funcional claro
- Permitir múltiplas tarefas dentro da mesma change
- Evitar agrupar capacidades não relacionadas em uma única change
- Priorizar componentes reutilizáveis
- Evitar alterações não relacionadas ao objetivo da change
- Seguir as diretrizes definidas neste documento
- Utilizar as informações da pasta ./fontes como fonte oficial dos dados do torneio

Fluxo de cada change: propor → `sdd-reviewer` → apply → `/review-apply` → commit → arquivar.

- Ao terminar uma etapa, indicar a próxima.
- Se uma etapa for pulada, avisar e perguntar antes de seguir.
- Depois do apply, perguntar se deve executar o `/review-apply` e executá-lo só com a confirmação do usuário.

---

## Documentos de Referência

Antes de propor, revisar ou implementar funcionalidades relacionadas ao domínio do torneio (jogos, classificação, clubes, ranking, simulador ou carga de dados), consultar:

- `docs/regulamento.md`: regras do campeonato e do portal
- `docs/estrutura-dados.md`: persistência, carga e formato dos dados
