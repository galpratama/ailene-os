# Ailene BIZ design: Specialist style

The design standard for BIZ marketing pages, taken from the live `/specialist/<division>` and `/industri/<industry>` pages. Use it for any new BIZ page and for any page being revamped. The OS app (`os.*`) is a different product and follows `AGENTS.md` instead.

Reference page: `/specialist/finance`. When this file and the live page disagree, the live page wins; then fix this file.

## The idea

A calm white page with one strong green light in the hero, one 3D object that says which team this is for, and real-looking product windows instead of icons. The reader should think "this is about my work" before reading a full sentence.

1. **Start from a bad day at work, not from AI.** The first section after the hero is a scene the team knows: the hour, the file, the chat.
2. **Show the result, not a description of it.** Every job gets a drawn product window with believable contents.
3. **Every number has a source.** Big figures come from published research with a link. Numbers inside drawings are examples and are labelled so.
4. **Say less.** If a drawing already says it, delete the sentence.

## Foundations

### Colour

Use the `--v2-*` tokens in `app/globals.css`, never a raw hex in a component.

| Role                        | Token                                |
| --------------------------- | ------------------------------------ |
| Page                        | `paper` (white)                      |
| Alternate band              | `paper-2`                            |
| Quiet surface               | `paper-3`, `green-soft`, `lime-wash` |
| Hairline                    | `rule`                               |
| Text: main / body / support | `ink` / `ink-2` / `ink-3`            |
| Primary action, big figures | `forest` (button), `green` (figures) |
| Light and highlights        | `leaf`, `lime`                       |
| Needs attention             | `amber` on `amber-soft`              |
| Dark panel                  | `forest` with `on-forest` text       |

- One dark `forest` panel per section at most: the quote, or the calculator result. The page itself stays light.
- Lime is for buttons on dark panels, highlights and drawings. Never lime text on white.
- Amber means "a person has to check this". Do not use it as decoration.

### Type

- Display: **Host Grotesk** (`hostGrotesk` in `lib/biz-fonts.ts`). `h1` is 600 so it clearly leads the page; `h2`, quotes and big figures are 300. Letter spacing `-0.03em`, line height `1.1`, `text-wrap: balance`.
- Everything else: **Plus Jakarta Sans**. Card titles 600, body 400.
- **Geist Mono** only for the ticker, card numbers and window badges.
- Sizes: `h1` `clamp(34px, 4.1vw, 56px)`, `h2` up to 56px, card title 24px, body 15 to 18px, nothing below 11px.

### Shape and depth

- Radius: 16px for cards and panels, 10 to 12px for art areas and windows, 5 to 8px inside a window, full pill for buttons.
- Inside `.biz-theme-specialist`, `--radius-xl` is `999px`, so `rounded-xl` turns into a pill. Use `rounded-lg` or `rounded-2xl` for boxes.
- Cards have a 1px `rule` border and no shadow. Only product windows and notes cast a shadow, because they float.
- Cards use 8px of padding around an inner art area, so the art looks set into the card.

### Texture

- **Hero light**: three blurred radial gradients (leaf, green, lime) behind a faint grain. Hero only.
- **Halftone hills** (`public/biz/halftone.webp`): a mask at the bottom of art areas and dark panels. Shift it per card with `--shift` so neighbours never match.
- **Glow frame**: the grainy lime-to-green border. Once per page, around the chat.

## Page skeleton

`components/pages/DivisionSolutionPageBIZ.tsx` builds every division from one content entry. Keep this order:

| #   | Section      | Component                          | Job                                                         |
| --- | ------------ | ---------------------------------- | ----------------------------------------------------------- |
| 1   | Hero         | page file                          | Team in the small line, their relief in the `h1`, 3D object |
| 2   | Ticker       | `SpecialistTickerBIZ`              | Jobs and outputs at a glance, decorative                    |
| 3   | Story        | `SpecialistStoryBIZ`               | The bad day, with a five-message chat                       |
| 4   | Approach     | `SpecialistApproachBIZ`            | Three steps, and how AI mistakes are caught                 |
| 5   | Jobs         | `SpecialistActsBIZ`                | One card per job: problem, window, figure, what we measure  |
| 6   | Returns      | `SpecialistReturnsBIZ`             | ROI quote on the left, three sourced figures on the right   |
| 7   | Calculator   | `SpecialistROIBIZ`                 | Value of the hours, with the formula written out            |
| 8   | Industries   | `SolutionSectionBIZ`               | Three examples from their industry                          |
| 9   | Services     | `SolutionServicesBIZ`              | Consult, train, automate                                    |
| 10  | FAQ, CTA     | `SolutionFAQBIZ`, `SolutionCTABIZ` | Last doubts, one question to end on                         |
| 11  | Consultation | `LeadFormV2BIZ`                    | 5-10-5 minute agenda, example AI Vision Board, form         |

Job cards sit two per row. With an odd number, the last card spans the full width with its art on the right.

