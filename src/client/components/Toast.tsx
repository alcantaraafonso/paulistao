import { useEffect, useRef, useState } from 'react';

const DURACAO = 6000;

interface Props {
  /** Nulo quando não há aviso. */
  texto: string | null;
  aoFechar: () => void;
}

/** Aviso que some sozinho. Fica sempre na página, mesmo vazio: leitores de tela só anunciam mudanças em uma região que já existe. */
export function Toast({ texto, aoFechar }: Props) {
  const [ponteiro, setPonteiro] = useState(false);
  const [foco, setFoco] = useState(false);
  const fechar = useRef(aoFechar);
  useEffect(() => { fechar.current = aoFechar; });
  useEffect(() => {
    // O aviso que some leva junto o ponteiro e o foco, sem avisar.
    if (texto === null) {
      setPonteiro(false);
      setFoco(false);
    }
  }, [texto]);

  const lendo = ponteiro || foco;
  useEffect(() => {
    if (texto === null || lendo) return;
    const relogio = setTimeout(() => fechar.current(), DURACAO);
    return () => clearTimeout(relogio);
  }, [texto, lendo]);

  const aoClicar = () => {
    document.getElementById('conteudo')?.focus({ preventScroll: true });
    aoFechar();
  };
  return (
    <div
      className={`aviso-temporario${texto === null ? '' : ' toast show'}`}
      onPointerEnter={() => setPonteiro(true)} onPointerLeave={() => setPonteiro(false)} onFocus={() => setFoco(true)} onBlur={() => setFoco(false)}
    >
      <div role="status" className="text-break">{texto}</div>
      {texto !== null && <button type="button" className="btn-close" aria-label="Fechar" onClick={aoClicar} />}
    </div>
  );
}
