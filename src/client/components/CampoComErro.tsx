import { useId, type ComponentProps } from 'react';

interface Props extends ComponentProps<'input'> {
  rotulo: string;
  ajuda: string;
  erro: string | null;
}

/** Campo com rótulo, ajuda e mensagem de erro, ligados para leitores de tela. */
export function CampoComErro({ rotulo, ajuda, erro, className = 'form-control', ...campo }: Props) {
  const id = useId();
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{rotulo}</label>
      <input {...campo} id={id} className={`${className}${erro ? ' is-invalid' : ''}`} aria-invalid={erro !== null} aria-describedby={`${id}-erro ${id}-ajuda`} />
      <div id={`${id}-erro`} className="invalid-feedback d-block" role="alert">{erro}</div>
      <div id={`${id}-ajuda`} className="form-text">{ajuda}</div>
    </div>
  );
}
