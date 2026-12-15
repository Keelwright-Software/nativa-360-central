import Link from "next/link";

/**
 * Header of every page. For now it only has the brand: the search box (HU-03),
 * "Ingresar" (HU-24) and the cart (HU-05) arrive with their own stories.
 */
export function SiteHeader() {
  return (
    <header className="on-primary bg-primary text-background sticky top-0 z-20">
      <div className="page min-h-header-phone sm:min-h-header flex items-center">
        <Link
          href="/"
          aria-label="Nativa 360, inicio de la tienda"
          className="font-display text-brand font-extrabold whitespace-nowrap no-underline"
        >
          Nativa 360
        </Link>
      </div>
    </header>
  );
}
