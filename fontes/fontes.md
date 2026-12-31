# Fontes de Dados --- Paulistão 2027

## 1. Objetivo

Este documento reúne as fontes de dados consideradas para a plataforma
Paulistão 2027, descreve os tipos de informação que poderão fornecer e
estabelece uma proposta inicial de utilização.

A plataforma deverá priorizar fontes oficiais, públicas e confiáveis. A
disponibilidade pública de uma informação, entretanto, não significa
autorização automática para extração automatizada, armazenamento,
redistribuição ou uso comercial. Antes de qualquer integração, deverão
ser avaliados os termos de uso, direitos de utilização, licenciamento,
limites de acesso e condições técnicas de cada fonte.

**Importante:** as fontes listadas neste documento são fontes
prioritárias ou candidatas à avaliação. A inclusão nesta lista não
significa que a integração esteja contratada, tecnicamente validada ou
autorizada. A cobertura específica do Campeonato Paulista de 2027 e os
dados efetivamente disponibilizados deverão ser confirmados.

## 2. Princípios para seleção das fontes

A seleção e utilização das fontes deverão observar os seguintes
princípios:

-   Priorizar a Federação Paulista de Futebol (FPF) para informações
    oficiais da competição.
-   Priorizar fontes estruturadas e APIs documentadas sempre que
    disponíveis.
-   Utilizar fontes complementares para dados que não estejam
    disponíveis nas fontes oficiais ou que exijam maior detalhamento.
-   Utilizar bases históricas confiáveis para análises de temporadas
    anteriores.
-   Verificar a cobertura específica do Paulistão 2027, e não apenas a
    cobertura genérica do futebol brasileiro.
-   Verificar os termos de uso, licenças, limites de requisições e
    permissões de armazenamento e exibição.
-   Não assumir que dados acessíveis publicamente podem ser coletados
    por scraping ou reutilizados livremente.
-   Registrar a origem dos dados e, quando possível, a data da coleta e
    a data da última atualização.
-   Tratar divergências entre fornecedores sem substituir
    silenciosamente informações oficiais por dados de terceiros.
-   Não apresentar estatísticas ou previsões quando não houver dados
    suficientes e confiáveis.

## 3. Fontes oficiais e prioritárias

### 3.1. Federação Paulista de Futebol (FPF)

**Site:** https://www.fpf.org.br/

**Classificação:** fonte oficial prioritária da competição.

A Federação Paulista de Futebol deverá ser a principal referência para
as informações oficiais do Campeonato Paulista de 2027.

**Dados a buscar:**

-   Regulamento e formato da competição.
-   Clubes participantes.
-   Tabela oficial de jogos.
-   Rodadas e fases.
-   Datas e horários das partidas.
-   Resultados oficiais.
-   Classificação oficial.
-   Critérios de pontuação e desempate.
-   Súmulas.
-   Estádios e locais das partidas.
-   Arbitragem, quando publicada.
-   Informações oficiais sobre atletas e inscrições, quando disponíveis.

**Utilização na plataforma:**

-   Alimentar as páginas Início, Jogos e Classificação.
-   Definir as regras utilizadas pelo Simulador.
-   Validar resultados e informações oficiais.
-   Complementar as páginas de Clubes e Análises.

**Pontos a validar:**

-   Existência de API pública ou canal oficial de dados estruturados.
-   Possibilidade e condições de coleta automatizada, caso não exista
    API.
-   Formatos disponibilizados para download ou consulta.
-   Permissão para armazenamento e redistribuição dos dados.
-   Frequência e prazo de publicação das informações.

A FPF deverá ser considerada a referência de verdade para o regulamento
e para os dados oficiais da competição, respeitadas as condições de
acesso e utilização.

### 3.2. Sportradar

**Site:** https://www.sportradar.com/

**Classificação:** fornecedora prioritária candidata para dados
esportivos estruturados.

A Sportradar deverá ser avaliada como fornecedora de dados estruturados,
especialmente para estatísticas e informações detalhadas das partidas.

