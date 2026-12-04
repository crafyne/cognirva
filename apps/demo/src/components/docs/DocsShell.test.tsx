import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DocsShell } from "./DocsShell";

vi.mock("next/navigation", () => ({
  usePathname: () => "/docs",
}));

describe("DocsShell", () => {
  it("lists every docs page and filters the navigation", async () => {
    const user = userEvent.setup();
    render(
      <DocsShell>
        <p>Article body</p>
      </DocsShell>,
    );

    const sidebar = screen.getByLabelText("Documentation sidebar");
    const nav = within(sidebar).getByRole("navigation", { name: "Documentation pages" });
    expect(within(nav).getAllByRole("link")).toHaveLength(16);
    expect(screen.getByText("On this page")).toBeInTheDocument();

    const search = within(sidebar).getByLabelText("Search documentation");
    await user.type(search, "Docker Compose");
    expect(within(nav).getAllByRole("link")).toHaveLength(1);
    expect(within(nav).getByRole("link", { name: /Docker Compose installation/ })).toBeVisible();

    await user.clear(search);
    await user.type(search, "zzzz");
    expect(within(nav).queryAllByRole("link")).toHaveLength(0);
    expect(screen.getAllByText("No page matches that search.").length).toBeGreaterThan(0);

    await user.clear(search);
    expect(within(nav).getAllByRole("link")).toHaveLength(16);
    expect(screen.getByText("Article body")).toBeVisible();
  });
});
