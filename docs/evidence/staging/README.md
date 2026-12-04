# Staging Evidence

Captured from the local compose stack on 2026-11-27. Synthetic data only.

| File | What it shows |
|---|---|
| `login.jpeg` | Upstream login page before the Cognirva branding increment |
| `cognirva-login.jpeg` | Cognirva login page with the provisional mark and frosted card |
| `cognirva-sidebar.jpeg` | Cognirva wordmark in the unfolded app sidebar |
| `cognirva-workspace.jpeg` | Frosted workspace shell with graphite canvas, glass sidebar, and glass composer |
| `gemma4-answer.jpeg` | Gemma 4 answer with internal-search citations |
| `gemma4-citation.jpeg` | Gemma 4 citation opens the handbook |
| `gemma4-verification.txt` | Worker, Onyx chat, streaming, and citation checks |
| `branding-verification.txt` | Browser, computed-style, test, and image details for the branding and shell increment |
| `chat-citation.jpeg` | Chat answer with a citation chip, using the deterministic mock model |
| `citation-source-panel.jpeg` | The citation chip opens the cited source document |
| `document-explorer.jpeg` | Admin Document Explorer with five indexed synthetic documents |
| `stack-status.txt` | Running services, ports, image IDs, and trimmed Celery programs |
| `post-fix-verification.txt` | New image IDs, Craft beat gating, health, console, and search results after the fixes |
| `hardened-ports.txt` | Docker port mappings and host port checks after the hardening overlay |
| `api/member-search-annual-leave.json` | Member search returns the public handbook first |
| `api/member-search-restricted-marker.json` | Member search does not return the private document |
| `api/admin-search-restricted-marker.json` | Admin search does return the private document |
| `api/chat-ollama-tool-call.json` | Local Ollama executed `internal_search`, but its answer was wrong |
| `api/chat-citation-mock.json` | Citation processor mapped `[[1]]` to a document |

The screenshots show the upstream Onyx interface, not the separate Frosted
Intelligence demo in `apps/demo`. They are staging evidence, not a design review
or a production approval.

Credentials are not included. They live in the gitignored `test-results/`
directory.
