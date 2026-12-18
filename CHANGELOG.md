# Changelog

All notable changes to Aurum Gateway. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.2.2] - 2026-12-18

### Changed
- README: CI badge, links to the website, npm, changelog and X, and a Development section that starts from the GitHub source
- CONTRIBUTING: clone the repository instead of unpacking the npm package

## [1.2.1] - 2026-12-18

### Changed
- Source code is public at https://github.com/aurumnet-xyz/aurum-gateway; the npm page links to it
- Docs: removed old screenshots, issue templates point to the new repository

## [1.2.0] - 2026-12-17

Aurum Gateway, forked from Sporelink Gateway 1.1.0.

### Changed
- Renamed to Aurum Gateway: the command is `aurum`, the package `aurum-gateway`
- Config and logs live in `~/.aurum` (override with `AURUM_HOME`); environment variables use the `AURUM_` prefix
- Local keys start with `au-`
- Terminal accents in gold

## [1.1.0] - 2026-12-14

First release on GitHub.

### Gateway
- One local endpoint, OpenAI- and Anthropic-compatible: `/v1/chat/completions`, `/v1/responses`, `/v1/completions`, `/v1/embeddings`, `/v1/messages`, `/v1/models`, `/health`
- Requests go to OpenRouter with your own key; answers stream straight back
- Local keys per agent or tool, with a daily budget, a route, privacy mode, a model allowlist and a provider allowlist
- Routes: `balanced`, `price`, `speed`, `latency`
- Private keys ask for providers that collect no data and keep zero retention
- Every request logged to `~/.aurum/usage.jsonl`; config written readable only by you
- Keys added or removed while the gateway runs apply at once

### Commands
- `login` (prompt, `--key` or `--stdin`), `start` (`--port`, `--host`, `--route`, `--private`, `--detach`), `stop`, `status`
- `keys`, `keys add`, `keys rm`, `models`, `usage`
- `claude` and `codex` launch Claude Code and the Codex CLI through the gateway
- `chain` and `usdg` read Robinhood Chain live
- `--json` on `status`, `keys` and `usage`

[1.2.2]: https://www.npmjs.com/package/aurum-gateway/v/1.2.2
[1.2.1]: https://www.npmjs.com/package/aurum-gateway/v/1.2.1
[1.2.0]: https://www.npmjs.com/package/aurum-gateway/v/1.2.0
[1.1.0]: https://github.com/usesporelink/gateway/releases/tag/v1.1.0
