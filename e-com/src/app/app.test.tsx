import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/shared/components/QueryProvider";
import RootLayout from "./layout";
import CatalogPage from "./page";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("RootLayout", () => {
  it("loads the Fontshare fonts and wraps the page with the header, the content and the footer", () => {
    vi.stubEnv("NEXT_PUBLIC_LANDING_URL", "https://nativa360.test");
    const html = renderToStaticMarkup(
      RootLayout({ children: <p>contenido</p>, params: Promise.resolve({}) }),
    );

    expect(html).toContain('lang="es"');
    expect(html).toContain("api.fontshare.com/v2/css?f[]=cabinet-grotesk@700,800&amp;f[]=switzer");
    expect(html).toContain('href="#contenido"');
    expect(html).toContain("Nativa 360, inicio de la tienda");
    expect(html).toContain("<p>contenido</p>");
    expect(html).toContain('href="https://nativa360.test"');
  });
});

describe("CatalogPage (HU-02)", () => {
  it("loads the page from ?pagina= on the server and shows it", async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(
        Response.json({
          items: [
            { product_id: 21, name: "Té verde", price: 3500, image_url: null, in_stock: true },
          ],
          page: 2,
          limit: 20,
          total: 21,
          total_pages: 2,
        }),
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const page = await CatalogPage({
      params: Promise.resolve({}),
      searchParams: Promise.resolve({ pagina: "2" }),
    });
    render(<QueryProvider>{page}</QueryProvider>);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/v1/products?page=2&limit=20"),
      expect.anything(),
    );
    // Already loaded on the server: no placeholders, the product is there.
    expect(screen.getByRole("main")).toHaveAttribute("id", "contenido");
    expect(screen.getByRole("heading", { name: "Té verde" })).toBeInTheDocument();
    expect(screen.getByText("21 productos")).toBeInTheDocument();
  });
});
