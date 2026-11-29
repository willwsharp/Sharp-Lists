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

Everything is saved automatically in the browser's **localStorage** on your phone, under the key `sharp-lists-v1`, every time you make a change. Nothing is sent anywhere, so each phone has its own lists. The app asks the browser to treat the storage as persistent so it isn't cleared to free up space, and home-screen apps on iPhone aren't subject to Safari's 7-day clean-up.

Tap the backup button (top right) to **Export backup** (a `.json` file in Downloads, or share it to Drive) and **Import backup**. Export one now and then, especially before switching phones.

Install it from your home screen (Chrome menu → Add to Home screen → Install, or Safari → Share → Add to Home Screen) so it opens like an app and works offline.
