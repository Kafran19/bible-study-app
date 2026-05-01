# Original Bible Study App

A responsive React web app for iPad + Apple Pencil study of Hebrew and Greek Bible texts.

## Features

- Hebrew and Greek original text support
- Double-click / double-tap words to show translation and parsing
- Adjustable font size
- Adjustable writing space between words/phrases
- Apple Pencil-friendly note area
- Username/password-style login screen
- Saves notes in browser local storage
- Custom original text import
- Print / Save as PDF
- Export as Word-compatible `.doc` file
- Responsive design for iPad, desktop, and phones

## Important note about login

This first deployable version saves notes in the browser on the same device. For true online accounts and syncing across devices, connect Supabase or Firebase later.

## Run locally

Install Node.js first, then run:

```bash
npm install
npm run dev
```

Open the local address shown in the terminal.

## Upload to GitHub

1. Create a new repository on GitHub.
2. Upload all files in this folder.
3. Commit the upload.

## Deploy to Vercel

1. Go to https://vercel.com
2. Sign in with GitHub.
3. Click **Add New Project**.
4. Select your GitHub repository.
5. Framework preset should be **Vite**.
6. Click **Deploy**.

## Updating Bible text

Open `src/main.jsx` and edit the `ORIGINAL_TEXT_LIBRARY` section near the top. Add books, chapters, verses, original words, translations, and parsing there.
