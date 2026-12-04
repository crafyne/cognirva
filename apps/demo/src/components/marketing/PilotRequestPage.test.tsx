import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PilotRequestPage } from "./PilotRequestPage";

const submit = () => screen.getByRole("button", { name: "Request a pilot" });

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Name"), "Pilot User");
  await user.type(screen.getByLabelText("Work email"), "pilot@example.com");
  await user.type(screen.getByLabelText("Company"), "Example Company");
  await user.type(screen.getByLabelText("What should Cognirva answer?"), "Find an approved maintenance SOP.");
  await user.click(screen.getByLabelText(/I agree that Crafyne may store these details/i));
}

afterEach(() => vi.unstubAllGlobals());

describe("PilotRequestPage", () => {
  it("validates fields and confirms a request only after the server acknowledges it", async () => {
    const send = vi.fn(async (_url: string, options: RequestInit) => Response.json({
      reference: new Headers(options.headers).get("Idempotency-Key"),
    }, { status: 201 }));
    vi.stubGlobal("fetch", send);
    const user = userEvent.setup();
    render(<PilotRequestPage />);

    expect(screen.getByRole("link", { name: "Open Cognirva" })).toHaveAttribute("href", "https://cognirva.crafyne.com/");
    await user.click(submit());
    expect(screen.getByRole("alert")).toHaveTextContent("Check the highlighted fields.");
    expect(document.querySelectorAll("[aria-invalid='true']")).toHaveLength(5);
    expect(screen.getByLabelText("Name")).toHaveFocus();
    expect(send).not.toHaveBeenCalled();

    await fillForm(user);
    await user.click(submit());
    const heading = await screen.findByRole("heading", { name: "Pilot request received." });
    expect(heading).toHaveFocus();
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0]).toBe("/api/pilot-requests");
    expect(JSON.parse(send.mock.calls[0][1].body as string)).toMatchObject({ email: "pilot@example.com", consent: true });
  });

  it("retains inputs and retries with the same reference after a failure", async () => {
    const send = vi.fn<(url: string, options: RequestInit) => Promise<Response>>()
      .mockResolvedValue(new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", send);
    const user = userEvent.setup();
    render(<PilotRequestPage />);
    await fillForm(user);
    await user.click(submit());
    expect(await screen.findByRole("alert")).toHaveTextContent("We could not confirm your request.");
    expect(screen.getByLabelText("Work email")).toHaveValue("pilot@example.com");
    await user.click(submit());
    expect(send).toHaveBeenCalledTimes(2);
    expect(new Headers(send.mock.calls[1][1].headers).get("Idempotency-Key"))
      .toBe(new Headers(send.mock.calls[0][1].headers).get("Idempotency-Key"));
  });
});
