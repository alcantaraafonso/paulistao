interface Props {
  rodadas: { rodada: number; completos: number; total: number }[];
  escolhida: number;
  /** Pelas setas. */
  aoAvancar: (rodada: number) => void;
  /** Pela lista. Não deve mover o foco: alguns navegadores trocam a opção a cada tecla de seta. */
  aoEscolher: (rodada: number) => void;
}

/** Avança, volta ou vai direto a uma rodada. Com uma só, não há o que escolher, e nada aparece. */
export function PassadorDeRodadas({ rodadas, escolhida, aoAvancar, aoEscolher }: Props) {
  if (rodadas.length < 2) return null;
  const posicao = rodadas.findIndex((r) => r.rodada === escolhida);
  const botao = (nome: string, seta: string, destino: number | undefined) => (
    // No limite, `disabled` tiraria o foco de quem usa o teclado.
    <button
      type="button"
      className="btn btn-outline-dark"
      aria-label={nome}
      title={nome}
      aria-disabled={destino === undefined}
      onClick={() => { if (destino !== undefined) aoAvancar(destino); }}
    >
      <span aria-hidden="true">{seta}</span>
    </button>
  );
  return (
    <div className="passador mt-3" role="group" aria-label="Escolher a rodada">
      {botao('Rodada anterior', '‹', rodadas[posicao - 1]?.rodada)}
      <select className="form-select" aria-label="Rodada" value={escolhida} onChange={(e) => aoEscolher(Number(e.target.value))}>
        {rodadas.map(({ rodada, completos, total }) => (
          <option key={rodada} value={rodada}>
            Rodada {rodada} ({completos} de {total})
          </option>
        ))}
      </select>
      {botao('Próxima rodada', '›', rodadas[posicao + 1]?.rodada)}
    </div>
  );
}
