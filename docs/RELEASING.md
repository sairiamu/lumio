# Lumio Release & Signing Guide

This guide outlines the steps required to configure code signing and release new versions of Lumio.

> [!IMPORTANT]
> **Never commit private keys (`*.key`) or passwords to the repository.** Only public keys (`*.key.pub`) and configuration placeholders should be tracked.

---

## 1. Generate Tauri Signing Keys

If you need to generate a new signing key pair (e.g. after resetting releases or rotating keys):

```bash
npx @tauri-apps/cli signer generate -w ~/.tauri/lumio.key
```

This generates:
- Private key: `~/.tauri/lumio.key` (Keep secure, do not share)
- Public key: `~/.tauri/lumio.key.pub` (Safe to use in configuration)

---

## 2. Configure GitHub Secrets

1. Go to your GitHub repository: **Settings** > **Secrets and variables** > **Actions**.
2. Add the following repository secrets:
   - `TAURI_SIGNING_PRIVATE_KEY`: The entire contents of your private key file (`~/.tauri/lumio.key`).
   - `TAURI_SIGNING_KEY_PASSWORD`: The password used when generating the key (leave blank if no password was set, but secure password is recommended).

---

## 3. Configure Public Key in `tauri.conf.json`

1. Open [src-tauri/tauri.conf.json](file:///C:/dev/lumio/src-tauri/tauri.conf.json).
2. Locate `plugins.updater.pubkey`.
3. Replace the placeholder `REPLACE_WITH_NEW_PUBKEY` with the exact string from your generated public key file (`~/.tauri/lumio.key.pub`).

> [!WARNING]
> The release workflow will fail if `REPLACE_WITH_NEW_PUBKEY` is still present in `tauri.conf.json`.

---

## 4. Purge Old Keys from Git History (If Applicable)

If old keys (such as `vibeplan.key`) were previously present in git history:
```bash
git filter-repo --path ~/.tauri/ --invert-paths
# or
git filter-branch --force --index-filter 'git rm -rf --cached --ignore-unmatch ~' --prune-empty --tag-name-filter cat -- --all
```
Ensure no private key material remains in git history before publishing public releases.

---

## 5. Tag and Release

1. Update the version in `package.json` and `src-tauri/tauri.conf.json`.
2. Commit and push changes:
   ```bash
   git add package.json src-tauri/tauri.conf.json
   git commit -m "chore: bump version for release v1.1.0"
   git push origin chore/repo-hygiene
   ```
3. Create and push a release tag:
   ```bash
   git tag v1.1.0
   git push origin v1.1.0
   ```
4. GitHub Actions (`.github/workflows/release.yml`) will automatically build desktop bundles for Windows, macOS, and Linux, sign them using your private key, and publish the release and `latest.json` update manifest.
