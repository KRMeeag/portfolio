# Portfolio: rules and plan

This file is the source of truth for how this project is built. Read it before any work. If a request conflicts with it, ask, then update this file in the same pull request.

If `CLAUDE.local.md` exists, read it too. It holds private rules, it is git-ignored, and nothing from it may appear in this repository, in commits, or in pull requests.

## What this is

A portfolio for a software engineer who also likes making things and IoT. It is playful, but a recruiter who skims must find the qualifications fast.

- **Explore** (`/`): the full experience with the parcel loader, the 3D mini-me and all sections.
- **Skim** (`/skim`): short and quiet. No 3D code may load here.
- **Case studies** (`/work/<slug>`): always six sections, in this order: Context, Ownership, Approach, Execution, Challenges, Outcomes.
- The approved design is version 8 on the owner's design canvas. The app must match it. Do not redesign while building.

## Git and pull requests

- **Conventional Commits, always**: `type(scope): summary`, in the imperative, lower case, no full stop, 72 characters or fewer.
  - Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
  - Scopes: `content`, `hero`, `loader`, `skim`, `about`, `projects`, `skills`, `career`, `awards`, `contact`, `three`, `sound`, `seo`, `ui`, `errors`, `deps`.
  - Examples: `feat(hero): cycle traits from hero.json`, `fix(loader): keep the tear strip inside small screens`.
- **Atomic**: one commit does one thing, and lint, types and build pass at every commit. Never mix a refactor with a behaviour change.
- **Author**: every commit is authored and committed by the owner, `KRMeeag <98804574+KRMeeag@users.noreply.github.com>`. Set this in the repository's own git config and check it with `git log --format='%an <%ae> | %cn <%ce>'` before pushing.
- **No attribution of any kind**: no co-author lines, no session links and no "Generated with" lines, in commits or in pull requests.
- **One pull request per part of the plan**, from a branch such as `feat/skim`. The title follows Conventional Commits too. Never push to `main`.
- The owner reviews and merges. Merge in order with "Create a merge commit", never "Squash", so the atomic commits stay in the history. "Rebase and merge" can cause conflicts in the pull requests that build on this one.

## Stack

Next.js 16 (App Router), React 19, TypeScript 6.0 (`eslint-config-next` does not support 7 yet), Tailwind CSS 4, three.js (plain, no React Three Fiber), zod, sharp (pictures, also for the link previews), Vitest, Playwright, GitHub Actions, Vercel.

The Next.js docs for the installed version ship in `node_modules/next/dist/docs`. Read the matching page there before using an API: it is newer than memory.

## Structure

```
src/
  app/           routes, metadata, error pages, sitemap, robots. Thin: they compose features
    (home)/      Explore and Skim. Their layout brings Skim along, so it can grow over Explore at once
  content/       every word, link, colour choice and list, as JSON. The owner edits this
  features/      one folder per section: hero, loader, about, projects, skills, career, awards, contact, skim, case-study, link-preview, errors
  components/    shared parts: icon, logo, button, header, menu, switch, tip, picture and résumé viewers, footer, scrollbar
  three/         everything 3D. Loaded with a dynamic import only
    models/      finished models: the mini-me, one file per outfit, one file per prop
    figure/      the mini-me: skeleton, clothes, and one file per behaviour (blink, wave, press)
    props/       how each prop rests and moves
    hero/        the hero's scene
    stage/       one renderer that draws every small scene below the hero
    shelf/       the shelf of project boxes
    lib/         what every scene shares: light, camera, shadows, loading
  lib/           content loading and validation, seo, sound, hooks
  styles/        design tokens
public/          pictures, résumé PDF
tests/           unit tests for content, browser tests for the main paths
docs/            pictures for the README
```

`README.md` is for visitors: what the site is, what it shows and how it is built. `CONTRIBUTING.md` is for whoever works on it: commands, changing the content, sending a change. When a change makes one of them wrong, correct it in the same pull request.

## Content rules

