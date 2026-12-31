# Design

## Context

Motivação e escopo: `proposal.md`. A arquitetura, as camadas e a tabela de tecnologias já estão decididas no `CLAUDE.md`. Este documento trata do que ficou em aberto.

Situação observada:

- O protótipo ocupa a raiz, inclusive `src/` e `package.json`. O servidor resolve `pastaFontes` a partir da própria raiz (`src/server/servidor.js`), com `fontes/dados` em `config/plataforma.json`.
- O estado anterior à mudança está registrado em um commit do git.
- `.gitignore` tem a regra `dados/`, que também casa com `fontes/dados/`.
- Os arquivos de `fontes/dados` usam o envelope `{origem, coletadoEm, dados}`. Clubes e jogos têm identificadores estáveis em texto (`santos`, `r1-corinthians-novorizontino`).
- Não há nomes repetidos no elenco de um mesmo clube, mas há números de camisa repetidos no Mirassol.
- 63 jogos têm data e horário; Palmeiras x Ferroviária (rodada 5) só tem data. Há 8 estádios distintos em 15 jogos.
- A máquina de desenvolvimento usa Node 26.

## Goals / Non-Goals

**Goals:**

- Um caminho curto do clone à aplicação aberta: instalar, migrar, carregar e iniciar.
- Regras de integridade no banco, não só no código.
- Camadas exercitadas de ponta a ponta por uma única rota real (`/api/status`).

**Non-Goals:**

- Criar repositórios, serviços ou componentes para telas futuras. Cada um entra com a funcionalidade que o usa.
- Compartilhar código entre o protótipo e o portal.

## Decisions

### 1. Protótipo com `package.json` próprio

Tudo que é do protótipo vai para `prototipo/`, inclusive a base gerada `dados/`. Só muda `pastaFontes`, que passa a `../fontes/dados`; os demais caminhos são relativos à raiz do protótipo. O `package.json` único do `CLAUDE.md` se refere ao portal: o do protótipo não tem dependências e não forma um workspace.

Uma lista de hashes dos arquivos é gerada antes e comparada depois. Só `config/plataforma.json` e `README.md` podem diferir.

*Alternativa:* mover também `fontes/`. Descartada porque o portal gera o seed a partir dela.

### 2. Node executa o TypeScript em desenvolvimento

O Node 24 já executa TypeScript removendo os tipos. Servidor, migration e seed rodam com `node arquivo.ts`, sem `tsx`. Isso exige imports com extensão `.ts` e as opções `erasableSyntaxOnly`, `verbatimModuleSyntax` e `allowImportingTsExtensions`. `tsc --noEmit` só verifica os tipos.

`npm run dev` executa `src/server/dev.ts`, que inicia `node --watch` e o Vite como processos filhos e encerra os dois juntos.

*Alternativa:* `tsx` e `concurrently`. Funcionariam, mas são duas dependências fora da tabela do `CLAUDE.md`, sem necessidade clara.

### 3. Build em duas saídas

O Vite usa `src/client` como raiz e grava em `dist/client`. O esbuild gera `dist/server/index.js`, com os pacotes de `node_modules` externos, porque o `better-sqlite3` tem código nativo. Migrations e seed continuam rodando a partir de `src/`.

`criarApp({ banco, clientDir? })`, em `app.ts`, monta repositório, serviço e rotas. `clientDir` só é passado em produção. Os testes usam `app.inject` com um banco em memória, sem abrir porta.

O tratamento de rota inexistente segue o exemplo do `CLAUDE.md`.

### 4. Modelo de dados

Nomes de tabelas e colunas em português, sem acentos. Identificadores em texto vêm das fontes.

| Tabela | Chave | Conteúdo principal |
| --- | --- | --- |
| `conjunto_dados` | `nome` | origem, data da coleta, data de referência |
| `regulamento` | `id` (`paulista-a1-2027`) | versão, fase classificatória e, em JSON, fases, pontos, critérios e zonas |
| `clube` | `id` | nome, sigla, nome oficial, cidade, site, fundação, escudo |
| `estadio` | `id` | nome |
| `jogador` | `id` (`<clube>/<nome normalizado>`) | clube, nome, posição, número, data de nascimento, gols, participações |
| `jogo` | `id` | fase, rodada, data, `inicio_utc`, mandante, visitante, estádio, situação, gols, cartões, remarcada |
| `classificacao_publicada` | `rodada` + `clube_id` | posição e estatísticas |
| `ranking_fpf` | `nome` | clube (opcional e único), posições, pontos, variação |
| `simulacao` | `id` (UUID) | visitante, rodada, nome opcional, criação e atualização |
| `simulacao_jogo` | `simulacao_id` + `jogo_id` | gols dos dois clubes |
| `simulacao_classificacao` | `simulacao_id` + `clube_id` | posição inicial e final da faixa e estatísticas |

- **`conjunto_dados`** é a única tabela além das entidades pedidas. Ela evita repetir fonte e datas em cada linha.
- **Regulamento em JSON:** fases, critérios e zonas são sempre lidos juntos e nunca filtrados. São validados por Zod na gravação e na leitura. *Alternativa:* tabelas filhas, sem ganho hoje.
- **Data do jogo:** `data` guarda o dia em São Paulo e serve à ordenação; `inicio_utc` é nulo quando não há horário. Um horário fictício seria dado inventado.
- **Elenco:** número de camisa não é único. A posição fica como na fonte, que não é uniforme ("Meia", "Meio-campo"); a padronização cabe à página de clubes.
- **Idade:** a idade de 2026, disponível para 264 jogadores, não é carregada, porque o `CLAUDE.md` define que ela é calculada da data de nascimento. Continua em `fontes/dados`.
- **Comissão técnica, pote e histórico** das fontes não entram: não fazem parte das entidades pedidas.
- **Integridade:** restrições `CHECK` cobrem situação e placar, gols e cartões não negativos e clubes distintos. Cartões vêm completos ou nulos. Excluir uma simulação exclui seus filhos em cascata; excluir um jogo ou clube em uso por simulação é bloqueado.

