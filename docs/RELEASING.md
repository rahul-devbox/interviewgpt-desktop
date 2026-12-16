# Releasing InterviewGPT Desktop

This runbook covers production releases of the InterviewGPT desktop application, distributed as SysCore, through the private-source/public-artifacts workflow.

- Website downloads: [https://www.interviewgpt.in/download](https://www.interviewgpt.in/download)
- Public GitHub releases: [interviewgpt-desktop/releases](https://github.com/rahul-devbox/interviewgpt-desktop/releases)

## How a release is made

A push to the private repository releases nothing. Windows files are signed with a certificate whose key is only reachable on the owner's PC, so that PC builds the Windows files and makes the release public. The **Release From Private Source** workflow in this repository builds the macOS files and creates a draft release.

## Release prerequisites

- SimplySign Desktop is signed in on the owner's PC. If the build cannot find the certificate, it stops.
- `rahul-devbox` is the active `gh` account.
- The version in the private `package.json` is higher than the latest public release, and the commit is on `app-interviewgpt/main`.
- `npm run check` passes in the private source repository.

## Version rule

The package version and release tag must align exactly:

```text
package version: <version>
release tag:     v<version>
```

The version is raised by hand in the private repository. GitHub creates the tag here when the release becomes public. Do not reuse or move an existing release tag.

## Standard release procedure

Run these in the private repository:

1. Raise the version, check, commit and push to `main`:

   ```bash
   npm version patch --no-git-tag-version
   npm run check
   git commit -am "chore(release): <version>"
   git push origin main
   ```

2. Start the workflow and wait until it is green. It validates the request and the source, builds the macOS files and creates the draft release `v<version>`:

   ```bash
   gh workflow run release-from-private.yml -R rahul-devbox/interviewgpt-desktop -f version=<version> -f source_sha=$(git rev-parse HEAD)
   ```

3. Build and sign the Windows files from the same commit, then try the installer and the portable file:

   ```bash
   npm run dist:win:signed
   ```

4. Check everything without changing anything, then upload the Windows files to the draft:

   ```bash
   node scripts/publish-windows-release.cjs --dry-run
   node scripts/publish-windows-release.cjs
   ```

5. Read the draft's notes on GitHub, then make the release public:

   ```bash
   node scripts/publish-windows-release.cjs --publish
   ```

The script refuses to continue unless the private working tree is clean and equal to `main`, the version and built files match, every Windows program is signed and timestamped, and the macOS files come from the same commit. It writes `portable-win.json` and `checksums.sha256`, checks that the draft has every file below, and downloads the Windows files again to compare them. It is safe to run again.

Running the workflow again for the same version replaces the draft, with its notes and Windows files; run the script again afterwards. Neither ever changes a public release.

## Expected release assets

Each public release should include:

- `SysCore-Setup-<version>.exe`
- `SysCore-Portable-<version>.exe`
- `SysCore-<version>-mac-universal.dmg`
- `SysCore-<version>-mac-universal.zip`
- Windows and macOS blockmaps
- `latest.yml`
- `latest-mac.yml`
- `portable-win.json`
- `checksums.sha256`
- `sbom.cyclonedx.json`
- `release-manifest.json`

`SysCore-Setup-*`, `SysCore-Portable-*`, `latest.yml`, `portable-win.json` and `checksums.sha256` are uploaded from the owner's PC. The workflow makes the rest, and only those files have GitHub artifact attestations. `checksums.sha256` covers every other file in the release. `release-manifest.json` names the source commit of the whole release.

## Post-release verification

The script already confirms that the release is complete and that `latest.yml`, `latest-mac.yml` and `portable-win.json` offer the new version. Also:

1. Confirm that the website download gives the new version.
2. Install and launch the Windows installer and the portable file, and confirm that the app reports the new version.
3. Confirm that an installed older version offers the update.
4. Verify the attestation of a macOS file with `gh attestation verify`.
5. Confirm that the macOS packaging mode in the release notes matches the available Apple credentials, and test the macOS package where possible.

## Signing behavior

Windows files are Authenticode signed with a publicly trusted code-signing certificate issued by Certum to "Aman Koltewar", the InterviewGPT publisher. It is valid until 2027-12-16. Its key stays in Certum's cloud and is used through SimplySign Desktop; there is no certificate file and no Windows signing secret in GitHub. Windows SmartScreen may still show a warning for a new release until it builds reputation; users click **More info → Run anyway**.

macOS behavior is credential-dependent:

- releases are signed when `MAC_CSC_LINK` is configured;
- releases are notarized when valid Apple API credentials are configured;
- the workflow can produce unsigned macOS artifacts when signing material is absent;
- every release note records the selected macOS packaging mode.

No Apple credentials are configured today, so macOS is an unsigned beta.

## Rollback and recovery

If a release is invalid:

1. stop promoting or linking to the affected release;
2. do not retag the same version;
3. mark the public release as a draft when appropriate, so that the previous release is the latest again (apps that already updated stay on the bad version);
4. fix the issue in `app-interviewgpt`;
5. publish a new patch version;
6. verify the replacement release before restoring website links.

## Related documentation

- [GitHub configuration](./github-configuration.md)
- [Dual-repository release architecture](./dual-repo-release-process.md)
- [Public README](../README.md)
