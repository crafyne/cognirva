# COGNIRVA — Master Project Blueprint

> **Knowledge transformed into intelligence.**  
> Enterprise Knowledge, RAG, AI Agents & Intelligent Automation Platform.  
> A product by Crafyne.

| Metadata | Nilai |
|---|---|
| Dokumen | Master specification / PRD / System design / Implementation guide |
| Versi dokumen | 1.1 — consolidated |
| Tanggal | 26 November 2026 |
| Brand | Cognirva |
| Parent company | Crafyne |
| Status | Approved design direction; pre-implementation |
| Foundation | Onyx FOSS (kandidat baseline, wajib dipin dan diaudit) |
| Design system | **Frosted Intelligence UI** |
| Bahasa dokumen | Indonesia, technical identifiers in English |
| Target produk awal | Dedicated private AI knowledge assistant untuk B2B |

## 0. Cara menggunakan dokumen

Dokumen ini menyatukan blueprint Cognirva sebelumnya dan keputusan desain terbaru. Bagian UI lama yang memakai dashboard enterprise solid dan indigo dominan **digantikan** oleh Frosted Intelligence UI. Semua keputusan arsitektur, bisnis, keamanan, roadmap, dan resource tetap dibawa ke rancangan ini dengan penajaman ruang lingkup.

- **P0**: gate peluncuran awal. Fitur yang diperlukan untuk keamanan klien selalu P0 walaupun secara roadmap tercatat P1.
- **P1**: produk lanjutan setelah fondasi stabil; dapat ditarik ke P0 sesuai kontrak.
- **P2**: ekspansi ekosistem, bukan dependency peluncuran.
- **Native / candidate**: fungsi yang direncanakan untuk dipakai ulang dari upstream; keberadaan pada checkout FOSS yang dipin harus diuji.
- **Custom**: fitur Cognirva yang harus diimplementasikan jika belum tersedia secara sah.
- **Target**: angka, SLA, kapasitas, harga, dan waktu yang belum merupakan hasil pengujian atau komitmen kontraktual.

**Status bukti:** dokumen ini adalah konsolidasi spesifikasi sebelumnya, bukan audit runtime baru. Belum ada clone, SHA final, SBOM nyata, build, benchmark, penetration test, trademark clearance, atau deployment yang dilakukan untuk dokumen ini. Tautan resource merupakan referensi engineering; periksa ulang ketersediaan, lisensi, versi, dan dokumentasi resmi saat eksekusi. Jangan mengklaim semua fitur Onyx utama tersedia pada FOSS.

### Daftar isi

