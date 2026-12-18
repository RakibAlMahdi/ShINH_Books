# Imran N. Hosein Library

An Aero-style web app for personal reading. Search the catalog, follow INH reader links, or choose **Add books** to import PDFs and ZIP archives. This repository includes the app, catalog illustrations and interface sounds. The private collection is stored as authenticated AES-256-GCM ciphertext. The unlock key, account credentials, plaintext books and purchase list are excluded from the repository.

## On iPhone and iPad

1. Open the HTTPS site in Safari. Use Share → Add to Home Screen.
2. In the installed app, use **Start → Unlock library** with your private link. Opening the link in a regular browser saves the books in that browser. Anyone with the link can decrypt the collection. Keep it private. You can also use **Add books** for other PDFs.
3. Check the **Offline** folder. Test one PDF in airplane mode before travelling.

Imports use IndexedDB in the current browser. No upload or synchronization service is included. Keep your own backup because clearing site data or storage pressure can remove local files. The INH reader needs an internet connection. The speaker toggles audio. The first tap starts the startup sound. The Start menu includes Shut down.

## Development

Serve this directory with a static HTTPS host or run `python3 -m http.server 3000 --bind 127.0.0.1` and open http://localhost:3000. Update the cache version and asset list in sw.js when changing files.

The renderer uses PDF.js under Apache 2.0. ZIP handling uses fflate under MIT. See the included license files. Publisher artwork and sound recordings remain with their respective rights holders.

## Reading and notes

For imports containing chapter text and page numbers, the section menu navigates to the corresponding PDF page. **Aa Text** opens the current section from its beginning. Change typeface, spacing and size there. **PDF** returns to the fixed pages. Text mode notes reference the beginning of the section. PDF mode notes reference the displayed page.

Use **Notes** to choose a local profile and save a reference. Choosing a saved note returns to its PDF page. Export notes as JSON and import them on another device under your desired local name. Profiles organize notes in the browser, without passwords or cloud sync. Anyone with access to that browser profile can see them.
