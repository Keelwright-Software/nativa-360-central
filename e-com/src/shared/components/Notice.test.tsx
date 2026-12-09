import { render, screen } from "@testing-library/react";
import Link from "next/link";
import { describe, expect, it } from "vitest";
import { Notice } from "./Notice";

describe("Notice", () => {
  it("shows the title, the text and the next step", () => {
    render(
      <Notice title="No hay más productos para mostrar" text="Esta página no existe.">
        <Link href="/">Volver</Link>
      </Notice>,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "No hay más productos para mostrar" }),
    ).toHaveClass("text-primary");
    expect(screen.getByText("Esta página no existe.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("announces errors with their color and an icon", () => {
    const { container } = render(
      <Notice role="alert" tone="error" title="No pudimos cargar los productos">
        <button type="button">Reintentar</button>
      </Notice>,
    );

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("No pudimos cargar los productos");
    expect(screen.getByRole("heading", { level: 2 })).toHaveClass("text-error");
    expect(container.querySelector("svg[aria-hidden='true']")).not.toBeNull();
    expect(alert.querySelector("p")).toBeNull();
  });
});
