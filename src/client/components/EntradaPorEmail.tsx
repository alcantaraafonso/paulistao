import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { codigoSchema, emailSchema, type Conta } from '../../shared/types/conta.ts';
import { useConta } from '../conta.tsx';
import { confirmarCodigo, pedirCodigo } from '../services/conta.ts';
import { formatarEspera } from '../formatacao.ts';
import { CampoComErro } from './CampoComErro.tsx';

const FALHA_NO_ENVIO = 'Não foi possível enviar o código. Tente de novo em alguns instantes.';
const PEDIR_OUTRO = 'Este código não vale mais. Peça outro para entrar.';

/** Entrada em dois passos: o e-mail e o código enviado a ele. O passo vem do servidor, e por isso resiste a recarregar a página. */
export function EntradaPorEmail({ pendente }: { pendente: Conta['codigoPendente'] }) {
  const { atualizar } = useConta();
  const [email, setEmail] = useState(pendente?.email ?? '');
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [trocandoEmail, setTrocandoEmail] = useState(false);
  const espera = useContagem(pendente);
  const campo = useRef<HTMLInputElement>(null);

  const passo = pendente && !trocandoEmail ? 'codigo' : 'email';
  const passoAnterior = useRef(passo);
  useEffect(() => {
    // O foco só se move na passagem de um passo ao outro, e não ao abrir a página.
    if (passoAnterior.current === passo) return;
    passoAnterior.current = passo;
    campo.current?.focus();
  }, [passo]);

  /** Evita envios repetidos sem desativar o botão, que perderia o foco. */
  async function executar(acao: () => Promise<void>) {
    if (enviando) return;
    setEnviando(true);
    setErro(null);
    setAviso(null);
    await acao();
    setEnviando(false);
  }

  const enviarPara = (destino: string) => executar(async () => {
    const r = await pedirCodigo(destino);
    if (r.tipo === 'espera') setErro(`Limite de envios atingido. Tente de novo em ${formatarEspera(r.segundos)}.`);
    if (r.tipo === 'falha') setErro(FALHA_NO_ENVIO);
    if (r.tipo !== 'enviado') return;
    setCodigo('');
    setAviso(`Código enviado para ${destino}.`);
    await atualizar();
    setTrocandoEmail(false);
  });

  const aoPedir = (e: SubmitEvent) => {
    e.preventDefault();
    const lido = emailSchema.safeParse(email);
    if (lido.success) return void enviarPara(lido.data);
    setErro('Informe um e-mail válido, como nome@exemplo.com.');
    campo.current?.focus();
  };

  const aoConfirmar = (e: SubmitEvent) => {
    e.preventDefault();
    const lido = codigoSchema.safeParse(codigo);
    if (!lido.success) {
      setErro('O código tem 6 algarismos.');
      campo.current?.focus();
      return;
    }
    void executar(async () => {
      const r = await confirmarCodigo(lido.data);
      if (r?.motivo === 'falha') return setErro('Não foi possível confirmar o código. Tente de novo.');
      if (r?.motivo === 'codigo-errado') {
        setErro(`Código incorreto. ${r.restantes === 1 ? 'Resta 1 tentativa' : `Restam ${r.restantes} tentativas`}.`);
        campo.current?.focus();
        return;
      }
      if (r) setErro(PEDIR_OUTRO);
      setCodigo('');
      await atualizar();
    });
  };

  const trocarPasso = (paraEmail: boolean) => {
    setErro(null);
    setAviso(null);
    setTrocandoEmail(paraEmail);
  };

  if (passo === 'email') {
    return (
      <form noValidate onSubmit={aoPedir}>
        <CampoComErro
          rotulo="E-mail" ajuda="Enviaremos um código de 6 algarismos. Não é preciso criar senha." erro={erro} ref={campo}
          type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
        />
        <div className="d-flex flex-wrap gap-2">
          <button type="submit" className="btn btn-primary">{enviando ? 'Enviando…' : 'Enviar código'}</button>
          {pendente && <button type="button" className="btn btn-link" onClick={() => trocarPasso(false)}>Já tenho um código</button>}
        </div>
      </form>
    );
  }
  return (
    <form noValidate onSubmit={aoConfirmar}>
      <p role="status">{aviso ?? `Informe o código enviado para ${pendente?.email}.`}</p>
      <CampoComErro
        rotulo="Código" ajuda="Ele vale por 10 minutos. Se não chegar, confira a caixa de spam." erro={erro} ref={campo} className="form-control campo-codigo"
        type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={12} value={codigo} onChange={(e) => setCodigo(e.target.value)}
      />
      <div className="d-flex flex-wrap gap-2">
        <button type="submit" className="btn btn-primary">{enviando ? 'Aguarde…' : 'Entrar'}</button>
        <button type="button" className="btn btn-outline-dark" disabled={espera > 0} onClick={() => { if (pendente) void enviarPara(pendente.email); }}>
          Enviar outro código
        </button>
        <button type="button" className="btn btn-link" onClick={() => trocarPasso(true)}>Usar outro e-mail</button>
      </div>
      {espera > 0 && <p className="small text-body-secondary mt-2 mb-0">Você pode pedir outro código em {formatarEspera(espera)}.</p>}
    </form>
  );
}

/** Segundos que faltam para pedir outro código, atualizados na tela. */
function useContagem(pendente: Conta['codigoPendente']): number {
  const [restantes, setRestantes] = useState(pendente?.esperaSegundos ?? 0);
  useEffect(() => {
    const fim = Date.now() + (pendente?.esperaSegundos ?? 0) * 1000;
    const contar = () => {
      const faltam = Math.max(0, Math.ceil((fim - Date.now()) / 1000));
      setRestantes(faltam);
      if (!faltam) clearInterval(relogio);
    };
    const relogio = setInterval(contar, 1000);
    contar();
    return () => clearInterval(relogio);
  }, [pendente]);
  return restantes;
}
