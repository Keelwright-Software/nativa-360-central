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
    <main id="contenido" tabIndex={-1} className="flex-1 pb-20 focus:outline-none sm:pb-30">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Catalog page={page} />
      </HydrationBoundary>
    </main>
  );
}
