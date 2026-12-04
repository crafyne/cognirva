import type { Session } from "../types";

const day = Date.UTC(2026, 10, 25, 9, 0, 0);

export const initialSessions: Session[] = [
  {
    id: "ses-leave",
    title: "Leave policy for five days",
    createdAt: day,
    updatedAt: day + 95_000,
    messages: [
      {
        id: "msg-1",
        role: "user",
        content: "What is the leave policy for a five-day request?",
        status: "complete",
        createdAt: day,
        sources: [],
      },
      {
        id: "msg-2",
        role: "assistant",
        content:
          "A request of five working days or more needs ten business days of notice. A request of one to four days needs three business days of notice. The manager records the decision in the HR system, not in a private chat.\n\n- Submit the request at least ten business days before the start date.\n- Keep the approval in the HR system so it can be audited.\n- Up to five unused days can be carried into the first quarter of the next year.\n\nThe handbook and the leave policy agree on the notice window. [1][2]",
        status: "complete",
        createdAt: day + 12_000,
        sources: [
          {
            docId: "doc-handbook",
            page: 14,
            excerpt:
              "Leave requests of five working days or more must be submitted at least ten business days before the start date.",
          },
          {
            docId: "doc-leave",
            page: 3,
            excerpt:
              "Five-day requests need ten business days of notice. The manager records the decision in the HR system.",
          },
        ],
      },
    ],
  },
  {
    id: "ses-onboarding",
    title: "Onboarding checklist",
    createdAt: day - 86_400_000,
    updatedAt: day - 86_400_000 + 70_000,
    messages: [
      {
        id: "msg-3",
        role: "user",
        content: "Which documents cover onboarding?",
        status: "complete",
        createdAt: day - 86_400_000,
        sources: [],
      },
      {
        id: "msg-4",
        role: "assistant",
        content:
          "The Onboarding Guide is the primary source. It covers the week before day one, the first week, and the first month.\n\n- Accounts are created from the approved role template, not a shared password.\n- Production access waits for the required training record.\n- A named onboarding buddy records access gaps.\n\n[1]",
        status: "complete",
        createdAt: day - 86_400_000 + 9_000,
        sources: [
          {
            docId: "doc-onboarding",
            page: 5,
            excerpt:
              "The first week covers accounts, the team introduction, the safety briefing, and a named onboarding buddy.",
          },
        ],
      },
    ],
  },
];
