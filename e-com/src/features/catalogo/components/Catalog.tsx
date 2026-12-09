"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { catalogQueryOptions } from "../catalog-api";
import { ProductCard } from "./ProductCard";

const GRID = "grid grid-cols-2 gap-x-5 gap-y-12 sm:grid-cols-3 lg:grid-cols-4";

/** Address of a catalog page; the first one is just `/`. */
const pageHref = (page: number) => (page === 1 ? "/" : `/?pagina=${page}`);

/** HU-02: paginated catalog of active products. */
export function Catalog({ page }: { page: number }) {
  const { data, isPending, isError, isFetching, refetch } = useQuery(catalogQueryOptions(page));

  if (isPending) {
    return (
      <div className={GRID} aria-busy="true" aria-label="Cargando productos">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="bg-mist aspect-[3/4] animate-pulse" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <section role="alert" className="grid justify-items-start gap-4 py-10">
        <h2 className="text-error text-3xl font-semibold tracking-tight">
          No pudimos cargar los productos
        </h2>
        <p className="text-text-muted max-w-prose">
          No pudimos cargar los productos. Revisá tu conexión e intentá de nuevo
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="bg-primary text-background hover:bg-primary-deep disabled:bg-mist disabled:text-text-muted min-h-12 px-6 font-semibold"
        >
          Reintentar
        </button>
      </section>
    );
  }

  if (data.items.length === 0 && page > 1) {
    return (
      <section className="grid justify-items-start gap-4 py-10">
        <h2 className="text-primary text-3xl font-semibold tracking-tight">
          No hay más productos para mostrar
        </h2>
        <Link
          href="/"
          className="border-primary text-primary hover:bg-mist inline-flex min-h-12 items-center border-2 px-6 font-semibold"
        >
          Volver a la primera página
        </Link>
      </section>
    );
  }

  return (
    <>
      <p className="text-text-muted mb-10">
        {data.total} {data.total === 1 ? "producto" : "productos"}
      </p>
      <div className={GRID}>
        {data.items.map((product) => (
          <ProductCard key={product.product_id} product={product} />
        ))}
      </div>
      {data.total_pages > 1 && (
        <nav aria-label="Páginas" className="mt-14 flex flex-wrap gap-1">
          {Array.from({ length: data.total_pages }, (_, index) => index + 1).map((number) => (
            <Link
              key={number}
              href={pageHref(number)}
              aria-current={number === page ? "page" : undefined}
              aria-label={`Página ${number}`}
              className={`grid h-11 w-11 place-items-center border ${
                number === page
                  ? "border-primary text-primary font-semibold"
                  : "hover:bg-mist border-transparent"
              }`}
            >
              {number}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
