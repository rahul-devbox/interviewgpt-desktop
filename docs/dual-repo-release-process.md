# InterviewGPT Dual-Repository Release Architecture

InterviewGPT Desktop, distributed as SysCore, uses a source-private, artifacts-public release model.

- Product website: [https://www.interviewgpt.in](https://www.interviewgpt.in)
- Website downloads: [https://www.interviewgpt.in/download](https://www.interviewgpt.in/download)
- Public releases: [interviewgpt-desktop/releases](https://github.com/rahul-devbox/interviewgpt-desktop/releases)

## Repository Split

- Private source repo: `app-interviewgpt`
- Public release repo: `interviewgpt-desktop`

The private repo owns source code, packaging logic, and validation. The public repo builds the macOS files and holds the releases.

## Why The Split Exists

Desktop binaries are always inspectable. Obfuscation, ASAR packaging, code signing, and notarization can raise the cost of reverse engineering, but they do not make a client secret.

The correct security boundary is:

1. private source code stays in the private repo
2. release binaries are generated from an exact approved commit SHA
3. only binaries and release metadata are published publicly
4. secrets and sensitive business logic remain on the server

## Trust Boundaries

The desktop app must never be treated as a trusted environment for:

- backend secrets
- Supabase service credentials
- Clerk secrets
- payment secrets
- licensing secrets
- server-side authorization decisions

The desktop app is responsible for UI and client execution only. Sensitive operations remain on the backend.

## Release Flow

1. The approved version is committed and pushed to `app-interviewgpt/main`. The push runs checks only.
2. This repository's workflow is started by hand with the version and the exact source commit SHA.
3. The workflow validates the request, checks out that commit, runs the full checks and builds the macOS files.
4. The workflow attests the files it built and puts them in a draft release.
5. The owner's PC builds and signs the Windows files from the same commit.
6. The private script `publish-windows-release.cjs` uploads the Windows files, the portable update manifest and the checksums to the draft, checks that the release is complete, and makes it public.
7. Users download through the InterviewGPT website or directly from GitHub Releases.

The commands are in [RELEASING.md](./RELEASING.md).

## Build Outputs

The current desktop release flow produces:

- Windows NSIS installer
- Windows portable executable
- macOS DMG
- macOS ZIP
- `latest.yml`
- `latest-mac.yml`
- `portable-win.json`
- `checksums.sha256`
- `sbom.cyclonedx.json`
- `release-manifest.json`
- GitHub artifact attestations for the files built by the workflow (not the Windows files)

## Version Control Rule

The release tag must always equal:

```text
v<package.json version>
```

Example:

- package version: `<version>`
- release tag: `v<version>`

## Signing Model

Windows files are signed with a publicly trusted code-signing certificate issued by Certum to "Aman Koltewar", the InterviewGPT publisher. Its key is only reachable on the owner's PC through SimplySign Desktop, so no workflow builds or signs Windows files. The signature and timestamp of every Windows program are verified before publication.

macOS signing and notarization are conditional:

- macOS signs when `MAC_CSC_LINK` is configured
- macOS notarizes when valid Apple API credentials are configured
- unsigned macOS builds still complete when signing material is absent

## Security Summary

Safe pattern:

- client UI in Electron
- authentication and authorization on the web/backend
- data access on the web/backend
- secrets on the server
- public repository limited to artifacts and metadata

Unsafe pattern:

- putting backend secrets in the desktop app
- publishing private desktop source in the public repo
- using the client as the trust boundary for business-critical enforcement
