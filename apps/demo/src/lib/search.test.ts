import { describe, expect, it } from "vitest";
import { documents } from "./data/documents";
import { searchDocuments, visibleDocuments } from "./search";

describe("authorized search", () => {
  it("never returns a restricted document to a member", () => {
    const hits = searchDocuments("maintenance line 2", documents, "member");
    expect(hits.some((hit) => hit.doc.id === "doc-sop-line2")).toBe(false);
    expect(hits.some((hit) => hit.doc.id === "doc-safety")).toBe(false);
    expect(hits.some((hit) => hit.doc.id === "doc-payroll")).toBe(false);
  });

  it("returns the restricted SOP to an owner", () => {
    const hits = searchDocuments("maintenance line 2", documents, "owner");
    expect(hits.some((hit) => hit.doc.id === "doc-sop-line2")).toBe(true);
  });

  it("ignores documents that are still indexing", () => {
    const hits = searchDocuments("payroll", documents, "owner");
    expect(hits.some((hit) => hit.doc.id === "doc-payroll")).toBe(false);
  });

  it("applies source and collection filters after authorization", () => {
    const hits = searchDocuments("", documents, "owner", { collection: "Manufacturing" });
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((hit) => hit.doc.collection === "Manufacturing")).toBe(true);
    expect(hits.every((hit) => hit.doc.status === "ready")).toBe(true);
  });

  it("sorts by score and recency", () => {
    const hits = searchDocuments("leave policy", documents, "owner");
    expect(hits.length).toBeGreaterThan(1);
    expect(hits[0].score).toBeGreaterThanOrEqual(hits[1].score);
  });

  it("returns an empty list for an unmatched term", () => {
    expect(searchDocuments("zzzz-no-match", documents, "owner")).toEqual([]);
  });

  it("counts only documents the role may read", () => {
    expect(visibleDocuments("member", documents).length).toBeLessThan(
      visibleDocuments("owner", documents).length,
    );
  });
});
