import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SignalSecurityPage } from "./SignalSecurityPage";

describe("SignalSecurityPage", () => {
  it("states the access boundary and the pilot limits", () => {
    render(<SignalSecurityPage />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Authorization before the answer exists.");
    expect(screen.getByRole("heading", { name: "Authorization is part of the request path." })).toBeInTheDocument();
    expect(screen.getByText(/No certification, independent penetration test, or production SLA is claimed/i)).toBeVisible();
    expect(screen.getAllByRole("link", { name: "Request a pilot" }).every((link) => link.getAttribute("href") === "/pilot")).toBe(true);
  });
});