- **Nothing is hardcoded.** Text, links, dates, lists, colours and picture names live in `src/content/*.json`. Components receive them as props. If a word on the page is not in a JSON file, that is a bug.
- One fact lives in one place. Skim, Explore, case studies, metadata and structured data all read the same files.
- Every file has a zod schema. A mistake must stop the build and name the file and the entry. JSON Schema files are generated from zod with `npm run content:schemas`, so editors suggest valid values.
- Files: `site`, `hero`, `about`, `projects` (the order), `projects/<slug>/details`, `projects/<slug>/case-study`, `skills`, `career`, `awards`, `contact`, `resume`. Words that belong to one part of the page: `ui`, `skim`, `loader`, `case-studies`, `errors`.
- Read content with `@/lib/content`. Names with a drawing or a 3D model (outfits, props, icons, awards) are listed in `lib/content/options.ts`.
- Schemas and zod stay on the server. Pass only the needed fields to client components.
- Tuning numbers for 3D and animation are named constants next to the code that uses them.

## Code rules

- Server Components by default. `'use client'` goes on the smallest part that needs it.
- Reuse before writing: look in `components/` first. If something appears twice, extract it.
- One component per file, named exports, no `any`, no unused code, no commented-out code. Comments say why, not what.
- Every page is static. Anything that depends on the visitor goes in a small route handler that the page calls later.
- Pictures use `next/image` with real sizes, fonts use `next/font`. Below-the-fold and 3D code loads late.
- Styling: Tailwind classes for layout, spacing and type. A CSS module next to the component for keyframes, container queries and drawn scenes. Colours and fonts always come from the tokens in `styles/`. Set a property in one of the two, never in both: a module always wins over a utility class.
- Sections as high as the screen use `var(--screen-height)`, never `vh` or `svh`: browsers inside other apps change those while the visitor scrolls, and the page would jump. Only windows in front of the page, the loader and the error pages use the units directly.
- Windows over the page are native `<dialog>` elements: they keep the focus inside, close with Escape and give the focus back.
- Add a dependency only when it saves real work, and say why in the pull request.

## 3D rules

- The site only loads, lights and moves finished models. It never builds shapes in the browser, except flat ones such as lines and screens, and the logos that are pressed into the coins.
- The models are made in a separate project that is not in this repository. Code finds a moving part by its name, for example `trigger` in `gluegun.glb`. A unit test checks that every name exists.
- A scene decides nothing about the page: it gets its words, colours and options from the component that starts it, and offers simple actions such as `arrive`, `show` and `press`.
- Every scene has a still version, pauses when it is off the screen, and lets go of everything in `dispose`.
- Whatever is added to a scene goes through `prepare` before it shows: `stage.prepare` in the sections, `warmUp.prepare` in the hero (`three/lib/warm-up.ts`). It draws the new parts out of sight, a little in each frame. Without it, the first time they show is a stutter on a phone.
- Every new mix of material settings and kinds of light is one more shader to build. Use a mix that exists. `three/lib/share-shaders.ts` and `createLights` even out the differences that nobody sees.
- To look at every outfit and prop, run `npm run dev` and open `/dev`. The page does not exist on the live site.

## Design rules

- Headings: Bricolage Grotesque, width 78 to 80, weight 800, `opsz` 48, letter spacing `0.004em`. Never negative spacing.
- The name in the header is the soft serif lettering with the hair-and-glasses icon, in one colour that follows the page.
- The tab icon is mint, brown and cream. Never yellow and black, never orange and black.
- No small label above headings, no unicode characters as icons, no bar down one side of a box, no cards inside cards.
- Touch targets are at least 44px, text contrast at least 4.5:1, focus is always visible, everything works with a keyboard.
- Respect reduced motion: every animation has a still version, and nothing moves by itself. The mini-me may still follow the pointer.
- Copy: simple, clear English for non-native readers. Say what, then why. No em dashes. Every section makes sense on its own.
- The mini-me pops in wherever it appears. Use only poses that already exist.
- Sound: off until the visitor turns it on, and remembered. Skim is silent except for the mode switch. The loader and the error pages are silent. Only our own sounds.

## Loading screen and hero

