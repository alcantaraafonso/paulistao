# Proposal

## Why

O protótipo validou telas e regras, mas roda sem banco de dados e sem a arquitetura definida no `CLAUDE.md`. Antes de construir as páginas do Portal Paulistão 2027, é preciso ter uma base única: servidor, interface, banco e dados oficiais carregados de forma repetível.

## What Changes

- O protótipo passa da raiz para `prototipo/`, com o mesmo comportamento. **BREAKING**: seus comandos passam a ser executados dentro dessa pasta.
- A raiz passa a ter o projeto Portal Paulistão 2027, com um único `package.json` e os scripts do `CLAUDE.md`.
- Um único processo Node serve a API em `/api` e a SPA. Em desenvolvimento, o Vite encaminha `/api` ao servidor.
- Uma página inicial provisória confirma a comunicação com a API e mostra as quantidades carregadas.
- O banco SQLite é criado por migration, com 11 tabelas: as 10 entidades do campeonato e das simulações e uma com a procedência dos dados.
- Um comando converte `fontes/dados` nos arquivos do seed, para que resultados e elencos novos não exijam conversão manual.
- O seed carrega regulamento, clubes, estádios, jogadores, jogos, classificação publicada e ranking, com fonte e data de referência, e avisa o que falta.
- O `.gitignore` deixa de ignorar `fontes/dados/`. Hoje a regra `dados/` vale para qualquer nível e deixaria os dados convertidos fora do git.

Fora do escopo: as páginas definitivas (Landing Page, Jogos, Classificação, Clubes, Ranking FPF e Simulador), o cálculo da classificação, a simulação do mata-mata, APIs externas, área administrativa e autenticação.

A página Análises, a comissão técnica, o histórico e o botão "Atualizar dados" fazem parte da primeira versão do portal, mas não desta fundação. Cada um entra em uma mudança própria, com as tabelas de que precisar.

## Capabilities

### New Capabilities

- `prototipo-referencia`: protótipo preservado e executável em pasta própria, como referência de telas e regras.
- `aplicacao-web`: entrega da API e da interface pela mesma origem, estado da aplicação e respostas a endereços inexistentes.
- `dados-campeonato`: dados oficiais armazenados, sua procedência, a carga inicial repetível e o tratamento do que falta.
- `simulacoes-salvas`: armazenamento das simulações por visitante, separado dos dados oficiais.

### Modified Capabilities

Nenhuma. O projeto ainda não tem specs.

## Impact

- **Arquivos movidos:** `src/`, `public/`, `config/`, `demo/`, `test/`, `dados/`, `package.json` e `README.md` vão para `prototipo/`. `fontes/`, `docs/` e `openspec/` ficam na raiz.
- **Arquivos novos:** configuração na raiz e código em `src/client`, `src/server` e `src/shared`. O mapa completo está em `design.md`, seção 9.
- **Arquivos gerados e versionados:** migrations, JSON do seed e os 16 escudos em `src/client/public/escudos/`.
- **Arquivos gerados fora do git:** `data/` (banco), `dist/` (build) e `node_modules/`.
- **Documentação:** `claude.md` passa a se chamar `CLAUDE.md` e tem a seção "Estrutura Física" atualizada para o que foi criado; a raiz ganha um `README.md` do portal.
- **API:** nova rota `GET /api/status`.
- **Dependências:** as da tabela de tecnologias do `CLAUDE.md` que esta mudança usa. `@fastify/cookie` e Chart.js entram com as funcionalidades que precisam deles.
- **Dados que o portal não terá de início:** idade dos jogadores (as fontes trazem a idade de 264 deles, mas nenhuma data de nascimento) e sigla dos clubes. A carga avisa a falta.
- **Reversão:** o estado anterior fica registrado em um commit do git. O plano também compara os arquivos antes e depois.
- **Ambiente:** Node.js 24 ou superior e acesso ao npm na instalação. O portal usa a porta 3000, e o protótipo continua na 3027.
