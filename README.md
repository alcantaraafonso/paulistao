# Portal Paulistão 2027

Portal informativo do Campeonato Paulista 2027. Nesta etapa existem o servidor, o banco com os dados oficiais, a página inicial, com os próximos jogos e os principais clubes do Ranking FPF, a tabela de jogos, com filtros, a classificação da primeira fase, com consulta por rodada, o Ranking FPF completo e os clubes, com elenco e comissão técnica. As demais áreas do menu estão em construção. O escopo e as regras estão em [CLAUDE.md](CLAUDE.md) e em [docs/PRD.md](docs/PRD.md).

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

## Variáveis de ambiente

| Variável | Padrão |
| --- | --- |
| `PORT` | `3000` |
| `DATABASE_PATH` | `./data/portalpaulistao2027.db` |

## Protótipo

A referência de telas e regras fica em [prototipo/](prototipo/README.md), com comandos próprios.
