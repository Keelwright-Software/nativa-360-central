import { cleanup, render, screen, within } from "@testing-library/react";
import { isValidElement, type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fallbackBusiness, type Business } from "../business";
import { Contact } from "./Contact";
import { CAPSULES, JAR_PHOTO, Valley, splitName } from "./Valley";

vi.mock("../api", () => ({ getBusiness: vi.fn() }));
// The animation is tested separately (animateValley.test.ts); here only the content.
vi.mock("./animateValley", () => ({ animateValley: vi.fn(() => ({ revert: vi.fn() })) }));
vi.mock("next/font/google", () => ({
  Archivo: () => ({ variable: "font-archivo" }),
}));

// Without Vitest globals, Testing Library does not clean up between tests on its own.
afterEach(cleanup);

const BUSINESS: Business = {
  name: "Nativa 360",
  description: "Productos naturales y suplementos.",
  address: "50 m este de la Municipalidad de Pérez Zeledón",
  phone: "2771-0000",
  whatsapp: null,
  email: null,
  opening_hours: "Lunes a viernes: 8:00 a. m. a 6:00 p. m.",
  instagram_url: null,
  facebook_url: null,
};

describe("Valley (HU-01)", () => {
  it("Positive: shows the name and the description", () => {
    render(<Valley name={BUSINESS.name} description={BUSINESS.description} />);

    expect(screen.getByRole("heading", { level: 1, name: "Nativa 360" })).toBeInTheDocument();
    expect(screen.getByText("Productos naturales y suplementos.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cómo llegar" })).toHaveAttribute("href", "#contacto");
  });

  it("Negative: without a description it shows only the name", () => {
    render(<Valley name="Nativa 360" description={null} />);

    expect(screen.queryByText("Productos naturales y suplementos.")).toBeNull();
  });

  it("sets up and cleans up the animation with the section element", async () => {
    const { animateValley } = await import("./animateValley");
    const revert = vi.fn();
    vi.mocked(animateValley).mockReturnValueOnce({ revert } as never);

    const { unmount } = render(<Valley name="Nativa 360" description={null} />);
    unmount();

    expect(animateValley).toHaveBeenCalledWith(expect.any(HTMLElement));
    expect(revert).toHaveBeenCalled();
  });

  it("the visuals are decorative for screen readers", () => {
    const { container } = render(<Valley name="Nativa 360" description={null} />);

    expect(container.querySelector(".valley__scene")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".valley__hills")).toHaveAttribute("aria-hidden", "true");
  });

  it("draws the capsules with a single SVG shape and their depth", () => {
    const { container } = render(<Valley name="Nativa 360" description={null} />);
    const capsules = container.querySelectorAll("[data-capsule]");

    expect(capsules).toHaveLength(CAPSULES.length);
    expect(container.querySelectorAll("symbol#capsule")).toHaveLength(1);
    capsules.forEach((capsule, i) => {
      expect(capsule.querySelector("use")).toHaveAttribute("href", "#capsule");
      expect(capsule).toHaveClass(`capsule--${CAPSULES[i]?.depth}`);
    });
  });

  it("shows the real product photo as decoration, without alt text", () => {
    const { container } = render(<Valley name="Nativa 360" description={null} />);
    const photo = container.querySelector(".jar__photo");

    expect(photo).toHaveAttribute("alt", "");
    expect(photo?.getAttribute("src")).toContain(encodeURIComponent(JAR_PHOTO));
  });

  it('Validation: a name longer than "Nativa" uses the smaller title', () => {
    render(<Valley name="Tienda Nativa 360" description={null} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("valley__name--long");
    cleanup();

    render(<Valley name="Nativa 360" description={null} />);
    expect(screen.getByRole("heading", { level: 1 })).not.toHaveClass("valley__name--long");
  });
});

describe("splitName", () => {
  it.each([
    ["Nativa 360", ["Nativa", "360"]],
    ["Tienda Nativa 360", ["Tienda Nativa", "360"]],
    ["  Nativa  ", ["Nativa", ""]],
  ])("%s", (name, expected) => {
    expect(splitName(name)).toEqual(expected);
  });
});

describe("Contact (HU-01)", () => {
  it("Positive: shows address, phone, opening hours and map", () => {
    render(<Contact business={BUSINESS} />);
    const section = screen.getByRole("region", { name: "Cómo llegar" });

    expect(within(section).getByText(BUSINESS.address ?? "")).toBeInTheDocument();
    expect(within(section).getByRole("link", { name: "2771-0000" })).toHaveAttribute(
      "href",
      "tel:+50627710000",
    );
    expect(within(section).getByText(BUSINESS.opening_hours ?? "")).toBeInTheDocument();
    expect(within(section).getByTitle(`Mapa: ${BUSINESS.address}`)).toHaveAttribute(
      "src",
      expect.stringContaining("https://www.google.com/maps?q="),
    );
  });

  it('Negative: without opening hours neither the line nor the "Horario" label appears', () => {
    render(<Contact business={{ ...BUSINESS, opening_hours: null }} />);

    expect(screen.queryByText(/Horario/)).toBeNull();
  });

  it("without an address it shows neither the address nor the map", () => {
    render(<Contact business={{ ...BUSINESS, address: null, phone: null }} />);

    expect(screen.queryByText("Dirección")).toBeNull();
    expect(screen.queryByText("Teléfono")).toBeNull();
    expect(screen.queryByTitle(/Mapa/)).toBeNull();
  });

  it("Error: with the fallback it shows address and phone, without technical messages", () => {
    render(<Contact business={fallbackBusiness("2771-0000")} />);

    expect(screen.getByText("50 m este de la Municipalidad de Pérez Zeledón")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "2771-0000" })).toBeInTheDocument();
    expect(screen.queryByText(/error|api|fetch/i)).toBeNull();
  });

  it("Validation: one column on phones and tablets, two side by side from lg", () => {
    render(<Contact business={BUSINESS} />);
    const grid = screen.getByRole("region", { name: "Cómo llegar" }).firstElementChild;

    expect(grid).toHaveClass("grid", "lg:grid-cols-2");
    expect(grid?.className).not.toMatch(/(^|\s)(sm|md):grid-cols/);
  });
});

describe("page and layout", () => {
  it("the page builds the introduction and the contact with the API information", async () => {
    const { getBusiness } = await import("../api");
    vi.mocked(getBusiness).mockResolvedValue(BUSINESS);
    const { default: Home, revalidate } = await import("@/app/page");

    render(await Home());

    expect(screen.getByRole("heading", { level: 1, name: "Nativa 360" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Cómo llegar" })).toBeInTheDocument();
    expect(revalidate).toBe(300);
  });

  it("the layout declares the Spanish language", async () => {
    const { default: RootLayout } = await import("@/app/layout");

    const html: unknown = RootLayout({ children: <p>hola</p>, params: Promise.resolve({}) });

    expect(isValidElement(html)).toBe(true);
    expect((html as ReactElement<{ lang: string }>).props.lang).toBe("es");
  });
});
