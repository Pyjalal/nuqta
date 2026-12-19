# Nuqta desktop

Electron shell around the Nuqta web app. It serves the built app from a loopback-only static server
(127.0.0.1, fixed port 47821 so saved progress persists), keeps one instance, and adds a small
star-medallion companion that floats above other windows. The idea comes from Open Pointer
(see LICENSE-NOTE.md): a pointer-side companion that explains what you point at. Here it teaches anything.

## Shortcuts

| Shortcut | Action |
|---|---|
| Ctrl+Alt+N (Cmd+Alt+N on macOS) | Teach me this: reads the clipboard, opens `#/create` with the text as the draft |
| Ctrl+Alt+H | Show or hide the companion |

Two keystrokes: copy text anywhere (Ctrl+C), then Ctrl+Alt+N. The text is written to
`localStorage["nuqta:create:draft"]` and the main window moves to `#/create`. You can also type a topic in
the companion and press Enter; typed text wins over the clipboard.

## Tray menu

Open Nuqta, Today (`#/`), House of Wisdom (`#/wisdom`), Circuit Workshop (`#/circuit`), Teach me this,
Show/Hide companion, Quit. Double-click the medallion to open the main window.

## Companion states (motion only, no faces)

idle: slow rosette turn. listening: input focused, faster turn and a gentle swell. teaching: after a request,
a quick turn with a pulsing core. All motion stops under `prefers-reduced-motion`.

## Run

`npm start` in this folder (needs `app/dist`, built with `npm run build` in `app/`).
