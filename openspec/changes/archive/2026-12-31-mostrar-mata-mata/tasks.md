# Tasks

## 1. Regulamento

- [x] 1.1 Acrescentar `mataMata` a `fontes/dados/fpf/regulamento.json` e ao formato descrito no `README.md` do protótipo; verificar as frases com as seções 5.2 a 5.4 e 6.3 do regulamento e que os testes e a carga do protótipo continuam passando
- [x] 1.2 Criar a coluna `mata_mata`, por migration, e incluir o campo na conversão, no esquema e na validação; verificar com testes: fases e confrontos carregados, fase inexistente, ausente, repetida, fora de ordem ou igual à primeira recusada, fase sem confrontos e confronto sem dois participantes recusados e, em uma cópia do banco padrão, dados anteriores preservados; conferir que os demais arquivos do seed não mudaram

## 2. API

- [x] 2.1 Acrescentar `listarMataMata()` ao repositório e `mataMata` ao schema e ao serviço de jogos; verificar com testes: dados iniciais, fase completa, parcial, só a final pendente, final sem formato confirmado, só a ida, ida e volta, tudo definido, regulamento sem o campo, banco vazio e ausência de caminhos de arquivos

## 3. Interface

- [x] 3.1 Criar `MataMata.tsx`, incluí-lo em `pages/Jogos.tsx` com o botão "Ver mata-mata" e generalizar `irPara`; verificar no navegador os cenários da spec, o foco pelo teclado e que "Ir para os próximos jogos" continua funcionando
- [x] 3.2 Atualizar `docs/regulamento.md`, na parte "Regulamento como dado", e o escopo da página de Jogos no `CLAUDE.md`

## 4. Verificação integrada

- [x] 4.1 Executar `npm run typecheck`, `npm test`, `npm run build` e os testes do protótipo
- [x] 4.2 Conferir o build de produção em 360 px e 1240 px, com os dados atuais e com bancos temporários sem jogos, com as quartas completas, com as quartas em parte, só com a final pendente e com todas as fases definidas: sem rolagem horizontal da página, sem erros no console e com as outras páginas iguais às da `main`
- [x] 4.3 Aplicar a migration e a carga ao banco padrão, com o portal parado, e conferir que os dados anteriores não mudaram
