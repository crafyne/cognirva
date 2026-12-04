# Rimba Platform 3.2 — Product Guide (Synthetic Fixture)

> SYNTHETIC TEST DATA. Rimba is a fictional product from the fictional company
> Cendana Robotics.

## What Rimba does

Rimba coordinates fleets of warehouse robots. It plans routes, assigns tasks,
and reports throughput. Version 3.2 was released on 12 February 2026.

## Deployment options

- Cloud: shared control plane in Singapore and Jakarta.
- Private cloud: single-tenant control plane in the customer's cloud account.
- On-premises: Helm chart for Kubernetes 1.29 or newer.

## Limits

| Resource | Standard | Enterprise |
|---|---|---|
| Robots per site | 120 | 800 |
| Sites per tenant | 5 | 40 |
| Task events per day | 2,000,000 | 20,000,000 |
| Audit log retention | 90 days | 400 days |

## Supported robot protocols

Rimba 3.2 supports VDA 5050 over MQTT, MiR REST, and a generic HTTP adapter.
The generic adapter needs a heartbeat every 15 seconds and a task acknowledgement
within 5 seconds.

## Known limitations

- Route replanning is single-threaded per site.
- The on-premises chart does not support IPv6-only clusters.
- Offline mode buffers at most 10 minutes of task events.
- The dashboard shows throughput in 5-minute buckets, not per second.

## Support

Standard support answers severity 1 issues in 1 hour, 24 hours a day.
Severity 2 issues are answered within 8 business hours.
