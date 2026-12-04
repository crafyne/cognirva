export const ACCEPTED_EXTENSIONS = ["pdf", "docx", "txt", "md", "html", "csv"] as const;

export const MAX_FILE_BYTES = 20 * 1024 * 1024;

export type AttachmentError = "unsupported" | "too_large" | null;

export function attachmentError(fileName: string, size: number): AttachmentError {
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (!ACCEPTED_EXTENSIONS.includes(extension as (typeof ACCEPTED_EXTENSIONS)[number])) return "unsupported";
  if (size > MAX_FILE_BYTES) return "too_large";
  return null;
}

export function shouldSendOnEnter(key: string, shiftKey: boolean, isComposing: boolean) {
  return key === "Enter" && !shiftKey && !isComposing;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
