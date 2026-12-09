import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchCatalogPage, PAGE_SIZE, pageFromSearchParam } from "./catalog-api";

const PAGE = { items: [], page: 1, limit: 20, total: 0, total_pages: 0 };

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("fetchCatalogPage (HU-02)", () => {
  it("asks the API for the page with 20 products per page", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test/");
    const fetchMock = vi.fn().mockResolvedValue(Response.json(PAGE));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchCatalogPage(2)).resolves.toEqual(PAGE);

    expect(PAGE_SIZE).toBe(20);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://api.test/v1/products?page=2&limit=20",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it("fails when the API does not answer 200", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 503 })));

    await expect(fetchCatalogPage(1)).rejects.toThrow("503");
  });
});

describe("pageFromSearchParam", () => {
  it.each([
    [undefined, 1],
    ["2", 2],
    ["50", 50],
    ["0", 1],
    ["abc", 1],
    ["1.5", 1],
    ["-3", 1],
    [["3", "4"], 3],
  ])("?pagina=%s opens page %i", (value, page) => {
    expect(pageFromSearchParam(value)).toBe(page);
  });
});
