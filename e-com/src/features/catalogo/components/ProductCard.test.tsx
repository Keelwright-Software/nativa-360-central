import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { formatPrice } from "@/shared/lib/format-price";
import type { CatalogProduct } from "../catalog-api";
import { ProductCard } from "./ProductCard";

const PRODUCT: CatalogProduct = {
  product_id: 12,
  name: "Té de manzanilla",
  price: 12500,
  image_url: "https://example.com/manzanilla.webp",
  in_stock: true,
};

describe("ProductCard (HU-02)", () => {
  it("Positive: shows the image, name and price in colones", () => {
    render(<ProductCard product={PRODUCT} />);

    expect(screen.getByRole("img", { name: "Té de manzanilla" })).toHaveAttribute(
      "src",
      PRODUCT.image_url,
    );
    expect(screen.getByRole("heading", { name: "Té de manzanilla" })).toBeInTheDocument();
    expect(screen.getByText(/^₡12\s500$/)).toBeInTheDocument();
    expect(formatPrice(12500)).toMatch(/^₡12\s500$/);
  });

  it.each([
    { stock: "15 units", in_stock: true, label: "Disponible" },
    { stock: "0 units", in_stock: false, label: "Agotado" },
  ])("Availability: with $stock the card shows $label", ({ in_stock, label }) => {
    render(<ProductCard product={{ ...PRODUCT, in_stock }} />);

    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("shows the generic image when the product has no image or it fails to load", () => {
    const { rerender } = render(<ProductCard product={{ ...PRODUCT, image_url: null }} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("Nativa 360")).toBeInTheDocument();

    rerender(<ProductCard product={{ ...PRODUCT, product_id: 13 }} key="13" />);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("Nativa 360")).toBeInTheDocument();
  });

  it("dims the image of an out-of-stock product, also the generic one", () => {
    const { rerender } = render(<ProductCard product={{ ...PRODUCT, in_stock: false }} />);
    expect(screen.getByRole("img")).toHaveClass("opacity-50");

    rerender(<ProductCard product={{ ...PRODUCT, image_url: null, in_stock: false }} />);
    expect(screen.getByText("Nativa 360")).toHaveClass("opacity-50");

    rerender(<ProductCard product={{ ...PRODUCT, image_url: null, in_stock: true }} />);
    expect(screen.getByText("Nativa 360")).not.toHaveClass("opacity-50");
  });
});