- The parcel is for a visit that starts in Explore, and only the first time. The browser remembers that the 3D files arrived (`returning` in local storage), and a small script in the page hides the parcel before the first paint. A private window always shows it.
- A visit that starts in Skim gets no parcel at all (`started-in` in session storage). Skim is there at once, and Explore opens on the hero with the outline of the mini-me until the real one pops in. A returning visitor sees that outline too.
- The numbers on the label are real: they count the bytes of the first trait's models. The other outfits load after the mini-me has arrived.
- There is always a way out: "Look at my simplified portfolio" works from the first moment, and a failed download offers it next to "Try again".
- A browser without 3D gets a picture of the mini-me. A browser without JavaScript gets the words right away.
- The bar under the lines is the clock: when it is full, the next line comes. It stops for the pause button and for any open window. With reduced motion it only runs when the visitor presses play.
- The menu only lists sections that exist.
- Past the hero, the switch and the menu get a cream background, because the sections have their own colours.

## Skeletons

- No place on the page is ever empty while something loads. The parts are in `components/skeleton/`: a tint of the text colour, with a light that passes over it. With reduced motion the light stays away.
- **Scenes**: `useStageView` says `isLoading`, and `SceneSkeleton` shows simple shapes where the real things will be. When you move something in a scene, move its shape too. A scene that was ready before the visitor came still pops in from nothing.
- **Pictures**: use `LoadingPicture` for any picture that fills a place of its own.
- The mini-me's shape is one drawing, `mini-me.svg`, traced from the standing model.

## Pick a box, and show and tell

- The shelf opens the box in front. Dragging, the arrows, the dots, the menu and an address such as `/#sobre` all choose a project. The last box is the next project and has no case study.
- The window tells four things about a project, one at a time: what it is, what I did, how it works, how it went. Keep each one to a sentence or two: the details belong to the case study.
- The picture keeps its size in every step and for every project. The window has no box animation.
- The mini-me's arm bends just under the sleeve, never lower. The poses are in `three/figure/gesture.ts`.
- "Back to work" in a case study leads to the version the visitor came from, and to the same project.
- A part never positions itself: whoever uses it gives it a place. Two CSS modules on one element have no fixed order.

## Skills, Career so far, Trophy shelf, Say hello back

- **Skills**: a new skill needs an icon name in `skillIcons` (`lib/content/options.ts`) and a drawing with the same name in `public/images/skill-logos.svg`. The coin and the list use the same drawing. The coin and the things around it sway by themselves and never follow the pointer: it is busy choosing a skill.
- **Career so far**: the list is newest first, the tower is oldest at the bottom. Each role brings the colour and the short name of its block.
- **Trophy shelf**: a story says what happened and why it matters. Its pictures are certificates, never people.
- **Say hello back**: pointing at a link, or at its object, plays its act. Each act says where the hands go, and `three/contact/reach.ts` works out the arms, so an act cannot stretch them out of shape. On a phone the acts play by themselves until the visitor touches one: the first tap plays it, the second opens the link.
- The mini-me stands beside the words only on a screen that is wide and not upright. The style sheet and `contact-scene.tsx` share that condition.
- Without JavaScript the tabs and the windows cannot open, so all skills and all stories are on the page.

## Sound, and the change between Skim and Explore

- `lib/sound/sounds.ts` holds every sound, with its level in decibels. They are drawn from tones and noise, so there are no recordings. The rest of the page only calls `playSound(name)`.
- Nothing about sound loads before the visitor turns it on. The choice is remembered (`sound` in local storage).
- Only a page with `<PageSounds />` can be heard: Explore, and a case study that was opened from it. The switch between the versions is the exception, and passes `always`.
- `PageSounds` gives every link and button a small sound. Something with its own sound calls `playSound` in its click handler, and then the small one stays silent. If its own sound comes later, it needs `data-own-sound`.
- Windows open with `showDialog(dialog, sound)`, which also plays the closing sound.
- A sound that comes too late is dropped. The answer to the speaker is not (`waits`): starting the browser's audio can take a while.
- Things that move by themselves (coins, blocks, trophies, box lids) are heard only when they move, so never with reduced motion. The mini-me is heard whenever it pops in.
- No sounds for the parcel, for typing, for the acts in Say hello back, or for the boxes while show and tell is open.
- **The change**: `components/mode-change` animates it. Skim grows out of the switch, or out of the button of the loading screen, and is pulled back into it. The menu folds away first, and the speaker comes back last. Links between the versions use `ModeLink`.
- **On the way to Skim** (`grow-skim.ts`), Skim is a real layer that grows over Explore, and the address changes when it covers the screen. Don't use view transitions here: they need a picture of Explore, and Chrome on a Mac took an empty one of a page with this much 3D.
- **On the way back** (`shrink-skim.ts`), Skim is a picture from the browser's view transitions, over the Explore that is there already. The rules in `styles/mode-change.css` are only for this way.
- 3D in the hero waits for `whenStill()`, so it does not disturb the movement.

