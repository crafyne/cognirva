import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SignalDeploymentPage } from "./SignalDeploymentPage";

describe("SignalDeploymentPage", () => {
  it("shows the four deployment stages and links to the full guide", () => {
    render(<SignalDeploymentPage />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Deploy in four bounded stages.");
    expect(screen.getByRole("heading", { name: "Four stages. One reviewable output." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open the deployment guide" })).toHaveAttribute(
      "href",
      "/docs/deployment",
    );
    expect(screen.getAllByRole("link", { name: "Request a pilot" }).every((link) => link.getAttribute("href") === "/pilot")).toBe(true);
  });
});