Two sections send the reader on, the same way on both page types: industries as photo cards (`IndustryCardBIZ`), divisions as cards with their 3D object (`DivisionCardBIZ`). No plain text chips.

## Product windows

`SpecialistMockupBIZ` draws a window from data. Pick the kind that matches the real output of the job:

| Kind       | Use for                                        |
| ---------- | ---------------------------------------------- |
| `report`   | A slide or summary with bars and three figures |
| `rank`     | Largest first: gaps, themes, stock risk        |
| `steps`    | Checklist with owner and due date              |
| `rows`     | Table with a status per row                    |
| `chart`    | Three scenarios                                |
| `doc`      | Findings, each tagged with its source          |
| `chat`     | Question, answer, and the source of the answer |
| `quadrant` | Priorities or a competitor map                 |
| `code`     | SQL or a small diff                            |
| `calendar` | A month of content                             |
| `gallery`  | Ad, photo or storyboard variations             |
| `scale`    | Brand voice or quality scores                  |

- Optional `chip` shows what went in ("4 file Excel"). Optional `note` shows one finding or draft and where it came from.
- Do not repeat a kind in neighbouring cards.
- Show the human check inside the window: "Menunggu dicek", "Belum dikirim", a source cell, an amber row.
- Names stay generic ("Pelanggan A"). Never use a real client's name or data.

## 3D hero object

Every division gets **its own composition**, never the same scene with other props. What ties them together is the material and the light: glossy white, forest, leaf, mint and lime, brushed gold as the accent, soft white light, camera slightly above.

| Division         | Object                                          |
| ---------------- | ----------------------------------------------- |
| Executive        | Chess endgame on a floating board               |
| Sales            | Funnel with leads falling in, one gold deal out |
| Marketing        | Megaphone with content flying out               |
| HR               | A team standing on round steps                  |
| Finance          | Pillars and coin stacks                         |
| Operations       | Crates on a conveyor belt, with gears           |
| IT               | Code windows and three keys                     |
| Legal            | Balance scale on law books, with a gavel        |
| Customer Service | Headset around a conversation                   |

- Files: `public/biz/specialist/<slug>.webp`, transparent, 960 × 1120. The object floats and drifts slowly. Finance is 960 × 1248 and is cut off by the hero's lower edge (`grounded: true` in the content file).
- Gold goes to the one part that matters most. No faces, no logos, no text except on the IT keys.
- The object has to be recognised from its shape alone at 300px wide.

`scripts/biz-hero-3d.py` renders them with Blender's Python module and fits the camera to the object by itself:

```sh
uv run --no-project --python 3.11 --with bpy==4.5.18 python scripts/biz-hero-3d.py legal out.png 100 200
```

For a new page, add one function to the script and list it in `SCENES`. Then save the PNG as WebP, quality 88.

## Division hub

`SpecialistPageBIZ` (`/specialist`) runs: hero, nine division cards, what each division practises, approach, industries, services, FAQ, CTA, form. Styles are in `app/biz-specialist-hub.css`.

- **Hero**: all nine objects on one floating board (`public/biz/specialist/hub.webp`, 1400 × 1200, scene `specialist` in the render script).
- **Cards** use the division's story title as their one line, so each card opens with a bad day the team knows.
- **What they practise** (`SpecialistSyllabusBIZ`) reads the jobs from `data/biz-solutions-content.json`; never write a second syllabus. Each division shows one window, and no two divisions share a window kind.
- `/specialist#<division>`, `#hr` and `#silabus-<division>` open that division's tab. Ads link to them, so keep them working.

## Industry pages

`IndustrySolutionPageBIZ` uses the same theme and most of the same sections. What changes:

- **Hero**: three photos in a white frame instead of a 3D object, each with a label that names the sector ("BUMN Karya", "Ritel", "F&B"). The photo has to match its label. One small note overlaps the frame with an example result.
- **Story**: a drawing that belongs to the industry (`IndustryStoryArtBIZ`), never the chat: S-curve, production line, masked customer data, shop shelf.
- **Divisions**: the 3D objects of the division pages, as cards that link to them.
- **Rules**: what is protected from day one, on one dark panel.
- No calculator; it lives on the division pages.

Content is in `data/biz-industry-content.ts`, styles in `app/biz-industry.css`. Photos are `public/biz/industri/<slug>-1.webp` (800 × 950) and `-2`, `-3` (640 × 560).

Photos come from Unsplash under its free license: no visible alcohol, no smoke or accidents, no client site that is not ours, and no caption that suggests the people work for a client. Source ids, in order:

| Industry   | Unsplash photo ids                                                                       |
| ---------- | ---------------------------------------------------------------------------------------- |
| Konstruksi | `1541888946425-d81bb19240f5`, `1465447142348-e9952c393450`, `1429497419816-9ca5cfb4571a` |
| Tambang    | `1523848309072-c199db53f137`, `1473341304170-971dccb5ac1e`, `1497435334941-8c899ee9e8e9` |
| Perbankan  | `1486406146926-c627a92ad1ab`, `1601597111158-2fceff292cdc`, `1450101499163-c8848c66ca85` |
| FMCG       | `1604719312566-8912e9227c6a`, `1555396273-367ea4eb4db5`, `1513828583688-c52646db42da`    |

