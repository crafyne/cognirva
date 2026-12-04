import type { EvaluationRun, UsageRecord } from "../types";

function buildUsage(): UsageRecord[] {
  const records: UsageRecord[] = [];
  const end = Date.UTC(2026, 10, 26);
  for (let offset = 89; offset >= 0; offset -= 1) {
    const date = new Date(end - offset * 86_400_000);
    const day = date.getUTCDay();
    const weekend = day === 0 || day === 6;
    const trend = Math.floor((89 - offset) / 12);
    const sessions = weekend ? 3 + (offset % 3) : 16 + trend + ((offset * 7) % 6);
    const messages = sessions * 3 + ((offset * 5) % 11);
    const citations = Math.round(messages * 1.34);
    const tokens = messages * 780 + ((offset * 137) % 900);
    const costMinor = Math.round(tokens * 0.09);
    records.push({
      date: date.toISOString().slice(0, 10),
      sessions,
      messages,
      citations,
      tokens,
      costMinor,
    });
  }
  return records;
}

export const usageRecords = buildUsage();

export const evaluationRuns: EvaluationRun[] = [
  {
    id: "eval-baseline",
    label: "Baseline",
    citationAccuracy: 0.91,
    groundedness: 0.87,
    recallAt10: 0.89,
    noAnswerAccuracy: 0.93,
    role: "authorized",
    at: "2026-11-10",
  },
  {
    id: "eval-parser",
    label: "Parser update",
    citationAccuracy: 0.94,
    groundedness: 0.9,
    recallAt10: 0.92,
    noAnswerAccuracy: 0.95,
    role: "authorized",
    at: "2026-11-17",
  },
  {
    id: "eval-rerank",
    label: "Rerank update",
    citationAccuracy: 0.96,
    groundedness: 0.93,
    recallAt10: 0.94,
    noAnswerAccuracy: 0.96,
    role: "authorized",
    at: "2026-11-24",
  },
  {
    id: "eval-unauthorized",
    label: "Unauthorized retrieval",
    citationAccuracy: 1,
    groundedness: 1,
    recallAt10: 1,
    noAnswerAccuracy: 1,
    role: "unauthorized",
    at: "2026-11-24",
  },
];