Foi mencionada uma parceria entre a FPF e a Sportradar para o período de
2027 a 2029. Essa parceria deverá ser considerada um indicativo
relevante para a avaliação, mas não garante acesso direto, gratuito ou
irrestrito aos dados pela plataforma.

**Dados a avaliar:**

-   Jogos e resultados.
-   Eventos das partidas.
-   Estatísticas por partida.
-   Desempenho dos clubes.
-   Dados de jogadores.
-   Indicadores estatísticos.
-   Dados estruturados para análises e projeções.

**Utilização na plataforma:**

-   Complementar informações de jogos e resultados.
-   Alimentar estatísticas de clubes e jogadores.
-   Apoiar análises históricas e preditivas, conforme cobertura
    contratada.

**Pontos a validar:**

-   Acesso disponível para terceiros à cobertura do Paulistão 2027.
-   Produtos e endpoints disponíveis.
-   Profundidade das estatísticas por partida e por jogador.
-   Cobertura histórica.
-   Preço, licenciamento e condições contratuais.
-   Permissões para armazenamento, processamento e exibição dos dados.

A parceria entre a FPF e a Sportradar não deverá ser interpretada como
autorização automática de uso da API pela plataforma.

## 4. APIs esportivas candidatas

As APIs abaixo deverão ser avaliadas como alternativas ou complementos.
Não se recomenda integrar todas elas ao MVP. A escolha deverá considerar
cobertura, qualidade, custo, licenciamento e sobreposição de dados.

### 4.1. API-Football

**Site:** https://www.api-football.com/

**Classificação:** API candidata para dados gerais de futebol.

**Dados a avaliar:**

-   Jogos e resultados.
-   Classificação.
-   Clubes.
-   Jogadores.
-   Estatísticas de partidas.
-   Escalações e eventos, conforme cobertura.
-   Informações de competições e temporadas.

A cobertura publicada deverá ser verificada para o Paulista A1 e,
especificamente, para a temporada de 2027.

**Pontos a validar:**

-   Cobertura da competição e da temporada.
-   Disponibilidade de estatísticas detalhadas.
-   Dados históricos.
-   Limites de requisições.
-   Plano necessário.
-   Condições de armazenamento e exibição.

### 4.2. Sportmonks

**Site:** https://www.sportmonks.com/football-api/

**Classificação:** API candidata para dados e estatísticas de futebol.

**Dados a avaliar:**

-   Jogos e resultados.
-   Classificação.
-   Estatísticas e eventos.
-   Elencos e escalações.
-   Dados de jogadores.
-   Indicadores avançados, como expected goals (xG), quando disponíveis.

**Pontos a validar:**

-   Cobertura específica do Campeonato Paulista 2027.
-   Disponibilidade dos indicadores em cada plano.
-   Profundidade dos dados por partida e jogador.
-   Cobertura histórica.
-   Preço e limites de utilização.
-   Licenciamento e permissões de redistribuição.

### 4.3. Dados Futebol

**Site/documentação:** https://dadosfutebol.com.br/

**Classificação:** API candidata com foco em dados do futebol
brasileiro.

**Dados a avaliar:**

-   Partidas e resultados.
-   Classificação.
-   Rodadas.
-   Artilharia.
-   Clubes e elencos.
-   Estatísticas, conforme a cobertura de cada competição.

**Pontos a validar:**

-   Cobertura específica do Paulistão 2027.
-   Documentação e estabilidade da API.
-   Disponibilidade de dados históricos.
-   Profundidade das estatísticas.
-   Limites, preço e condições de uso.

### 4.4. FootWise

**Site:** https://footwise.com.br/

**Classificação:** API candidata para avaliação.

**Dados a avaliar:**

-   Classificação.
-   Jogos e placares.
-   Eventos das partidas.
-   Dados ao vivo, quando disponíveis.
-   Artilharia e outros indicadores.

Foram identificadas referências a cobertura do Paulista 2027, mas a
disponibilidade, a profundidade dos dados e as condições comerciais
deverão ser confirmadas diretamente com o fornecedor.