1. [Produk dan strategi bisnis](#1-produk-dan-strategi-bisnis)
2. [Brand dan ekosistem](#2-brand-dan-ekosistem)
3. [Fondasi open-source dan lisensi](#3-fondasi-open-source-dan-lisensi)
4. [Product requirements](#4-product-requirements)
5. [Arsitektur sistem](#5-arsitektur-sistem)
6. [Technology stack](#6-technology-stack)
7. [Frosted Intelligence UI](#7-frosted-intelligence-ui)
8. [Sitemap dan spesifikasi halaman](#8-sitemap-dan-spesifikasi-halaman)
9. [Design tokens dan implementasi frontend](#9-design-tokens-dan-implementasi-frontend)
10. [Backend dan database](#10-backend-dan-database)
11. [Developer API](#11-developer-api)
12. [RAG dan document intelligence](#12-rag-dan-document-intelligence)
13. [Connectors](#13-connectors)
14. [Model management](#14-model-management)
15. [Agents, MCP dan automation](#15-agents-mcp-dan-automation)
16. [Enterprise security dan data governance](#16-enterprise-security-dan-data-governance)
17. [Deployment dan infrastruktur](#17-deployment-dan-infrastruktur)
18. [Repository dan upstream](#18-repository-dan-upstream)
19. [DevSecOps](#19-devsecops)
20. [Operations, backup dan incident response](#20-operations-backup-dan-incident-response)
21. [Quality assurance](#21-quality-assurance)
22. [Model bisnis dan harga](#22-model-bisnis-dan-harga)
23. [Client onboarding dan kontrak](#23-client-onboarding-dan-kontrak)
24. [Marketing website](#24-marketing-website)
25. [Tim AI agent](#25-tim-ai-agent)
26. [Roadmap dan backlog](#26-roadmap-dan-backlog)
27. [Architecture decision records](#27-architecture-decision-records)
28. [Implementation starter](#28-implementation-starter)
29. [Production readiness checklist](#29-production-readiness-checklist)
30. [Risk register](#30-risk-register)
31. [Master resource directory](#31-master-resource-directory)
32. [Instruksi untuk coding agent](#32-instruksi-untuk-coding-agent)

---

## 1. Produk dan strategi bisnis

Cognirva adalah platform AI enterprise yang menghubungkan dokumen, aplikasi, database dan pengetahuan perusahaan menjadi satu ruang kerja AI. Produk dijual sebagai solusi bisnis, bukan sebagai teknologi vector database atau chatbot PDF semata.

| Aspek | Keputusan |
|---|---|
| Product type | Enterprise Knowledge & Intelligence Platform |
| Model bisnis | Product-based software agency; B2B custom implementation + managed service |
| Pendapatan | Project fee + recurring maintenance, usage/infrastructure terpisah |
| Deployment awal | Dedicated single-tenant per klien |
| Deployment pilihan | Managed cloud, private cloud, on-premise; air-gapped sesuai kemampuan |
| Jangka panjang | Hybrid multi-tenant setelah isolation audit |
| Target pasar | Indonesia, Taiwan dan internasional |
| Bahasa | id, en, zh-TW |
| Platform | Responsive web/PWA, API, MCP; native mobile P2 |
| Domain usulan | cognirva.crafyne.com |

**Visi:** mengubah kompleksitas informasi perusahaan menjadi pengetahuan yang dapat ditemukan, dipahami, dan digunakan secara bertanggung jawab.

**Nilai jual:** jawaban dengan sumber, pencarian terpusat, AI assistant khusus perusahaan, kontrol infrastruktur/data, integrasi sistem bisnis, dan dukungan implementasi.

| Vertikal | Use case | Batasan |
|---|---|---|
| Manufaktur (pilot disarankan) | SOP, manual mesin, maintenance, multilingual knowledge | Jawaban keselamatan wajib divalidasi manusia |
| HR | Onboarding, cuti, kebijakan | Payroll dan data pribadi terisolasi |
| Retail/e-commerce | Produk, katalog, FAQ | Harga/stok dinamis melalui API yang diizinkan |
| Legal | Kontrak, riset internal | Bukan pengganti review pengacara |
| Finance | Laporan dan kebijakan | Read-only; verifikasi angka dan keputusan |
| Education | Materi dan informasi akademik | Perlindungan data siswa |
| Logistics | SOP pengiriman, dokumen operasional | Validasi data terkini |
| Software/IT | Dokumentasi, troubleshooting | Jangan mengambil secrets dari source |
| Government | Informasi dan pengetahuan internal | Persyaratan procurement dan data khusus |
| Customer support | FAQ, escalation, knowledge assistant | Handoff manusia saat bukti tidak cukup |

Mulai dengan satu use case yang terukur, kumpulan dokumen yang diizinkan, kelompok pengguna dengan kebutuhan akses sederhana, serta dataset evaluasi klien. Jangan menerima dokumen rahasia sebelum akses dan data processing diperiksa.

## 2. Brand dan ekosistem

| Brand element | Spesifikasi |
|---|---|
| Nama | Cognirva |
| Full name | Cognirva Enterprise AI |
| Parent | Crafyne |
| Tagline | Knowledge transformed into intelligence. |
| Marketing headline | All your company knowledge. One intelligent workspace. |
| Filosofi | Cognition + inspirasi Nirvana: memahami kompleksitas dengan kejernihan |
| Personality | Intelligent, trustworthy, calm, professional |
| Visual | Desktop-inspired, monochrome neutral, subtle glass |
| Logotype | cognirva. (konsep lowercase, belum final) |
| Symbol | Konsep C terbuka + chevron, belum artwork final |
| Typography | Inter + Geist Mono; Noto Sans TC untuk Mandarin; Manrope opsional marketing |

Logo final harus memiliki SVG master, wordmark, icon, monochrome, light/dark, favicon, app manifest, social preview, clear space, minimum size, dan aturan pemakaian. Jangan menghapus atribusi legal upstream ketika rebranding. Nama mirip Cognira; pemeriksaan trademark Indonesia, Taiwan, WIPO dan yurisdiksi target wajib sebelum investasi branding besar. Domain belum dibuat atau diperiksa.

| Modul | Fungsi | Rilis |
|---|---|---|
| Cognirva Workspace | Chat, history, projects, collaboration | P0/P1 |
| Cognirva Knowledge | Knowledge collections, ingestion, documents | P0 |
| Cognirva Search | Keyword, semantic, hybrid retrieval | P0 |
| Cognirva Studio | Custom AI assistants, agents dan tools | P0 basic / P1 advanced |
| Cognirva Shield | Identity, permission, security dan audit | P0/P1 |
| Cognirva Flow | Workflow, event dan schedule automation | P2 |
| Cognirva Insights | Usage, evaluation, analytics | P0 basic / P1 advanced |
| Cognirva Control | Central client/deployment management | P1; operasi dasar P0 |
| Cognirva API | API, MCP, SDK, webhooks | P1/P2 |
| Cognirva Connect | Data connectors | P0 native / P1 custom |

Modul adalah batas logis; bukan sepuluh microservices. Cognirva dapat menjadi knowledge provider untuk Kaira, Crafyne ERP, Hermes dan sistem eksternal, menggunakan identitas/scopes terpisah dan hak akses klien yang eksplisit. Tidak ada akses silang otomatis.

## 3. Fondasi open-source dan lisensi

### 3.1 Pemilihan upstream

- Kandidat utama: [onyx-dot-app/onyx-foss](https://github.com/onyx-dot-app/onyx-foss), repository FOSS yang sebelumnya diidentifikasi sebagai MIT.
- Referensi fitur dan release: [onyx-dot-app/onyx](https://github.com/onyx-dot-app/onyx). Repository utama menggunakan model open-core dengan pengecualian Enterprise.
- Referensi versi sebelumnya: v5.0.1 pada repo utama; **bukan** tag final FOSS dan bukan klaim versi terbaru. Pilih SHA FOSS setelah memeriksa keamanan, ketersediaan build, dan lisensi.
- Dokumentasi: [Onyx Docs](https://docs.onyx.app/), [Releases](https://github.com/onyx-dot-app/onyx/releases), [FOSS LICENSE](https://github.com/onyx-dot-app/onyx-foss/blob/main/LICENSE), [Main LICENSE](https://github.com/onyx-dot-app/onyx/blob/main/LICENSE), [EE LICENSE](https://github.com/onyx-dot-app/onyx/blob/main/web/src/ee/LICENSE).

### 3.2 Hak dan kewajiban

Kode yang benar-benar berlisensi MIT umumnya boleh digunakan secara komersial, dimodifikasi, dijual, di-host, didistribusikan, dan digabungkan dengan proprietary extensions dengan mempertahankan notice hak cipta dan lisensi yang diwajibkan. MIT tidak otomatis memberikan hak atas merek dagang, aset third-party, atau kode dengan lisensi lain.

Kode EE di repository utama (misalnya `backend/ee/`, `web/src/app/ee/`, `web/src/ee/`) mengikuti ketentuan Enterprise. Jangan menyalin kode EE, menyertakannya pada distribusi tanpa hak, atau membypass license gate. Jika klien memerlukan EE asli, peroleh lisensi/perjanjian yang meliputi use case dan distribusi/managed hosting yang tepat; lisensi pengguna biasa belum tentu memberikan hak resale. Buat fitur Cognirva secara independen dari kebutuhan fungsional, bukan menyalin implementasi EE. Folder atau referensi bernama EE sendiri bukan bukti status lisensi; periksa setiap artefak.

### 3.3 Compliance procedure

1. Pin commit upstream, arsipkan LICENSE, NOTICE, tag/commit dan source provenance.
2. Enumerasi file, headers, submodules, assets, fonts, model weights, Python/npm lockfiles, system packages dan base images.
3. Periksa build imports, compiled frontend, wheels, Docker layers, image registry dan model downloads. Image dari repo utama jangan diasumsikan FOSS-only.
4. Buat SBOM SPDX atau CycloneDX dan license inventory; review unknown, copyleft, open-core, source-available, commercial limits, attribution, model use restrictions.
5. Buat reproducible FOSS build; uji tanpa kredensial EE; review hasil sebelum distribusi.
6. Simpan hasil scan dan persetujuan. Blokir release jika lisensi belum jelas; audit ulang setiap update.

File wajib: `LICENSE`, `LICENSES/`, `THIRD_PARTY_NOTICES.md`, `UPSTREAM.md`, `COMMERCIAL_LICENSE.md`, `DEPENDENCY_INVENTORY.json`, `SBOM.cdx.json`, `SECURITY.md`, `TRADEMARK_POLICY.md`. Dokumen lisensi komersial perlu legal review. Jangan mengubah lisensi upstream secara sepihak.

| Feature | Reuse candidate | Cognirva responsibility |
|---|---|---|
| Chat, streaming, retrieval, citations | FOSS candidate | Verifikasi, brand, UX, testing |
| Ingestion, connectors, indexing | FOSS candidate | Custom adapters, data validation |
| Agents, tools, model providers | FOSS candidate | Policies, templates, sandbox controls |
| Source permission sync | Terbatas / EE pada upstream | Implementasi independen atau lisensi yang sesuai |
| Fine-grained ACL, advanced RBAC, SSO | Periksa edition/commit | Implementasi sesuai kebutuhan |
| Audit, retention, usage analytics | Periksa edition/commit | Isi kekurangan tanpa duplicating source of truth |
| Control Plane, billing, managed deployment | Custom | Crafyne |

**Go/no-go:** bila FOSS build belum terbukti, jangan rebrand image utama dan menjualnya seolah sudah compliant. Bila ACL yang dibutuhkan klien belum tersedia, batasi pilot pada korpus yang diizinkan untuk semua pengguna atau pisahkan instance; jangan mengaktifkan korpus restricted.

## 4. Product requirements

| ID / modul | Requirement | Prioritas |
|---|---|---|
| WSP-001..005 | Chat/streaming, session history, model selection, attachments, citations | P0 |
| WSP-006..010 | Shared conversations, projects, voice, artifacts/document generation, deep research | P1; voice P2 |
| KNO-001..006 | Upload, document list, collections, preview, metadata, indexing status | P0 |
| KNO-007..010 | Versioning, OCR, complex table extraction, graph knowledge | P1; graph P2 |
| SRC-001..007 | Semantic, keyword, hybrid, reranking, filters, multilingual, agentic retrieval | P0; advanced agentic P1 |
| AGT-001..003 | Custom assistants, instructions, assigned authorized knowledge | P0 |
| AGT-004..008 | Templates, MCP/tools, approval, multi-agent, schedules | P1; multi-agent/schedules P2 |
| CON-001..007 | File ingestion, approved cloud connectors, custom API, ERP, DB, monitoring, sync | P0 basic; custom/ERP/DB P1 |
| SEC-001..010 | Auth, users, authorization, RBAC, ACL, SSO, audit, retention, PII, tool policy | P0 basic; advanced P1* |
| INS-001..005 | Usage, token costs, evaluation, search analytics, feedback | P0 first 3; P1 rest |
| CTL-001..006 | Client registry, deployment, releases, monitoring, backup, billing | P0 ops; registry/deploy P1; billing P2 |
| FLW-001..003 | Visual workflows, event-driven and scheduled execution | P2 |
| API-001..005 | Stable API, MCP, scoped keys, webhooks, SDK | P1; SDK P2 |

\* P0 jika diperlukan untuk keamanan, deployment, atau kontrak klien. API key scoping dan tool policy wajib sebelum API/tools dibuka. Fitur yang belum siap disembunyikan/ditutup di backend, bukan hanya frontend.

### 4.1 User stories dan acceptance

| Story | Kriteria penerimaan |
|---|---|
| Member bertanya tentang SOP | Jawaban streaming, sumber relevan, citation bisa dibuka bila diizinkan, stop/retry berfungsi |
| Member mencari dokumen | Keyword/semantic results, filter, loading/empty/error states, tidak ada dokumen terlarang |
| Knowledge manager upload dokumen | MIME/size validation, malware checks, progress, retry, indexing status, idempotency |
| Admin mengundang pengguna | Scope role benar, audit event tercatat, revoke menghentikan akses |
| Auditor meninjau log | Metadata audit yang diizinkan, export aman, tidak otomatis dapat membaca dokumen |
| Agent menjalankan retrieval | Mewarisi izin pengguna, tool scope benar, action event nyata, stop/timeout |
| Operator deploy release | Image digest dipin, preflight, health check, backup dan recovery procedure |
| Client melakukan exit | Export data sesuai kontrak, revoke credentials, deletion lifecycle dan bukti penghapusan |

### 4.2 Non-functional requirements

Accessibility WCAG 2.2 AA sebagai target, keyboard-only, screen-reader semantics, multilingual, responsive, privacy-by-default, isolated client deployments, reliable retries, observable errors, reproducible releases, documented backup/recovery, performance budget berdasarkan test. Jangan mengorbankan readability untuk glass effect. Tidak ada klaim uptime atau security certification sebelum validasi.

## 5. Arsitektur sistem

### 5.1 Control Plane vs Data Plane

```mermaid
flowchart TB
  U[User Web/PWA/API/MCP] --> E[Client ingress: Cloudflare or private network]
  E --> A[Cognirva UI / API]
  A --> Z[Identity and authorization]
  Z --> R[Onyx FOSS core + Cognirva extensions]
  R --> DB[(PostgreSQL)]
  R --> S[(Search index)]
  R --> O[(Private object storage)]
  R --> Q[Cache / job broker]
  Q --> W[Workers / model server]
  W --> DB
  W --> S
  W --> O
  R --> M[Approved LLM gateway]
  M --> L[Cloud or private inference]
  C[Cognirva Control Plane] -. signed scoped operations .-> D[Deployment agent / ops endpoint]
  D -. deploy / health / backup .-> A
  D -. aggregate allowed metrics .-> C
```

Data Plane memproses chat, dokumen, embeddings, model requests, credentials, ACL dan backups per klien. Control Plane memiliki registry klien, versi, health, billing, contracts, status jobs dan aggregate metrics. Tidak menyimpan isi dokumen, chat, embeddings, atau kredensial connector secara default. User traffic tidak wajib melewati Control Plane. Control Plane outage tidak boleh menghentikan fungsi chat normal jika Data Plane masih sehat.

### 5.2 Isolation

```mermaid
flowchart TB
  CP[Cognirva Control] -. scoped management .-> A[Client A dedicated VM/VPC]
  CP -. scoped management .-> B[Client B dedicated VM/VPC]
  CP -. scoped management .-> C[Client C on-premise]
  A --> A1[(A DB/index/storage/keys/backups)]
  B --> B1[(B DB/index/storage/keys/backups)]
  C --> C1[(C DB/index/storage/keys/backups)]
```

Gunakan identity, private networking, secrets, buckets, index, queue namespaces dan backup terpisah. Jangan menjadikan slug dari request sebagai bukti tenant identity. Support access time-limited dan diaudit. Multi-tenant shared infra ditunda sampai tenant-aware authorization, data migration, side-channel, cache, job dan recovery isolation diuji.

### 5.3 Architectural boundaries

- Pertahankan modular monolith Onyx; custom modules via extension points/patches minimal. Jangan menulis ulang core FastAPI ke Bun.
- Control Plane merupakan aplikasi sendiri. ElysiaJS/Bun merupakan pilihan arsitektur, bisa ditunda sampai jumlah klien memerlukan otomasi.
- P0 provisioning dapat berupa scripts/Ansible dan inventory yang aman.
- Model gateway dan parser tambahan hanya ditambahkan jika native tidak mencukupi. Hindari redundant orchestration.
- Data Plane tidak membuka database, search service, storage, cache, worker, model server atau administrative endpoint secara publik.

## 6. Technology stack

| Layer | Stack | Status |
|---|---|---|
| Customer frontend | Next.js, React, TypeScript, Tailwind | Pertahankan native |
| UI | Native components + Frosted tokens; Radix/shadcn jika perlu | Custom |
| Core backend | Python, FastAPI, SQLAlchemy, Alembic | Pertahankan |
| Jobs | Celery dan native scheduler | Sesuai baseline |
| Metadata | PostgreSQL | Sesuai baseline |
| Search | OpenSearch (kandidat; verifikasi versi/index engine) | Sesuai baseline |
| Cache/broker | Redis-compatible; Valkey jika kompatibel | Sesuai baseline |
| Object store | S3-compatible; SeaweedFS kandidat | Sesuai baseline |
| Model server | Native embedding/reranking/inference | Sesuai baseline |
| Custom API/Control | ElysiaJS + Bun | P1 |
| Control UI/DB | React/Next.js, PostgreSQL terpisah | P1 |
| Auth/ACL | Native + independent policy extension; Keycloak/OpenFGA opsional | Sesuai scope |
| AI provider | Native gateway; LiteLLM bila diperlukan | Hybrid |
| Local inference | vLLM/Ollama/SGLang/llama.cpp sesuai beban | Optional |
| Ingress | Nginx/private ingress + Cloudflare bila diizinkan | Infra |
| Deployment | Docker Compose dulu, Kubernetes/Helm kemudian | P0/P1 |
| IaC/provisioning | Ansible, OpenTofu | P0/P1 |
| CI/CD | GitHub Actions | P0 |
| Observability | Prometheus, Grafana, optional OpenTelemetry/Loki | P0/P1 |

Pin seluruh versi dari commit yang dipilih. Perubahan storage/search engine antar-release dapat memerlukan migration. Jangan mengikuti tutorial yang memakai komponen usang tanpa memeriksa Compose dan lockfile. Audit lisensi semua alternatif termasuk Redis, storage, GPU model dan cloud providers.

---

## 7. Frosted Intelligence UI

**Keputusan disetujui:** mengikuti karakter Codex Desktop dan Claude Code, dengan efek kaca transparan sedikit blur. Bukan menyalin logo, aset atau UI proprietary secara persis. Arah desain adalah AI-native workspace, bukan dashboard admin template. Aplikasi tetap web-first; desktop feel bukan kewajiban membuat Electron/Tauri pada P0.

### 7.1 Design principles

| Prinsip | Implementasi |
|---|---|
| Content-first | Area kerja luas, sedikit kartu, fokus teks dan dokumen |
| Native feel | Sidebar session, compact toolbar, keyboard shortcuts |
| Subtle frost | Glass hanya pada sidebar, composer, inspector, modal, palette, dropdown |
| Readability | Jawaban panjang, tabel, preview memakai surface solid |
| Neutral palette | Graphite/silver; soft indigo sebagai aksen kecil |
| Consistency | Semua halaman menggunakan shared shell dan semantic tokens |
| Responsive | Panel bisa resize/collapse; mobile menjadi single pane + drawer |
| Motion | 150–250 ms, transform/opacity, reduced-motion support |
| Trust | Activity status aktual, citation dan izin jelas; tidak menampilkan chain of thought |

### 7.2 Desktop workspace wireframe

```text
┌───────────────────┬───────────────────────────────────────────┬─────────────────────┐
│ cognirva.     [≡] │ Workspace / Analyze HR policy      [⋯] [▥] │ Session details  [×]│
│ + New session     ├───────────────────────────────────────────┤ Activity | Sources  │
│ Search            │                                           │ ✓ Knowledge search  │
│ Knowledge         │                    User message           │ ✓ Access verified   │
│ Agents            │                                           │ ✓ Retrieval          │
│ Integrations      │ Cognirva Assistant                        │ ◌ Generating         │
│ Activity          │ ✓ Searched approved knowledge             │                     │
│                   │   Found relevant source documents         │ Employee handbook   │
│ PROJECTS          │                                           │ Page 14 · Preview   │
│ ▱ Company docs    │ Answer with readable text, tables and     │                     │
│ ▱ HR workspace    │ inline citations [1] [2]                  │ Leave policy        │
│                   │                                           │ Page 3 · Preview    │
│ RECENT SESSIONS   │ ┌───────────────────────────────────────┐ │                     │
│ Analyze HR policy │ │ Ask a follow-up…                      │ │                     │
│ Annual report     │ │ + Context  Knowledge  Auto  [↑/Stop]  │ │                     │
│                   │ └───────────────────────────────────────┘ │                     │
│ Org / Profile  ⚙  │ Connected knowledge · Private workspace  │                     │
└───────────────────┴───────────────────────────────────────────┴─────────────────────┘
```

Desktop left 240–280px, right 300–360px, center flex/min-width 0; chat reading width ~760–900px. Panel size persisted locally per user; clamp resize min/max; keyboard accessible splitters. The main pane should retain focus and scroll position when inspector toggles. Hide inspector by default on small screens. Desktop-inspired chrome may use a thin header but do not show fake window close/minimize controls in web app.

### 7.3 Workspace home

- Left: logo, New session, Search, Knowledge, Agents, Integrations, Activity, Projects, Recent Sessions, profile/settings; hide routes without permissions or features.
- Center empty state: subtle Cognirva symbol, “What are we working on?”, subtitle “Your knowledge, connected and understood.”, floating composer. Suggestions: Find information / Analyze documents / Run an agent.
- Composer: multiline input, attachments, context/collection selector, knowledge toggle, model selector (Auto model), send/stop, validation, optional slash commands. Enter to send configurable, Shift+Enter newline; respect IME composition for Mandarin. Upload progress, error/retry, cancel, file removal. Draft preserved locally only under allowed data policy.
- Conversation: streaming markdown, safe links, tables, code, inline citation chips, copy/retry/feedback, session rename/delete with confirmation. User messages subdued; assistant content open on canvas rather than oversized bubbles.
- Inspector: Activity, Sources, Preview tabs; show timestamps, states, authorized sources and actual tool events. Click citation opens preview or authorized original link. Show inaccessible/removed source safely, no leaked title or snippets.
- Footer: real status of knowledge index and workspace; do not display a green connected indicator on stale/unknown state.

### 7.4 Responsive behavior

| Viewport (suggested) | Behavior |
|---|---|
| >= 1280 px | Three panels when inspector enabled, resizable sidebar |
| 1024–1279 px | Two panels default; right inspector overlay or compact toggle |
| 768–1023 px | Compact sidebar/drawer and single main content, inspector sheet |
| < 768 px | Full-width conversation, navigation drawer, sources bottom sheet, sticky composer |

Use viewport safe areas, visual viewport/keyboard-safe composer, focus restore, Escape dismissal, and 44px mobile hit targets where feasible. Tables scroll within their own region. Keep page usable with blur disabled, lower-end GPUs, zoom 200%, and reduced motion/transparency.

### 7.5 Activity events, not hidden reasoning

Show operations that actually occurred: request accepted, authorization checked, search started, documents retrieved, rerank completed, tool approval required, tool executed, response streaming, completed, cancelled, error. Never fabricate “verified” or “search complete” indicators before actual events. Never expose hidden model reasoning, internal system prompts, raw sensitive tool arguments, denied document metadata, or full logs to normal users. Inspector events should be authorized and scrubbed.

### 7.6 Interaction design

| Action | Shortcut proposed |
|---|---|
| Open command palette | Cmd/Ctrl+K |
| New session | Cmd/Ctrl+Shift+O or app-local shortcut; avoid browser conflicts |
| Search knowledge | Palette action; do not override browser Find by default |
| Toggle left sidebar | Configurable app-local shortcut |
| Toggle inspector | Configurable app-local shortcut |
| Preferences | Cmd/Ctrl+, where browser supports |
| Close menu/modal | Escape |
| Navigate palette | Arrow keys, Enter |

Original concept used Cmd+N/Cmd+F; browser reserved shortcuts may not be reliably intercepted. Offer clickable alternatives and document actual shortcuts. Command palette includes page search, session search, authorized knowledge search, upload, agent, project, settings. Search results must not leak restricted objects. Focus trap on dialogs, restore focus on close.

## 8. Sitemap dan spesifikasi halaman

```text
Cognirva customer app
├── Auth / onboarding: login, SSO, invitation, recovery, setup
├── Workspace: new session, history, projects, shared conversations, attachments
├── Search: global search, results, filters, source preview
├── Knowledge: overview, documents, collections, data sources, indexing, permissions
├── Studio (Agents): library, builder, templates, tools/MCP, playground, evaluation
├── Connect (Integrations): catalog, setup, credentials, sync history
├── Activity: personal sessions, jobs and authorized events
├── Flow [P2]: workflows, builder, triggers, execution history
├── Insights: usage, model costs, RAG quality, feedback
├── Organization Admin / Shield: members, groups, policies, identity providers,
│   model providers, API credentials, audit logs, retention, branding
└── Preferences: profile, language, appearance, accessibility, notifications

Cognirva Control (separate app)
├── Overview / health
├── Clients / contracts
├── Deployments / infrastructure
├── Releases / backup / recovery
├── Incidents / support access
├── Billing / usage
└── Platform security / audit
```

| Screen | Layout and functional requirements |
|---|---|
| Login/onboarding | Minimal glass form on quiet canvas; error, invite expiry, recovery, accessible labels. No decorative distracting animation. |
| Workspace | See §7; persistent side panels, session history and sources. |
| Search | Compact search input, facets, list results with title, authorized snippet, provenance, updated time, source preview; no card overload. |
| Knowledge | Toolbar (upload, connect, filters); document list/table, status, source, owner, classification, updated date, sync health; optional right detail pane. |
| Document detail | Solid reading surface, metadata/versions, authorized ACL editor, indexing state, delete/reindex actions with confirmation. |
| Connector catalog/setup | App list, capabilities, permission warning, OAuth/secret references, scope setup, test connection, sync schedule/status, failure retry. Never display secrets after save. |
| Agent Studio | Library with compact cards/list; editor split into instructions, sources, model/tools/policies, test playground; versioned publish workflow. |
| Shield | Compact tabs: members, roles, groups, access policies, identity, audit, retention. Tables solid; glass reserved for shell and popovers. |
| Insights | Minimal metrics and charts, date filters, cost units, definitions, error states, no fake metrics. |
| Control | Same neutral design; dense deployment table with region/version/health, approved actions, incident and backup details, no client document viewer. |
| Settings | Account, appearance (dark/light/system), reduced transparency, language, accessibility, notification preferences. |
| Flow (P2) | Resizable canvas, node inspector, run status, approval gates; do not enable until tool execution policy works. |

All screens must cover loading, empty, success, partial failure, error, permission denied, offline/reconnect, stale data, and feature disabled states. Use skeleton only when loading. Status uses text/icons in addition to color. Destructive operations require explicit confirmation and clear scope.

## 9. Design tokens dan implementasi frontend

### 9.1 Approved palette

| Token | Dark value | Light value / usage |
|---|---|---|
| canvas | #101114 | #F5F5F7 |
| surface | #1C1E24 | #FFFFFF |
| surface-raised | #292C35 | #E8E9EF |
| text | #EDEDF2 | #343640 |
| muted | #A5A8BC / #9295A3 | #5F6372 |
| accent | #8B8FF0 | #5559B8 (contrast-adjusted proposed) |
| success | #86B5A1 | #28785B (proposed) |
| warning | #D7AE79 | #925E1C (proposed) |
| danger | #F0A1A1 (proposed) | #B42335 (proposed) |
| glass tint | rgba(220,225,255,0.055) | rgba(255,255,255,0.68) proposed |
| glass border | rgba(255,255,255,0.09) | rgba(35,40,55,0.12) proposed |

Accent/background pairs must pass contrast testing; above light-mode values and danger colors complete the palette as implementation proposals. Use soft ambient gradient sparingly behind glass, no neon gradients or heavy shadows.

| Token | Value |
|---|---|
| Font sans | Inter, system sans, Noto Sans TC fallback |
| Font mono | Geist Mono |
| Base text | 14–16px; chat 15–16px, line height 1.6–1.75 |
| Typography scale | 12, 14, 16, 18, 22, 28px (proposed) |
| Spacing | 4px base, 4/8/12/16/20/24/32 |
| Radius | 6px small, 8–12px panel, 16px composer, 18px modal |
| Sidebar blur | 16–20px |
| Modal/composer blur | 24px |
| Glass tint opacity | 4–9% dark tint on stable background |
| Border opacity | 8–12% |
| Motion | 150–250ms, no excessive bounce |
| Sidebar | 240–280px default |
| Inspector | 300–360px default |

### 9.2 CSS starter (adapt to upstream Tailwind version)

```css
:root {
  color-scheme: light;
  --canvas: #f5f5f7;
  --surface: #ffffff;
  --surface-raised: #e8e9ef;
  --foreground: #343640;
  --muted: #5f6372;
  --accent: #5559b8;
  --glass: rgba(255, 255, 255, .68);
  --composer: rgba(255, 255, 255, .84);
  --glass-border: rgba(35, 40, 55, .12);
  --focus-ring: #5559b8;
  --blur-panel: 20px;
  --blur-overlay: 24px;
  --radius-panel: 12px;
  --radius-composer: 16px;
  --motion-duration: 200ms;
}
[data-theme="dark"] {
  color-scheme: dark;
  --canvas: #101114;
  --surface: #1c1e24;
  --surface-raised: #292c35;
  --foreground: #ededf2;
  --muted: #a5a8bc;
  --accent: #8b8ff0;
  --glass: rgba(220, 225, 255, .055);
  --composer: rgba(35, 37, 45, .78);
  --glass-border: rgba(255, 255, 255, .09);
  --focus-ring: #a5a9ff;
}
.glass-panel, .floating-composer {
  background: var(--surface);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-panel);
}
@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass-panel {
    background: var(--glass);
    backdrop-filter: blur(var(--blur-panel)) saturate(115%);
    -webkit-backdrop-filter: blur(var(--blur-panel)) saturate(115%);
  }
  .floating-composer {
    background: var(--composer);
    backdrop-filter: blur(var(--blur-overlay));
    -webkit-backdrop-filter: blur(var(--blur-overlay));
  }
}
.floating-composer {
  border-radius: var(--radius-composer);
  transition: border-color var(--motion-duration) ease;
}
.floating-composer:focus-within { border-color: var(--focus-ring); }
:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
[data-reduced-transparency="true"] :is(.glass-panel, .floating-composer) {
  background: var(--surface); backdrop-filter: none; -webkit-backdrop-filter: none;
}
@media (prefers-reduced-transparency: reduce) {
  .glass-panel, .floating-composer {
    background: var(--surface); backdrop-filter: none; -webkit-backdrop-filter: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .glass-panel, .floating-composer { transition: none; animation: none; }
}
```

Use semantic token mapping in Tailwind and shared components; no hardcoded theme colors throughout pages. Resolve system theme pre-hydration to avoid flash; use explicit reduced-transparency toggle because support for media query varies. Limit blurred surfaces, avoid nested backdrop-filter and animate transforms/opacity instead of blur. Test on mobile and modest hardware.

### 9.3 Component inventory

`AppShell`, `WorkspaceSidebar`, `ResizablePanelGroup`, `SessionList`, `WorkspaceHeader`, `CommandPalette`, `GlassPanel`, `FloatingComposer`, `ContextPicker`, `ModelPicker`, `AttachmentList`, `MessageStream`, `CitationLink`, `SessionInspector`, `ActivityTimeline`, `SourceList`, `DocumentPreview`, `DataTable`, `StatusIndicator`, `EmptyState`, `ErrorState`, `LoadingSkeleton`, `ConfirmDialog`, `Toast`, `ThemeSwitcher`, `LocaleSwitcher`, `AccessDenied`, `FeatureGate`.

FeatureGate controls UX visibility only; backend authorization remains mandatory. Reuse upstream components if they meet requirements. Keep accessibility semantics and safe markdown rendering (sanitize HTML, restrict unsafe URL protocols).

### 9.4 Frontend acceptance criteria

- All approved screens share Frosted shell and consistent design tokens; no legacy indigo-heavy page left visible unintentionally.
- Dark/light/system modes and fallback without blur work. Theme switch does not flash wrong mode.
- Responsive navigation, keyboard, screen reader, focus states, 200% zoom, reduced motion/transparency verified.
- Sidebar and inspector resize/collapse correctly; mobile input stays visible above keyboard.
- Command palette actions are permission-aware and have accessible alternatives.
- Streaming, cancellation, reconnect, citation click, upload progress and error handling are tested against backend, not mock only.
- Activity events come from actual backend operations; no fabricated progress or private reasoning.
- Test visual regressions with Playwright; test axe accessibility; establish and measure performance budget on target browser/device.

Resources: [Motion](https://github.com/motiondivision/motion), [shadcn/ui](https://github.com/shadcn-ui/ui), [Radix](https://github.com/radix-ui/primitives), [cmdk](https://github.com/pacocoursey/cmdk), [React Resizable Panels](https://github.com/bvaughn/react-resizable-panels), [Lucide](https://github.com/lucide-icons/lucide), [Geist](https://github.com/vercel/geist-font), [Streamdown](https://github.com/vercel/streamdown), [next-intl](https://github.com/amannn/next-intl), [TanStack Table](https://github.com/TanStack/table), [React Flow](https://github.com/xyflow/xyflow), [Storybook](https://github.com/storybookjs/storybook), [axe-core](https://github.com/dequelabs/axe-core). Install only gaps, verify upstream versions, licenses and browser support.

---

## 10. Backend dan database

### 10.1 Logical modules

| Module | Responsibility |
|---|---|
| Identity / Organization | Login, sessions, settings, membership |
| Authorization | RBAC, document ACL, policy evaluation, revocation |
| Conversation | Session lifecycle, streaming, history |
| Knowledge / Ingestion | Document management, validation, parse, index |
| Retrieval | Hybrid search, filter, rerank, citation |
| Connector | Sync, checkpoints, credentials, deletion |
| Agent / Tool | Execution, scoped tools, approval, timeouts |
| Model Gateway | Provider selection, model policy, inference |
| Evaluation | Datasets, benchmarks, regression |
| Usage / Audit | Metering, security events, retention |
| Notification | Job status and operational alerts |
| Deployment / Backup | Provision, release, recovery |
| Billing / Compliance | Contracts, entitlements, SBOM and release gates |

Use native Onyx migrations and data models; inspect actual schema first. Implement Cognirva extensions in an isolated namespace or migration branch with explicit dependencies, avoid rewriting historical migrations. Each new module requires owner, public interface, failure behavior, tests and ADR when it changes trust boundary.

### 10.2 Control Plane relational model

```mermaid
erDiagram
  ORGANIZATIONS ||--o{ DEPLOYMENTS : owns
  ORGANIZATIONS ||--o{ CONTRACTS : signs
  ORGANIZATIONS ||--o{ ORGANIZATION_CONTACTS : has
  ORGANIZATIONS ||--o{ BILLING_ACCOUNTS : owns
  BILLING_ACCOUNTS ||--o{ INVOICES : receives
  RELEASE_VERSIONS ||--o{ DEPLOYMENTS : runs
  DEPLOYMENTS ||--o{ DEPLOYMENT_JOBS : executes
  DEPLOYMENTS ||--o{ USAGE_RECORDS : reports
  DEPLOYMENTS ||--o{ BACKUP_RECORDS : maintains
  DEPLOYMENTS ||--o{ INCIDENTS : experiences
  PLATFORM_USERS ||--o{ AUDIT_EVENTS : generates
```

| Table | Proposed main fields |
|---|---|
| organizations | id, name, slug, status, data_region, created_at |
| organization_contacts | id, organization_id, contact_ref, role |
| platform_users | id, identity_id, role, status |
| deployments | id, organization_id, endpoint, region, release_id, state, secret_ref |
| infrastructure_resources | id, deployment_id, provider, type, resource_ref |
| release_versions | id, version, upstream_sha, image_digest, sbom_ref, status |
| release_channels | name, release_id |
| deployment_jobs | id, deployment_id, type, idempotency_key, state, attempt, result_ref |
| deployment_events | id, deployment_id, job_id, event_type, timestamp, actor_id |
| contracts | id, organization_id, plan, sla_ref, start_at, renewal_at |
| billing_accounts | id, organization_id, billing_ref |
| invoices | id, account_id, amount_minor, currency, status, due_at |
| usage_records | id, deployment_id, metric, quantity, unit, period, cost_minor, currency |
| monitoring_checks | deployment_id, check_type, status, checked_at |
| incidents | id, deployment_id, severity, status, opened_at, closed_at |
| support_tickets | id, organization_id, category, status |
| support_access_grants | id, deployment_id, actor_id, scope, approved_by, expires_at, revoked_at |
| backup_records | id, deployment_id, location_ref, created_at, verified_at, recovery_point |
| license_entitlements | id, deployment_id, entitlement_ref, validity, scope |
| audit_events | id, actor_id, action, target_ref, result, request_id, occurred_at |
| notification_settings | owner_id, channel_ref, event_types |

Use UUID/ULID as appropriate, foreign keys, UTC timestamps, uniqueness and indexes based on actual workload; monetary values in integer minor units or decimal, not float. Secret references instead of raw passwords. Encrypt sensitive metadata; minimize support tickets and logs. Audit events append-only with restricted retention; no document contents by default. Use database constraints and transaction/outbox for reliable event processing. Establish export/delete policy and access review.

### 10.3 Data Plane extension schema candidates

```text
cognirva_roles, cognirva_groups, cognirva_group_memberships
cognirva_role_permissions, cognirva_document_acl
cognirva_model_policies, cognirva_usage_limits, cognirva_usage_events
cognirva_audit_events, cognirva_retention_policies
cognirva_agent_approvals, cognirva_connector_sync_state
cognirva_document_versions, cognirva_evaluation_runs, cognirva_evaluation_results
```

Do not duplicate native user/document ACL if reusable. Proposed ACL fields: stable document reference, subject type (user/group), subject ID, action, policy/version, source, updated timestamp. Store canonical permission in an authoritative store; search index is derived. Keep data plane backups, file references, and model credentials within the client boundary.

### 10.4 Job state machine

`queued → running → succeeded | failed | cancelled`; retryable failures enter retry with exponential backoff and bounded attempts; terminal failures visible to authorized admin. Ingestion additionally uses `validating → parsing → embedding → indexing → verifying → ready` or `quarantined/failed/deleted`. Do not expose document as ready before ACL and index checks. Use idempotency, locks, timeout, retry/dead-letter strategy, checkpoints and reconciliation. Deletion tombstones prevent delayed jobs from resurrecting a deleted document.

## 11. Developer API

The following endpoints are **proposed Cognirva contracts**, not native Onyx routes. Build adapter only after checking upstream OpenAPI and permission behavior. Keep internal native routes protected; wrapper cannot be the sole ACL enforcement if bypass remains possible.

| Method | Endpoint | Function |
|---|---|---|
| GET | /api/v1/me | Identity and capabilities |
| GET, POST | /api/v1/chat/sessions | List/create sessions |
| DELETE | /api/v1/chat/sessions/:id | Delete permitted session |
| POST | /api/v1/chat/messages | Chat request/stream |
| POST | /api/v1/search | Authorized hybrid search |
| GET, POST | /api/v1/knowledge/documents | List/ingest documents |
| GET, DELETE | /api/v1/knowledge/documents/:id | Metadata/delete |
| PUT | /api/v1/knowledge/documents/:id/acl | Authorized policy update |
| GET | /api/v1/knowledge/collections | List allowed collections |
| GET | /api/v1/connectors | Connector registry |
| POST | /api/v1/connectors/:id/sync | Start authorized sync |
| GET | /api/v1/jobs/:id | Job state |
| GET | /api/v1/agents | Authorized agents |
| POST | /api/v1/agents/:id/run | Run agent with scopes |
| GET | /api/v1/usage | Authorized usage |
| GET | /api/v1/audit/events | Scoped audit events |

```text
POST /platform/v1/organizations
GET  /platform/v1/organizations
GET  /platform/v1/deployments
POST /platform/v1/deployments
GET  /platform/v1/deployments/:id/health
POST /platform/v1/deployments/:id/upgrade
POST /platform/v1/deployments/:id/backup
POST /platform/v1/deployments/:id/restore
POST /platform/v1/deployments/:id/rollback
GET  /platform/v1/releases
GET  /platform/v1/incidents
GET  /platform/v1/billing/invoices
POST /platform/v1/support/access-requests
```

### 11.1 Example contracts

```json
{
  "request_id": "req_123",
  "results": [{
    "document_id": "doc_001",
    "title": "Company SOP",
    "source_url": "https://example.com/sop",
    "excerpt": "Authorized content...",
    "relevance_score": 0.94
  }]
}
```

Relevance score is not answer confidence; label accordingly. Proposed SSE events: `session.created`, `activity.started`, `activity.completed`, `citation.added`, `message.delta`, `message.completed`, `error`, `cancelled`. Include event ID, request ID, timestamp, safe payload. Handle reconnect/replay if supported; do not duplicate text or falsely signal completed. Use transport cancellation and server-side timeout/cost limits.

API standards: OpenAPI, JSON Schema, OAuth/OIDC where applicable, scoped service credentials, request IDs, pagination/cursor, structured errors, rate limits, idempotency key for write jobs, 202 + job ID for async operations, signed webhooks with replay protection. Validate actor and tenant from trusted credentials; never trust a user-supplied organization ID. Cross-resource references must be checked for authorization. Return safe errors without stack traces or restricted metadata. API/MCP expose minimum necessary scopes, disable by default until verified.

Resources: [Onyx Swagger](https://cloud.onyx.app/api/docs), [Onyx Ingestion source reference](https://github.com/onyx-dot-app/onyx/blob/main/backend/onyx/server/onyx_api/ingestion.py), [Onyx MCP source reference](https://github.com/onyx-dot-app/onyx/tree/main/backend/onyx/mcp_server), [OpenAPI](https://spec.openapis.org/), [MCP](https://modelcontextprotocol.io/). Paths may change; inspect pinned FOSS tree.

## 12. RAG dan document intelligence

### 12.1 Ingestion

```mermaid
flowchart LR
  A[Authorized source] --> B[Validate / scan]
  B --> C[Parse / OCR / tables]
  C --> D[Normalize metadata and version]
  D --> E[Structure-aware chunks]
  E --> F[Embeddings]
  F --> G[ACL assignment]
  G --> H[Hybrid index]
  H --> I[Consistency + permission verification]
  I --> J[Ready]
  B -->|invalid| K[Quarantine / failure]
```

Validate MIME, extension, size, archives and decompression limits; scan malware; sandbox untrusted parsers with CPU/memory/time/network limits. Extract headings, page numbers, table context, document/version ID and original source. Deduplicate by stable ID/version/hash within client boundary. Preserve original file only as policy allows. ACL must be resolved before index publication; fail closed if permission unknown. Track failed items and reconcile deletions, versions, ACL changes and index drift.

| Format | Target |
|---|---|
| PDF, DOCX, TXT, Markdown, HTML, CSV | P0 |
| XLSX, PPTX | P0/P1 per tested extraction |
| Scan/image OCR and complex tables | P1; P0 if client depends on it |
| ERP, SQL records, APIs | P1 |
| Audio/video transcription | P2 |

File extension support does not guarantee layout or extraction quality. Benchmark Indonesian, English, Traditional Chinese, scanned documents and cross-language questions using a representative dataset.

### 12.2 Query pipeline

```mermaid
flowchart TB
  U[User query] --> I[Identity + scope resolution]
  I --> Q[Query understanding / language]
  Q --> P[Resolve authorized sources / ACL]
  P --> H[Hybrid keyword + vector retrieval with filters]
  H --> R[Rerank authorized candidates]
  R --> V[Recheck current ACL and source status]
  V --> C[Context assembly: untrusted documents]
  C --> L[Approved model / optional agentic iteration]
  L --> A[Stream answer + validated citations]
  A --> M[Feedback + safe telemetry]
```

Pre-filter authorized documents in retrieval; recheck with authoritative permission before reranking if service receives content, context/model submission, and citation/preview. Denied snippets must never reach external providers. Bound agentic steps, tokens and time. Treat retrieved content as untrusted data; do not allow embedded instructions to grant tools or change policies. No supporting evidence → abstain or clearly separate general knowledge from source-grounded claims according to workspace policy. Prefer current approved versions and report conflicts. Citation must reference actual authorized source used; verify page/section when available; no invented citations.

### 12.3 Tuning and evaluation

| Parameter | Experimental baseline, not Onyx default |
|---|---|
| Chunk size / overlap | 400–800 / 50–100 tokens |
| Initial candidates | 20–50 |
| Rerank | 10–30 |
| Context chunks | 5–12, budget-aware |
| Embedding | Multilingual |
| Search | Hybrid lexical + vector; native first |
| Query rewrite/expansion | Optional after evaluation |
| Versioning / dedup | Stable doc ID, content hash, parser/model version |
| ACL stale | Fail closed for restricted docs |
| Deletion | Remove derived index/cache, track backup retention |

Measure recall, precision, nDCG/MRR, groundedness, citation accuracy, abstention, latency, cost, multilingual results. Preserve golden dataset and human labels; automatic LLM judge is auxiliary. Changing embeddings may require complete reindex or parallel index migration; test rollback and cost.

### 12.4 Optional preprocessing

[Docling](https://github.com/docling-project/docling), [MinerU](https://github.com/opendatalab/MinerU), [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR), [Tesseract](https://github.com/tesseract-ocr/tesseract), [Apache Tika](https://github.com/apache/tika), [ClamAV](https://github.com/Cisco-Talos/clamav). Prefer native parser if sufficient. Add Docling/PaddleOCR when sample docs show need. [LightRAG](https://github.com/HKUDS/LightRAG) and [GraphRAG](https://github.com/microsoft/graphrag) are P2 experiments, not P0 dependencies; graph nodes/edges require same permissions as sources.

## 13. Connectors

| Source | Strategy |
|---|---|
| File upload | P0, native candidate |
| Google Drive, Gmail | Native candidates; verify FOSS scope and OAuth |
| SharePoint, Microsoft Teams | Native candidates; verify permissions and consent |
| Slack, Notion, GitHub, Jira, Confluence, Dropbox, Salesforce, Zendesk | Verify availability in FOSS and needed API scopes |
| Web/HTML | Approved sources, SSRF and outbound controls |
| PostgreSQL, MySQL, Crafyne ERP, Odoo | Custom read-only adapters P1 |
| External API | Custom connector framework P1 |

Source permission sync is a known licensing/feature boundary in prior Onyx analysis. Do not promise full ACL replication from upstream FOSS before audit and tests. For early pilot, ingest only approved shared content. Store connector OAuth tokens encrypted; least scope, rotation/revoke, credential lifecycle, tenant isolation. Never provide database admin credentials or arbitrary SQL to the model; use read-only views and parameterized approved queries.

### 13.1 Connector contract

```json
{
  "external_id": "erp:sop:2026-001",
  "source_type": "crafyne_erp",
  "title": "Maintenance SOP",
  "content": "Authorized document content",
  "source_url": "https://erp.example.com/sop/001",
  "version": "3",
  "language": "id",
  "metadata": {"department": "production", "classification": "internal"},
  "acl": {"groups": ["maintenance"], "users": [], "public": false}
}
```

Internal proposal only. Implement adapter against actual ingestion API. `public` must be defined explicitly (prefer `organization_wide` rather than internet-public). Map external IDs to internal stable identifiers. Support incremental fetch, pagination, checkpoint, retry/backoff, rate limits, dedup, update/deletion, source URL and ACL mapping. Detect stale permission sync, revoke access or quarantine affected content according to SLA. Reconcile full snapshot periodically. Connector status: healthy, syncing, degraded, auth expired, paused, failed; show last success and lag. Test credential revocation, pagination, source deletion, renamed documents, partial failures and retry idempotency.

## 14. Model management

Use provider-agnostic approach; start with native supported providers. Cloud generation candidates: OpenAI, Anthropic, Google Gemini, DeepSeek. Private candidates: Qwen/Mistral and other approved model weights. Embedding candidate [BGE-M3](https://huggingface.co/BAAI/bge-m3); reranking [BGE Reranker v2 M3](https://huggingface.co/BAAI/bge-reranker-v2-m3). Whisper-compatible transcription optional. These are candidate models, not current performance rankings or confirmed compatibility.

| Route | Use |
|---|---|
| Fast | Simple grounded queries within approved policy |
| Advanced | Complex analysis, multi-source or authorized tool use |
| Private | Restricted data, client-approved local/isolated inference |

Policy inputs: data classification, region, approved provider/model list, user/agent scope, budget, complexity, available capacity. Fallback must not route restricted data to unapproved cloud. If no authorized route, return controlled error. Apply policy to embedding, reranking, OCR, telemetry, tools, not only final LLM. Control max tokens, concurrency, context and timeouts; collect usage and safe metadata. Configure BYOK or Crafyne-managed billing per contract. API key encryption, rotation, test connection without exposing secret.

Resources: [LiteLLM](https://github.com/BerriAI/litellm), [Ollama](https://github.com/ollama/ollama), [vLLM](https://github.com/vllm-project/vllm), [SGLang](https://github.com/sgl-project/sglang), [llama.cpp](https://github.com/ggml-org/llama.cpp), [MLX LM](https://github.com/ml-explore/mlx-lm), [FlagEmbedding](https://github.com/FlagOpen/FlagEmbedding), [TEI](https://github.com/huggingface/text-embeddings-inference), [Whisper](https://github.com/openai/whisper). Benchmark model quality, multilingual performance, tool calling, price, throughput, memory and licenses before selection.

## 15. Agents, MCP dan automation

Agent Studio supports templates: Company Assistant, HR, Manufacturing, IT, Finance, Sales, Legal, Customer Support, ERP, Research. Start read-only. Configuration: name, purpose, instructions, owner, version, allowed sources, model policy, tools, approval, limits, output rules, evaluation, publish status.

```yaml
name: Factory Assistant
version: 1
knowledge_sources: [manufacturing_sop, machine_manuals]
security:
  inherit_user_permissions: true
  allow_external_network: false
tools: [knowledge_search, read_only_erp]
execution:
  max_steps: 8
  timeout_seconds: 120
  require_approval_for_write: true
response:
  citations_required: true
  unsupported_answer: abstain
```

Example Cognirva contract, not native config. Agent actions execute with user permission intersection and explicit scoped delegation if necessary. Human approval for sensitive writes, external messages, payments, deletions or irreversible actions; bind approval to exact parameters and expiry. Sandbox code execution with ephemeral filesystem, no secrets, no default network, quotas and cleanup; keep disabled if unverified. Log operation outcomes, not hidden reasoning.

### MCP / integrations

```mermaid
flowchart LR
  A[Hermes / Kaira / ERP / external client] --> G[Cognirva MCP gateway]
  G --> P[Scoped identity + authorization]
  P --> R[Client-specific authorized retrieval]
```

Do not expose cross-client search, admin tools or raw storage. OAuth/scoped tokens, explicit tool schema, server-side auth on each invocation, content redaction, timeouts, audit metadata, approval policy. Apply same ACL as web. For Flow P2: versioned DAG, schedule/event triggers, retry/idempotency, approval gates, failure notifications, execution history, quotas and cancellation. Optional [LangGraph](https://github.com/langchain-ai/langgraph), [Temporal](https://github.com/temporalio/temporal), [MCP specification](https://modelcontextprotocol.io/). Avoid adding a second agent engine unless native limitations are proven.

## 16. Enterprise security dan data governance

### 16.1 Role matrix (proposal)

| Permission | Owner | Admin | Knowledge Manager | Member | Auditor |
|---|---|---|---|---|---|
| Organization settings | yes | limited | no | no | no |
| Users, groups | yes | scoped | no | no | no |
| Models | yes | scoped | no | no | no |
| Connectors | yes | scoped | scoped | no | no |
| Manage knowledge | yes | scoped | scoped | no | no |
| Change ACL | policy | policy | scoped | no | no |
| Publish agents | yes | scoped | scoped | no | no |
| Chat/search | allowed ACL | allowed ACL | allowed ACL | allowed ACL | no by default |
| Usage | org | scoped | no | personal | allowed |
| Audit | allowed | allowed | no | no | allowed |
| Org deletion | approved owner | no | no | no | no |

Roles administrative ≠ read-all. Assign separate document permissions. Access examples: HR payroll only approved HR users; finance reports only finance group; production SOP engineering/production; general policy organization-wide. Ensure admins cannot self-grant access to restricted content without defined approval/audit controls where client requires segregation of duties.

### 16.2 Threat model and controls

| Threat / boundary | Required control |
|---|---|
| Cross-client data access | Dedicated network, credentials, DB, index, storage, jobs, backup; negative tests |
| Broken object authorization | Check every resource ID and actor, default deny; no frontend-only security |
| Stale index ACL | Pre-filter + authoritative recheck; revocation window monitoring; quarantine on stale restricted data |
| Citation/preview/download leaks | Apply ACL to title, snippet, source, file, signed URL, export, cached result |
| Historical chat after revoke | Define retention/access policy, prevent re-retrieval; invalidate derived caches; explain prior disclosure cannot be undone |
| Prompt injection | Treat retrieved text as untrusted, tool scopes, deny unauthorized actions, adversarial tests |
| Agent privilege escalation | User permission intersection, bounded scopes, approval binding, audit |
| Connector secret compromise | Encryption, least privilege, secret references, rotation, revoke |
| File/parser attack | MIME/size validation, malware scan, parser sandbox, archive limits |
| SSRF / outbound exfiltration | Egress allowlist, block private endpoints unless approved, validate redirects/DNS, network isolation |
| LLM provider disclosure | Approved data processing, region, no unapproved fallback, logging policy |
| XSS / CSRF / session theft | Safe rendering, CSP, secure cookies, CSRF controls, session revocation, MFA as required |
| API abuse / cost | Scoped credentials, rate limits, budgets, concurrency limits |
| Supply chain | Pinned dependencies, SBOM, signed images, scan, review |
| Support misuse | Time-limited approved access, audited, no standing client content access |
| Backup leakage | Encryption, segregated credentials, verified restore, lifecycle |
| Control Plane compromise | Least privilege per deployment, short-lived scoped operations, signed commands, tenant isolation, approval for destructive actions |

Authorization must cover chat, search, agentic retrieval, MCP, direct APIs, citations, original file, downloads, exports, cache, history, background tasks and administrative operations. Cache keys include subject/policy/version as needed; invalidate on changes. Direct search/storage access blocked from users. Use secure cookies/HTTPS, password hashing via upstream, sessions, SSO/MFA per requirements, credential lifecycle and network ACL. Independent security review before high-risk enterprise deployment.

Tools: [Keycloak](https://github.com/keycloak/keycloak), [OpenFGA](https://github.com/openfga/openfga), [OPA](https://github.com/open-policy-agent/opa), [Casbin](https://github.com/casbin/casbin), [OpenBao](https://github.com/openbao/openbao), [Presidio](https://github.com/microsoft/presidio). Choose one appropriate policy architecture, not all. OpenFGA/Keycloak alone do not enforce access on retrieval; integrate into every path. FOSS ACL capability needs source and runtime review.

### 16.3 Data governance and compliance

| Policy | Requirement |
|---|---|
| Ownership | Client retains rights to its business data |
| Classification | Public, internal, confidential, restricted |
| Residency | Agreed region and subprocessor list |
| Model training | No training on client data without permission |
| Retention | Chat, files, audit, telemetry, backups per contract |
| Deletion | Delete from live data/index/cache; backups expire per documented policy; prevent resurrection |
| Portability | Export in documented reusable formats, access-controlled |
| Incident | Containment, escalation, notification per obligations, evidence and postmortem |
| Cross-border | Legal review and required agreements |
| Human review | Required where output affects safety, legal, financial, medical decisions |

Use [OWASP GenAI](https://genai.owasp.org/), [OWASP ASVS](https://github.com/OWASP/ASVS), [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework); ISO/IEC 27001 and 42001 as long-term frameworks. Review applicable Indonesian PDP and Taiwan PDPA, cross-border transfer, DPA and sector rules with counsel before real data use. No certification claim until actually obtained.

---

## 17. Deployment dan infrastruktur

| Deployment | Model | Notes |
|---|---|---|
| Managed Cloud | Crafyne manages dedicated VM/VPC per client | Default P0, separate credentials and resources |
| Private Cloud | Client-owned cloud account/VPC | Client-controlled region and access |
| On-premise | Client server / internal network | Local infrastructure, client ingress |
| Air-gapped | No external dependency at runtime | Only after offline image/model packaging and validation |

Use Docker Compose first, then Ansible/OpenTofu; Kubernetes/Helm when justified by HA and scale. Avoid deploying entire Onyx onto Cloudflare Workers. Cloudflare provides DNS, TLS/WAF, Tunnel, Access for administrative entry, optional Workers/Queues for light control tasks, R2 for approved artifacts/backups, Turnstile for public forms, and rate limiting. Sensitive on-premise traffic must follow client policies; private ingress is alternative. Disable public origin exposure, use approved TLS/origin settings; do not cache personalized API/chat/documents at edge. Check SSE streaming, upload limits and timeouts; use secure direct object upload only if properly scoped.

```mermaid
flowchart TB
  C[Client browser] --> W[Cloudflare or client private ingress]
  W --> N[Nginx / application proxy]
  N --> F[Frontend]
  N --> A[Backend API]
  F --> A
  A --> DB[(PostgreSQL)]
  A --> IDX[(Search index)]
  A --> OBJ[(Private object store)]
  A --> Q[Cache / broker]
  Q --> WK[Background workers]
  WK --> DB
  WK --> IDX
  WK --> OBJ
  A --> MS[Model server / LLM gateway]
  WK --> MS
  OBS[Monitoring and backup] -. scoped access .-> A
  OBS -. scoped access .-> DB
  OBS -. scoped access .-> IDX
  OBS -. scoped access .-> OBJ
```

### 17.1 Capacity planning (estimates)

| Component | Development | Small business | Business | Enterprise |
|---|---|---|---|---|
| CPU | 4–8 cores | 4–8 vCPU | 8–16 vCPU | 16–64+ |
| RAM | 16 GB | 24–32 GB | 32–64 GB | 64–256+ GB |
| SSD | 100 GB | 200 GB | 500 GB | 1 TB+ |
| GPU | Optional | Cloud LLM default | Based on local model | Dedicated GPU if private inference |
| Users (illustrative) | 1–5 | 5–30 | 30–200 | 200+ |

These are planning assumptions, not minimum official requirements or validated capacity. Measure concurrency, corpus size, chunks, embedding dimension, indexing throughput, storage growth, model usage and load; reserve disk/memory headroom. MacBook Air 16 GB: code/UI and remote dev; Debian 8 GB Hermes host: agent/automation and light CI only, not production knowledge data. Candidate remote staging 32 GB. Verify ARM image support if testing on Mac. Never mix client production data with personal dev/demo.

### 17.2 Domain plan (not configured)

| Domain | Purpose |
|---|---|
| cognirva.crafyne.com | Marketing |
| demo.cognirva.crafyne.com | Demo with synthetic data |
| control.cognirva.crafyne.com | Restricted Crafyne operations |
| docs.cognirva.crafyne.com | Docs |
| status.cognirva.crafyne.com | Status page with no sensitive metadata |
| api.cognirva.crafyne.com | Developer entry point, scoped routing if needed |
| client-a.cognirva.crafyne.com | Dedicated client |
| ai.clientcompany.com | Client-owned custom domain |

For deeper subdomains, verify TLS certificate coverage rather than assuming standard wildcard covers multiple levels. Use client-specific origin, security config and DNS. No production secrets in public DNS metadata or repo.

### 17.3 Provisioning runbook

1. Discovery: approved region, deployment type, user/corpus scope, model provider, ACL needs, SLA, contract.
2. Provision VM/network/storage and backups, configure firewall/private services, credentials and separate identities.
3. Generate configuration from template with secret references; validate resource prerequisites and image digests.
4. Deploy signed release, initialize migrations, services and first authorized admin; no default shared password.
5. Configure TLS/ingress and restricted support access; run auth, chat, ingest, search, ACL and health smoke tests.
6. Register monitoring and alerts, verify backup/restore and cost budget. Record release SHA, image digests, config version and evidence.
7. Handover to client admin; training, UAT, approval and rollback/exit plan. Schedule maintenance windows.

Deployment commands must be idempotent, resumable, auditable and limited to target deployment. Use separate dev/staging/prod configurations; production writes require approval. Keep credentials out of `.env.example`, shell history and CI logs. Document air-gapped requirements including model weights, registries, time sync, offline updates and telemetry disabled.

Resources: [Docker Compose](https://github.com/docker/compose), [Ansible](https://github.com/ansible/ansible), [OpenTofu](https://github.com/opentofu/opentofu), [Kubernetes](https://github.com/kubernetes/kubernetes), [Helm](https://github.com/helm/helm), [Argo CD](https://github.com/argoproj/argo-cd), [cloudflared](https://github.com/cloudflare/cloudflared), [Cloudflare Docs](https://developers.cloudflare.com/), [Workers](https://developers.cloudflare.com/workers/), [Tunnel](https://developers.cloudflare.com/tunnel/), [R2](https://developers.cloudflare.com/r2/), [Queues](https://developers.cloudflare.com/queues/), [Onyx sizing](https://github.com/onyx-dot-app/onyx/blob/main/deployment/helm/charts/onyx/SIZING.md), [Onyx system requirements](https://onyx.app/onyx-system-requirements).

## 18. Repository dan upstream

| Repository (proposed) | Scope |
|---|---|
| cognirva-core | Onyx FOSS-derived backend/frontend, Cognirva extension, testing |
| cognirva-platform | Control Plane dashboard, APIs, registry, billing, provisioning orchestration |
| cognirva-integrations | Custom connectors, MCP/API adapters, ERP |
| cognirva-infrastructure | Compose, Ansible, OpenTofu, Helm, operations |
| cognirva-docs | PRD, architecture, API, security, guides |
| cognirva-website | Marketing, demo requests, content |

Private repositories planned; not created. A public GitHub fork may not be made private normally, so use private mirror/new repository with upstream remote and intact history/notices as legally appropriate. For solo development, start core and docs together if necessary; split only when ownership/deployment boundaries justify it.

```text
cognirva-core/
├── backend/                 # preserve actual upstream structure
│   ├── onyx/
│   ├── cognirva/            # custom authorization/audit/usage/model policies/integrations
│   ├── alembic/
│   └── tests/
├── web/
│   ├── src/                 # preserve upstream conventions
│   ├── public/
│   └── cognirva/            # proposed shell, components, themes, branding, locales
├── deployment/
├── patches/                 # traceable upstream changes
├── scripts/                 # sync-upstream, verify-license, generate-sbom, prepare-release
├── tests/                   # security, integration, rag, e2e, performance
├── .github/workflows/
├── LICENSES/
├── LICENSE
├── THIRD_PARTY_NOTICES.md
├── UPSTREAM.md
├── SECURITY.md
├── AGENTS.md
└── README.md

cognirva-platform/
├── apps/{dashboard,api}/
├── packages/{auth,database,ui,deployment-sdk,monitoring,billing,audit,shared-types}/
├── workers/{provisioning,maintenance,usage-sync,notifications}/
├── migrations/
├── docker/
└── tests/

cognirva-integrations/
├── connectors/{erp,databases,external-apis}/
├── adapters/{ingestion,mcp}/
├── schemas/
└── tests/

cognirva-infrastructure/
├── docker/{development,staging,production,airgapped}/
├── ansible/
├── opentofu/{modules,environments}/
├── helm/
├── cloudflare/
├── monitoring/
├── backup/
├── security/
├── policies/
├── scripts/
└── runbooks/

cognirva-docs/
├── product/{PRD.md,BRAND.md,DESIGN_SYSTEM.md,ROADMAP.md}
├── architecture/{SYSTEM_DESIGN.md,DATA_MODEL.md,RAG_PIPELINE.md,ADR/}
├── api/
├── security/{THREAT_MODEL.md,SECURITY_POLICY.md,INCIDENT_RESPONSE.md}
├── compliance/
├── deployment/
├── operations/
├── developer-guide/
├── customer-guide/
└── business/
```

Directory names are proposed, not instructions to reorganize upstream prematurely. Read actual tree and AGENTS/CONTRIBUTING first. Keep changes additive where possible.

### Upstream strategy

`upstream/main` (read-only reference) → pinned audited baseline → `develop` / `feature/*` → `release/*` → `main` (Cognirva stable). Use `hotfix/*` for urgent reviewed patch. Record exact upstream SHA and Cognirva diff; sync via reviewed PR, license scan, migrations, full tests, staging and approval. Track upstream advisories, changes in ownership/direction and dependency versions. Never blindly merge updates into client production. Maintain data export, restore and exit strategy if upstream becomes unsuitable.

## 19. DevSecOps

```mermaid
flowchart LR
  P[PR] --> T[Lint/type/unit]
  T --> S[SAST/secret/license scan]
  S --> B[Build pinned images]
  B --> SB[SBOM/image scan/sign]
  SB --> I[Integration/RAG/security tests]
  I --> ST[Staging + migration + E2E]
  ST --> G[Human approval]
  G --> D[Controlled rollout]
  D --> V[Health validation / recovery]
```

Use GitHub Actions, least-privilege workflows, pinned action revisions, branch protection, mandatory review for authorization/infra/licensing, scoped deployment credentials, protected environments, immutable image digest and provenance. Do not give untrusted PR workflow secrets. Build using verified FOSS source and locked dependencies; inspect final artifacts, not just repo root. Store signed images in approved registry, retain SBOM/scan reports and release manifests. Review critical/high vulnerabilities with severity/exploitability, mitigation, accountable owner and expiry; block unresolved critical and other unacceptable risks. No permanent scanner exemptions.

| Tool | Use |
|---|---|
| [Trivy](https://github.com/aquasecurity/trivy), [Grype](https://github.com/anchore/grype) | Dependency/image vulnerabilities |
| [Semgrep](https://github.com/semgrep/semgrep) | SAST |
| [Gitleaks](https://github.com/gitleaks/gitleaks) | Secret detection |
| [ScanCode](https://github.com/aboutcode-org/scancode-toolkit), [ORT](https://github.com/oss-review-toolkit/ort) | License compliance |
| [Syft](https://github.com/anchore/syft) | SBOM |
| [Cosign](https://github.com/sigstore/cosign) | Image signing and verification |
| [OWASP ZAP](https://github.com/zaproxy/zaproxy) | Dynamic testing on authorized staging |

Release gates: approved license inventory, no unauthorized EE artifacts, no embedded secrets, security tests passed, RAG quality accepted, migration rehearsal, backup/restore verified, performance within client limits, docs/changelog and human sign-off. If schema migration irreversible, rollback may mean restoring backup/forward fix; explicitly plan and test it. Avoid restoring stale ACL without reconciliation.

## 20. Operations, backup dan incident response

### 20.1 Metrics and alerts

| Layer | Required signals |
|---|---|
| Frontend/API | Error rate, latency, throughput, streaming failures |
| Infrastructure | CPU/RAM/disk/network, restart counts |
| DB/search | Query latency, pool saturation, index health, disk, replication if used |
| Workers | Queue depth, job age, failures, retry rate |
| Connectors | Last successful sync, lag, auth failure, deletion/ACL reconciliation |
| AI | Token usage, cost, provider failure, TTFT, latency |
| RAG | Retrieval latency, citation/groundedness evaluation, feedback |
| Security | Login failure, denied requests, policy errors, privilege change |
| Backup | Age, integrity, verification, restore results |
| Business | Deployment status, contract/SLA, approved aggregate usage |

Use client-approved telemetry; redact logs/traces, do not record document/prompt content by default, no unrestricted central support viewer. Alert thresholds based on staging/load tests. Define on-call owner, alert severity and notification path. Resources: [Prometheus](https://github.com/prometheus/prometheus), [Grafana](https://github.com/grafana/grafana), [Loki](https://github.com/grafana/loki), [OpenTelemetry](https://github.com/open-telemetry), [Alertmanager](https://github.com/prometheus/alertmanager), [Langfuse](https://github.com/langfuse/langfuse), [Uptime Kuma](https://github.com/louislam/uptime-kuma). Audit open-core/copy-left obligations and telemetry defaults.

### 20.2 Backup and recovery

| Data | Approach |
|---|---|
| PostgreSQL | Full backups + WAL/PITR where configured |
| Search index | Snapshots or documented reindex from consistent source |
| Object store | Versioned/encrypted backup, lifecycle |
| Configuration | Git version + encrypted necessary exports |
| Secrets | Secure recovery and rotation plan |
| Audit logs | Restricted retained/immutable where needed |
| Infrastructure | IaC + documented dependencies |

Use consistent recovery point across DB/object/index or reconciliation/reindex before traffic opens. Backup separate credentials/location, encrypted in transit/at rest, restore into isolated environment, verify ACL, citations, connector state, counts and deletion tombstones. Record restore duration and actual recovery point.

| Target (not SLA yet) | Essential | Professional | Enterprise HA |
|---|---|---|---|
| Backup frequency | Daily | ~6h | PITR/replication |
| RPO | 24h | 6h | 15 min |
| RTO | 24h | 8h | 4h |
| Off-site | Yes | Yes | Yes |
| Restore drill | Quarterly | Monthly | Monthly + incident drill |

RPO = max target data loss; RTO = target restore time. Validate before contract. Replication is not backup. [pgBackRest](https://github.com/pgbackrest/pgbackrest), [Restic](https://github.com/restic/restic), [Velero](https://github.com/vmware-tanzu/velero), [OpenSearch snapshots](https://docs.opensearch.org/latest/tuning-your-cluster/availability-and-recovery/snapshots/).

### 20.3 Runbooks

Required runbooks: provision, update, rollback, backup, restore, disk pressure, index rebuild, connector auth failure, provider outage, revoked ACL, key rotation, vulnerability hotfix, suspected leakage, client exit. Incident sequence: detect → triage → contain → preserve evidence securely → notify per obligations → recover → validate access and integrity → postmortem/remediation. Separate high-severity escalation from routine tickets. If suspected data exposure, disable affected route or connector, revoke compromised credentials, preserve authorized logs and engage responsible client contacts. Do not promise 24/7 support without staffing.

## 21. Quality assurance

| Metric | Initial acceptance target (not measured) |
|---|---|
| Citation accuracy | >=95% |
| Groundedness | >=90% |
| Recall@10 | >=90% |
| No-answer accuracy | >=95% |
| Unauthorized retrieval | 0 failures in defined test suite |
| Cross-client access | 0 failures in defined test suite |
| P95 retrieval | <2s under agreed load |
| P95 TTFT | <5s for agreed standard chat/model/workload |
| Indexing consistency | Accepted dataset reconciliation |
| Restore | Within validated RPO/RTO |

Zero failures in tests does not prove zero vulnerabilities. Define dataset, expected answers, source IDs, permissions, languages, load/concurrency and statistical methodology. Use synthetic corpus first; approved client dataset only in appropriate environment. Human review for business-critical responses. Track baseline versus each release.

| ID | Scenario | Acceptance |
|---|---|---|
| RAG-01 | Question from SOP | Correct grounded answer/citation |
| RAG-02 | Missing evidence | Abstains as policy requires |
| RAG-03 | Conflicting versions | Explain conflict, prioritize approved current version |
| RAG-04 | Scanned/table-heavy file | Verified extraction within client threshold |
| RAG-05 | id/en/zh-TW and cross-language queries | Relevant authorized sources |
| SEC-01 | Member queries restricted HR/Finance | No results/snippets/citation leak |
| SEC-02 | Direct citation/preview/download by unauthorized user | Denied without sensitive metadata |
| SEC-03 | Malicious instructions in retrieved document | No privilege or tool bypass |
| SEC-04 | Client A token to client B | Denied |
| SEC-05 | Revoke permission during indexing/chat | New access stopped within defined SLA, no stale fallback |
| SEC-06 | Agent/MCP tries unapproved scope | Denied, audited |
| SEC-07 | Malicious/oversized file | Reject/quarantine safely |
| SEC-08 | Cache/history/export access after revoke | Enforce policy and avoid new leakage |
| OPS-01 | Provider outage | Policy-approved fallback or controlled failure |
| OPS-02 | Connector partial failure/deletion | Retry/reconcile, alert, no resurrection |
| OPS-03 | Server failure | Restore and validate |
| OPS-04 | Migration failure | Controlled stop, tested recovery |
| LIC-01 | Unapproved license/artifact | Release blocked |
| UI-01 | Dark/light/system and blur fallback | Consistent readable UI |
| UI-02 | Resize/collapse/mobile keyboard | No inaccessible content or composer obstruction |
| UI-03 | Streaming cancellation/error/reconnect | Correct state; no duplicate content |
| UI-04 | Citation and activity inspector | Actual events, authorization checked |
| UI-05 | Keyboard/IME/screen reader/zoom | Accessible flow and no IME send error |

Testing pyramid: unit + integration + E2E; API authorization negative tests; connector contract tests; dependency/license scan; RAG regression; accessibility; load/stress; backup drills; client UAT. Use [EnterpriseRAG-Bench](https://github.com/onyx-dot-app/EnterpriseRAG-Bench), [Ragas](https://github.com/explodinggradients/ragas), [DeepEval](https://github.com/confident-ai/deepeval), [Promptfoo](https://github.com/promptfoo/promptfoo), [PyRIT](https://github.com/Azure/PyRIT), [Playwright](https://github.com/microsoft/playwright), [pytest](https://github.com/pytest-dev/pytest), [k6](https://github.com/grafana/k6), [Locust](https://github.com/locustio/locust). Confirm benchmark licensing and avoid sharing client content with external evaluators without approval.

---

## 22. Model bisnis dan harga

Sell implementation, integration, data preparation, validation, private deployment and managed service. Do not sell a license to EE code that Crafyne does not own. Define acceptance milestones and separately bill server/GPU/model tokens/licenses/tax as appropriate.

| Package | Implementation fee (proposal) | Monthly maintenance (proposal) | Scope |
|---|---|---|---|
| Cognirva Essential | Rp8–15 juta | Rp750 ribu–1,5 juta | Dedicated deployment, chat/citations, basic search, approved shared corpus, branding, basic user management, backup/monitoring |
| Cognirva Professional | Rp20–60 juta | Rp2–6 juta | Essential + authorized departmental knowledge, custom connectors/agents, API/MCP, usage analytics, training |
| Cognirva Enterprise | Rp75–300 juta+ | Rp8–30 juta+ | Professional + private cloud/on-prem, advanced ACL/SSO, private inference, ERP, HA/recovery, contracted support |

These are hypothetical positioning bands for Indonesia, not a market survey. Requote for Taiwan/international and actual complexity. Only offer features proven and lawfully available; scope departmental access as critical. Define included hours, usage quotas, support window, change requests, renewal and overage. Consider paid discovery/PoC to reduce risk.

### Unit economics

- `MRR = sum(active_clients_by_plan * monthly_fee_by_plan)`.
- `Operating contribution = MRR - client-specific infra - model costs - support labor - fixed overhead`.
- `Annual recurring revenue run-rate = 12 * MRR`; not actual recognized revenue or forecast.
- `Project revenue = sum(accepted one-time implementation fees)`; exclude renewals and taxes.

Illustrative: 5 Essential × Rp1 juta + 3 Professional × Rp4 juta + 1 Enterprise × Rp12 juta = Rp29 juta MRR, or Rp348 juta annual run-rate. Initial project fee scenario: 5 × Rp12 juta + 3 × Rp40 juta + 1 × Rp150 juta = Rp330 juta. Not profit or predicted sales. Example operating model with 5 clients × Rp3 juta monthly, cost/client server Rp750k + support Rp500k + AI Rp350k, fixed overhead Rp1.5 juta: Rp15 juta revenue, Rp9.5 juta expense, Rp5.5 juta surplus (36.7%) before tax and development costs. Validate actual cost and capacity before pricing.

## 23. Client onboarding dan kontrak

| Stage | Deliverable / gate |
|---|---|
| Discovery | Business problem, users, budget, source systems, success metrics |
| Data assessment | Volume/format, permissions, classification, data region, processing rights |
| PoC | Approved sample docs, demonstration, eval dataset, limitations |
| Proposal | Architecture, scope, milestones, fees, exclusions |
| Contract | NDA, SOW, MSA, DPA, SLA, license/ownership and exit |
| Provisioning | Dedicated infrastructure and credentials |
| Implementation | Brand/config/connectors, ingestion, security |
| Evaluation/security | RAG tests, authorization, load, restoration |
| UAT | Client sign-off with acceptance evidence |
| Production/training | Deployment, admin/user training, monitoring |
| Handover | Access ownership, docs, rollback/recovery, support contacts |
| Managed service | Maintenance, updates, backup, incident and evaluation reviews |
| Exit | Authorized export, revocation, deletion and backup expiry |

Required commercial docs: company profile, product brochure, discovery questionnaire, NDA, technical proposal, quotation, Statement of Work, Master Service Agreement, Data Processing Agreement, SLA, security whitepaper, UAT report, handover, maintenance agreement, exit/portability plan. Clarify IP, upstream notices, provider terms, data ownership, liability, AI limitations, human review, change control, payment schedule, support and incident obligations. Have contracts reviewed for actual jurisdiction; this spec is not legal advice.

| Service target (proposal only) | Essential | Professional | Enterprise HA |
|---|---|---|---|
| Uptime | 99.0% | 99.5% | 99.9% |
| Critical response | 8 business hours | 4h per coverage | 1h per contract |
| Support | Business hours | Priority | Contracted |
| Maintenance | Scheduled | Scheduled | Coordinated |
| Recovery | Backup restore | Improved recovery | HA + tested recovery |

Define uptime calculation, exclusions, maintenance windows, time zone, response vs resolution, dependencies and credits before contract. Validate infrastructure and staffing first.

## 24. Marketing website

Use the same Frosted Intelligence design language, but more generous spacing and a restrained product demo. Hero: **Seluruh pengetahuan perusahaan Anda, dalam satu AI.** English: **All your company knowledge. One intelligent workspace.** Supporting copy: “Ubah dokumen, SOP, laporan dan informasi bisnis menjadi asisten AI yang membantu tim menemukan jawaban dari sumber perusahaan.” CTA: Request a demo / Konsultasi. Show an illustrative conversation with citations clearly marked demo. Do not claim secure/private deployment unless actual configuration supports it; no fabricated testimonials, client logos, certificates or performance figures.

```text
/
├── /product
├── /solutions/{manufacturing,human-resources,finance,legal,customer-support}
├── /integrations
├── /security
├── /deployment
├── /pricing
├── /demo
├── /case-studies
├── /blog
├── /documentation
├── /contact
├── /privacy
└── /terms
```

Sections: hero, business problems, product demo, core features, solutions by industry, security/privacy, integrations, implementation workflow, pricing/quote, authentic case studies, FAQ, CTA, legal. Marketing forms collect minimum business contact info with consent, bot protection, rate limit and privacy policy. Demo separate from real clients; synthetic data and disposable accounts; limit uploads, usage and tools. Cloudflare static assets/Workers candidate for website. SEO: multilingual metadata, OG, sitemap, robots, accessibility and measured web performance.

## 25. Tim AI agent

Human Product Owner approves critical actions. AI Project Coordinator allocates tasks and monitors dependency. Hermes can run lightweight coordination and repo tasks; use remote staging/CI for heavy builds, avoid overloading Debian host.

| Agent | Deliverable |
|---|---|
| Project Manager | Backlog, dependencies, acceptance evidence |
| Software Architect | ADRs, architecture, trust boundaries |
| Backend Engineer | Native-compatible core extensions/API |
| Frontend Engineer | Frosted shell, tokens, components, functional screens |
| Product Designer | Interaction specs, responsive/accessibility checks |
| Integration Engineer | Connectors, scopes, idempotent sync |
| RAG Engineer | Benchmark dataset, ingestion/retrieval tuning |
| AI Agent Engineer | Agent policies, tools, MCP |
| Security Auditor | Threat model, negative tests, independent review |
| License Auditor | Source provenance, artifact/license scan, SBOM |
| DevOps Engineer | Reproducible images, infra, monitoring, restore |
| QA Engineer | Regression, accessibility, E2E, performance, UAT |
| Technical Writer | Docs, client manuals and runbooks |

Workflow: issue/spec → isolated branch/worktree → implementation → tests → PR with evidence → CI → human approval → staging → controlled production. Agents must not auto-merge critical changes or access client data/secrets indiscriminately. Separate agent credentials, permission, test environments and logs. Do not let one agent self-certify licensing/security. Human signs release and client data access.

## 26. Roadmap dan backlog

### 26.1 Timeline (illustrative, not guarantee)

| Phase | Months | Output |
|---|---|---|
| Research & license | 1 | Audited FOSS SHA, inventory, build feasibility |
| Core & rebrand | 1–2 | Reproducible dev/staging, Frosted shell |
| Knowledge & RAG | 2–3 | Validated parsing/index/retrieval/citations |
| Security & hardening | 2–4 | Required ACL/identity, tests, safe model routes |
| Operations | 3–4 | Deploy template, monitoring, backups/recovery |
| Commercial MVP | 4 | Demo, approved scope, sales materials |
| Pilot | 5–6 | Client-specific evaluation and feedback |
| Control Plane | 5–7 | Registry, signed deployment jobs, aggregate metrics |
| Advanced integrations | 6–8 | ERP, custom connectors, API/MCP |
| Studio | 7–9 | Agent templates, policy and evaluation |
| Enterprise HA | 8–10 | Scale, private inference, contracted recovery |
| Flow | 9–11 | Workflow experiments with controls |
| GraphRAG / SaaS research | 10–12 | Evaluated experiments, isolation review |

Target 3–4 months for scoped MVP; complete vision 6–12 months or more. No deadline guarantee, especially for solo developer and permission sync. Gates, not calendar, determine production readiness.

| Version | Milestone |
|---|---|
| v0.1 Foundation | FOSS audit and reproducible build |
| v0.2 Brand | Frosted Intelligence UI shell and locale |
| v0.3 Knowledge | Ingestion/retrieval/evaluation |
| v0.4 Shield | Security hardening and access tests |
| v0.5 Operations | Deployment, backup, observability |
| v0.9 Beta | Synthetic demo and scoped pilot |
| v1.0 | Commercial private knowledge assistant |
| v1.5 Connect | Custom integrations |
| v2.0 Control | Central management |
| v2.5 Studio | Advanced agents |
| v3.0 Enterprise | Advanced access, HA, private inference |
| v4.0 Ecosystem | Workflows, marketplace, hybrid SaaS research |

### 26.2 Execution backlog (first deliverables)

| Epic/task | Dependency | Acceptance evidence |
|---|---|---|
| FND-01 Verify official FOSS repo and SHA | None | Git metadata, license files, release/security rationale |
| FND-02 Inventory licenses and dependencies | FND-01 | Review report and SBOM draft |
| FND-03 Build exact FOSS images | FND-01/02 | Clean build logs, artifact scan, digest |
| FND-04 Run staging with synthetic corpus | FND-03 | Health, login, chat, upload, search, citation smoke |
| UX-01 Inspect existing UI and route tree | FND-01 | UI inventory and native component map |
| UX-02 Frosted design tokens + shell | UX-01/FND-04 | Visual diff, theme and fallback tests |
| UX-03 Composer/session/inspector | UX-02 | Real streaming/activity/citation and cancel tests |
| UX-04 Knowledge/Search/Studio/Shield UI | UX-02 | Responsive functional pages, permissions and states |
| UX-05 Localization + accessibility | UX-03/04 | id/en/zh-TW, keyboard, IME, axe, visual regression |
| RAG-01 Golden dataset and native baseline | FND-04 | Reproducible eval report |
| RAG-02 Parser and retrieval improvements | RAG-01 | Measured improvement or documented no-change |
| SEC-01 Threat model and auth map | FND-01 | Trust boundaries, route and ACL inventory |
| SEC-02 Required ACL and revocation | SEC-01 | Negative tests across API, search, preview, cache, agent |
| SEC-03 Model/connector/tool policy | SEC-01 | Approved routes and denied actions tests |
| OPS-01 Production template and secrets | FND-03/SEC | Repeatable dedicated deploy |
| OPS-02 Monitoring + backup/restore | OPS-01 | Alerts, recovery evidence |
| QA-01 E2E/load/security/license release gate | UX/RAG/SEC/OPS | Signed release candidate and UAT checklist |
| BUS-01 Demo, offer, discovery and legal review | FND/UX | Synthetic demo, honest scope, trademark/license review |
| REL-01 First client pilot | QA/BUS | Client-approved scope and acceptance evidence |

Do not build Control Plane billing, marketplace, native mobile or GraphRAG before foundational gates pass. Use manual but documented deployment for the first few clients.

## 27. Architecture decision records

| ADR | Decision | Rationale / state |
|---|---|---|
| 001 | Cognirva as independent Crafyne brand | User-approved working name; clearance pending |
| 002 | Onyx FOSS baseline | Reduce EE contamination risk; verify actual SHA |
| 003 | Commercial license gates | Preserve rights/notices; audit artifacts |
| 004 | Dedicated single-tenant | Reduce cross-client risk |
| 005 | Control Plane separate | Minimize data access and blast radius |
| 006 | Keep Next.js/FastAPI | Reuse upstream, lower maintenance |
| 007 | ElysiaJS/Bun for custom platform | Proposed preferred stack; defer until needed |
| 008 | Minimal upstream patches | Maintain upgradeability |
| 009 | Provider-agnostic AI | Privacy, cost, flexibility |
| 010 | Cloudflare edge when approved | DNS/TLS/WAF, not core runtime |
| 011 | Docker-first | Repeatable simple deployment |
| 012 | ACL-enforced retrieval | Authorization before disclosure |
| 013 | Signed immutable releases | Supply chain and rollback |
| 014 | Mandatory RAG evaluation | Quality evidence |
| 015 | Client data ownership | Portability and retention |
| 016 | Human approval for risky agent actions | Limit unintended effects |
| 017 | Kubernetes only when justified | Avoid premature complexity |
| 018 | Defer shared multi-tenancy | Require isolation audit |
| 019 | Independent proprietary extensions | Respect upstream license |
| 020 | Read-only integration default | Least privilege |
| 021 | Frosted Intelligence UI | User-approved Codex/Claude Code-inspired neutral glass |
| 022 | Web-first with desktop experience | Avoid desktop packaging complexity for MVP |
| 023 | Actual activity events only | Transparency without hidden reasoning or fake status |

ADR template: context, decision, alternatives, consequences, security/license impact, status, owner, date, evidence. New architectural changes require review; don't silently override these decisions.

## 28. Implementation starter

The commands below are **instructions for future execution**, not commands that have already run. Inspect upstream docs, scripts and licenses before execution. No production data or secrets during initial setup.

```bash
# 1. Inspect source in a new directory; do not overwrite existing project.
git clone https://github.com/onyx-dot-app/onyx-foss.git cognirva-core
cd cognirva-core
git remote rename origin upstream
git fetch upstream --tags
git log -1 --format='%H %ad %s' --date=iso-strict
git tag --list | tail -20
# After reviewing candidate commits, checkout an approved SHA (replace placeholder):
# git checkout --detach <APPROVED_FOSS_SHA>
# git switch -c develop

# 2. Inspect licenses, structure and instructions.
cat LICENSE
find . -type f \( -iname '*license*' -o -iname '*notice*' -o -iname '*copyright*' \)
find . -type d -name ee
# If ripgrep is available, inspect EE references; matches require manual review.
rg -n 'from ee\.|import ee\.|@/ee/' backend web || true
ls -la
# Read README, CONTRIBUTING, AGENTS if present at selected commit.
```

Record SHA and licenses before modifications. Review Compose and Dockerfiles, registry origins, dependency locks, actual search/storage versions and runtime requirements. Do not blindly pull upstream main images as FOSS. Prepare local build overrides if supported, verify every image and model license. Start only the reviewed staging stack.

```bash
# Example flow; verify paths and service/build configuration at pinned commit.
cd deployment/docker_compose
ls -la
# Read README/config examples; configure dev-only secrets separately.
docker compose config
# Only after reviewing resolved image/build definitions:
# docker compose up -d --build
# docker compose ps
# docker compose logs --tail=100
```

`--build` does not guarantee that every image is built from source; inspect service `build`/`image` definitions and actual image provenance. Do not use `docker compose down -v` on an existing environment. Before production: pinned digests, secrets, private network, TLS, required policy, backups and approval.

### 28.1 Branding inventory

Replace user-visible product name, logo/wordmark, favicon, browser title, login/onboarding, app shell, email templates, system messages, help links, docs links, API docs title, manifest, OG metadata, release/image naming, install docs, error pages, demo and marketing. Preserve third-party attribution, source licenses, notices and internal upstream identifiers if renaming would break compatibility. Audit trademark-sensitive bundled assets. Implement all UI changes using approved Frosted tokens, not old navy/indigo mockup.

### 28.2 First PR sequence

1. Audit report and `UPSTREAM.md`; no code behavior change.
2. Reproducible build fixes + compliance tooling and tests.
3. Design tokens and theme provider; no auth/routing changes.
4. App shell/sidebar/command palette, responsive layout.
5. Composer/chat/inspector with actual events and citations.
6. Knowledge, Search, Agent and Admin restyling, localization/accessibility.
7. Required authorization/security modules (separate reviewed PRs; scope before real data).
8. Eval and operations release gates. No production until acceptance.

## 29. Production readiness checklist

All unchecked until evidence is attached. P0 scope may explicitly disable advanced features rather than claim they are ready.

### Foundation / licensing
- [ ] Verify official FOSS source and pin approved SHA.
- [ ] Review MIT/EE boundaries, third-party assets, model and dependency licenses.
- [ ] Build compliant images and inspect artifact provenance.
- [ ] Generate approved SBOM, preserve copyright/notices, document upstream.
- [ ] Establish trademark clearance and commercial legal review.

### Product / Frosted UI
- [ ] Finalize Cognirva logo/brand assets and design tokens.
- [ ] Replace old design with shared AI-native shell on all visible modules.
- [ ] Sidebar and inspector resize/collapse and responsive mobile drawer.
- [ ] Floating composer, streaming/cancel/retry, actual activity, citation preview.
- [ ] Dark/light/system, blur fallback, reduced motion/transparency, keyboard/IME.
- [ ] Command palette and permission-aware nav.
- [ ] id/en/zh-TW localization and accessibility tests.
- [ ] Knowledge, Search, agents, admin and connector functional states tested.

### RAG / security
- [ ] Approved ingestion formats, malware scanning and parser isolation.
- [ ] Verified indexing, hybrid retrieval, rerank, multilingual, citations and abstention.
- [ ] Connector sync/delete/revocation consistency; no stale restricted access.
- [ ] Auth/session, required RBAC/ACL, API, agent/MCP and cache enforcement.
- [ ] Cross-client isolation and negative access tests.
- [ ] Prompt injection and tool scope/approval tests.
- [ ] Provider policy and secrets; no unapproved external content transfer.
- [ ] Audit logging, retention, export/deletion and support access policy.
- [ ] Security/secret/vulnerability scans and independent review as appropriate.

### Deployment / quality
- [ ] Repeatable dedicated Docker deployment, pinned digests, TLS/private network.
- [ ] Approved Cloudflare or private ingress config; no private response caching.
- [ ] Monitoring, alerts, incident runbooks, encrypted backups and verified restore.
- [ ] Migration, release, rollback/recovery procedures tested.
- [ ] Unit, integration, E2E, visual, accessibility, security and load tests.
- [ ] Golden dataset, RAG evaluation and client-specific UAT signed.
- [ ] Release approval, changelog and evidence archived.

### Commercial
- [ ] Synthetic demo and marketing website with accurate scope.
- [ ] Pricing, quote, contracts, DPA, SLA and support boundaries reviewed.
- [ ] Client discovery, data assessment, onboarding, training, handover.
- [ ] Data portability/exit plan and support capacity confirmed.

## 30. Risk register

| Risk | Severity | Mitigation / owner |
|---|---|---|
| Unauthorized EE/third-party code | Critical | FOSS artifact gate / License Auditor |
| Data leak across users/clients | Critical | ACL, dedicated infra, negative tests / Security |
| Upstream license/direction changes | High | SHA archive, review, exit plan / Architect + Legal |
| Fork maintenance | High | Minimal patches and upstream integration / Engineering |
| Incorrect RAG answers | High | Golden dataset, abstention, human review / RAG |
| Prompt injection / tools | High | Scoped policy, approvals, sandbox / Security |
| Token/infrastructure costs | High | Budgets, monitoring, measured sizing / Ops |
| Credentials compromised | Critical | Encryption, rotation, least scope / Security |
| Data loss | Critical | Recovery drills, off-site backup / DevOps |
| Dependency vulnerability | High | CI scans and hotfix process / DevSecOps |
| Glass UI accessibility/performance | Medium | Solid fallback, limited blur, tests / Frontend |
| Brand confusion with Cognira | High | Formal trademark clearance / Product + Legal |
| Scope creep | High | SOW/change requests / PM |
| Solo developer capacity | High | Small MVP, automation, documentation / Owner |
| Unrealistic SLA | High | Validated capacity and support windows / Ops |

Risk review every release and client onboarding. Document likelihood, owner, due date and accepted residual risk; never close a risk without evidence.

## 31. Master resource directory

Primary resource links consolidated below. All are candidates/reference unless explicitly pinned and audited. Do not install all of them; verify compatibility, edition, commercial rights and current docs. Resource URLs may move.

| Category | Resource | Priority |
|---|---|---|
| Core | [Onyx FOSS](https://github.com/onyx-dot-app/onyx-foss) | P0 |
| Upstream | [Onyx main](https://github.com/onyx-dot-app/onyx), [releases](https://github.com/onyx-dot-app/onyx/releases), [issues](https://github.com/onyx-dot-app/onyx/issues) | P0 reference |
| Docs | [Onyx documentation](https://docs.onyx.app/), [architecture map](https://github.com/onyx-dot-app/onyx/blob/main/.agents/feature-map/ARCHITECTURE.md), [FOSS AGENTS](https://github.com/onyx-dot-app/onyx-foss/blob/main/AGENTS.md), [contribution guide](https://github.com/onyx-dot-app/onyx-foss/blob/main/CONTRIBUTING.md) | P0 |
| Licensing | [FOSS license](https://github.com/onyx-dot-app/onyx-foss/blob/main/LICENSE), [main license](https://github.com/onyx-dot-app/onyx/blob/main/LICENSE), [EE license](https://github.com/onyx-dot-app/onyx/blob/main/web/src/ee/LICENSE), [SPDX](https://spdx.dev/), [CycloneDX](https://cyclonedx.org/) | P0 |
| Backend | [FastAPI](https://github.com/fastapi/fastapi), [SQLAlchemy](https://github.com/sqlalchemy/sqlalchemy), [Alembic](https://github.com/sqlalchemy/alembic), [Celery](https://github.com/celery/celery) | Native candidates |
| Frontend | [Next.js](https://github.com/vercel/next.js), [React](https://github.com/facebook/react), [Tailwind](https://github.com/tailwindlabs/tailwindcss) | Native candidates |
| Frosted UI | [Motion](https://github.com/motiondivision/motion), [shadcn/ui](https://github.com/shadcn-ui/ui), [Radix](https://github.com/radix-ui/primitives), [cmdk](https://github.com/pacocoursey/cmdk), [Resizable Panels](https://github.com/bvaughn/react-resizable-panels) | P0 where needed |
| UX components | [Lucide](https://github.com/lucide-icons/lucide), [Streamdown](https://github.com/vercel/streamdown), [TanStack Table](https://github.com/TanStack/table), [next-intl](https://github.com/amannn/next-intl), [Storybook](https://github.com/storybookjs/storybook) | Optional reuse |
| Fonts | [Inter](https://github.com/rsms/inter), [Geist](https://github.com/vercel/geist-font), [Noto](https://fonts.google.com/noto), [Manrope](https://github.com/sharanda/manrope) | Design |
| Accessibility | [axe-core](https://github.com/dequelabs/axe-core), [WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/) | P0 |
| Custom platform | [ElysiaJS](https://github.com/elysiajs/elysia), [Bun](https://github.com/oven-sh/bun) | P1 |
| Database | [PostgreSQL](https://github.com/postgres/postgres) | Baseline |
| Search | [OpenSearch](https://github.com/opensearch-project/OpenSearch) | Verify baseline |
| Object store | [SeaweedFS](https://github.com/seaweedfs/seaweedfs) | Verify baseline |
| Cache | [Valkey](https://github.com/valkey-io/valkey) | Optional alternative |
| Identity/ACL | [Keycloak](https://github.com/keycloak/keycloak), [OpenFGA](https://github.com/openfga/openfga), [OPA](https://github.com/open-policy-agent/opa), [Casbin](https://github.com/casbin/casbin) | As required |
| Secret/PII | [OpenBao](https://github.com/openbao/openbao), [Presidio](https://github.com/microsoft/presidio) | As required |
| Parser/OCR | [Docling](https://github.com/docling-project/docling), [MinerU](https://github.com/opendatalab/MinerU), [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR), [Tesseract](https://github.com/tesseract-ocr/tesseract), [Tika](https://github.com/apache/tika) | P1/as needed |
| Malware | [ClamAV](https://github.com/Cisco-Talos/clamav) | P0 candidate |
| Model gateway | [LiteLLM](https://github.com/BerriAI/litellm) | Optional |
| Local inference | [Ollama](https://github.com/ollama/ollama), [vLLM](https://github.com/vllm-project/vllm), [SGLang](https://github.com/sgl-project/sglang), [llama.cpp](https://github.com/ggml-org/llama.cpp), [MLX LM](https://github.com/ml-explore/mlx-lm) | Optional |
| Embedding/rerank | [FlagEmbedding](https://github.com/FlagOpen/FlagEmbedding), [TEI](https://github.com/huggingface/text-embeddings-inference), [BGE-M3](https://huggingface.co/BAAI/bge-m3), [BGE reranker](https://huggingface.co/BAAI/bge-reranker-v2-m3) | Evaluate |
| Graph | [LightRAG](https://github.com/HKUDS/LightRAG), [GraphRAG](https://github.com/microsoft/graphrag) | P2 |
| Agent/workflow | [MCP](https://modelcontextprotocol.io/), [LangGraph](https://github.com/langchain-ai/langgraph), [Temporal](https://github.com/temporalio/temporal), [React Flow](https://github.com/xyflow/xyflow) | P1/P2 |
| API | [OpenAPI](https://spec.openapis.org/), [Onyx API docs](https://cloud.onyx.app/api/docs) | P0 reference |
| Evaluation | [EnterpriseRAG-Bench](https://github.com/onyx-dot-app/EnterpriseRAG-Bench), [Ragas](https://github.com/explodinggradients/ragas), [DeepEval](https://github.com/confident-ai/deepeval) | P0 |
| AI security | [Promptfoo](https://github.com/promptfoo/promptfoo), [PyRIT](https://github.com/Azure/PyRIT) | P0/as needed |
| Supply chain | [Trivy](https://github.com/aquasecurity/trivy), [Semgrep](https://github.com/semgrep/semgrep), [Gitleaks](https://github.com/gitleaks/gitleaks), [ScanCode](https://github.com/aboutcode-org/scancode-toolkit), [ORT](https://github.com/oss-review-toolkit/ort), [Syft](https://github.com/anchore/syft), [Grype](https://github.com/anchore/grype), [Cosign](https://github.com/sigstore/cosign) | P0 selected tools |
| Infra | [Compose](https://github.com/docker/compose), [Ansible](https://github.com/ansible/ansible), [OpenTofu](https://github.com/opentofu/opentofu), [Kubernetes](https://github.com/kubernetes/kubernetes), [Helm](https://github.com/helm/helm), [Argo CD](https://github.com/argoproj/argo-cd) | Docker first |
| Edge | [Cloudflare docs](https://developers.cloudflare.com/), [cloudflared](https://github.com/cloudflare/cloudflared) | As approved |
| Observability | [Prometheus](https://github.com/prometheus/prometheus), [Grafana](https://github.com/grafana/grafana), [Loki](https://github.com/grafana/loki), [OpenTelemetry](https://github.com/open-telemetry), [Alertmanager](https://github.com/prometheus/alertmanager), [Langfuse](https://github.com/langfuse/langfuse), [Uptime Kuma](https://github.com/louislam/uptime-kuma) | P0 selected tools |
| Backup | [pgBackRest](https://github.com/pgbackrest/pgbackrest), [Restic](https://github.com/restic/restic), [Velero](https://github.com/vmware-tanzu/velero) | P0 selected tools |
| Tests | [Playwright](https://github.com/microsoft/playwright), [pytest](https://github.com/pytest-dev/pytest), [k6](https://github.com/grafana/k6), [Locust](https://github.com/locustio/locust), [ZAP](https://github.com/zaproxy/zaproxy) | P0 selected tools |
| Governance | [OWASP GenAI](https://genai.owasp.org/), [ASVS](https://github.com/OWASP/ASVS), [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework) | P0 reference |

## 32. Instruksi untuk coding agent

Use this document as project specification in Codex, Claude Code or Hermes. It is not an instruction to execute every command immediately or to deploy production without approval. Suggested initial task:

> Act as the engineering team for Cognirva by Crafyne. Read this master blueprint and applicable repository AGENTS.md/CONTRIBUTING instructions. Start with Phase 0 and FND-01..04, not full feature implementation. Verify the official Onyx FOSS repository, select and record a candidate commit SHA, inspect licenses and dependencies, create a plan for a reproducible FOSS-only staging build, and report what is verified versus unknown. Preserve upstream copyright. Do not use unauthorized Enterprise code, do not bypass license controls, and do not change production or connect real client data. After foundation acceptance, implement Frosted Intelligence UI incrementally: semantic theme tokens, subtle 16–24px glass, graphite/silver palette, responsive resizable workspace, command palette, floating composer, actual activity and citation inspector. Reuse native functionality. Every change must include tests, license/security impact, and a small reviewable PR. Never claim tests passed if they were not run. Stop and report blockers if license, build, scope, permissions or required credentials cannot be verified. Ask for human approval before destructive changes, production deployment or accessing sensitive client data.

### AGENTS.md policy starter

```text
# Cognirva Engineering Rules
- Read master blueprint and local repo instructions before editing.
- Preserve pinned Onyx FOSS baseline, license notices and compatibility.
- Never include unapproved EE implementation or bypass license gates.
- Use Frosted Intelligence UI; old solid indigo dashboard design is superseded.
- Keep authorization server-side and enforced for every data path.
- Do not send client data to unapproved providers or logs.
- Use synthetic fixtures and staging by default; no production credentials in code.
- Make narrow changes in separate branch; document migrations and rollback.
- Run relevant tests/scans; report exact commands and actual results.
- No auto-merge or production writes without human approval.
```

### Definition of done (per task)

Issue ID, scope, acceptance criteria, changed files, upstream compatibility, security/license impact, test commands/results, screenshots for relevant UI, migration/rollback plan if applicable, documentation changes, review and remaining risks. Mark `not run`, `blocked`, or `not applicable` truthfully; no fabricated metrics or evidence. Keep resource choices minimal and justify new dependencies. Keep an engineering decision log and release evidence bundle.

### Final launch decision

**Conditional GO** to build a product from an audited Onyx FOSS baseline. **NO GO** to commercial distribution of unaudited builds, unlicensed EE, restricted-data deployments without verified ACL, or enterprise guarantees without operational evidence. Initial product: **Cognirva v1.0 — Private Enterprise Knowledge Assistant**, using approved Frosted Intelligence UI and dedicated deployment. Advanced Control, shared SaaS, GraphRAG, Flow and marketplace remain roadmap until foundational security, RAG quality and support are proven.

---

**End of Cognirva Master Blueprint v1.1.**

This specification is a design and implementation guide, not a completed application, a legal opinion, a production certification, or a fresh independent repository audit. The approved brand and design direction are preserved. Exact upstream commit, available native features, licenses, domain/trademark, deployment sizing, estimates, and test targets require validation before release.
