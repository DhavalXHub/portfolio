# Dhaval Thakor's portfolio

A portfolio about a person first and projects second. The name on the front page is sculpted metal, lit by one warm lamp that follows the cursor.

## Run it

```bash
npm install
npm run dev
npm run build
npm run check:engines
```

`check:engines` compares the two browser engines with saved answers from the original Python code.

## Where things are

| Folder | What it holds |
|---|---|
| `src/site/work.ts` | All project text, links and contact details. Start here to edit content |
| `src/hero` | The sculpted name (WebGL) and project pictures |
| `src/play` | The playable demos on project pages |
| `src/engine` | Paventra's fuzzy rules and the movie model, running in the browser |
| `public/models` | The trained movie model, exported from `movie_model.pkl` |
| `public/og` | Images shown when a page is shared |

## Add a project

Copy the example at the top of `src/site/work.ts` into the `WORLDS` list and fill it in. That gives it a row on the front page and its own page. Order in the list is order on the site.

Optional extras: a moving picture (`SCENES` in `src/hero/scenes.ts`), a demo (`PLAYS` in `src/site/Plays.tsx`), a share image (`public/og/<id>.png`) and a line in `public/sitemap.xml`.

## Change the resume

```bash
npm run resume -- "D:/Resume/New_Resume.pdf"
```

This copies the PDF, redraws the preview on `/resume` and keeps its links working. It needs Python with `pip install pymupdf pillow`.

## Before going live

1. Set `VITE_SITE_URL` to your address, such as `https://example.com`. Link previews and the sitemap need it.
2. Optional: set `VITE_CONTACT_FORM_ENDPOINT` to receive messages directly. Without it, the form opens the visitor's email app. If the endpoint is on another domain, also add it to `connect-src` in `vercel.json` or `netlify.toml`.

Inspect mode uses TargetCursor from [React Bits](https://reactbits.dev) (MIT + Commons Clause).