**Pontos a validar:**

-   Cobertura efetiva da competição.
-   Limitações por indicador.
-   Acesso aos dados históricos.
-   Preço e planos.
-   Permissões de armazenamento e exibição.

## 5. Fontes históricas e complementares

### 5.1. RSSSF Brasil

**Site:** https://rsssfbrasil.com/

**Classificação:** fonte complementar para pesquisa histórica.

A RSSSF Brasil poderá apoiar a construção da base histórica do
campeonato e as análises de temporadas anteriores.

**Dados a buscar:**

-   Campeões e vice-campeões.
-   Campanhas históricas.
-   Resultados de temporadas anteriores.
-   Histórico de competições.
-   Informações históricas dos clubes.

**Utilização na plataforma:**

-   Página Análises.
-   Histórico de participações dos clubes.
-   Confrontos e retrospectos, quando houver dados suficientes.
-   Contextualização de campanhas anteriores.

**Pontos a validar:**

-   Consistência e completude dos dados.
-   Possibilidade de reutilização.
-   Condições de coleta e publicação.
-   Necessidade de conferência com fontes oficiais.

### 5.2. Sites oficiais dos clubes

**Classificação:** fontes complementares individuais.

Os sites oficiais dos clubes participantes poderão complementar
informações institucionais e esportivas que não estejam disponíveis nas
fontes centrais.

**Dados a buscar:**

-   Escudos e identidade visual.
-   Informações institucionais.
-   Elenco.
-   Comissão técnica.
-   Informações oficiais sobre jogadores.
-   Comunicados relacionados à equipe.

**Utilização na plataforma:**

-   Página individual de cada clube.
-   Informações de elenco e comissão técnica.
-   Identificação visual dos clubes.

Cada site deverá ser avaliado individualmente. A utilização de imagens,
textos e outros conteúdos deverá respeitar os direitos e termos
aplicáveis.

### 5.3. Confederação Brasileira de Futebol (CBF)

**Site:** https://www.cbf.com.br/

**Classificação:** fonte complementar para informações do futebol
nacional.

A CBF poderá ser consultada para informações nacionais que complementem
o contexto dos clubes e atletas.

**Dados a avaliar:**

-   Registros e informações oficiais relacionados a atletas.
-   Informações de competições organizadas pela entidade.
-   Dados institucionais e regulatórios disponíveis.
-   Informações que ajudem a contextualizar o futebol nacional.
-   Ranking Nacional de Clubes (RNC), base do ranking dos clubes
    paulistas exibido no portal.

**Ranking dos clubes paulistas:** a FPF não publica um ranking próprio
de pontuação para o futebol profissional masculino. O portal utiliza o
RNC da CBF para 2027, atualizado em 7 de dezembro de 2026, conforme
`fontes/ranking-da-fpf-e-clubes-paulistas-2027.md`. A origem e a data de
referência deverão ser exibidas junto ao ranking.

A CBF não deverá ser considerada a fonte principal para a classificação
ou os resultados do Campeonato Paulista, que são de responsabilidade da
FPF.

