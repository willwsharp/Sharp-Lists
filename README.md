# Sharp Lists

Checklists in the style of Google Keep, with one addition: each list can be split into named, collapsible sections.

**Live app:** https://willwsharp.github.io/sharp-lists/

## Features

- A board of list cards with section previews, progress bars, pinning, colors and search
- Named sections inside a list, each with its own done/total count and collapsible checked items
- Drag items (⋮⋮ handle) to reorder them or move them between sections
- Section menu: move up/down, uncheck all, delete checked items, delete section (with undo)
- Keyboard: Enter adds an item, Backspace at the start joins it to the item above, Alt+↑/↓ moves an item
- Pasting several lines creates one item per line

## Storage

The app is a single `index.html` with no build step. When hosted on its own (like GitHub Pages) it saves lists in your browser's local storage. When run as a claude.ai artifact it syncs lists to your account instead.
