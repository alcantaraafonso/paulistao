/** Avisa que há jogos com data passada sem resultado. Não mostra nada se não houver. */
export function AvisoDesatualizado({ jogosSemResultado: pendentes }: { jogosSemResultado: number }) {
  if (pendentes === 0) return null;
  return (
    <p className="alert alert-warning" role="note">
      <strong>Os dados podem estar desatualizados.</strong>{' '}
      {pendentes === 1 ? '1 jogo com data passada está sem resultado.' : `${pendentes} jogos com data passada estão sem resultado.`}
    </p>
  );
}
