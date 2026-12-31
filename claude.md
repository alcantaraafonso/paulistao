# Portal Paulistão 2027

Portal informativo do Campeonato Paulista 2027 (Paulistão): consulta de jogos, classificação, clubes, análises e Ranking FPF, com simulação dos resultados da próxima rodada.

---

## Tecnologias

| Camada | Escolha |
| --- | --- |
| Runtime | Node.js LTS (24 ou superior) |
| Linguagem | TypeScript em modo `strict`, no cliente e no servidor |
| Backend | Fastify, `@fastify/static`, `@fastify/cookie` |
| Banco | SQLite com `better-sqlite3` e Drizzle ORM (migrations com `drizzle-kit`) |
| Frontend | React, Vite e React Router |
| UI | Bootstrap 5 |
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

Injeção de dependência manual, por parâmetro de construtor ou de função, montada em `app.ts`. Não usar framework de DI.

---

## Estrutura Física

O projeto tem hoje um protótipo em JavaScript, sem dependências nem etapa de build. A estrutura proposta, com as tecnologias descritas neste documento, ainda não foi criada: está planejada em `openspec/changes/criar-fundacao-portal/`.

### Estrutura atual (protótipo)

```
.
├── claude.md
├── README.md
├── package.json           # scripts: start, demo e test
├── config/
│   └── plataforma.json    # porta, pastas de dados, fontes e clubes em destaque
├── docs/
│   └── PRD.md
├── fontes/                # documentos de origem (.md)
│   └── dados/             # dados convertidos: <fonte>/<conjunto>.json
│       ├── cbf/           # ranking
│       ├── clubes/        # inclui escudos/
│       ├── fpf/
│       └── rsssf/
├── dados/                 # base interna gerada na importação (fora do git)
│   ├── base.json
│   └── versoes/
├── demo/                  # demonstração com dados fictícios
│   ├── config.json
│   ├── gerar.js
│   └── fontes/            # gerada por gerar.js (fora do git)
├── openspec/              # config.yaml, specs/ e changes/ (ainda sem specs)
├── public/                # interface, em JavaScript puro
│   ├── index.html
│   ├── app.js             # rotas e inicialização
│   ├── paginas.js
│   ├── ui.js              # elementos reutilizáveis
│   ├── grafico.js
│   ├── estilo.css
│   └── icone.svg
├── src/
│   ├── server/
│   │   ├── servidor.js    # servidor HTTP
│   │   ├── base.js        # importação e leitura da base interna
│   │   └── validacao.js   # validação dos dados importados
│   └── shared/            # usado pelo servidor e pela interface
│       ├── dominio.js     # regras e cálculo da classificação
│       └── projecao.js    # simulação de Monte Carlo
└── test/
```

### Estrutura proposta

Todo o código-fonte do portal fica em `src/`. Na raiz ficam apenas arquivos de configuração, a documentação, as fontes e o protótipo, que passa para `prototipo/`.

