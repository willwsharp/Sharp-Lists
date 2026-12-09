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

### How sync works

The sync service is a small Cloudflare Worker in `worker/`. It uses one Durable Object for each shared list, so each list has its own storage.

- **Address:** the service is at `https://sharp-lists-sync.sharp-lists.workers.dev`. The app reads this from `SYNC_URL` near the bottom of `index.html`.
- **API:** the service accepts only `/s/<id>`. The `<id>` is the secret from the share link (20 to 64 characters).
  - `GET /s/<id>` returns `{ rev, list }`, or 404 if the list does not exist.
  - `GET /s/<id>?rev=<n>` returns only `{ rev }` if the server has the same revision.
  - `PUT /s/<id>` with `{ baseRev, list }` saves the list. If `baseRev` is not the current revision, the service returns 409 with the current list.
- **No overwrites:** a Durable Object handles one request at a time, and a `PUT` works only with the latest revision. So two phones cannot overwrite each other.
- **Limits:** a list can be 256 KB at most. A list that nobody changes for a year is deleted (a Durable Object alarm runs `deleteAll()`).
- **When the app syncs:** about one second after an edit, every 6 seconds while the app is open, when the app becomes visible, and when the phone goes online. If the phone is offline, the app tries again every 15 seconds.
- **Merging:** each sync merges three copies: the last synced copy, the copy on the phone, and the copy on the server. A new item or section on one side is kept. A change on one side wins over no change on the other side. If both sides change the same field, the phone that syncs wins. If the server returns 409, the app merges again and retries (up to 4 more times).

### Setting up the sync service (once, for whoever hosts the app)

The **Share** button stays hidden until `SYNC_URL` is set in `index.html`. The service needs a free Cloudflare account and no database setup.

```bash
cd worker
npx wrangler login
npx wrangler deploy
```

Copy the `https://sharp-lists-sync.<your-subdomain>.workers.dev` address that `deploy` prints into `SYNC_URL` near the bottom of `index.html`, then commit. Run `node test/sync.test.mjs` to check the merge logic and the worker.

## Install it

Chrome → ⋮ → **Add to Home screen** → **Install**, or Safari → Share → **Add to Home Screen**. It opens like an app and works offline.
