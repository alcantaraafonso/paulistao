import { EstadoConsulta } from '../components/EstadoConsulta.tsx';
import { useConta } from '../conta.tsx';
import { useTitulo } from '../titulo.ts';

/** O texto descreve o que o código faz: ao mudar o que é guardado, mudar também aqui. */
export function Privacidade() {
  useTitulo('Privacidade');
  return (
    <>
      <h1>Privacidade</h1>
      <p>Consultar o portal e usar o simulador não exige conta nem informações suas. Os dados abaixo só existem para quem escolhe entrar, e os placares do simulador só são enviados ao portal quando você os salva.</p>

      <h2>O que é guardado e para quê</h2>
      <ul>
        <li><strong>E-mail:</strong> identifica a sua conta e recebe o código de entrada. O começo dele aparece no cabeçalho, só para quem entrou na conta. Não é usado para divulgação.</li>
        <li><strong>Identificador da conta Google:</strong> só se você entrar com o Google, para reconhecer a conta mesmo que o e-mail mude. O portal não recebe a sua senha e não guarda nome, foto nem acesso à conta Google.</li>
        <li><strong>Datas e identificadores internos:</strong> quando a conta foi criada, quando cada sessão começou e quando ela vence. Da sessão, fica só um código embaralhado, que não permite entrar na conta.</li>
        <li><strong>Aviso de e-mail em uso:</strong> só se o e-mail atual da sua conta Google já pertencer a outra conta do portal, e enquanto durar a sessão.</li>
        <li><strong>Simulações salvas:</strong> o nome, a rodada escolhida, os placares, as escolhas do mata-mata (a ordem dos empates, quem venceu nos pênaltis e o formato da final) e as datas de criação e da última alteração de cada uma, para você continuar depois.</li>
      </ul>

      <h2>Por quanto tempo</h2>
      <ul>
        <li><strong>Conta:</strong> até você excluí-la.</li>
        <li><strong>Simulações salvas:</strong> até você excluir cada uma, em "Minhas simulações", ou excluir a conta.</li>
        <li><strong>Sessão:</strong> 30 dias a partir da entrada, ou até você sair.</li>
        <li><strong>Pedidos de código:</strong> o e-mail e o seu endereço de rede ficam só na memória do servidor, por pouco mais de 1 hora, para limitar abusos. Se a entrada não for concluída, o e-mail não chega a ser gravado.</li>
      </ul>

      <h2>Com quem é compartilhado</h2>
      <p>O serviço de e-mail recebe o seu endereço para entregar o código. Se você entrar com o Google, ele fica sabendo que você usou o portal. Os dados não são vendidos nem enviados a mais ninguém.</p>

      <h2>Placares e escolhas não salvos</h2>
      <p>
        O que você preenche no simulador fica só na aba do seu navegador, até ela ser fechada, e continua nela depois de você sair da conta. O navegador pode copiar ou
        restaurar o que foi preenchido se você duplicar ou reabrir a aba.
      </p>

      <h2>Cookies</h2>
      <p>O portal só usa os cookies necessários para entrar e para manter a sessão. Não há cookies de publicidade nem de medição de audiência.</p>

      <h2>Como excluir</h2>
      <p>Em "Minha conta", escolha "Excluir a conta". A conta, todas as sessões e todas as simulações salvas são apagadas na hora.</p>

      <Contato />
    </>
  );
}

function Contato() {
  const { consulta, tentarNovamente } = useConta();
  if (consulta.fase === 'pronta' && !consulta.dados.contato) return null;
  return (
    <>
      <h2>Contato</h2>
      <EstadoConsulta consulta={consulta} carregando="Carregando o contato…" erro="Não foi possível carregar o contato." tentarNovamente={tentarNovamente} />
      {consulta.fase === 'pronta' && <p className="text-break">Dúvidas e pedidos sobre os seus dados: <a href={`mailto:${consulta.dados.contato}`}>{consulta.dados.contato}</a></p>}
    </>
  );
}
