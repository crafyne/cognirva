import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SignalHomePage } from "./SignalHomePage";

describe("SignalHomePage", () => {
  it("presents the trace-led home page and its primary actions", () => {
    render(<SignalHomePage publicDemoReady={false} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Every answer has a trace.");
    expect(screen.getByText("Synthetic preview")).toBeVisible();
    expect(screen.getByRole("link", { name: "Read the deployment guide" })).toHaveAttribute(
      "href",
      "/docs/deployment",
    );
    expect(screen.getAllByRole("link", { name: "Request a pilot" })[0]).toHaveAttribute("href", "/pilot");
    expect(screen.getByRole("link", { name: "Open Cognirva" })).toHaveAttribute("href", "https://cognirva.crafyne.com/");
    expect(screen.getByRole("heading", { name: "Seven layers. One access decision." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Trace the pilot before you scale it." })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Try Cognirva" })).not.toBeInTheDocument();
  });

  it("links to the dedicated demo when the public origin is ready", () => {
    render(<SignalHomePage publicDemoReady />);
    expect(screen.getByRole("link", { name: "Try Cognirva" })).toHaveAttribute("href", "https://try-cognirva.crafyne.com/");
    expect(screen.getAllByRole("link", { name: "Request a pilot" })[0]).toHaveAttribute("href", "/pilot");
  });
});
