import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DocumentLanguage } from "./DocumentLanguage";

describe("DocumentLanguage", () => {
  it("sets the document language", () => {
    render(<DocumentLanguage lang="en" />);
    expect(document.documentElement.lang).toBe("en");
  });
});
