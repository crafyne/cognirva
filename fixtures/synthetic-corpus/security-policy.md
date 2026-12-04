# Information Security Policy (Synthetic Fixture)

> SYNTHETIC TEST DATA. Cendana Robotics is fictional. This policy is not legal
> or compliance advice.

## Data classification

Cendana Robotics uses four classes:

1. Public — approved for release outside the company.
2. Internal — default for working documents.
3. Confidential — customer contracts, pricing, and unpublished financials.
4. Restricted — credentials, production keys, and personal identity documents.

Restricted data may only be stored in the managed secrets vault. It must never
appear in chat, tickets, source code, or documents.

## Access control

- All production access requires single sign-on and a hardware security key.
- Production roles are reviewed every quarter by the platform lead.
- Break-glass credentials are sealed, logged, and expire after four hours.
- Access is removed within one business day after an employee leaves.

## Incident response

- Severity 1 incidents are declared when customer data is exposed or the service
  is unavailable for more than 30 minutes.
- The on-call engineer opens an incident channel within 10 minutes.
- The security lead notifies affected customers within 72 hours of confirmation.
- A written post-incident review is due within 5 business days.

## Retention

- Application logs: 30 days.
- Audit logs: 400 days.
- Backup snapshots: 35 days.
- Chat transcripts: 180 days unless the customer sets a shorter period.

## Vendor review

New vendors that process confidential data need a security questionnaire, a
signed data processing agreement, and an annual review. Vendors with restricted
data need an on-site or remote audit before onboarding.
