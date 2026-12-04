import { describe, expect, it } from "vitest";
import { attachmentError, formatBytes, shouldSendOnEnter } from "./composer";

describe("composer keyboard behavior", () => {
  it("sends on Enter", () => {
    expect(shouldSendOnEnter("Enter", false, false)).toBe(true);
  });

  it("does not send on Shift+Enter", () => {
    expect(shouldSendOnEnter("Enter", true, false)).toBe(false);
  });

  it("does not send while an IME composition is active", () => {
    expect(shouldSendOnEnter("Enter", false, true)).toBe(false);
  });

  it("ignores other keys", () => {
    expect(shouldSendOnEnter("a", false, false)).toBe(false);
  });
});

describe("attachment validation", () => {
  it("accepts the documented formats", () => {
    for (const name of ["policy.pdf", "guide.DOCX", "notes.txt", "readme.md", "page.html", "data.csv"]) {
      expect(attachmentError(name, 1024)).toBeNull();
    }
  });

  it("rejects executable and unknown extensions", () => {
    expect(attachmentError("setup.exe", 1024)).toBe("unsupported");
    expect(attachmentError("archive.zip", 1024)).toBe("unsupported");
    expect(attachmentError("no-extension", 1024)).toBe("unsupported");
  });

  it("rejects files larger than 20 MB", () => {
    expect(attachmentError("large.pdf", 20 * 1024 * 1024 + 1)).toBe("too_large");
    expect(attachmentError("edge.pdf", 20 * 1024 * 1024)).toBeNull();
  });
});

describe("formatBytes", () => {
  it("formats bytes, kilobytes, and megabytes", () => {
    expect(formatBytes(12)).toBe("12 B");
    expect(formatBytes(2048)).toBe("2 KB");
    expect(formatBytes(1.5 * 1024 * 1024)).toBe("1.5 MB");
  });
});
