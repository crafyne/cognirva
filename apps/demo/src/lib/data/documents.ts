import type { KnowledgeDocument } from "../types";

export const documents: KnowledgeDocument[] = [
  {
    id: "doc-handbook",
    title: "Employee Handbook",
    collection: "Company policies",
    sourceType: "Upload",
    owner: "Demo People team",
    classification: "internal",
    visibility: "organization",
    status: "ready",
    updatedAt: "2026-11-18T09:30:00Z",
    pages: 42,
    version: 6,
    sizeLabel: "2.4 MB",
    mime: "application/pdf",
    excerpt:
      "Leave requests of five working days or more must be submitted at least ten business days before the start date.",
    sections: [
      {
        heading: "Working hours",
        paragraphs: [
          "Standard working hours are 09:00 to 17:00 local time, Monday to Friday. Teams may agree on a different schedule with their manager as long as coverage and rest periods are respected.",
          "This document is part of the synthetic demo corpus. It is not a real company policy.",
        ],
      },
      {
        heading: "Leave and absence",
        paragraphs: [
          "Annual leave is 18 working days per calendar year, pro-rated for joiners and leavers. A request of five working days or more must be submitted at least ten business days before the start date.",
          "Requests of one to four days need three business days of notice. The manager approves or rejects the request in the HR system. Approval must not depend on a private chat message.",
          "Unused leave may be carried into the next year up to five days, and must be used before the end of the first quarter.",
        ],
      },
      {
        heading: "Remote work",
        paragraphs: [
          "Remote work is allowed for roles that can perform their duties outside the office. The manager and the team agree on the weekly pattern. Client data rules do not change when working remotely.",
        ],
      },
    ],
    aclGroups: [],
    language: "en",
    demo: true,
  },
  {
    id: "doc-leave",
    title: "Leave Policy",
    collection: "Company policies",
    sourceType: "Confluence",
    owner: "Demo People team",
    classification: "internal",
    visibility: "organization",
    status: "ready",
    updatedAt: "2026-11-20T14:10:00Z",
    pages: 8,
    version: 3,
    sizeLabel: "420 KB",
    mime: "text/html",
    excerpt:
      "Five-day requests need ten business days of notice. The manager records the decision in the HR system.",
    sections: [
      {
        heading: "Request windows",
        paragraphs: [
          "A request of five working days or more needs ten business days of notice. A request of one to four days needs three business days of notice.",
          "Emergency leave follows the same approval path but the notice window may be waived by the manager. The reason is recorded without unnecessary medical detail.",
        ],
      },
      {
        heading: "Carry-over and expiry",
        paragraphs: [
          "A maximum of five unused days may be carried into the next calendar year. Carried days expire at the end of the first quarter.",
          "The HR system shows the current balance. A spreadsheet copy is not authoritative.",
        ],
      },
      {
        heading: "Sick leave",
        paragraphs: [
          "Sick leave of two or more consecutive days requires a medical certificate. The certificate is stored with restricted access and is not sent to the general assistant.",
        ],
      },
    ],
    aclGroups: [],
    language: "en",
    demo: true,
  },
  {
    id: "doc-onboarding",
    title: "Onboarding Guide",
    collection: "Company policies",
    sourceType: "Google Drive",
    owner: "Demo People team",
    classification: "internal",
    visibility: "organization",
    status: "ready",
    updatedAt: "2026-11-12T08:00:00Z",
    pages: 24,
    version: 4,
    sizeLabel: "1.1 MB",
    mime: "application/pdf",
    excerpt:
      "The first week covers accounts, the team introduction, the safety briefing, and a named onboarding buddy.",
    sections: [
      {
        heading: "Before day one",
        paragraphs: [
          "The hiring manager confirms the start date, the equipment request, and the named onboarding buddy. Accounts are created from the approved role template, not from a shared password.",
        ],
      },
      {
        heading: "First week",
        paragraphs: [
          "Day one covers identity verification, the security briefing, and the team introduction. Day two covers the role-specific tools. The first week ends with a short check-in with the manager.",
          "Production access is granted only after the required training is recorded. Read-only access may be granted earlier when the role requires it.",
        ],
      },
      {
        heading: "First month",
        paragraphs: [
          "The new joiner completes the policy acknowledgement, meets each direct stakeholder, and delivers one small documented task. The buddy records any access gaps in the onboarding ticket.",
        ],
      },
    ],
    aclGroups: [],
    language: "en",
    demo: true,
  },
  {
    id: "doc-it",
    title: "IT Troubleshooting Guide",
    collection: "IT operations",
    sourceType: "SharePoint",
    owner: "Demo IT team",
    classification: "internal",
    visibility: "organization",
    status: "ready",
    updatedAt: "2026-11-22T11:45:00Z",
    pages: 31,
    version: 9,
    sizeLabel: "780 KB",
    mime: "application/pdf",
    excerpt:
      "For VPN failures, check the client version, the device certificate, and the service status page before opening a ticket.",
    sections: [
      {
        heading: "VPN connection failures",
        paragraphs: [
          "Check the client version, the device certificate, and the service status page. Restart the client once. If the certificate is expired, open a ticket with the device asset tag.",
          "Do not ask the user to share a password or a one-time code. Support never needs either.",
        ],
      },
      {
        heading: "Password and account lockout",
        paragraphs: [
          "Use the self-service reset flow. If the account is locked, the service desk verifies identity through the approved callback process before unlocking it.",
        ],
      },
      {
        heading: "Printer and shared drive",
        paragraphs: [
          "Confirm the user is on the corporate network or the approved VPN profile. Remove and re-add the printer queue. For shared drives, check group membership before remapping.",
        ],
      },
    ],
    aclGroups: [],
    language: "en",
    demo: true,
  },
  {
    id: "doc-supplier",
    title: "Supplier Quality Manual",
    collection: "Manufacturing",
    sourceType: "Upload",
    owner: "Demo Quality team",
    classification: "internal",
    visibility: "organization",
    status: "ready",
    updatedAt: "2026-11-08T16:20:00Z",
    pages: 57,
    version: 2,
    sizeLabel: "3.6 MB",
    mime: "application/pdf",
    excerpt:
      "Incoming inspection uses the approved sampling plan. A failed lot is quarantined and a corrective action request is opened.",
    sections: [
      {
        heading: "Incoming inspection",
        paragraphs: [
          "Incoming inspection follows the approved sampling plan for the part family. The inspector records the lot, the sample size, and the result in the quality system.",
        ],
      },
      {
        heading: "Nonconforming material",
        paragraphs: [
          "A failed lot is quarantined in the marked area. The quality engineer opens a corrective action request and notifies the supplier through the approved channel.",
        ],
      },
      {
        heading: "Supplier scorecard",
        paragraphs: [
          "The scorecard covers lot acceptance, on-time delivery, and open corrective actions. A supplier with two consecutive failed lots enters the escalation process.",
        ],
      },
    ],
    aclGroups: [],
    language: "en",
    demo: true,
  },
  {
    id: "doc-sop-line2",
    title: "Line 2 Maintenance SOP",
    collection: "Manufacturing",
    sourceType: "Upload",
    owner: "Demo Maintenance team",
    classification: "confidential",
    visibility: "restricted",
    status: "ready",
    updatedAt: "2026-11-24T07:25:00Z",
    pages: 18,
    version: 5,
    sizeLabel: "1.8 MB",
    mime: "application/pdf",
    excerpt:
      "Before any Line 2 intervention, apply lockout tagout, verify zero energy, and wear the rated PPE.",
    sections: [
      {
        heading: "Safety prerequisites",
        paragraphs: [
          "Before any intervention, apply lockout tagout at the main isolator, verify zero energy, and wear the rated PPE. Two people confirm the isolation. A safety answer must be validated by the shift supervisor before work starts.",
          "This document is synthetic and must not be used as a real maintenance procedure.",
        ],
      },
      {
        heading: "Weekly inspection",
        paragraphs: [
          "Inspect the guard interlocks, the emergency stop, the lubrication level, and the sensor alignment. Record the result in the maintenance log. A failed interlock stops the line.",
          "The inspection takes about 25 minutes and does not require opening the guarded area.",
        ],
      },
      {
        heading: "Bearing replacement",
        paragraphs: [
          "Use the approved puller and the rated torque from the equipment card. Do not heat the bearing beyond the manufacturer limit. After replacement, run the line empty for one cycle and record vibration.",
        ],
      },
    ],
    aclGroups: ["maintenance", "engineering"],
    language: "en",
    demo: true,
  },
  {
    id: "doc-safety",
    title: "Safety Checklist",
    collection: "Manufacturing",
    sourceType: "Upload",
    owner: "Demo Safety team",
    classification: "restricted",
    visibility: "restricted",
    status: "ready",
    updatedAt: "2026-11-21T06:50:00Z",
    pages: 6,
    version: 2,
    sizeLabel: "340 KB",
    mime: "application/pdf",
    excerpt:
      "Daily checks cover guards, emergency stops, eye wash stations, and the walkway clearance.",
    sections: [
      {
        heading: "Daily checks",
        paragraphs: [
          "Check the guards, emergency stops, eye wash stations, and walkway clearance. A missing guard stops the line until the maintenance supervisor clears it.",
        ],
      },
      {
        heading: "Incident reporting",
        paragraphs: [
          "Report every near miss in the safety system within the shift. Do not include medical details in the general knowledge assistant. Use the restricted incident channel.",
        ],
      },
    ],
    aclGroups: ["maintenance", "safety"],
    language: "en",
    demo: true,
  },
  {
    id: "doc-security",
    title: "Information Security Policy",
    collection: "Company policies",
    sourceType: "SharePoint",
    owner: "Demo Security team",
    classification: "confidential",
    visibility: "restricted",
    status: "ready",
    updatedAt: "2026-11-19T10:05:00Z",
    pages: 36,
    version: 7,
    sizeLabel: "1.2 MB",
    mime: "application/pdf",
    excerpt:
      "Confidential data may only be processed by approved services in the approved region. Suspected exposure is reported within one hour.",
    sections: [
      {
        heading: "Data classification",
        paragraphs: [
          "Data is classified as public, internal, confidential, or restricted. The classification determines the approved model route, storage location, and retention period.",
        ],
      },
      {
        heading: "Incident reporting",
        paragraphs: [
          "Report suspected exposure within one hour to the security contact. Do not forward the affected content. Preserve the authorized logs and wait for containment instructions.",
        ],
      },
      {
        heading: "Device and access",
        paragraphs: [
          "Use the managed device and the approved identity provider. Multi-factor authentication is required for administrative access. Shared accounts are not allowed.",
        ],
      },
    ],
    aclGroups: ["security", "leadership"],
    language: "en",
    demo: true,
  },
  {
    id: "doc-annual",
    title: "Annual Report 2025",
    collection: "Finance",
    sourceType: "Upload",
    owner: "Demo Finance team",
    classification: "confidential",
    visibility: "restricted",
    status: "ready",
    updatedAt: "2026-11-06T13:00:00Z",
    pages: 88,
    version: 1,
    sizeLabel: "6.2 MB",
    mime: "application/pdf",
    excerpt:
      "The report covers revenue, margin, regional performance, and the auditor statement. Figures are omitted from this synthetic demo.",
    sections: [
      {
        heading: "Business review",
        paragraphs: [
          "The report covers revenue, margin, regional performance, and the auditor statement. Figures are omitted from this synthetic demo because they are not real data.",
        ],
      },
      {
        heading: "Risk factors",
        paragraphs: [
          "The risk section covers supply concentration, foreign exchange, and information security. The board reviews the register every quarter.",
        ],
      },
    ],
    aclGroups: ["finance", "leadership"],
    language: "en",
    demo: true,
  },
  {
    id: "doc-payroll",
    title: "Payroll Calendar",
    collection: "HR restricted",
    sourceType: "Upload",
    owner: "Demo Payroll team",
    classification: "restricted",
    visibility: "restricted",
    status: "indexing",
    updatedAt: "2026-11-25T15:30:00Z",
    pages: 4,
    version: 2,
    sizeLabel: "180 KB",
    mime: "application/pdf",
    excerpt: "The monthly cut-off and the approval window for payroll changes.",
    sections: [
      {
        heading: "Cut-off",
        paragraphs: [
          "Payroll changes are submitted before the monthly cut-off. Late changes move to the next cycle unless the payroll lead approves an exception.",
        ],
      },
      {
        heading: "Approval",
        paragraphs: [
          "The payroll lead and the finance controller approve the run. Salary details are never placed in the general knowledge corpus.",
        ],
      },
    ],
    aclGroups: ["hr", "finance"],
    language: "en",
    demo: true,
  },
];

export const collections = Array.from(new Set(documents.map((doc) => doc.collection)));

export function getDocument(id: string) {
  return documents.find((doc) => doc.id === id);
}
