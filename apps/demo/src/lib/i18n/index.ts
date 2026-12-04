import { en, type MessageKey } from "./en";
import { id } from "./id";
import { zhTW } from "./zh-TW";
import type { Locale } from "../types";

export const dictionaries: Record<Locale, Record<MessageKey, string>> = {
  en,
  id,
  "zh-TW": zhTW,
};

export type { MessageKey };
export { en };