## 6. Matriz de fontes por informação

  -----------------------------------------------------------------------
  Informação              Fonte prioritária       Fontes complementares
  ----------------------- ----------------------- -----------------------
  Regulamento do          FPF                     ---
  Paulistão                                       

  Formato da competição   FPF                     ---

  Clubes participantes    FPF                     Sites oficiais dos
                                                  clubes

  Tabela de jogos         FPF / Sportradar,       API-Football,
                          conforme acesso         Sportmonks, Dados
                                                  Futebol ou FootWise

  Rodadas e fases         FPF                     APIs esportivas

  Datas e horários        FPF                     APIs esportivas

  Resultados oficiais     FPF                     Sportradar e APIs
                                                  esportivas

  Classificação oficial   FPF                     APIs esportivas, para
                                                  conferência

  Critérios de desempate  Regulamento da FPF      ---

  Súmulas                 FPF                     ---

  Estádios                FPF                     Sites oficiais dos
                                                  clubes

  Arbitragem              FPF                     APIs esportivas, quando
                                                  disponível

  Estatísticas das        Sportradar, se          Sportmonks /
  partidas                contratada              API-Football / outras
                                                  APIs validadas

  Artilharia              FPF / Sportradar,       APIs esportivas
                          conforme                
                          disponibilidade         

  Assistências            Fornecedor com          APIs esportivas
                          cobertura validada      

  Elencos e jogadores     FPF, quando disponível  Sites oficiais dos
                                                  clubes / APIs

  Comissão técnica        Sites oficiais dos      FPF
                          clubes                  

  Escudos e informações   Sites oficiais dos      FPF
  institucionais          clubes                  

  Ranking dos clubes      CBF (Ranking Nacional   ---
  paulistas               de Clubes)              

  Histórico do Paulistão  RSSSF Brasil            FPF e outras bases
                                                  históricas

  Histórico de confrontos Bases históricas        APIs esportivas
                          validadas               

  Previsões e projeções   Dados internos          Indicadores das APIs
                          consolidados            
  -----------------------------------------------------------------------

A matriz representa a estratégia pretendida, não uma garantia de que
todas as fontes forneçam todos os campos. A fonte efetiva de cada
informação deverá ser definida após a validação de cobertura e
licenciamento.

## 7. Estratégia recomendada para o MVP

Para reduzir a complexidade e evitar divergências, recomenda-se começar
com um conjunto limitado de fontes.

### 7.1. Fontes prioritárias

1.  **FPF:** referência oficial para regulamento, jogos, resultados e
    classificação.
2.  **Sportradar:** primeira fornecedora a ser avaliada para dados
    estruturados e estatísticas, considerando a parceria informada com a
    FPF.
3.  **RSSSF Brasil:** fonte complementar para dados históricos.
4.  **Sites oficiais dos clubes:** complemento para informações
    institucionais, elenco e comissão técnica.

### 7.2. Fontes de contingência

Avaliar comparativamente as seguintes APIs:

-   API-Football.
-   Sportmonks.
-   Dados Futebol.
-   FootWise.

A recomendação é selecionar, no máximo, uma API esportiva complementar
para o MVP, caso a Sportradar não seja acessível em condições viáveis ou
não ofereça a cobertura necessária.

A seleção deverá considerar a relação entre cobertura, qualidade, preço,
estabilidade e direitos de uso, e não apenas a quantidade de endpoints
disponíveis.

### 7.3. Evitar múltiplas fontes redundantes

Não é recomendável integrar todas as APIs candidatas simultaneamente.
Isso pode:

-   Aumentar custos e complexidade.
-   Criar divergências entre resultados e estatísticas.
-   Exigir regras adicionais de conciliação.
-   Aumentar o esforço de manutenção.
-   Gerar dependência desnecessária de fornecedores.

Fontes secundárias poderão ser usadas para conferência pontual ou
contingência, desde que exista uma regra clara de precedência.

## 8. Regras de confiabilidade e precedência

A plataforma deverá manter uma hierarquia de confiança por tipo de dado.

-   Para regulamento, formato, classificação e resultados oficiais,
    prevalece a informação oficial publicada pela FPF.
-   Para estatísticas detalhadas, poderá prevalecer o fornecedor
    contratado e validado para aquele indicador, sem alterar resultados
    oficiais.
-   Para informações institucionais de clubes, deverão ser priorizados
    os canais oficiais dos próprios clubes ou da FPF.
-   Para dados históricos, deverão ser utilizadas bases reconhecidas e,
    sempre que possível, confrontadas com registros oficiais.
-   Em caso de divergência, a plataforma deverá registrar a origem e
    aplicar a regra de precedência definida para aquele tipo de
    informação.
-   Dados indisponíveis ou não confirmados não deverão ser inventados
    nem apresentados como fatos.

## 9. Armazenamento, atualização e rastreabilidade

