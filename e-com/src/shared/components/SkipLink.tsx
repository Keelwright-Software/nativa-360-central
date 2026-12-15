/** First focusable element: lets keyboard users jump over the header. */
export function SkipLink() {
  return (
    <a
      href="#contenido"
      className="bg-text text-background fixed -top-24 left-3 z-50 p-3 focus:top-3"
    >
      Saltar al contenido
    </a>
  );
}
