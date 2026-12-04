# Third-Party Notices

Cognirva is built on top of open-source software. This file records known first-party license artifacts from the pinned upstream tree. It is not yet a complete dependency notice file.

## Onyx FOSS

- Source: https://github.com/onyx-dot-app/onyx-foss
- Pinned commit: `72bf856acf597b14db0561c3ff0a68f0e798c074`
- License: MIT
- Copyright: Copyright (c) 2023-present DanswerAI, Inc.
- Full text: `LICENSES/ONYX-MIT.txt`

The MIT permission notice and copyright notice must be included in all copies or substantial portions of the software.

## Chrome extension

- Path upstream: `extensions/chrome/LICENSE`
- License: MIT
- Copyright: Copyright (c) 2025 DanswerAI, Inc.

## Terraform provider

- Path upstream: `terraform-provider-onyx/LICENSE`
- License: MIT
- Copyright: Copyright (c) 2023-present DanswerAI, Inc.

## Enterprise-licensed files

The pinned upstream tree contains files under the Onyx Enterprise License in `web/src/ee` and `web/src/app/ee`. Those files are **not** covered by this notice and must not be distributed without a valid Enterprise agreement. See `docs/upstream/LICENSE-AUDIT.md`.

## Pending

- Transitive Python and npm package notices.
- Model weight licenses.
- Fonts, icons, sample documents, and other bundled assets.
- Container base image notices.

A complete `THIRD_PARTY_NOTICES.md` is a release gate, not a one-time file. Update it with every dependency change.
