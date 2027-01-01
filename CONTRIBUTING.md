# Working on this site

How to run it, change what it says, check it and send a change. For what the site is and how it is built, see the [README](README.md).

Found a bug or a typo? Open an issue or a pull request.

## Run it

You need Node 22.22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Change the content

Every word, link, colour and picture name is in [`src/content`](src/content). No other file needs a change.

| To change                             | Open                                              |
| ------------------------------------- | ------------------------------------------------- |
| Name, headline, location              | `site.json`                                       |
| The sentences and outfits in the hero | `hero.json`                                       |
| About me                              | `about.json`                                      |
| Skills, roles, awards                 | `skills.json`, `career.json`, `awards.json`       |
| Email, LinkedIn, GitHub               | `contact.json`                                    |
| A project                             | `projects/<name>/details.json`                    |
| Its case study                        | `projects/<name>/case-study.json`                 |
| The order of the projects             | `projects.json`                                   |
| The résumé                            | `resume.json`, and the files it names             |
| The 404 and “Oops” pages              | `errors.json`                                     |
| What search results and links say     | `seo` in `explore.json` and `skim.json`           |
| Buttons, menus, labels                | `ui.json`, `skim.json`, `loader.json`, and others |

- **To add a project**, copy a folder in `projects`, change the words, then add the folder's name to `order` in `projects.json`.
- **To change a picture**, replace the file in `public/images`. Its size is read for you.
- **The picture that shows when you share a link** is drawn from the same words, so it changes with them.
- **To change what the mini-me wears or what floats around it**, change `outfit`, `eyewear` and `props` in `hero.json`. To see all of them, run the site and open [/dev](http://localhost:3000/dev), a page that only exists on your computer.
- Editors such as VS Code suggest the allowed values while you type.
- A mistake stops the build and says where it is:

```
There is a mistake in src/content/hero.json
  traits[1].theme.ink: must be a colour such as #F2B33D
```

If you change a schema in `src/lib/content/schemas`, run `npm run content:schemas`.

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

GitHub runs the same checks on every pull request.

## Send a change

1. Start a branch from `main`, such as `fix/loader-on-small-screens`.
2. Make small commits that each do one thing. Messages follow [Conventional Commits](https://www.conventionalcommits.org), such as `fix(loader): keep the tear strip inside small screens`. A hook checks them.
3. Open a pull request. Its title follows the same rule, and the template asks what changed, why, and how to check it.
4. It is merged with a merge commit, so the small commits stay in the history.

[CLAUDE.md](CLAUDE.md) has the detailed rules for code, design, 3D and sound, and the reasons behind them.

## Put it online

On Vercel, import the repository and deploy: there is nothing to set up. To use your own address, or another host, set `SITE_URL`, for example `https://example.com`. The sitemap and the links for search engines are made from it.
