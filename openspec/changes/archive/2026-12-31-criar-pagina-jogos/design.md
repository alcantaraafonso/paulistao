# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). Já existem:

- `JogosRepository.listar()`, com clubes e estádio, e `listarFases()`, na ordem do regulamento;
- em `inicio-service.ts`, a ordenação por início e as regras de próximo jogo e de jogo sem resultado, ainda internas;
- `ListaJogos`, `Origem` e `formatarInicio`, no cliente.

Todos os jogos atuais são da Primeira Fase, têm data e estão agendados; 1 não tem horário e 49 não têm estádio. O campeonato completo terá no máximo 72 jogos: 64, mais 4 quartas, 2 semifinais e até 2 da final.

## Goals / Non-Goals

**Goals:**

- Reutilizar a lista, a origem e as regras de data que já existem.
- Manter os filtros como funções puras, testáveis sem navegador.

**Non-Goals:**

- Paginação ou filtros no servidor.

## Decisions

### 1. Uma consulta, com filtros no cliente

`GET /api/jogos` devolve `fases` (as que têm jogos, na ordem do regulamento), `jogos` já ordenados, `proximos` (os ids dos próximos jogos), `jogosSemResultado` e `fonte`. A contagem de jogos sem estádio é feita no cliente, sobre todos os jogos recebidos. As duas contagens ignoram os filtros. Com até 72 jogos, filtrar no cliente responde na hora e dispensa validar parâmetros no servidor.

*Alternativa:* `GET /api/jogos?rodada=1`. Faria uma consulta por filtro, sem ganho com esse volume.

### 2. Regras comuns no servidor

`services/jogos.ts` recebe, do serviço da página inicial, a ordenação por início, `pendente`, `encerrado`, `jaPassou` e `diaEmSaoPaulo`. `services/jogos-service.ts` monta a resposta, e a data atual entra por parâmetro. Os testes atuais da página inicial devem continuar passando sem alteração.

A regra de próximo jogo fica só no servidor, que envia os ids: assim, a página inicial e a de jogos não divergem.

`clubeSchema`, `jogoSchema` e `fonteSchema`, com os seus tipos, passam de `inicio.ts` e `classificacao.ts` para `shared/types/comum.ts`. Os imports são atualizados, sem reexportar dos arquivos antigos. `jogosSchema` fica em `shared/types/jogos.ts`.

### 3. Dia no fuso do navegador

O grupo e o filtro de data usam o mesmo dia mostrado na partida: o do início no fuso do navegador ou, sem horário, a `data` registrada. Assim, um jogo não aparece sob um dia e mostra outro. Os grupos são ordenados pelo dia, porque a conversão pode mudar a posição de um jogo sem horário.

O aviso de resultados pendentes e os próximos jogos continuam usando o dia em São Paulo, como na página inicial. Um endereço com filtro de data pode, por isso, mostrar outros jogos em outro fuso; é o preço de mostrar sempre o dia local.

### 4. Filtros

- `client/filtros-jogos.ts` reúne as funções puras: ler os filtros do endereço, listar as opções, filtrar e agrupar por dia.
- Os parâmetros são `fase`, `rodada`, `clube` e `data` (AAAA-MM-DD). Valores fora das opções são ignorados.
- A troca substitui o endereço atual no histórico, sem criar uma entrada por filtro. A moldura só move o foco e a rolagem quando muda o caminho, e não os parâmetros.
- Os quatro filtros são listas de opções. A de data mostra só os dias com jogos.
- Sem fase escolhida, a rodada vale para todas as fases; cada partida mostra a sua.
- "Limpar filtros" fica sempre visível, para o foco não se perder ao ser acionado.

*Alternativa:* agrupar por rodada, como no protótipo. Jogos adiados e remarcados quebrariam a ordem por data, definida no escopo.

### 5. Abertura e próximos jogos

A página abre sem filtros, com a tabela completa, como pede o PRD. O botão "Ir para os próximos jogos" leva ao primeiro grupo que contém um dos `proximos` e só aparece quando esse grupo não é o primeiro da lista. O foco vai para o título do dia, para que o teclado e o leitor de tela continuem dali.

*Alternativa:* abrir filtrada na rodada atual. Esconderia o restante da tabela.

### 6. Componentes

- `pages/Jogos.tsx`: estados, avisos e origem.
- `components/FiltrosJogos.tsx`: as quatro listas e o botão.
- `ListaJogos` ganha a propriedade opcional `mostrarFase`. A página inicial continua igual.
- `components/AvisoDesatualizado.tsx`: o aviso de resultados pendentes sai de `Inicio.tsx`.

### 7. Carregamento e erro reutilizáveis

Jogos seria a terceira página com a mesma lógica. `client/consulta.ts` traz o hook `useConsulta(buscar)`, e `components/EstadoConsulta.tsx`, as mensagens de carregamento e erro com "Tentar novamente", com textos por propriedade. Nesta mudança, só Jogos os usa. Início e Classificação passam a usá-los em uma mudança própria, para não alterar aqui páginas prontas.

## Risks / Trade-offs

- [A lógica de carregamento fica repetida em Início e Classificação até a próxima mudança] → O componente comum já nasce pronto para elas.
- [Mover os tipos comuns altera imports em vários arquivos] → Só imports; `npm run typecheck` e os testes atuais apontam qualquer falta.
- [No meio do campeonato, a página abre nos jogos já realizados] → O botão leva aos próximos.
- [Com um só valor, o filtro de fase tem pouca utilidade até o mata-mata] → O PRD o pede, e ele passa a servir sem mudança no código.
- [Não há resultados reais] → Conferir com bancos temporários, fora do repositório e do banco padrão.

## Migration Plan

Sem migration e sem nova carga. Para voltar atrás, reverter o commit.
