/** Leva a um título da página e move o foco para ele. O título precisa de `tabIndex={-1}`. */
export function irPara(id: string) {
  const titulo = document.getElementById(id);
  titulo?.focus({ preventScroll: true });
  titulo?.scrollIntoView();
}
