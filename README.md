# pi-extension-stats

A [pi](https://github.com/badlogic/pi-mono) extension that visualizes context
window usage **and** shows an always-on prompt-cache hit rate in the footer,
right next to pi's built-in token/context display.

> This is a fork of [championswimmer/pi-context-usage](https://github.com/championswimmer/pi-context-usage)
> (ISC) with added prompt-cache hit-rate tracking. See [`NOTICE`](./NOTICE).

## Features

- **`⚡cache N%` footer segment** — always-on, updates after every assistant
  turn. Color-coded: green ≥70%, yellow ≥40%, red below.
- **`/context`** — dot-grid summary of system prompt, tools, messages, free
  space, and output buffer, now with a cache hit-rate line.
- **`/context details`** — keyboard-driven overlay with per-section and
  per-turn breakdowns.

### Cache hit rate

The hit rate is computed across all successful assistant turns in the current
branch:

```
hitRate = cacheRead / (cacheRead + cacheWrite + input)
```

Cache *writes* (cache creation) count as misses, because those tokens were paid
for to populate the cache rather than served from it.

## Install

### As a pi package

```bash
pi install git:github.com/hannesroth88/pi-extension-stats
```

### Manual (global)

Copy this directory into `~/.pi/agent/extensions/pi-extension-stats/`, then run
`/reload` or restart pi.

### Manual (project-local)

Copy into `.pi/extensions/pi-extension-stats/`.

## Development

```bash
npm install        # installs typescript for the typecheck
npm run typecheck   # type-checks against pi's bundled .d.ts files
pi -e ./src/index.ts
```

## How to improve cache hits

- `export PI_CACHE_RETENTION=long` for extended retention where supported.
- Keep the tool set and system prompt (AGENTS.md/CLAUDE.md) stable mid-session.
- Avoid switching model/provider mid-session — each has its own cache namespace.
- Avoid unnecessary `/compact`; it discards the cached prefix.
- For Bedrock application inference profiles: `export AWS_BEDROCK_FORCE_CACHE=1`.

## License

ISC — see [`LICENSE`](./LICENSE) and [`NOTICE`](./NOTICE).
# pi-extension-stats
