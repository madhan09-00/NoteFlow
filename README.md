# NoteFlow

**Internship Module 03 – Week 3**

NoteFlow is a single-user React notebook. It runs in your browser without an account, database server or remote API. Nine editable examples introduce the dashboard. Settings can remove untouched examples.

## Getting started

Use Node.js 22.12+ or 24 and npm. In the project directory run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, normally http://localhost:5173/NoteFlow/. In Windows PowerShell you can use npm.cmd if script execution is restricted.

## Using the notebook

- Create notes with a title or body. The editor saves valid changes automatically, tracks creation and modification dates and counts body words and characters.
- Choose a color, enter comma-separated tags and select or create a category. Open Categories to filter by group.
- Pin important notes and star favorites. The dashboard shows active notes, grouped by pin status. Sort each group alphabetically or newest first by creation or modification date.
- Search across all folders by title, body, tags or category. Switch between grid and list layouts or toggle the theme.
- Open a card’s three-dot menu to archive, export text or move to Trash. Restore returns a note to All Notes. Permanent deletion requires confirmation.
- Settings handles JSON backup and replacement. Individual text exports include title, content and tags.

| Key | Action |
| --- | --- |
| N | Create a note outside input fields |
| / or Ctrl/Cmd + K | Focus search |
| Escape | Clear search or close editor |
| Ctrl/Cmd + Enter | Finish editing |

## Local data

The browser stores notes and categories under `noteflow.data` and theme, layout and sort order under `noteflow.preferences`. Data is specific to the browser profile and origin, including port. Clearing site data can erase it. Local Storage provides neither encryption nor cloud backup. Avoid sensitive information and keep independent exports.

Invalid saved data triggers a recovery attempt that preserves the raw value with a `.damaged` suffix and restores defaults. If storage is blocked or full, an unsaved warning appears. Export before closing the tab. Use one tab at a time to avoid overwriting concurrent edits.

Import a NoteFlow JSON export with arrays named `notes` and `categories`. The app checks size (2 MiB maximum), field types, dates, unique IDs, colors, note states and category references before asking to replace the collection. Preferences stay local. Exports over the import limit must be reduced before reimporting.

## Technology and structure

React, React Router DOM with HashRouter, JavaScript ES modules, HTML5, CSS3, Vite, ESLint, Lucide React and locally bundled Inter. Playwright Core uses an installed Chrome browser for automated checks.

```text
src/
  components/   Note cards, editor and icon buttons
  context/      Shared workspace and note actions
  hooks/        Persistent state and recovery
  pages/        Note board and settings
  styles/       Responsive layouts and themes
  utils/        Note defaults, validation, search and downloads
  App.jsx       Navigation, routes and shortcuts
  main.jsx      React entry point
tests/          Chrome workflow checks
```

## Verification

```sh
npm run lint
npm run build
npm test
npm run preview
```

Build before testing. The test script starts its own local preview of dist, opens an isolated headless Chrome session, exercises workflows and checks viewport widths from 320 to 1440 pixels. Preview starts a separate local server for manual inspection.

## GitHub Pages

The Vite base is `/NoteFlow/`. Hash routes such as `/NoteFlow/#/favorites` load through the same index file on refresh.

1. Create a GitHub repository named NoteFlow and publish the source when ready.
2. Run `npm ci` and `npm run build`.
3. Publish the **contents** of dist at the root of a dedicated gh-pages branch. Include index.html and the assets directory.
4. In repository Settings → Pages choose deployment from a branch, select gh-pages and the root directory, then save.
5. Open `https://<username>.github.io/NoteFlow/` and refresh a hash route to verify it. Repeat the build and branch update for new releases.

## Future improvements

Add category renaming, optional Markdown preview, multi-tab conflict handling and IndexedDB support for larger collections.
