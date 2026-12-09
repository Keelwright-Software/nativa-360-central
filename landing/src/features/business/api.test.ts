import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BUSINESS_REVALIDATE_SECONDS, getBusiness } from "./api";
import { FALLBACK_ADDRESS, mapEmbedUrl, phoneLink, type Business } from "./business";

const BUSINESS: Business = {
  name: "Nativa 360",
  description: "Productos naturales y suplementos.",
  address: "50 m este de la Municipalidad de Pérez Zeledón",
  phone: "2771-0000",
  whatsapp: "8888-0000",
  email: null,
  opening_hours: "Lunes a viernes: 8:00 a. m. a 6:00 p. m.",
  instagram_url: null,
  facebook_url: null,
};

const fetchMock = vi.fn<typeof fetch>();

function respondWith(body: unknown, status = 200): void {
  fetchMock.mockResolvedValue(new Response(JSON.stringify(body), { status }));
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("FALLBACK_PHONE", "2771-0000");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  fetchMock.mockReset();
});

describe("getBusiness (HU-01)", () => {
  it("Positive: returns the information from GET /v1/business", async () => {
    respondWith(BUSINESS);

    await expect(getBusiness("https://api.example")).resolves.toEqual(BUSINESS);
  });

  it("Positive: requests the right route with revalidation (ISR) and a timeout", async () => {
    respondWith(BUSINESS);

    await getBusiness("https://api.example/");

    const [url, options] = fetchMock.mock.calls[0] ?? [];
    expect(String(url)).toBe("https://api.example/v1/business");
    expect(options).toMatchObject({
      next: { revalidate: BUSINESS_REVALIDATE_SECONDS, tags: ["business"] },
    });
    expect(options?.signal).toBeInstanceOf(AbortSignal);
  });

  it("Negative: fields without data stay null", async () => {
    respondWith({ ...BUSINESS, opening_hours: null });

    const business = await getBusiness("https://api.example");

    expect(business.opening_hours).toBeNull();
  });

  it("Error: if the API does not respond, returns the fallback address and phone", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    const business = await getBusiness("https://api.example");

    expect(business).toMatchObject({
      name: "Nativa 360",
      address: FALLBACK_ADDRESS,
      phone: "2771-0000",
      opening_hours: null,
    });
  });

  it.each([404, 503])("Error: if the API responds %i, uses the fallback", async (status) => {
    respondWith({ message: "error" }, status);

    await expect(getBusiness("https://api.example")).resolves.toMatchObject({
      address: FALLBACK_ADDRESS,
    });
  });

  it("Error: if the response does not have the expected shape, uses the fallback", async () => {
    respondWith({ name: "" });

    await expect(getBusiness("https://api.example")).resolves.toMatchObject({
      address: FALLBACK_ADDRESS,
    });
  });

  it("without NEXT_PUBLIC_API_URL it does not call the network and uses the fallback", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");

    await expect(getBusiness()).resolves.toMatchObject({ address: FALLBACK_ADDRESS });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("without FALLBACK_PHONE configured, the fallback does not make up a phone", async () => {
    vi.stubEnv("FALLBACK_PHONE", "   ");
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    await expect(getBusiness("https://api.example")).resolves.toMatchObject({
      phone: null,
    });
  });
});

describe("contact links", () => {
  it("builds the tel: link with the Costa Rica country code", () => {
    expect(phoneLink("2771-0000")).toBe("tel:+50627710000");
  });

  it("builds the map with the encoded address", () => {
    expect(mapEmbedUrl("50 m este & más")).toBe(
      "https://www.google.com/maps?q=50%20m%20este%20%26%20m%C3%A1s%2C%20P%C3%A9rez%20Zeled%C3%B3n%2C%20Costa%20Rica&output=embed",
    );
  });
});
