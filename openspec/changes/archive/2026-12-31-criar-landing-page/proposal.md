# Proposal

## Why

O portal já tem dados, API e banco, mas `/` ainda mostra uma página provisória que só confirma a comunicação com a API. O visitante precisa de uma entrada que apresente o campeonato, os próximos jogos e o Ranking FPF, com a aparência validada no protótipo.

## What Changes

- Substituir a página provisória pela Landing Page, com os quatro blocos previstos no `CLAUDE.md`:
  - **Hero Section:** nome do campeonato, fase, rodada e números gerais.
  - **Próximos jogos:** ou os últimos realizados, se não houver jogos futuros.
  - **Ranking FPF:** gráfico de barras com os principais clubes e a origem da pontuação.
  - **Chamada para o simulador.**
- Avisar quando houver jogos com data passada e sem resultado, como no protótipo.
- Criar a moldura comum das páginas: cabeçalho com menu das sete áreas do PRD, rodapé e identidade visual do protótipo.
- Mostrar uma página "em construção" nas seis áreas que ainda não existem, para que o menu e a chamada para o simulador não levem a um erro.
- Criar a rota `GET /api/inicio`, com os dados da página.
- Criar o componente reutilizável de gráfico de barras e instalar o Chart.js, já previsto na tabela de tecnologias.
- Retirar a página provisória. `GET /api/status` continua igual.

### O que o protótipo tem e fica para depois

O Início do protótipo segue a seção 5.1 do PRD e tem mais blocos que a Landing Page do `CLAUDE.md`. Ficam fora desta mudança:

| Bloco do protótipo | Depende de |
| --- | --- |
| Classificação resumida | Cálculo da classificação |
| Principais clubes (posição, desempenho e jogos) | Cálculo da classificação e páginas dos clubes |
| Destaques estatísticos | Análises e resultados dos jogos |
| Últimos resultados ao lado dos próximos jogos | Resultados; aqui eles só aparecem quando não há jogos futuros |
| Botão "Atualizar dados" | Mudança própria |
| Tema escuro | Decisão sobre o tema de todo o portal |

## Capabilities

### New Capabilities

- `pagina-inicial`: conteúdo da Landing Page, regras de escolha dos jogos exibidos, gráfico do Ranking FPF e chamada para o simulador.

### Modified Capabilities

- `aplicacao-web`: sai o requisito da página inicial provisória; entram a navegação principal e o aviso das áreas em construção.

## Impact

- **Interface:** novas pastas `src/client/components/` e folha de estilo própria; mudanças em `main.tsx` e `pages/`.
- **API:** nova rota `GET /api/inicio`. Nenhuma rota existente muda.
- **Servidor:** novos repositórios de jogos e de ranking, e um serviço da página inicial.
- **Banco e seed:** sem mudança de schema, migration ou dados.
- **Dependências:** `chart.js`.
- **Documentação:** `CLAUDE.md` (estrutura de pastas) e `README.md`.
- **Protótipo:** não muda.
