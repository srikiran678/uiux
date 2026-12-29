# REWIND 2K26 — DeadDrop

Responsive challenge dashboard and timed-message vault prototype, implemented from the companion Figma design.

## Figma
[REWIND 2K26 — DeadDrop Responsive UI/UX](https://www.figma.com/design/TmKWSzEUNUi8AwNa7XbKcz)

## Stack
- React + TypeScript + Vite
- Lucide icons
- Responsive CSS (mobile, tablet, desktop)

## Run locally
```bash
npm install
npm run dev
```

## Build and test
```bash
npm run build
npm test
```

## Prototype behaviour
- Compose a message and choose a countdown.
- The sealed state does not render the message body.
- The message becomes available after the local countdown expires.
- The completion action is explicitly local-only; no challenge server is connected.

## Security limitation
This is a front-end demonstration. Client-side state and timers are not secure storage or an enforceable time lock. A production vault must store ciphertext server-side, keep decryption material unavailable until expiry, validate expiry on a trusted server, and protect against clock tampering and client inspection.
