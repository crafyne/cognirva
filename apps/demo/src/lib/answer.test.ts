import { describe, expect, it } from "vitest";
import { documents } from "./data/documents";
import { buildAnswer } from "./answer";

describe("grounded answer", () => {
  it("cites the leave policy for an owner", () => {
    const answer = buildAnswer("what is the leave policy for five days", documents, "owner", "en");
    expect(answer.sources.length).toBeGreaterThanOrEqual(2);
    expect(answer.text).toContain("ten business days");
    expect(answer.text).toContain("[1]");
    expect(answer.text).toContain("[2]");
    expect(answer.sources.every((source) => source.page > 0)).toBe(true);
  });

  it("answers maintenance only when the role can read the SOP", () => {
    const owner = buildAnswer("line 2 maintenance steps", documents, "owner", "en");
    expect(owner.sources.some((source) => source.docId === "doc-sop-line2")).toBe(true);
    expect(owner.text).toContain("lockout tagout");

    const member = buildAnswer("line 2 maintenance steps", documents, "member", "en");
    expect(member.sources).toEqual([]);
    expect(member.text).toContain("could not find enough evidence");
  });

  it("abstains in the active locale when no source is available", () => {
    const answer = buildAnswer("line 2 maintenance steps", documents, "member", "id");
    expect(answer.sources).toEqual([]);
    expect(answer.text).toContain("tidak menemukan bukti");
  });

  it("never returns a citation index without a source", () => {
    const answer = buildAnswer("supplier quality inspection", documents, "owner", "en");
    expect(answer.sources.length).toBeGreaterThan(0);
    const citations = [...answer.text.matchAll(/\[(\d+)\]/g)].map((match) => Number(match[1]));
    expect(citations.length).toBeGreaterThan(0);
    for (const citation of citations) {
      expect(citation).toBeLessThanOrEqual(answer.sources.length);
      expect(citation).toBeGreaterThan(0);
    }
  });

  it("localizes the scaffold without translating document excerpts", () => {
    const id = buildAnswer("what is the leave policy", documents, "owner", "id");
    const zh = buildAnswer("what is the leave policy", documents, "owner", "zh-TW");
    expect(id.text).toContain("Pengajuan");
    expect(zh.text).toContain("請假");
    expect(id.sources[0].excerpt).toBe(zh.sources[0].excerpt);
  });
});
