import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CatalogPage, CatalogProduct } from "../catalog-api";
import { Catalog } from "./Catalog";

/** Background: 30 active products; the API never returns disabled ones. */
const ACTIVE: CatalogProduct[] = Array.from({ length: 30 }, (_, index) => ({
  product_id: index + 1,
  name: `Producto ${index + 1}`,
  price: 5500,
  image_url: null,
  in_stock: index !== 0,
}));

function apiPage(page: number): CatalogPage {
  return {
    items: ACTIVE.slice((page - 1) * 20, page * 20),
    page,
    limit: 20,
    total: ACTIVE.length,
    total_pages: 2,
  };
}

/** Fake API: answers GET /v1/products like the backend does. */
function stubApi(fail = false) {
  const fetchMock = vi.fn((url: string) => {
    if (fail) return Promise.reject(new TypeError("Failed to fetch"));
    const page = Number(new URL(url, "http://api.test").searchParams.get("page"));
    return Promise.resolve(Response.json(apiPage(page)));
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderCatalog(page: number) {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>
      <Catalog page={page} />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Catalog (HU-02)", () => {
  it("Positive: the customer sees the active products with their name and price", async () => {
    stubApi();
    renderCatalog(1);

    const cards = await screen.findAllByRole("article");
    expect(cards).toHaveLength(20);
    expect(within(cards[0]!).getByRole("heading", { name: "Producto 1" })).toBeInTheDocument();
    // Out-of-stock products show the "Agotado" label.
    expect(within(cards[0]!).getByText("Agotado")).toBeInTheDocument();
    expect(within(cards[1]!).getByText("Disponible")).toBeInTheDocument();
    expect(screen.getByText("30 productos")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "Todos los productos" }),
    ).toBeInTheDocument();
  });

  it("Loading: shows card-shaped placeholders while the products arrive", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {})),
    );
    renderCatalog(1);

    expect(screen.getByLabelText("Cargando productos")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    // The count is not known yet.
    expect(screen.queryByText(/^\d+ productos?$/)).not.toBeInTheDocument();
  });

  it("shows only one page with no page numbers when everything fits in it", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve(
          Response.json({
            items: ACTIVE.slice(0, 1),
            page: 1,
            limit: 20,
            total: 1,
            total_pages: 1,
          }),
        ),
      ),
    );
    renderCatalog(1);

    expect(await screen.findAllByRole("article")).toHaveLength(1);
    expect(screen.getByText("1 producto")).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Páginas" })).not.toBeInTheDocument();
  });

  it("Positive: page 2 shows the remaining 10 products", async () => {
    const fetchMock = stubApi();
    renderCatalog(2);

    const cards = await screen.findAllByRole("article");
    expect(cards).toHaveLength(10);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/v1/products?page=2&limit=20"),
      expect.anything(),
    );
    const pages = screen.getByRole("navigation", { name: "Páginas" });
    expect(within(pages).getByRole("link", { name: "Página 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(pages).getByRole("link", { name: "Página 1" })).toHaveAttribute("href", "/");
  });

  it('Negative: a disabled product ("Aceite de coco") does not appear', async () => {
    stubApi();
    renderCatalog(1);

    await screen.findAllByRole("article");
    expect(screen.queryByText("Aceite de coco")).not.toBeInTheDocument();
  });

  it("Error: if the API does not respond, shows the message and Reintentar", async () => {
    stubApi(true);
    renderCatalog(1);

    expect(
      await screen.findByText(
        "No pudimos cargar los productos. Revisá tu conexión e intentá de nuevo",
        {},
        { timeout: 4000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("No pudimos cargar los productos");

    // When the connection comes back, Reintentar loads the catalog.
    stubApi();
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findAllByRole("article")).toHaveLength(20);
  });

  it("Validation: page 50 shows that there are no more products and a link to the first page", async () => {
    stubApi();
    renderCatalog(50);

    expect(await screen.findByText("No hay más productos para mostrar")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver a la primera página" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });
});
