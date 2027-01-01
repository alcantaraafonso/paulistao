# Tasks

## 1. Base

- [x] 1.1 Atualizar o `CLAUDE.md`: tecnologias, estrutura de pastas, variáveis e escopo
- [x] 1.2 Ignorar `.env` no git e criar `.env.example`, `server/configuracao.ts` e a leitura do `.env` em `dev`, `start`, `db:migrate` e `db:seed`; verificar com testes: nenhuma forma, cada uma sozinha, cada par incompleto, valores vazios, contato ausente, endereço inválido, `PORT` vazia no servidor e no proxy do Vite, padrões e mensagens sem segredos
- [x] 1.3 Criar as tabelas `usuario` e `sessao` por migration e `contas-repository.ts`; verificar com testes: e-mail e `google_id` únicos, exclusão em cascata e carga oficial repetida sem alterar contas

## 2. Servidor

- [x] 2.1 Criar `services/codigos.ts`; verificar com testes de relógio fixo: validade, uso único, navegador, 5 tentativas, cada limite de envio, falha no envio, pedidos simultâneos, código anterior preservado após 429 e falha, e limpeza por tempo
- [x] 2.2 Criar `services/conta-service.ts`; verificar com testes: cada linha da tabela de decisão do Google, outras sessões encerradas na troca de e-mail, aviso na sessão, e-mail com maiúsculas, sessão de 30 dias, sessão anterior encerrada ao entrar de novo, saída de um aparelho e exclusão
- [x] 2.3 Instalar `nodemailer` e criar `integracoes/email.ts`, com a versão para o terminal; verificar com um servidor SMTP local de teste: mensagem entregue, recusa, demora com a conexão encerrada e TLS exigido fora de `localhost`
- [x] 2.4 Criar `integracoes/google.ts`; verificar com respostas falsas: endereço de autorização com escolha da conta, PKCE, `iss`, `aud`, `exp` e `nonce` inválidos, erro e demora
- [x] 2.5 Instalar `@fastify/cookie` e criar `conta-routes.ts`, os schemas e a função de retorno em `shared`, montando tudo em `app.ts` e `index.ts`; verificar com testes: atributos dos cookies com `http` e `https`, origem ausente e de outro site, formas não configuradas, cookies apagados em todos os desfechos, cada `motivo`, código malformado sem gastar tentativa, `voltar` mantido após erro, endereços de retorno `//outro.com`, `/.//outro.com`, `/\outro.com` e `javascript:`, 404 das demais rotas sem mudança, resposta igual com e sem conta, `no-store` e registro sem e-mail nem código em falhas de SMTP, do Google e de banco, e falha de banco no retorno do Google levando a `/entrar`

## 3. Interface

- [x] 3.1 Criar o contexto da conta e o acesso no cabeçalho; verificar no navegador sem sessão, com sessão, com falha e sem forma configurada, em 360 px e 1240 px
- [x] 3.2 Criar `/entrar`, com o código e o Google; verificar no navegador os cenários da spec, o foco entre os passos, "Usar outro e-mail", a página recarregada sem deslocar o foco, os campos preservados na atualização, o carregamento, cada erro e o retorno à origem
- [x] 3.3 Criar `/conta`, com a saída e a exclusão, e `/privacidade`, com os links; verificar a exclusão aceita, recusada e com sessão vencida, a atualização que falha, o aviso de e-mail em uso e as falhas

## 4. Documentação

- [x] 4.1 Atualizar `docs/PRD.md`, `docs/estrutura-dados.md` e `README.md`, com o passo a passo do Google e do SMTP

## 5. Verificação integrada

- [x] 5.1 Executar `npm run typecheck`, `npm test` e `npm run build`
- [x] 5.2 Conferir o build em 360 px e 1240 px, com `criarApp` recebendo um Google falso e com um SMTP local de teste: entrada completa pelas duas formas, sem erros no console, sem segredos no build do cliente, com as áreas do menu iguais às da `main`, salvo o cabeçalho e o rodapé, e o portal sem configuração funcionando como hoje
- [ ] 5.3 Conferir com o Google e um SMTP reais, quando o usuário tiver criado as credenciais; até lá, informar que essa conferência está pendente
