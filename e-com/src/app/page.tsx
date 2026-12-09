import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { catalogQueryOptions, pageFromSearchParam } from "@/features/catalogo/catalog-api";
import { Catalog } from "@/features/catalogo/components/Catalog";

/**
 * HU-02: catalog (`/`). The page is loaded on the server so it shows up fast
 * and can be indexed; if the API fails there, the browser tries again and
 * shows the error with "Reintentar".
 */
export default async function CatalogPage({ searchParams }: PageProps<"/">) {
  const page = pageFromSearchParam((await searchParams).pagina);

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery(catalogQueryOptions(page));

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 pt-12 pb-28 sm:px-8">
      <h1 className="text-primary mb-2 text-5xl font-semibold tracking-tight sm:text-6xl">
        Productos
      </h1>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Catalog page={page} />
      </HydrationBoundary>
    </main>
  );
}