```
.
├── CLAUDE.md
├── README.md
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── drizzle.config.ts
├── docs/                  # PRD
├── fontes/                # documentos de origem e dados convertidos
├── openspec/              # specs e mudanças
├── prototipo/             # protótipo, com package.json próprio
├── data/                  # arquivo SQLite (fora do git)
├── dist/                  # build (fora do git)
└── src/
    ├── client/
    │   ├── index.html
    │   ├── main.tsx
    │   ├── public/        # arquivos estáticos (escudos)
    │   ├── pages/
    │   ├── components/
    │   └── services/      # chamadas à API
    ├── server/
    │   ├── index.ts       # inicia o servidor
    │   ├── app.ts         # monta o Fastify e as dependências
    │   ├── dev.ts         # sobe Vite e Fastify juntos
    │   ├── routes/
    │   ├── services/
    │   ├── repositories/
    │   └── db/
    │       ├── schema.ts
    │       ├── conexao.ts
    │       ├── migrate.ts
    │       ├── migrations/
    │       └── seed/      # arquivos JSON e scripts de geração e carga
    └── shared/            # usado pelos dois lados
        ├── types/         # tipos e schemas Zod da API
        └── classificacao/ # cálculo da classificação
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

Variáveis de ambiente: `PORT` (padrão `3000`) e `DATABASE_PATH` (padrão `./data/portalpaulistao2027.db`).

---

## Escopo

### Landing Page (`/`)

- Hero Section
- Próximos jogos; se não houver jogos futuros, exibir os últimos realizados
- Gráfico de barras com os principais clubes e sua pontuação no Ranking FPF, com a origem da pontuação
- Chamada para o simulador

### Jogos (`/jogos`)

- Listagem ordenada por data
- Informações do estádio

### Classificação (`/classificacao`)

- Tabela única da primeira fase, com os 16 clubes: pontos, jogos, vitórias, empates, derrotas, gols pró, gols contra e saldo
- Zonas de classificação e de rebaixamento, com legenda
- Critérios de desempate na ordem do regulamento
- Consulta da classificação ao fim de cada rodada já disputada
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

- Simulação dos resultados da próxima rodada da primeira fase, uma rodada por vez
- Classificação atualizada na tela a cada placar informado, identificada como simulada
- Salvar, listar, reabrir e excluir simulações

### Fora do escopo da primeira versão

- Simulação do mata-mata
- Simulação de várias rodadas consecutivas
- Área administrativa
- Autenticação, autorização e gestão de usuários
- Integração com APIs externas
- Atualização automática dos resultados

---

## Regras de Negócio

Fonte: `fontes/regulamento_paulista_2027.md`, resumo do Regulamento Específico (REC) da FPF. Em caso de divergência, prevalece a publicação oficial mais recente da FPF; entre o REC e o Regulamento Geral (RGC), prevalece o REC.

Pontuação, ordem dos desempates e zonas são **dados do regulamento importado**, não constantes no código. No protótipo, estão em `fontes/dados/fpf/regulamento.json`. Sem o regulamento, não calcular a classificação e informar o motivo.

### Primeira fase

- 16 clubes em **uma tabela única de classificação**, sem grupos.
- Turno único: cada clube faz 8 jogos, contra adversários definidos por sorteio (64 jogos em 8 rodadas).
- Os potes A a D serviram só para o sorteio e não têm classificação própria.
- Vitória vale 3 pontos, empate 1 e derrota 0.
- Do 1º ao 8º lugar: avançam às quartas de final.
- 15º e 16º lugares: rebaixados à Série A2 de 2028.
- Durante a fase, essas posições são apenas zonas. Só tratar um clube como classificado ou rebaixado depois do encerramento e da validação oficial da fase.
- Mandos, datas, horários e estádios vêm da tabela oficial, nunca da lista de adversários do regulamento.

### Critérios de desempate

Com o mesmo número de pontos, aplicar nesta ordem:

1. Maior número de vitórias
2. Maior saldo de gols
3. Maior número de gols marcados
4. Menor número de cartões vermelhos
5. Menor número de cartões amarelos
6. Sorteio público na sede da FPF

Quando um critério não puder ser aplicado:

- Se faltar o dado de algum clube empatado (cartões, por exemplo), parar naquele critério. Não pular para o seguinte nem tratar o dado ausente como zero.
- O sorteio nunca é decidido pela aplicação.
- Os clubes continuam empatados: ocupam a mesma faixa de posições, aparecem em ordem alfabética e a tela avisa que o empate está pendente.
- Se a faixa cruzar o limite de uma zona, não marcar a zona para esses clubes.

Como o simulador recebe só placares, a classificação simulada não resolve os critérios 4 a 6.

### Classificação oficial e calculada

- O cálculo usa somente jogos encerrados da primeira fase.
- Se a FPF tiver publicado a classificação da mesma rodada, ela prevalece sobre a calculada, e as diferenças são mostradas ao usuário.
- A classificação de uma rodada anterior usa os resultados oficiais conhecidos até aquela rodada, com as decisões oficiais posteriores.
- Mostrar sempre a origem e a data de referência.

### Simulador

- A próxima rodada é a primeira com jogos a realizar. Jogos adiados não contam, e jogos remarcados não fazem uma rodada antiga voltar a ser a próxima.
- Resultados oficiais já registrados são preservados e não podem ser editados. Isso vale também ao reabrir uma simulação salva: o resultado oficial prevalece sobre o placar simulado.
- Jogos adiados ficam fora da simulação.
- Jogos sem os dois placares preenchidos não entram na conta.
- Usa a mesma pontuação e os mesmos desempates da classificação oficial.
- Parte do cálculo pelos resultados. Se ele divergir da tabela publicada pela FPF, avisar.
- Não aplica punições nem W.O. por conta própria.
- Não desconta pontos perdidos por punição, mesmo oficial; apenas mostra o aviso de divergência acima.

### Mata-mata

Fora do simulador na primeira versão.

- **Quartas de final:** 1º x 8º, 2º x 7º, 3º x 6º e 4º x 5º, em jogo único. O regulamento chama esses confrontos de Grupos A, B, C e D, nessa ordem.
- **Semifinal:** melhor campanha x 4ª melhor (Grupo E) e 2ª x 3ª (Grupo F), em jogo único.
- **Mando:** nas quartas, do mais bem colocado na primeira fase; na semifinal, do clube de melhor campanha.
- **Melhor campanha:** soma dos pontos de todas as fases anteriores, com os mesmos critérios de desempate.
- **Empate no jogo único:** decisão por pênaltis.
- **Final:** jogo único ou ida e volta, **a confirmar pela FPF**. Manter o formato configurável até lá.
  - Jogo único: mando do clube de melhor campanha; empate vai para os pênaltis.
  - Ida e volta: o clube de melhor campanha decide em casa. É campeão quem somar mais pontos nos dois jogos; persistindo o empate, pênaltis na volta.
- Nunca usar saldo de gols nem posição na tabela para substituir os pênaltis.

### Ranking FPF

Fonte: `fontes/ranking-da-fpf-e-clubes-paulistas-2027.md`.

- "Ranking FPF" é o nome usado no portal. A FPF não publica um ranking próprio: a pontuação é a do **Ranking Nacional de Clubes (RNC) da CBF** para 2027, atualizado em 07/12/2026. A tela deve informar isso e nunca atribuir a pontuação à FPF.
- O ranking inclui clubes paulistas fora do Paulistão 2027 (Ponte Preta e Ituano, por exemplo). Mantê-los, para não alterar as posições, sem criar para eles página de clube.
- Primavera e outros três clubes têm só a pontuação na fonte: posições e variação ficam nulas.
- Capivariano, Juventus e Noroeste não aparecem na fonte: mostrar como "sem pontuação informada", não como zero.
- O ranking não interfere na classificação, nos desempates nem no simulador.

### Regras gerais

- Perda de pontos, mudança de resultado e outras punições só entram na classificação oficial depois de publicadas pela autoridade competente. Nunca inferir punições.
- W.O. é derrota por 3 a 0 para o clube que der causa. Registrar só com confirmação oficial, nunca porque o jogo não começou ou foi interrompido.
- Incorporar retificações posteriores da FPF e manter identificável a versão do regulamento usada pelo simulador.
- Não supor regras a partir de edições anteriores. Se faltar alguma aqui, consultar o regulamento e, se ele não responder, perguntar.

O cálculo da classificação existe **em um só lugar**, `src/shared/classificacao`, como função pura com testes unitários. O cliente a usa para atualizar a tela na hora; o servidor a usa para gravar.

---

## Persistência

O SQLite armazena os dados oficiais do Paulistão e também:

- Simulações realizadas
- Resultados simulados dos jogos
- Classificações geradas a partir das simulações

Regras:

- As simulações permanecem disponíveis após reiniciar a aplicação.
- Resultados simulados nunca alteram os dados oficiais: ficam em tabelas próprias.
- O cliente envia somente os placares. O servidor recalcula a classificação e grava tudo em uma única transação.
- Como não há login, cada navegador recebe um identificador anônimo (UUID) em cookie `httpOnly`, e cada visitante vê somente as próprias simulações.
- Ativar `foreign_keys` e `journal_mode = WAL` ao abrir a conexão.
- Alterar o schema somente por migration.

---

## Dados Iniciais

Carregados por seed a partir de arquivos JSON em `src/server/db/seed/`: regulamento, clubes, estádios, jogadores, jogos, classificação publicada pela FPF e Ranking FPF. Os cartões de cada jogo, quando houver, entram junto com o jogo.

- O seed pode ser executado várias vezes sem duplicar dados nem apagar simulações.
- **Não inventar dados.** Se faltar elenco, placar ou pontuação, deixar o campo nulo e avisar.
- Registrar nos arquivos a fonte e a data de referência de cada conjunto de dados.
- Guardar datas em UTC (ISO 8601) e exibir no fuso do navegador. Se só o dia do jogo for conhecido, deixar o horário nulo.
- Guardar a data de nascimento dos jogadores e calcular a idade. Se a fonte só trouxer a idade, deixar a data nula, sem estimar.
- Guardar os escudos dos clubes como arquivos locais em `src/client/public/escudos/`. Exibir a sigla do clube se a imagem faltar. As fontes atuais não trazem siglas: avisar na carga, sem inventá-las.

---

## Gráficos

- Usar Chart.js diretamente, encapsulado em um componente React reutilizável (`components/BarChart.tsx`) que recebe rótulos e valores por props.
- O componente não conhece o Ranking FPF, para servir a outras estatísticas.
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