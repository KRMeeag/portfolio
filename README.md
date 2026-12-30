# Portfolio

The portfolio of Kenth Magbanua, a software engineer who also likes making things.

It has two ways in:

- **Explore**: the playful version, with a small 3D me who unpacks the projects.
- **Skim**: the short version, for when you only have a minute.

It is being built in parts. [CLAUDE.md](CLAUDE.md) has the plan and the rules.

## Run it

You need Node 22.22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Check it

| Command             | What it does                      |
| ------------------- | --------------------------------- |
| `npm run lint`      | Finds mistakes in the code        |
| `npm run typecheck` | Checks the types                  |
| `npm test`          | Runs the unit tests               |
| `npm run build`     | Builds the site                   |
| `npm run test:e2e`  | Opens the built site in a browser |
| `npm run format`    | Formats every file                |

The browser tests need a browser once: `npx playwright install chromium`.

## Commits

Messages follow [Conventional Commits](https://www.conventionalcommits.org), such as `fix(loader): keep the tear strip inside small screens`. A hook checks them.

## Built with

Next.js, React, TypeScript and Tailwind CSS.
