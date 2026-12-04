# EE Boundary Remediation Plan

> **For agentic workers:** Execute inline with `executing-plans`. Verify each task before moving on.

**Goal:** Remove the Onyx Enterprise source boundary from the pinned FOSS tree and produce a buildable, EE-free core snapshot.

**Architecture:** Keep the upstream structure. Replace the small number of EE imports with MIT/Cognirva implementations, delete Enterprise source trees and EE-only tests, then build the web and backend images from source.

**Spec:** `docs/upstream/LICENSE-AUDIT.md`, ADR-0001.

## Global Constraints

- Do not copy Enterprise implementation code.
- Preserve MIT copyright and notices.
- Keep changes minimal and reviewable.
- Do not claim a clean build until the build and artifact scan pass.
- Do not distribute images until the artifact scan is clean.

## Tasks

### Task 1: Branch and baseline

- Rename `origin` to `upstream` in the pinned clone.
- Create branch `cognirva/ee-remediation`.
- Record base SHA.
- Verify the tree is clean.

### Task 2: Replace web EE imports

- Add `web/src/lib/search/svc.ts` with the search API client.
- Replace `AgentKnowledgePane` import.
- Replace `QueryControllerProvider` with a CE provider.
- Add `SearchUnavailable` and replace both SearchUI imports.
- Replace the standard-answer hook in the Slack channel pages with the CE response.
- Move the usage report type into the local view types.
- Replace the EE provider test with a CE provider test.
- Delete `web/src/ee` and `web/src/app/ee`.

Acceptance: no `@/ee` or `@/app/ee` imports remain outside deleted paths; web typecheck or build reaches the compile step.

### Task 3: Remove backend EE source

- Delete `backend/ee`, EE test directories, and the 8 EE-dependent scripts/alembic helpers.
- Remove the EE source copy and EE script copies from `backend/Dockerfile`.
- Remove the Enterprise label text from both Dockerfiles.
- Keep third-party dependency manifests unless the build proves they are unused.

Acceptance: no non-test Python file imports `ee.*`; Dockerfile does not copy `ee` source.

### Task 4: Build web image

- Run `docker build` for `web` with the pinned Dockerfile.
- Fix compile errors caused by removed EE paths.
- Record the image ID.

### Task 5: Build backend image

- Run `docker build --target runtime` for `backend`.
- Fix build errors caused by removed EE paths.
- Record the image ID.

### Task 6: Artifact scan and report

- Scan the built images for Enterprise markers: `web/src/ee`, `backend/ee`, `Onyx Enterprise License`, `/admin/hooks` EE views.
- Run the upstream web unit tests if the toolchain is available.
- Update `LICENSE-AUDIT.md` and the delivery report with verified results.
- Export the branch diff as `patches/0001-remove-enterprise-boundary.patch`.

## Review Focus

- A build that still resolves an EE module through a path we missed.
- A CE page that now renders a dead control or empty route.
- A backend entrypoint that imports a deleted script.
- A Dockerfile that copies EE source or EE requirements into the image.
- A test that only mocks EE behavior and no longer tests the CE path.
