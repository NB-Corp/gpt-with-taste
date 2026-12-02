# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| `2.1.x` | Yes |
| `< 2.1.0` | Upgrade to `2.1.0` or latest `master` |

## Security Model & Scope

GPT with Taste is a local prompt and turn-reminder toolkit:

- Installers (`scripts/install.mjs`, `scripts/install-cursor.mjs`, `scripts/switch.mjs`) write only to the selected tool configuration directory (such as `CODEX_HOME`, `~/.cursor`, or `--project`) and record a local backup receipt before modifying existing config files.
- Runtime hook scripts (`hooks/`, `adapters/*/`) read bundled local Markdown files and emit plain-text context to stdout. They make **no network requests**, collect **no telemetry**, and never read or transmit credentials.
- Update checks (`scripts/check-updates.mjs` and `install.mjs` without `--skip-update-check`) query only the public GitHub Releases API (`api.github.com/repos/NB-Corp/gpt-with-taste/releases/latest`).

## Reporting a Vulnerability

Please **do not** report security vulnerabilities (such as path traversal in installers, unsafe shell invocation in hook runners, or unintended file overwrites) in public GitHub issues.

Use [GitHub Private Vulnerability Reporting](https://github.com/NB-Corp/gpt-with-taste/security/advisories/new) on this repository so we can verify and ship a fix before public disclosure.
