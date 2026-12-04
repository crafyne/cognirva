"use client";

import { useEffect, useRef, useState } from "react";

import {
  fieldLimits,
  invitedPilotAppUrl,
  pilotRequestPath,
  validatePilotFields,
  type PilotField,
  type PilotValues,
} from "../../lib/pilot-request";

const initial: PilotValues = {
  name: "",
  email: "",
  company: "",
  team: "",
  useCase: "",
  deployment: "",
  consent: false,
};

const errorCopy: Record<PilotField, string> = {
  name: "Enter your name.",
  email: "Enter a valid work email.",
  company: "Enter your company.",
  useCase: "Describe the use case you want to evaluate.",
  consent: "Agree to be contacted about this request.",
};

export function PilotRequestPage() {
  const [values, setValues] = useState<PilotValues>(initial);
  const [errors, setErrors] = useState<Partial<Record<PilotField, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string>();
  const [submitError, setSubmitError] = useState<string>();
  const attempt = useRef<string | undefined>(undefined);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const companyRef = useRef<HTMLInputElement>(null);
  const useCaseRef = useRef<HTMLTextAreaElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  const refs: Record<PilotField, React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>> = {
    name: nameRef,
    email: emailRef,
    company: companyRef,
    useCase: useCaseRef,
    consent: consentRef,
  };

  useEffect(() => {
    if (reference) successRef.current?.focus();
  }, [reference]);

  function update<K extends keyof PilotValues>(key: K, value: PilotValues[K]) {
    if (values[key] === value) return;
    attempt.current = undefined;
    setSubmitError(undefined);
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key as PilotField];
      return next;
    });
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setSubmitError(undefined);
    const invalid = validatePilotFields(values);
    setErrors(Object.fromEntries(invalid.map((field) => [field, errorCopy[field]])));
    if (invalid.length) {
      refs[invalid[0]].current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const requestId = attempt.current ??= crypto.randomUUID();
      const response = await fetch(pilotRequestPath, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": requestId },
        body: JSON.stringify(values),
        signal: AbortSignal.timeout(25_000),
      });
      if (response.status === 429) {
        setSubmitError("Too many requests. Wait a minute, then try again.");
        return;
      }
      if (response.status === 409) {
        setSubmitError("This request could not be confirmed. Keep your reference and contact Crafyne before submitting again: " + requestId);
        return;
      }
      const result = response.status === 201 ? await response.json() as { reference?: string } : undefined;
      if (result?.reference !== requestId) throw new Error("Pilot request was not confirmed");
      setReference(requestId);
    } catch {
      setSubmitError("We could not confirm your request. Your details are still here. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const summary = Object.values(errors);

  return (
    <div className="sig-wrap sig-pilot-shell">
      <div className="sig-pilot-main">
        <p className="sig-eyebrow">Cognirva pilot / scoped evaluation</p>
        <h1 className="sig-page-title">Request a pilot.</h1>
        <p className="sig-lede">
          Tell us the use case, the document set, and who needs access. We will scope a short evaluation with synthetic
          or approved sample data, then agree on the evidence a successful pilot must produce.
        </p>
        <p className="sig-fine">
          Already invited? <a className="sig-pilot-link" href={invitedPilotAppUrl}>Open Cognirva</a>.
        </p>

        {reference ? (
          <div className="sig-form-success" role="status" aria-live="polite">
            <h2 ref={successRef} tabIndex={-1}>
              Pilot request received.
            </h2>
            <p>Your reference is <strong>{reference}</strong>. Crafyne will review your request.</p>
            <div className="sig-form-actions">
              <a className="sig-button sig-button-primary" href="/docs/deployment">
                Read the deployment guide
              </a>
            </div>
          </div>
        ) : (
          <form className="sig-form" noValidate onSubmit={submit} aria-busy={submitting}>
            <div
              className="sig-form-error"
              role="alert"
              tabIndex={-1}
              hidden={summary.length === 0}
            >
              <strong>Check the highlighted fields.</strong>
              {summary.length ? (
                <ul>
                  {summary.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              ) : null}
            </div>

            {submitError && <p className="sig-form-error" role="alert">{submitError}</p>}
            <fieldset className="sig-form-grid" disabled={submitting}>
              <div className="sig-field">
                <label htmlFor="pilot-name">Name</label>
                <input
                  ref={nameRef}
                  id="pilot-name"
                  className="sig-input"
                  type="text"
                  autoComplete="name"
                  maxLength={fieldLimits.name}
                  value={values.name}
                  aria-invalid={errors.name ? "true" : undefined}
                  aria-describedby={errors.name ? "pilot-name-error" : undefined}
                  onChange={(event) => update("name", event.target.value)}
                />
                {errors.name ? <p className="sig-field-error" id="pilot-name-error">{errors.name}</p> : null}
              </div>

              <div className="sig-field">
                <label htmlFor="pilot-email">Work email</label>
                <input
                  ref={emailRef}
                  id="pilot-email"
                  className="sig-input"
                  type="email"
                  autoComplete="email"
                  maxLength={fieldLimits.email}
                  value={values.email}
                  aria-invalid={errors.email ? "true" : undefined}
                  aria-describedby={errors.email ? "pilot-email-error" : undefined}
                  onChange={(event) => update("email", event.target.value)}
                />
                {errors.email ? <p className="sig-field-error" id="pilot-email-error">{errors.email}</p> : null}
              </div>

              <div className="sig-field">
                <label htmlFor="pilot-company">Company</label>
                <input
                  ref={companyRef}
                  id="pilot-company"
                  className="sig-input"
                  type="text"
                  autoComplete="organization"
                  maxLength={fieldLimits.company}
                  value={values.company}
                  aria-invalid={errors.company ? "true" : undefined}
                  aria-describedby={errors.company ? "pilot-company-error" : undefined}
                  onChange={(event) => update("company", event.target.value)}
                />
                {errors.company ? <p className="sig-field-error" id="pilot-company-error">{errors.company}</p> : null}
              </div>

              <div className="sig-field">
                <label htmlFor="pilot-team">Team size</label>
                <select
                  id="pilot-team"
                  className="sig-select"
                  value={values.team}
                  onChange={(event) => update("team", event.target.value)}
                >
                  <option value="">Select a range</option>
                  <option value="1-10">1 to 10</option>
                  <option value="11-50">11 to 50</option>
                  <option value="51-200">51 to 200</option>
                  <option value="201-1000">201 to 1,000</option>
                  <option value="1000+">More than 1,000</option>
                  <option value="not-sure">Not sure</option>
                </select>
              </div>

              <div className="sig-field sig-field-full">
                <label htmlFor="pilot-use-case">What should Cognirva answer?</label>
                <textarea
                  ref={useCaseRef}
                  id="pilot-use-case"
                  className="sig-textarea"
                  rows={5}
                  maxLength={fieldLimits.useCase}
                  value={values.useCase}
                  placeholder="For example: maintenance SOP search for two plants, with 40 technicians and an approved HR policy set."
                  aria-invalid={errors.useCase ? "true" : undefined}
                  aria-describedby={errors.useCase ? "pilot-use-case-error" : "pilot-use-case-hint"}
                  onChange={(event) => update("useCase", event.target.value)}
                />
                <p className="sig-hint" id="pilot-use-case-hint">
                  Describe the documents, users, and access needed. Leave out passwords and confidential information.
                </p>
                {errors.useCase ? <p className="sig-field-error" id="pilot-use-case-error">{errors.useCase}</p> : null}
              </div>

              <div className="sig-field sig-field-full">
                <label htmlFor="pilot-deployment">Deployment preference</label>
                <select
                  id="pilot-deployment"
                  className="sig-select"
                  value={values.deployment}
                  onChange={(event) => update("deployment", event.target.value)}
                >
                  <option value="">Select an option</option>
                  <option value="private-cloud">Private cloud</option>
                  <option value="on-premise">On-premise</option>
                  <option value="air-gapped">Air-gapped evaluation</option>
                  <option value="not-sure">Not sure yet</option>
                </select>
              </div>

              <div className="sig-field sig-field-full">
                <label className="sig-checkbox-row" htmlFor="pilot-consent">
                  <input
                    ref={consentRef}
                    id="pilot-consent"
                    type="checkbox"
                    checked={values.consent}
                    aria-invalid={errors.consent ? "true" : undefined}
                    aria-describedby={errors.consent ? "pilot-consent-error" : undefined}
                    onChange={(event) => update("consent", event.target.checked)}
                  />
                  <span>I agree that Crafyne may store these details and contact me about this pilot request.</span>
                </label>
                {errors.consent ? <p className="sig-field-error" id="pilot-consent-error">{errors.consent}</p> : null}
              </div>
            </fieldset>

            <div className="sig-form-actions">
              <button className="sig-button sig-button-primary" type="submit" disabled={submitting}>
                {submitting ? "Sending request…" : "Request a pilot"}
              </button>
              <a className="sig-fine sig-pilot-link" href="/privacy">Privacy notice</a>
            </div>
          </form>
        )}
      </div>

      <aside className="sig-pilot-aside">
        <p className="sig-eyebrow">What happens next</p>
        <h2>How Crafyne reviews requests</h2>
        <ol>
          <li>
            <span>01</span>
            <div>We review the use case and the corpus owner.</div>
          </li>
          <li>
            <span>02</span>
            <div>We scope a short evaluation with synthetic or approved data.</div>
          </li>
          <li>
            <span>03</span>
            <div>We agree on access tests, success measures, and the exit plan.</div>
          </li>
        </ol>
      </aside>
    </div>
  );
}
