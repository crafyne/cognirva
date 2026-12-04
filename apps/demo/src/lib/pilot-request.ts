export const invitedPilotAppUrl = "https://cognirva.crafyne.com/";
export const pilotRequestPath = "/api/pilot-requests";
export const pilotConsentVersion = "2026-12-01";

export const fieldLimits = { name: 120, email: 254, company: 160, useCase: 2000 } as const;
const teamSizes = ["", "1-10", "11-50", "51-200", "201-1000", "1000+", "not-sure"];
const deploymentOptions = ["", "private-cloud", "on-premise", "air-gapped", "not-sure"];

export type PilotValues = Record<keyof typeof fieldLimits | "team" | "deployment", string> & { consent: boolean };
export type PilotField = keyof typeof fieldLimits | "consent";

export const pilotFieldNames = ["name", "email", "company", "useCase", "consent"] as const;
const textFields = ["name", "email", "company", "useCase", "team", "deployment"] as const;

export function validatePilotFields(values: PilotValues): PilotField[] {
  return pilotFieldNames.filter((field) => {
    if (field === "consent") return !values.consent;
    const value = values[field].trim();
    return !value || value.length > fieldLimits[field] ||
      (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
  });
}

export function parsePilotValues(input: unknown): PilotValues | undefined {
  if (!input || typeof input !== "object" || Array.isArray(input)) return;
  const fields = input as Record<string, unknown>;
  const values = { consent: fields.consent === true } as PilotValues;
  for (const field of textFields) {
    const value = fields[field];
    if (typeof value !== "string" || value.includes("\u0000")) return;
    values[field] = value.trim();
  }
  if (!teamSizes.includes(values.team) || !deploymentOptions.includes(values.deployment)) return;
  if (validatePilotFields(values).length) return;
  return values;
}
