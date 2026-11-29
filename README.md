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

Your lists stay on your device. The app is a single `index.html` with no build step and no server: everything is saved in your browser's local storage and is never sent anywhere.

On a phone, add the page to your home screen so the browser keeps its storage. Clearing the browser's site data deletes your lists.