Os dados obtidos deverão ser armazenados e padronizados em uma base
interna da plataforma.

A camada de dados deverá permitir:

-   Centralizar informações provenientes de diferentes fontes.
-   Padronizar nomes, identificadores, datas, horários e estatísticas.
-   Manter histórico de resultados e classificações.
-   Identificar a fonte de origem de cada informação.
-   Registrar a data e o horário da coleta.
-   Registrar a data e o horário da última atualização bem-sucedida.
-   Identificar falhas por fonte.
-   Evitar que dados antigos sejam apresentados como recém-atualizados.

A atualização ocorrerá exclusivamente sob demanda, por meio de um único
botão global **"Atualizar dados"**.

Ao executar a atualização, a plataforma deverá consultar as fontes
configuradas, processar e padronizar os dados, atualizar a base interna
e informar o resultado da operação.

Se uma fonte falhar, os últimos dados válidos deverão ser preservados. A
plataforma deverá informar quais fontes foram atualizadas e quais
apresentaram falha, sem mascarar dados antigos como novos.

## 10. Requisitos para análises e previsões

As análises e previsões deverão ser construídas a partir dos dados
armazenados e validados.

Sempre que possível, cada análise deverá informar:

-   Fontes utilizadas.
-   Período de dados considerado.
-   Data da última atualização.
-   Metodologia ou critérios utilizados.
-   Limitações conhecidas.

As previsões deverão ser identificadas como estimativas, e não como
resultados oficiais. Não deverão ser produzidas quando a quantidade,
qualidade ou atualidade dos dados for insuficiente.

## 11. Checklist de validação das fontes

Antes de integrar qualquer fornecedor, verificar:

-   [ ] A fonte cobre o Campeonato Paulista de 2027?
-   [ ] A cobertura contempla a divisão e a fase desejadas?
-   [ ] Os dados necessários estão disponíveis?
-   [ ] Existe API documentada ou formato estruturado de acesso?
-   [ ] Há dados históricos suficientes?
-   [ ] Qual é a frequência de atualização?
-   [ ] Quais são os limites de requisições?
-   [ ] Qual é o custo total de utilização?
-   [ ] O plano permite armazenar os dados?
-   [ ] O plano permite exibir os dados na plataforma?
-   [ ] O uso pretendido respeita os termos e licenças?
-   [ ] É possível identificar a origem e a data de atualização?
-   [ ] Como são tratadas correções e alterações retroativas?
-   [ ] Existe suporte e documentação para integração?

## 12. Decisões pendentes

As seguintes decisões deverão ser concluídas antes ou durante a
elaboração do SDD:

1.  Confirmar os canais oficiais de acesso aos dados da FPF.
2.  Verificar as condições de acesso à Sportradar e a disponibilidade
    dos dados do Paulistão 2027.
3.  Comparar API-Football, Sportmonks, Dados Futebol e FootWise.
4.  Selecionar a API complementar, se necessária.
5.  Confirmar as permissões de armazenamento e exibição de cada
    fornecedor.
6.  Definir a fonte de referência para cada tipo de informação.
7.  Definir a estratégia de tratamento de divergências.
8.  Confirmar quais estatísticas estarão efetivamente disponíveis no
    MVP.
9.  Definir como serão obtidos e validados os dados históricos.
10. Registrar custos e eventuais dependências comerciais.

## 13. Diretriz arquitetural para o SDD

A arquitetura deverá prever uma camada de integração independente dos
fornecedores de dados.

As funcionalidades da plataforma não deverão depender diretamente do
formato ou dos endpoints específicos de uma API externa. Os dados
recebidos deverão ser convertidos para um modelo interno padronizado.

Essa abordagem permitirá substituir ou adicionar fornecedores sem
reescrever as funcionalidades de jogos, classificação, clubes, análises
e simulador.

A definição dos componentes, contratos de integração, modelos de dados,
mecanismos de atualização, tratamento de falhas e tecnologias será
detalhada no SDD.
