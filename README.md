# Sharp Lists

Checklists in the style of Google Keep, with one addition: each list can be split into named, collapsible sections.

**Live app:** https://willwsharp.github.io/Sharp-Lists/

## Features

- A board of list cards with section previews, progress bars, pinning, colors and search
- Named sections inside a list, each with its own done/total count and collapsible checked items
- Drag items (⋮⋮ handle) to reorder them or move them between sections
- Section menu: move up/down, uncheck all, delete checked items, delete section (with undo)
- Keyboard: Enter adds an item, Backspace at the start joins it to the item above, Alt+↑/↓ moves an item
- Pasting several lines creates one item per line

## Where your data lives

Everything is saved automatically in the browser's **localStorage** on your phone every time you make a change, so the app works offline and nothing is lost if you close it.

### Backup reminder

Once a week the app shows a **Time for a backup** banner. Tap **Back up now** and choose Google Drive (or any app) from the share menu to save a copy. **Later** hides it for two days.

### Export / import

The backup panel can also **Export backup** (a `.json` file in Downloads, or shared to Drive/Files) and **Import backup**.

### Setting up Google sign-in (for whoever hosts the app)

Google Drive backup needs an OAuth client ID in `GOOGLE_CLIENT_ID` near the bottom of `index.html` (a client ID is public and safe to commit; there is no client secret). Create one in Google Cloud Console: enable the Google Drive API, set up the OAuth consent screen with the `.../auth/drive.appdata` scope, then create an OAuth client ID of type *Web application* with `https://willwsharp.github.io` as an authorized JavaScript origin.

## Sharing a list with other people

Open a list, tap **Share**, then **Create link** and send the link. Anyone who opens it can add the list to their app. After that, everyone's changes appear on every phone within a few seconds, and edits made at the same time are merged, so nobody's changes are lost. There are no accounts: the long random link is the key, so send it only to people you trust.

- The share link opens the app and shows the list.
- **Stop sharing** keeps the list on your phone and leaves other people's copies alone.
- Deleting a shared list removes it from your phone only.
- A shared list works offline. It catches up when the phone is online again.
- A list that nobody changes for a year is deleted from the server.

### Setting up the sync service (once, for whoever hosts the app)

The **Share** button stays hidden until `SYNC_URL` is set in `index.html`. The service in `worker/` is a Cloudflare Worker with one Durable Object per shared list. It needs a free Cloudflare account and no database setup.

```bash
cd worker
npx wrangler login
npx wrangler deploy
```

Copy the `https://sharp-lists-sync.<your-subdomain>.workers.dev` address that `deploy` prints into `SYNC_URL` near the bottom of `index.html`, then commit. Run `node test/sync.test.mjs` to check the merge logic and the worker.

## Install it

Chrome → ⋮ → **Add to Home screen** → **Install**, or Safari → Share → **Add to Home Screen**. It opens like an app and works offline.