Schemas Zod dos dados ficam junto do seed, no servidor. Em `src/shared/types` entra só o contrato de `/api/status`.

### 5. Seed em dois passos

1. **Gerar** (`npm run db:seed:gerar`): converte `fontes/dados` nos JSON de `src/server/db/seed/`, um por conjunto, e copia os escudos para `src/client/public/escudos/`. Os arquivos gerados são versionados.
2. **Carregar** (`npm run db:seed`): lê só esses JSON.

O gerador fica no projeto porque resultados e elencos vão mudar a partir de 09/01/2027, e a conversão manual seria repetida a cada rodada. O comando já consta do `CLAUDE.md`.

Envelope: `{ origem, coletadoEm, dataReferencia, dados }`. No ranking, `dataReferencia` é 2026-12-07; nos demais, é a data da coleta. A classificação publicada começa com `dados: []` e origem nula.

A carga valida todos os arquivos, depois grava tudo em uma transação. Clubes, estádios e jogos são atualizados por chave, e o que saiu dos arquivos é removido em seguida: as simulações apontam para eles, então não podem ser apagados e reinseridos (por isso, nada de `INSERT OR REPLACE`). As demais tabelas não são referenciadas e têm chaves vindas dos arquivos, então são regravadas por inteiro.

Os avisos de dados ausentes são calculados a partir dos dados, não escritos à mão, e somem quando a informação chega.

### 6. Migrations explícitas

`npm run db:migrate` usa o migrador do Drizzle em um script próprio, reaproveitado nos testes. O servidor abre o banco com a opção de não criar arquivo, compara as migrations aplicadas com as do projeto e encerra com orientação se faltar alguma. A pasta de migrations fica em `src/server/db/migrations`, também em produção, e é localizada a partir da raiz do projeto.

*Alternativa:* migrar ao iniciar. Descartada para que nenhuma alteração do banco aconteça sem um comando explícito.

### 7. Limites entre camadas verificados por teste

Um teste lê os imports de `src/` e falha se `client` e `server` importarem um do outro, ou se `shared` importar React, Node ou banco. Com um único `tsconfig.json`, o compilador não detecta isso.

### 8. Dependências só quando usadas

`@fastify/cookie` e Chart.js estão na tabela do `CLAUDE.md`, mas nada nesta mudança os usa. O cookie do visitante entra com o simulador; a coluna `visitante_id` já existe.

Ferramentas necessárias que a tabela não cita por nome: `typescript`, `esbuild`, `@vitejs/plugin-react` e os pacotes `@types`.

### 9. Onde ficam os arquivos

```
.
├── package.json, package-lock.json
├── tsconfig.json, vite.config.ts, vitest.config.ts, drizzle.config.ts
├── README.md, CLAUDE.md, .gitignore
├── prototipo/                     # protótipo atual, com package.json próprio
├── data/                          # gerado por db:migrate (fora do git)
├── dist/client, dist/server       # gerados por build (fora do git)
└── src/
    ├── arquitetura.test.ts        # limites entre camadas
    ├── client/
    │   ├── index.html, main.tsx
    │   ├── pages/                 # início provisório e página não encontrada
    │   ├── services/              # consulta a /api/status
    │   └── public/escudos/        # gerado por db:seed:gerar (versionado)
    ├── server/
    │   ├── index.ts, app.ts, dev.ts, raiz.ts
    │   ├── routes/, services/, repositories/   # só o estado da aplicação
    │   └── db/
    │       ├── schema.ts, conexao.ts, migrate.ts, executar.ts
    │       ├── migrations/        # gerado por db:generate (versionado)
    │       └── seed/              # scripts, schemas Zod e JSON gerados (versionados)
    └── shared/types/              # contrato de /api/status
```

Os testes ficam ao lado do código, com o sufixo `.test.ts`. `src/client/components/` e `src/shared/classificacao/`, previstos no `CLAUDE.md`, só surgem com a primeira funcionalidade que os usar.

## Risks / Trade-offs

- [`better-sqlite3` pode não ter binário pronto para o Node 26 e exigir compilação] → Instalar e abrir um banco é a primeira verificação. Se falhar, usar o Node 24 LTS, sem trocar a biblioteca.
- [Versões recentes das ferramentas, como TypeScript 7 e React Router 8, podem ser incompatíveis entre si] → Verificar tipos, testes e build com um projeto mínimo antes do restante. Se necessário, fixar a versão principal anterior do pacote e registrar o motivo.
- [Um erro ao mover o protótipo pode perder arquivos fora do git, como `dados/`] → Mover, sem copiar e apagar; comparar hashes e rodar os testes antes de criar arquivos na raiz.
- [O servidor do protótipo pode estar em execução durante a mudança] → Encerrá-lo antes e iniciá-lo de novo em `prototipo/`.
- [Um jogador com nome corrigido na fonte vira outro registro] → Aceitável: nenhuma outra tabela aponta para jogador.
- [Escudos são marcas dos clubes] → Uso local; confirmar os direitos antes de publicar, como já registra o README do protótipo.

## Migration Plan

1. Registrar hashes, encerrar o servidor do protótipo, mover e verificar.
2. Criar o portal na raiz já livre.
3. Para voltar atrás na mudança de pasta: remover os arquivos novos do portal, devolver o conteúdo de `prototipo/` à raiz e restaurar `pastaFontes`.

Não há dados de usuários a migrar.
