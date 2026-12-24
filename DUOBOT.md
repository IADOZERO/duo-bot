# Duo Bot: how this fork differs from agentes.chat

Duo Bot (<https://duobot.com.br>) is a fork of [agentes.chat](https://github.com/agentes-chat/agentes-chat), under the
same license, AGPL-3.0-only. This file lists every change over it, so a merge can be solved without guessing.

**The rule: touch as little of the upstream as possible.** What can live in a new file does; what can't is one line that
calls it.

## Compliance

- `NOTICE`, `LICENSE` and `TRADEMARKS.md` stay as the upstream writes them.
- Settings › About keeps "Based on agentes.chat by AGENTESCHAT, LLC" and links this repository as the source code.
  `packages/i18n/test/brand.test.ts` fails if the line is lost or stops matching `NOTICE`.
- The code in `main` is the code in production.

## Our own files

| File | What it does |
|---|---|
| `packages/i18n/src/brand.ts` | The name, and the functions that change it where text leaves for a person |
| `packages/ui/src/brand/duo-bot.tsx` | The logo in the app (provisional) |
| `deploy/duobot/` | The image: icons, the renamed static pages, this product's defaults, the boot check |
| `.github/workflows/duobot-image.yml` | Tests, builds, boots and publishes the image |
| `.github/workflows/duobot-sync.yml` | The weekly pull request with the upstream's changes |
| `.github/README.md`, `DUOBOT.md` | This repository's front page and this file |

## Lines changed in the upstream's files

| File | Change |
|---|---|
| `packages/i18n/src/index.ts`, `load.ts` | Every language's strings go through `brandTree` |
| `packages/i18n/package.json` | Exports `./brand` |
| `packages/engine/src/email.ts`, `email/layout.ts` | Emails, their sender's name and the logo's text |
| `packages/engine/src/push/messages/index.ts` | Notifications |
| `packages/engine/src/context.ts` | The name agents know the app by |
| `packages/ui/src/components/Logo.tsx` | Draws our logo |
| `packages/client/src/lib/about.ts` | The source link, which is also where the app looks for newer versions |
| `apps/web/src/i18n/index.ts`, `components/AgentAvatar.tsx` | Tab titles, the app's own avatar |
| `apps/server/src/auth.ts`, `routes/oauth.ts` | The name in sign-in and in connected apps |
| `.github/dependabot.yml` | No version pull requests: they come with the upstream's merges |

The brand is off under `bun test`, so the upstream's tests run here unchanged and show whether a merge broke something.

## What still says agentes.chat, on purpose

Package names (`@agenteschat/*`), `AGENTES_*` variables, storage keys, the `name` in `GET /api/instance` (its apps check
it), addresses, tool descriptions only the agents' models read, the linked documentation, the legal pages, and the
desktop and phone apps, which are not part of Duo Bot yet.

## Working on it

- Branches: `main` (production) and `dev`. Anything else is temporary and deleted once merged.
- A sync pull request is merged **with a merge commit**, never squashed.
- The upstream's workflows are turned off in this repository's settings, not edited; the sync turns off new ones.

Solving a conflict by hand:

```sh
git fetch origin && git switch -C sync/upstream origin/dev
git fetch https://github.com/agentes-chat/agentes-chat.git main
git merge FETCH_HEAD      # keep the upstream's change, then put back our line from the table above
bun install && bun run typecheck && bun test packages/i18n/test/brand.test.ts
git push -u origin sync/upstream
```

Building and checking the image:

```sh
docker build -t duobot-base .
docker build -t duo-bot --build-arg BASE=duobot-base deploy/duobot
deploy/duobot/smoke.sh duo-bot
```
