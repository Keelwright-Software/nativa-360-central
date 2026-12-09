"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonPrimary, buttonSecondary } from "@/shared/ui/button";
import { catalogQueryOptions } from "../catalog-api";
import { ProductCard } from "./ProductCard";

const GRID =
  "grid grid-cols-2 gap-x-3.5 gap-y-9 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-4";

/** Address of a catalog page; the first one is just `/`. */
const pageHref = (page: number) => (page === 1 ? "/" : `/?pagina=${page}`);

/** HU-02: paginated catalog of active products. */
export function Catalog({ page }: { page: number }) {
  const { data, isPending, isError, isFetching, refetch } = useQuery(catalogQueryOptions(page));
  const total = data?.total;

  let content: ReactNode;
  if (isPending) {
    content = (
      <div className={GRID} aria-busy="true" aria-label="Cargando productos">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="bg-mist animate-wait aspect-[3/4]" />
        ))}
      </div>
    );
  } else if (isError) {
    content = (
      <Notice
        role="alert"
        tone="error"
        title="No pudimos cargar los productos. Revisá tu conexión e intentá de nuevo"
      >
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className={buttonPrimary}
        >
          Reintentar
        </button>
      </Notice>
    );
  } else if (data.items.length === 0 && page > 1) {
    content = (
      <Notice
        title="No hay más productos para mostrar"
        text="Esta página no existe en el catálogo."
      >
        <Link href="/" className={buttonSecondary}>
          Volver a la primera página
        </Link>
      </Notice>
    );
  } else {
    content = (
      <>
        <div className={GRID}>
          {data.items.map((product) => (
            <ProductCard key={product.product_id} product={product} />
          ))}
        </div>
        {data.total_pages > 1 && <Pager page={page} totalPages={data.total_pages} />}
      </>
    );
  }

  return (
    <>
      <header className="on-primary bg-primary text-background">
        <div className="page grid min-h-36 content-end gap-2 pt-6 pb-7 sm:min-h-52 sm:pb-9">
          <h1 className="font-display text-display font-extrabold text-balance">
            Todos los productos
          </h1>
          {/* Keeps its height while loading so the band does not jump. */}
          <p className="min-h-[1lh] opacity-90">
            {total !== undefined && `${total} ${total === 1 ? "producto" : "productos"}`}
          </p>
        </div>
      </header>
      <section aria-label="Productos" className="page pt-8 sm:pt-14">
        {content}
      </section>
    </>
  );
}

/** Page numbers; the current one is marked for screen readers with aria-current. */
function Pager({ page, totalPages }: { page: number; totalPages: number }) {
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

/** Empty and error states: what happened and what the customer can do. */
function Notice({
  title,
  text,
  tone = "neutral",
  role,
  children,
}: {
  title: string;
  text?: string;
  tone?: "neutral" | "error";
  role?: "alert";
  children: ReactNode;
}) {
  const isError = tone === "error";
  return (
    <div role={role} className="grid justify-items-start gap-3 py-4 sm:py-10">
      <h2
        className={`font-display text-title flex max-w-[22ch] gap-3 font-extrabold ${
          isError ? "text-error" : "text-primary"
        }`}
      >
        {isError && <AlertIcon />}
        {title}
      </h2>
      {text && <p className="text-text-muted max-w-[48ch]">{text}</p>}
      <div className="mt-3">{children}</div>
    </div>
  );
}

/** ui-spec: messages always carry their color, an icon and text. */
function AlertIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="mt-[0.1em] size-[0.8em] flex-none fill-none stroke-current stroke-2"
    >
      <path d="M12 3 2 20h20zM12 10v4M12 17h.01" />
    </svg>
  );
}