## Home

`HomePageV2BIZ` runs: hero, client logos, statement, usage figures, Rapor AI, services, divisions, industries, LMS, programs, trust, FAQ, closing question, form. Sections are `Home…BIZ`, styles in `app/biz-home.css`.

- The **hero keeps its own look**: Plus Jakarta Sans 800, tapes, the green liquid gradient. It sits outside `.biz-theme-specialist`; everything below it is inside, except the client logos and the large statement (`HomeStatementBIZ`), which keep the hero's type.
- Each thing is explained once. Rapor AI has its own section (`#rapor`); other sections only point to it.
- Bands alternate white and `paper-2`.

## Transformation Sprint

`SprintPageV2BIZ` (`/sprint`) runs: hero, four facts, story, week board, phases, results, program comparison, FAQ, CTA, form. Sections are `Sprint…BIZ`, styles in `app/biz-sprint.css`.

- **Hero**: ten steps with a trophy on the last one (`public/biz/v2/sprint-hero.webp`, scene `sprint`). Its step numbers are the only other text allowed on a 3D object.
- **Week board**: one lane per role, one block per phase. Week 10 is always lime.
- Program facts come from `lib/biz-programs-v2.ts`; never retype them in a section.

## LMS

`LmsPageV2BIZ` (`/lms`) runs: hero, story, one screen per role, a worked example, measurement, FAQ, CTA, form. Sections are `Lms…BIZ`, styles in `app/biz-lms.css`.

- **Hero**: an open laptop with the learning path (`public/biz/v2/lms-hero.webp`, scene `lms`).
- **Screens** show only what the real LMS (`ailene-lms`) has, in its own words: check that repo before adding a feature here.
- The story uses a messy spreadsheet in place of the chat.

## Data security

`GovernancePageV2BIZ` (`/governance`) runs: hero, story, one file's journey, the three-list policy, four things settled first, UU PDP next to our practice, FAQ, CTA, form. Sections are `Governance…BIZ`, styles in `app/biz-governance.css`.

- **Hero**: shield, padlock and a masked file (`public/biz/v2/governance-hero.webp`, scene `governance`).
- Write only commitments the team keeps. Retention, server location, certification and incident handling are not on the page until someone confirms them.
- Law quotes are word for word from the official text, with the article number and a link.
- Red is allowed here, for the "Tidak boleh" list only.

## Footer

One compact green footer on every BIZ page, in the greens of the data protection panel (`forest` into `forest-mid`, halftone hills from `leaf` to `mint`): logo, "Make AI stick." in Plus Jakarta Sans 800 right under it, one line, the consultation button and two icons on the left, four link columns on the right, then a slim bottom bar. No other illustration. It uses only `v2` tokens, because it also sits on pages without the Specialist theme.

## Words

- Indonesian the reader would say out loud. "Anda" for the reader, "kami" for Ailene, "kita" for work done together.
- `h1` is their relief in one short line. The search phrase ("Training AI untuk tim …") goes in the small line inside the `h1`.
- Headings say the point. "Tiga agen, tiga jawaban", not "Tantangan customer service".
- Use exact, ordinary details: "Kontraknya 42 halaman", "Tanggal 5", "FINAL_rev3".
- Say how AI errors are caught, and who decides in the end. Never promise a result.
- No em dashes, no "solusi inovatif", no "bukan sekadar X, tetapi Y".

## Evidence

- Open the source page and find the figure before publishing it. A search result is not a source.
- Keep the meaning: who was measured, "sampai", "rata-rata", expected or achieved. A forecast is never shown as a result.
- Quotes stay in their original language, word for word, with name, role, publication and a link. In section 6 the quote is about ROI in that field.
- No figure found means no figure. The card then shows only what we measure.
- Keep the line saying these are not Ailene client results.

## Motion

CSS only, transform and opacity only. The hero object rises once and then drifts, the ticker scrolls and pauses on hover, bars grow as they enter the screen, and approach drawings move on hover. Everything stops under `prefers-reduced-motion`.

## Phone

Single column under 900px, art areas at least 340px high, tap targets 44px, no sideways scroll at 390px. The Vision Board drawing is hidden so the form comes sooner.

## Adding or changing a division page

1. Division basics, SEO text, jobs and FAQ: `data/biz-solutions-content.json`.
2. Everything in this style: `data/biz-specialist-content.ts`, typed by `lib/biz-specialist.ts`.
3. Hero object: `public/biz/specialist/<slug>.webp`.
4. Styles: `app/biz-specialist.css`, all under `.biz-theme-specialist`.
5. Check at 1440px and 390px, click every source link, and tab through the page once.
