# REWIND 2K26 — DeadDrop

Responsive timed-message vault prototype.

## Problem statement
Allow a message to be written; set a short countdown; keep the message hidden until the timer ends.

## Features
- Compose a message up to 2,000 characters.
- Choose 10 seconds, 30 seconds, 1 minute, 5 minutes, or a custom duration from 5 seconds to 24 hours.
- Seal a message and display a live countdown.
- Persist the deadline across refreshes and synchronize changes across same-origin tabs.
- Reveal and copy the message after expiry.
- Responsive mobile, tablet and desktop layouts with keyboard focus states.

## Run locally
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
```

## Security and prototype limitations
This is a client-side demonstration, not a secure vault. The message is stored as plaintext in browser localStorage and can be inspected or modified through developer tools. The browser clock can also be changed. Do not enter passwords, personal data, or confidential messages.

A production system needs authenticated server-side storage, encryption, server-authoritative expiry, and a key-release design that prevents early decryption. The current countdown is a UI behaviour only; it is not a security boundary.
