import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SignalProductPage } from "./SignalProductPage";

describe("SignalProductPage", () => {
  it("explains the product layers and the pilot action", () => {
    render(<SignalProductPage />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("A system of record for the answer.");
    expect(screen.getByRole("heading", { name: "Seven layers. One access decision." })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Request a pilot" }).every((link) => link.getAttribute("href") === "/pilot")).toBe(true);
  });
});
