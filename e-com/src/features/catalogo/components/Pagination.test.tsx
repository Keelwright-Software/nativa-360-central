import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Pagination, pageHref } from "./Pagination";

describe("Pagination", () => {
  it("links each page, the first one to the bare catalog address", () => {
    expect(pageHref(1)).toBe("/");
    expect(pageHref(3)).toBe("/?pagina=3");
  });

  it("shows one link per page and marks the current one", () => {
    render(<Pagination page={2} totalPages={3} />);

    const nav = screen.getByRole("navigation", { name: "Páginas" });
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(3);
    expect(within(nav).getByRole("link", { name: "Página 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(nav).getByRole("link", { name: "Página 1" })).not.toHaveAttribute("aria-current");
    expect(within(nav).getByRole("link", { name: "Página 3" })).toHaveAttribute(
      "href",
      "/?pagina=3",
    );
  });
});
