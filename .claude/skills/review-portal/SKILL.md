---
name: review-portal
description: Revisa o portal com os subagentes review-* e consolida os relatórios em um plano com propostas OpenSpec. Recebe a funcionalidade a revisar; sem parâmetro, revisa todo o src/.
argument-hint: "[funcionalidade]"
disable-model-invocation: true
---

# Revisar o portal

Funcionalidade pedida: "$ARGUMENTS"

Conduza a revisão na conversa principal, na ordem abaixo. Nenhuma etapa altera o código do portal.

## 1. Definir o alvo

- **Sem funcionalidade** (texto vazio entre as aspas): o alvo é todo o `src/`.
- **Com funcionalidade:** localize em `src/` os arquivos que a implementam, do cliente ao banco: página, componentes, módulos e chamadas à API em `src/client`; rotas, serviços, repositórios e integrações em `src/server`; tipos e cálculos em `src/shared`; e os testes deles. Aceite também um caminho de arquivo ou pasta.
- Se a funcionalidade não existir ou puder ser mais de uma, pergunte antes de continuar. Não amplie para todo o `src/` por conta própria.

Execute `git branch --show-current`, `git status --short -- src` e `git diff --name-only main...HEAD -- src`, para saber se há alterações no alvo.

Informe em poucas linhas o alvo, com os arquivos principais, e os agentes que serão executados. Se houver alterações ainda sem commit no alvo, avise que os relatórios podem apontar código em andamento. Siga sem esperar resposta.

## 2. Executar os especialistas

Inicie todos em paralelo, na mesma mensagem:

- `review-architect`
- `review-performance`
- `review-react`
- `review-ui`
- `review-security`
- `review-code`, somente se a etapa 1 encontrou alterações no alvo

No pedido de cada um, informe a funcionalidade e a lista de arquivos do alvo, e diga que outros arquivos só devem ser lidos para confirmar um achado. Com todo o `src/` como alvo, diga apenas isso, sem listar arquivos. Não sugira problemas nem antecipe conclusões.

Para o `review-code`, informe só os arquivos do alvo que têm alterações.

Espere todos terminarem. Se um falhar, execute-o mais uma vez. Se falhar de novo, siga sem ele e informe a falta ao `review-manager` e ao usuário. Nunca escreva um relatório no lugar de um agente.

## 3. Consolidar

Envie ao `review-manager`, em um único pedido:

- a funcionalidade e o alvo da revisão;
- o texto completo de cada relatório, identificado pelo nome do especialista, sem resumir, corrigir nem omitir nada;
- os especialistas que não foram executados, com o motivo.

## 4. Apresentar o plano

Antes de mostrar o plano, confira no código os problemas de prioridade Alta. Se algum não se confirmar, mantenha-o no plano e avise.

Mostre ao usuário:

- o resumo e o Plano Priorizado;
- as propostas OpenSpec, com prioridade, dependências e perguntas em aberto;
- o que ficou fora das propostas.

Pergunte quais propostas criar e peça as respostas de que elas dependem. Pare aqui e espere a resposta. Se não houver proposta, diga isso e encerre.

## 5. Criar as propostas escolhidas

Para cada proposta escolhida, na ordem do plano, execute a skill `openspec-propose` com o nome, o motivo, o que muda, o que fica fora, as capacidades (ou `skip_specs: true`), a origem dos achados e as respostas do usuário.

- Crie apenas o que foi escolhido.
- Se já existir uma change com o mesmo nome ou sobre o mesmo assunto, pergunte antes de continuar.
- Não implemente nada e não faça commit.

Ao terminar, liste as changes criadas e sugira revisá-las com o subagente `sdd-reviewer` antes de implementar.
