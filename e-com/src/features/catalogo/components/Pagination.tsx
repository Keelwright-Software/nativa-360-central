import Link from "next/link";

/** Address of a catalog page; the first one is just `/`. */
export const pageHref = (page: number) => (page === 1 ? "/" : `/?pagina=${page}`);

/** Page numbers; the current one is marked for screen readers with aria-current. */
export function Pagination({ page, totalPages }: { page: number; totalPages: number }) {
  return (
    <nav aria-label="Páginas" className="mt-14 flex flex-wrap gap-1">
      {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
        <Link
          key={number}
          href={pageHref(number)}
          aria-current={number === page ? "page" : undefined}
          aria-label={`Página ${number}`}
          className={`grid size-11 place-items-center border tabular-nums ${
            number === page
              ? "border-primary text-primary font-semibold"
              : "hover:bg-mist border-transparent"
          }`}
        >
          {number}
        </Link>
      ))}
    </nav>
  );
}
