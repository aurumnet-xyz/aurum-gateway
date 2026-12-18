<p align="center">
  <a href="https://www.npmjs.com/package/aurum-gateway"><img src="https://img.shields.io/npm/v/aurum-gateway?color=b8912f" alt="npm version"></a>
  <a href="https://github.com/aurumnet-xyz/aurum-gateway/actions/workflows/ci.yml"><img src="https://github.com/aurumnet-xyz/aurum-gateway/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-b8912f" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A518-b8912f" alt="Node.js 18 or newer">
  <img src="https://img.shields.io/badge/dependencies-0-b8912f" alt="No dependencies">
</p>

# Aurum Gateway

Your own AI router. One endpoint on your computer, OpenAI- and Anthropic-compatible, for every model on the market.

[Website](https://aurumnet.xyz/hub/gateway) · [npm](https://www.npmjs.com/package/aurum-gateway) · [Changelog](CHANGELOG.md) · [Aurum on X](https://x.com/aurumnetxyz)

Requests go to [OpenRouter](https://openrouter.ai) with **your own OpenRouter key**, routed by the rule you pick. Each agent or tool gets its own local key with its own daily budget, and every request is logged on your machine. It is one file with no dependencies.

- **Every model behind one URL.** Claude, GPT, Gemini, DeepSeek, GLM, Kimi, Qwen and everything else on OpenRouter, in OpenAI or Anthropic format.
- **A key per agent.** Give Claude Code, a cron job and your app their own keys, each with a daily budget, a route and a model list.
- **Your rules for routing.** Cheapest provider, highest throughput, lowest latency, or providers that keep no data.
- **Your data stays with you.** Config and usage log live in `~/.aurum`. Nothing is sent anywhere except the request itself, to OpenRouter.
- **Works with the tools you have.** Claude Code and Codex in one command; OpenCode, the OpenAI and Anthropic SDKs, Vercel AI SDK, LangChain and curl with a base URL.

## Contents

- [Install](#install)
- [Quick start](#quick-start)
- [Use it with your tools](#use-it-with-your-tools)
- [Keys, budgets and routing](#keys-budgets-and-routing)
- [Run it in the background](#run-it-in-the-background)
- [See the market](#see-the-market)
- [Usage and logs](#usage-and-logs)
- [Robinhood Chain](#robinhood-chain)
- [Endpoints](#endpoints)
- [Configuration](#configuration)
- [Security and privacy](#security-and-privacy)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)
- [Development](#development)

## Install

You need [Node.js](https://nodejs.org) 18 or newer and an [OpenRouter API key](https://openrouter.ai/settings/keys). It runs on macOS, Linux and Windows.

```bash
npm install -g aurum-gateway
```

That gives you the `aurum` command. Prefer not to install it globally? `npx aurum-gateway help` runs it without installing.

## Quick start

```bash
aurum login            # paste your OpenRouter key (checked, then saved privately)
aurum keys add my-agent --budget 2 --route price
aurum start            # http://127.0.0.1:8377, Ctrl+C to stop
```

Then point any client at it:

| Format | Base URL | API key |
|---|---|---|
| OpenAI format | `http://127.0.0.1:8377/v1` | the `au-...` key from `keys add` |
| Anthropic format | `http://127.0.0.1:8377` | the same key |

```bash
curl http://127.0.0.1:8377/v1/chat/completions \
  -H "Authorization: Bearer au-..." \
  -H "Content-Type: application/json" \
  -d '{"model":"deepseek/deepseek-v4.1-flash","messages":[{"role":"user","content":"Hello"}]}'
```

Model names are OpenRouter model IDs. Find them with `aurum models`.

## Use it with your tools

| Tool | How |
|---|---|
| Claude Code | `aurum claude --model anthropic/claude-sonnet-5.5` |
| OpenAI Codex CLI | `aurum codex -m openai/gpt-6.2-sol` |
| OpenCode | Add the gateway as a provider in [`opencode.json`](examples/opencode.json) |
| OpenAI SDK | `base_url="http://127.0.0.1:8377/v1"` in [Python](examples/openai-python.py) or [Node.js](examples/openai-node.mjs) |
| Anthropic SDK | `base_url="http://127.0.0.1:8377"` ([Python](examples/anthropic-python.py)) |
| Vercel AI SDK | `createOpenAICompatible` ([example](examples/vercel-ai-sdk.mjs)) |
| LangChain | `ChatOpenAI(base_url=...)` ([example](examples/langchain.py)) |
| curl | [OpenAI and Anthropic format](examples/curl.sh) |

`aurum claude` and `aurum codex` start the gateway for the session if it is not already running. Step-by-step setup for each tool: [docs/integrations.md](docs/integrations.md).

## Keys, budgets and routing

Each tool gets its own local key, so it has its own budget, route and lines in the log:

```bash
aurum keys add my-agent --budget 2 --route price
aurum keys add private-bot --private
aurum keys add reviewer --models anthropic/claude-sonnet-5.5,openai/gpt-6.2-sol
aurum keys add eu-only --providers nebius,mistral
aurum keys                 # what each key spent today
aurum keys rm reviewer
```

| Option | Effect |
|---|---|
| `--budget 2` | At most $2 per UTC day. After that the key gets HTTP 402 until midnight UTC. |
| `--route price` | `price` cheapest provider, `speed` highest throughput, `latency` fastest first token, `balanced` OpenRouter's default. |
| `--private` | Only providers that collect no data and keep zero retention. |
| `--models a,b` | The key may use only these models (others get HTTP 403). |
| `--providers x,y` | Only these providers may serve it, by OpenRouter provider slug. |

Keys work the moment you add them, even while the gateway is running. The default route for keys without one is set with `aurum start --route` and `--private`. How each rule is sent to OpenRouter and how budgets are counted: [docs/configuration.md](docs/configuration.md).

## Run it in the background

```bash
aurum start --detach   # keeps running after you close the terminal
aurum status           # running? is the OpenRouter key accepted? how much credit is used?
aurum stop
```

The background gateway writes to `~/.aurum/gateway.log`.

## See the market

```bash
aurum models                      # the 20 cheapest models by output price
aurum models claude --sort price  # search by name
aurum models --sort new --limit 10
aurum models --sort context --all # include :free, :tee and :batch variants
```

Prices are OpenRouter's list prices per million tokens, read live each time.

## Usage and logs

Every request becomes one line in `~/.aurum/usage.jsonl`: time, key, model, provider, status, tokens, cost and duration. Prompts and answers are never written down.

```bash
aurum usage            # last 7 days, by key, by model and by provider
aurum usage --days 30
aurum usage --json     # the raw rows
```

While `aurum start` runs in a terminal it also prints one line per request, with status, model, provider, tokens, cost, time and key.

## Robinhood Chain

The gateway can read Robinhood Chain directly from its public RPC:

```bash
aurum chain            # latest block, block time, gas and transaction rate
aurum usdg 0x...       # USDG balance of an address, and the total supply
```

## Endpoints

| Method and path | Format |
|---|---|
| `POST /v1/chat/completions` | OpenAI Chat Completions |
| `POST /v1/responses` | OpenAI Responses (used by Codex) |
| `POST /v1/completions` | OpenAI Completions |
| `POST /v1/embeddings` | OpenAI Embeddings |
| `POST /v1/messages` | Anthropic Messages (used by Claude Code) |
| `GET /v1/models` | Model list, filtered to the key's allowlist |
| `GET /health` | Status, no key needed |

The key goes in `Authorization: Bearer au-...` or `x-api-key: au-...`. Streaming passes straight through.

| Status | Meaning |
|---|---|
| 401 | Missing or unknown local key |
| 402 | The key reached its daily budget |
| 403 | The key may not use that model |
| 404 | The gateway does not serve that path |
| 500 | No OpenRouter key on the gateway: run `aurum login` |
| 502 | OpenRouter could not be reached |

Anything else comes straight from OpenRouter.

## Configuration

| Variable | What it does |
|---|---|
| `OPENROUTER_API_KEY` | Use this key instead of the saved one |
| `AURUM_HOME` | Config folder, default `~/.aurum` |
| `AURUM_KEY` | Local key used by `aurum claude` and `aurum codex`, default `default` |
| `AURUM_UPSTREAM` | Where requests go, default `https://openrouter.ai/api` |
| `AURUM_RPC` | Robinhood Chain RPC, default `https://rpc.mainnet.chain.robinhood.com` |

Files, `config.json` fields, routing details and the usage log format: [docs/configuration.md](docs/configuration.md). Every command and flag: [docs/commands.md](docs/commands.md).

## Security and privacy

- Listens on `127.0.0.1` only, unless you pass `--host`, and then it warns you.
- Every request needs a local key; your OpenRouter key never leaves your machine except to OpenRouter.
- `config.json` is written readable only by you.
- The log holds metadata, never prompts or answers.
- No dependencies, no telemetry.

Found a vulnerability? Please report it privately: [SECURITY.md](SECURITY.md).

## Troubleshooting

**`Port 8377 is already in use`**: a gateway is probably running already. Check with `aurum status`, stop a background one with `aurum stop`, or pick another port with `--port`.

**HTTP 401 `Missing or unknown Aurum key`**: the client is not sending a key the gateway knows. Use a key from `aurum keys`, not your OpenRouter key.

**HTTP 402 `reached its daily budget`**: the key spent its budget for today (UTC). Raise it with a new key, or wait for midnight UTC.

**`OpenRouter did not accept that key`**: check the key at [openrouter.ai/settings/keys](https://openrouter.ai/settings/keys) and that your account has credit.

**`claude is not installed or not on your PATH`** (or `codex`): install the tool first, then run `aurum claude` again.

**`aurum: command not found` after `npm install -g`**: npm's global folder is not on your PATH. `npm prefix -g` shows where it is; or run `node aurum.mjs` from the folder.

## FAQ

**Does it cost anything?** The gateway is free. Your OpenRouter credit pays for each request at OpenRouter's prices.

**Is this a hosted service?** No. It runs on your computer and talks to OpenRouter directly. There is no Aurum server in between.

**Can several computers share one gateway?** Yes, with `--host 0.0.0.0` on a trusted network. Give each person their own key and budget.

**Why OpenRouter?** One account reaches hundreds of models across dozens of providers, with provider routing the gateway can steer.

**Where is the Aurum network?** The gateway is the part of Aurum you run yourself. Agents, the network, model prices and the quantum wallet scanner live in the Aurum hub at [aurumnet.xyz/hub](https://aurumnet.xyz/hub).

## Development

The whole gateway is one file, [`aurum.mjs`](aurum.mjs), with no dependencies.

```bash
git clone https://github.com/aurumnet-xyz/aurum-gateway.git
cd aurum-gateway
node aurum.mjs help    # run it straight from the folder
npm test               # the test suite, no network needed
```

Tests run on Node 18, 22 and 24 on Linux and Windows for every push. Before opening a pull request, read [CONTRIBUTING.md](CONTRIBUTING.md). Changes are listed in [CHANGELOG.md](CHANGELOG.md). More about Aurum at [aurumnet.xyz](https://aurumnet.xyz).

## License

[MIT](LICENSE) © 2026 Aurum. Based on [Sporelink Gateway](https://github.com/usesporelink/gateway) 1.1.0, © 2026 Sporelink, under the MIT license.

Aurum is independent and is not affiliated with or endorsed by OpenRouter, Anthropic, OpenAI, Google, Robinhood or any model provider. Their names and logos belong to their owners and are used only to say what the gateway works with.
