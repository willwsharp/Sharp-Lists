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

### Google Drive backup (optional)

Tap the backup button (top right) → **Connect Google Drive**. From then on, every change is also copied to a private *app data* folder in your own Google Drive (the app only asks for the `drive.appdata` permission, so it can't see any of your other Drive files, and the folder doesn't show up in your Drive file list). Sign in on a new phone and your lists come back. Lists you delete stay deleted on every phone.

Google's sign-in tokens last an hour. If you make changes after that, the app renews access the next time you tap something, which shows a brief Google sign-in flash.

There is no server: the page talks to Google Drive directly from your phone.

### Export / import

The backup panel can also **Export backup** (a `.json` file in Downloads, or shared to Drive/Files) and **Import backup**.

### Setting up Google sign-in (for whoever hosts the app)

Google Drive backup needs an OAuth client ID in `GOOGLE_CLIENT_ID` near the bottom of `index.html` (a client ID is public and safe to commit; there is no client secret). Create one in Google Cloud Console: enable the Google Drive API, set up the OAuth consent screen with the `.../auth/drive.appdata` scope, then create an OAuth client ID of type *Web application* with `https://willwsharp.github.io` as an authorized JavaScript origin.

## Install it

Chrome → ⋮ → **Add to Home screen** → **Install**, or Safari → Share → **Add to Home Screen**. It opens like an app and works offline.
