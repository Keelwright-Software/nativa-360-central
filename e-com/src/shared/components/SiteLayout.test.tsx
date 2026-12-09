import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SkipLink } from "./SkipLink";

describe("Site header, footer and skip link", () => {
  it("the header only has the brand, which goes back to the catalog", () => {
    render(<SiteHeader />);

    expect(screen.getByRole("link", { name: "Nativa 360, inicio de la tienda" })).toHaveAttribute(
      "href",
      "/",
    );
    // Search (HU-03), "Ingresar" (HU-24) and the cart (HU-05) are not there yet.
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.queryByRole("search")).not.toBeInTheDocument();
  });

  it("the footer links to the main site when it is configured", () => {
    render(<SiteFooter landingUrl="https://nativa360.test" />);

    expect(screen.getByRole("link", { name: "Ir al sitio principal" })).toHaveAttribute(
      "href",
      "https://nativa360.test",
    );
  });

  it("the footer hides the link when the main site is not configured", () => {
    render(<SiteFooter />);

    expect(screen.getByText("Nativa 360")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("the skip link jumps to the content", () => {
    render(<SkipLink />);

    expect(screen.getByRole("link", { name: "Saltar al contenido" })).toHaveAttribute(
      "href",
      "#contenido",
    );
  });
});
