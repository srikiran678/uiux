# REWIND 2K26 — DeadDrop

A responsive timed-message vault prototype.

## Live preview
https://rewind-2k26-deaddrop-srikiran678s-projects.vercel.app

## Figma
https://www.figma.com/design/TmKWSzEUNUi8AwNa7XbKcz

## Features
- Write a message (up to 2,000 characters).
- Choose a 10-second, 30-second, 1-minute, 5-minute or custom countdown.
- Seal the message and show a live countdown.
- Keep the message out of the rendered UI while the vault is locked.
- Reveal and copy the message when the countdown expires.
- Restore the vault and deadline after a page refresh.
- Responsive layouts for phones, tablets and desktop screens.

## Stack
- React + TypeScript + Vite
- Lucide React icons
- Responsive CSS

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Important security limitation
This is a front-end prototype, not a secure message vault. The message is stored in browser localStorage as plaintext, and client-side storage and timers can be inspected or modified by the user. Do not store sensitive information. A production implementation needs encrypted server-side storage, trusted server-side expiry enforcement, and a key-release mechanism that prevents early decryption.
