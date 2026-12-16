# GitHub Configuration for InterviewGPT Desktop Releases

This document defines the GitHub configuration for publishing the InterviewGPT desktop application, distributed as SysCore, from a private source repository to this public release repository.

- Product website: [https://www.interviewgpt.in](https://www.interviewgpt.in)
- Private source repository: `rahul-devbox/app-interviewgpt`
- Public release repository: `rahul-devbox/interviewgpt-desktop`

## Private source repository

No Actions secrets or variables are needed in `app-interviewgpt`. Its only workflow, `checks.yml`, runs `npm run check` on a push to `main` and never releases anything.

## Public release repository

The workflow reads the private source through the **InterviewGPT Desktop Release** GitHub App
owned by `rahul-devbox` (no personal access tokens, nothing that expires). Each run mints a
one-hour installation token with `actions/create-github-app-token`, limited to
`app-interviewgpt` with Contents read-only.

Configure in `interviewgpt-desktop`:

- Variable `RELEASE_APP_CLIENT_ID`: the app's Client ID
- Secret `RELEASE_APP_PRIVATE_KEY`: the app's private key (`.pem`)

The app (Settings → Developer settings → GitHub Apps → InterviewGPT Desktop Release) needs
the repository permissions Contents: read-only and Metadata: read-only, no webhook, and an
installation on `app-interviewgpt`.

Draft releases are created with the workflow's own token. The Windows files are uploaded, and
the release is made public, with the owner's `gh` sign-in on the owner's PC.

## Release signing secrets

There are no Windows signing secrets: Windows files are signed on the owner's PC (see [RELEASING.md](./RELEASING.md#signing-behavior)).

Optional macOS signing and notarization use:

- `MAC_CSC_LINK`
- `MAC_CSC_KEY_PASSWORD`
- `APPLE_API_KEY`
- `APPLE_API_KEY_ID`
- `APPLE_API_ISSUER`

macOS credentials would be repository-level Actions secrets; none are configured today. The release workflow does not use a GitHub environment, so releases do not create deployment records.

## Recommended repository settings

- Enable GitHub Actions.
- Set default workflow token permissions to **Read repository contents and packages**.
- Keep pull-request approval permission disabled for workflow tokens.
- Restrict write access and secrets to trusted release operators.
- Keep the repository homepage set to [https://www.interviewgpt.in](https://www.interviewgpt.in).

The workflow explicitly requests the narrow write permissions needed for artifact attestations and draft releases.

## Versioning contract

The release workflow requires exact alignment:

```text
package version: <version>
release tag:     v<version>
```

The version is raised by hand in the private repository. The workflow is started with that version and the exact source SHA, and refuses a version that is not newer than the latest public release or a commit that is not on `main`.

## Normal release flow

See [RELEASING.md](./RELEASING.md).

## Security rules

Never commit source code, personal access tokens, signing certificates, backend credentials, user data, resumes, or interview transcripts to `interviewgpt-desktop`.

Review secret access, the release app's installation and private keys, and successful release attestations regularly.
