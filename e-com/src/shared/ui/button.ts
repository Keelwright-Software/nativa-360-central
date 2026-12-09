/**
 * Button styles of the ui-spec: primary (filled blue) for the main action of
 * each screen and secondary (blue outline) for the rest. They work on
 * `<button>` and on `<Link>`.
 */
const BASE =
  "inline-flex min-h-13 items-center justify-center border-2 border-primary px-6 py-2 text-center font-semibold leading-tight no-underline transition-colors active:translate-y-px disabled:cursor-not-allowed disabled:border-line disabled:bg-mist disabled:text-text-muted";

export const buttonPrimary = `${BASE} bg-primary text-background not-disabled:hover:bg-primary-deep`;

export const buttonSecondary = `${BASE} bg-background text-primary not-disabled:hover:bg-mist`;
