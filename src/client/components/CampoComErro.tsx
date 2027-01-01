import { useId, type ComponentProps, type ReactNode } from 'react';

interface Props extends ComponentProps<'input'> {
  rotulo: string;
  ajuda?: string;
  erro: string | null;
  /** Botão ao lado do campo. */
  acao?: ReactNode;
}

/** Campo com rótulo, ajuda e mensagem de erro, ligados para leitores de tela. */
export function CampoComErro({ rotulo, ajuda, erro, acao, className = 'form-control', ...campo }: Props) {
  const id = useId();
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{rotulo}</label>
      <div className={acao ? 'campo-com-acao' : undefined}>
        <input {...campo} id={id} className={`${className}${erro ? ' is-invalid' : ''}`} aria-invalid={erro !== null} aria-describedby={`${id}-erro${ajuda ? ` ${id}-ajuda` : ''}`} />
        {acao}
      </div>
      <div id={`${id}-erro`} className="invalid-feedback d-block" role="alert">{erro}</div>
      {ajuda && <div id={`${id}-ajuda`} className="form-text">{ajuda}</div>}
    </div>
  );
}
