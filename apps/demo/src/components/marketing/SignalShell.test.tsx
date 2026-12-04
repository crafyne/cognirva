import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SignalShell } from "./SignalShell";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("SignalShell", () => {
  it("renders the public navigation and footer links", () => {
    render(
      <SignalShell>
        <p>Content</p>
      </SignalShell>,
    );

    const header = screen.getByRole("banner");
    expect(within(header).getByRole("link", { name: /cognirva\./ })).toHaveAttribute("href", "/");
    expect(within(header).getByRole("link", { name: "Product" })).toHaveAttribute("href", "/product");
    expect(within(header).getByRole("link", { name: "Security" })).toHaveAttribute("href", "/security");
    expect(within(header).getByRole("link", { name: "Deployment" })).toHaveAttribute("href", "/deployment");
    expect(within(header).getByRole("link", { name: "Docs" })).toHaveAttribute("href", "/docs");
    expect(within(header).getByRole("link", { name: "Request a pilot" })).toHaveAttribute("href", "/pilot");
    expect(within(header).getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
    expect(within(footer).getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
  });
});