## Browsers

- Try every change in Safari and Firefox too. Safari is the one that surprises.
- No `drop-shadow` filter on something that can be outside the screen: Safari leaves a hole in the top corner of the page. Paint the shadow, as `BoxPicture` does.
- Windows open with `showDialog` or `showInFront`. They put the focus on the close button, and only show the ring to people who use the keyboard.
- Show and tell hands its picture to the cover of the case study with a CSS view transition between the two pages (`styles/case-study-opens.css`). `cover.tsx` makes sure the style sheet is applied before the first frame. A browser without it opens the page at once.
- The first picture of a page loads before the rest (`isFirst`). All others load late.

## Error pages

- `not-found`: "Wrong address." The label shows the address the visitor typed, shortened if long.
- `error` and `global-error`: "Oops, that wasn't supposed to happen." with "Error 500" under it. One design for both: a closed parcel with far too much OOPS tape on it, so it does not open. It is drawn inline, beside the words on a computer and between the words and the buttons on a phone. Nothing on it is broken, and no word says that the site is faulty. `error` offers "Try again" (it calls `retry`) and "Back to the start". `global-error` offers "Reload the page" and the résumé, and brings its own styles.
- `not-found` offers both versions: the start, and Skim.
- None of them uses live 3D or needs a download to make sense: they must work when that is what failed.

## SEO

- Each page has its own title, description, canonical address and link preview, all from JSON.
- **Link previews** are pictures drawn while the site is built, from the same JSON as the page. Skim's is a business card, without the mini-me. The design is in `features/link-preview`, and an `opengraph-image.tsx` sits beside each page.
- `ProfilePage` structured data on `/`, plus a sitemap and robots file. Escape `<` in structured data.
- All text is in the first HTML. Headings are in order, pictures have useful alt text, and unknown addresses return a real 404.

## Never commit

Phone numbers, home addresses, original documents, photos of other people, screenshots that show real figures or names, keys or `.env` files, sounds or art we did not make.

## Before each pull request

1. `lint`, `typecheck`, `test` and `build` pass.
2. Look at the page at 390, 768 and 1440 wide, and compare it with the design.
3. Check keyboard use, reduced motion, and that Skim still loads no 3D code.
4. Browser tests run without 3D, because drawing it without a graphics card is slow. A test that needs it turns it on, as `loader.spec.ts` does.
5. Search the diff for hardcoded text and for anything under "Never commit".
6. Tick the part below in the same pull request.

## Plan

- [x] 1. Setup: Next.js, linting, tests, commit message check, GitHub Actions, README
- [x] 2. Content: all JSON files, schemas and tests
- [x] 3. Shared parts: tokens, font, icons, name, tab icon, header, menu, résumé viewer, footer, scrollbar
- [x] 4. Skim, picture viewer, contact details, basic SEO, error pages. The site can go live here
- [x] 5. Case studies, and the button in Skim that opens them
- [x] 6. 3D base: mini-me, outfits and props as separate files, and a preview at `/dev`
- [x] 7. Loading screen, hero, the switch between Skim and Explore, its tips, and the link to Skim on the 404 page
- [x] 8. Explore, part 1: About me, Pick a box, show and tell
- [x] 9. Explore, part 2: Skills, Career so far, Trophy shelf, Say hello back
- [x] 10. Sound, and the animation between Skim and Explore
- [x] 11. Final pass: link previews, speed, accessibility, Safari and Firefox. The owner still tries it on real phones
