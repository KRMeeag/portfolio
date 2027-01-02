# Kenth Magbanua's portfolio

I'm a full-stack software engineer heading toward DevOps and cloud, and I like making things on the side. This is the code of my portfolio, where a small 3D me unpacks my projects.

**[Visit the site](https://kenthrazen.vercel.app)** or, if you only have a minute, **[read the short version](https://kenthrazen.vercel.app/skim)**.

[![The first screen of the site: a small 3D figure in a grey hoodie and glasses under the words "I'm a software engineer", with a computer, a rubber duck and a key from a keyboard floating around it](docs/explore.webp)](https://kenthrazen.vercel.app)

## Two ways to see it

Some visitors have the time to stay and get to know the person behind the work. Others have many tabs open and need the facts quickly. So the site has two versions with the same content, and a switch between them.

| Explore                                                                                                                                                            | Skim                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [![A shelf of boxes, one for each project. The box in front is open and shows a pair of smart glasses](docs/pick-a-box.webp)](https://kenthrazen.vercel.app/#work) | [![A quiet page with my contact details on the left and my projects on the right, each with its role, result and tools](docs/skim.webp)](https://kenthrazen.vercel.app/skim) |
| The full experience: spin a shelf of project boxes, flip coins for skills, and see my career as a tower that is still under construction.                          | The essentials on one quiet page: projects, experience, skills, awards and my résumé. It loads no 3D code at all.                                                            |

## The projects in it

Each one has a case study: what the problem was, which part was mine, what was hard, and how it turned out.

- **Second Vision**: an AI navigation wearable for visually impaired people. My thesis, and I led the team of four. [Case study](https://kenthrazen.vercel.app/work/second-vision), [device code](https://github.com/KRMeeag/second-vision), [model code](https://github.com/KRMeeag/second-vision-ai)
- **SG Elections Live**: real-time turnout for our student election, built solo. [Case study](https://kenthrazen.vercel.app/work/sg-elections-live), [page code](https://github.com/KRMeeag/live-vote-count-frontend-2526), [server code](https://github.com/KRMeeag/live-vote-count-backend-2526)
- **Sobre**: a point of sale for sari-sari stores, the small neighbourhood shops of the Philippines. I led the project and built its inventory side. [Case study](https://kenthrazen.vercel.app/work/sobre), [app code](https://github.com/KRMeeag/sobre-project-frontend), [server code](https://github.com/KRMeeag/sobre-project-backend)

## How it is built

| For          | I use                                                       |
| ------------ | ----------------------------------------------------------- |
| The pages    | Next.js, React, TypeScript, Tailwind CSS                    |
| The 3D       | three.js, without a wrapper                                 |
| The content  | JSON files, checked with zod                                |
| The tests    | Vitest for the logic, Playwright for the built site         |
| Going online | GitHub Actions checks every pull request, Vercel deploys it |

Some decisions that may be interesting if you read the code:

- **All content is data.** Every word, link and colour is in [`src/content`](src/content). Both versions, the case studies, the search data and the link previews read the same files, so they can't disagree. A mistake in a file stops the build and says where it is.
- **One renderer for many scenes.** Browsers allow only a few 3D canvases at once, and the page has far more. Below the first screen, [one renderer](src/three/stage/stage.ts) draws each scene in turn and copies it to its place. What nobody can see isn't drawn.
- **The loading screen shows real progress.** It counts the bytes of the models as they arrive, and it offers the short version from the first moment.
- **The sounds are code.** They are [made from tones and noise](src/lib/sound/sounds.ts) in the browser, so there are no recordings. Nothing plays until you turn sound on.
- **The link previews are generated.** The picture you see when you share a page is [drawn from the same content](src/features/link-preview) while the site is built.
- **It works without the extras.** Without 3D there are pictures, without JavaScript there is all the text, and with reduced motion nothing moves by itself. Everything works with a keyboard.

## Find your way around

```
src/
  app/          the pages and their addresses
  content/      every word, link and colour, as JSON
  features/     one folder for each section of the site
  components/   the parts that sections share
  three/        everything 3D, with the finished models
  lib/          loading and checking content, sound, search data
tests/          unit tests and browser tests
```

## Run it yourself

You need Node 22.22 or newer.

```bash
git clone https://github.com/KRMeeag/portfolio.git
cd portfolio
npm install
npm run dev
```

Then open http://localhost:3000. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to change the content, run the tests and send a change.

## Say hello

The best ways to reach me are at [the end of the site](https://kenthrazen.vercel.app/#contact).
