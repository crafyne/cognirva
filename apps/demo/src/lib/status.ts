import type { MessageKey } from "./i18n";

export function statusKey(status: string): MessageKey {
  return `status.${status.replaceAll(" ", "_")}` as MessageKey;
}
