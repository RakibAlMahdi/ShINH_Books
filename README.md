# Imran N. Hosein Library

An Aero-style web app for personal reading. Search the catalog, follow INH reader links, or choose **Add books** to import PDFs and ZIP archives. This repository includes the app, catalog illustrations and interface sounds. It contains no books, account credentials or personal purchase list.

## On iPhone and iPad

1. Open the HTTPS site in Safari. Use Share → Add to Home Screen.
2. Open the installed app online. Select **Add books** and choose a library ZIP or PDF from Files.
3. Check the **Offline** folder. Test one PDF in airplane mode before travelling.

Imports use IndexedDB in the current browser. No upload or synchronization service is included. Keep your own backup because clearing site data or storage pressure can remove local files. The INH reader needs an internet connection. The speaker toggles audio. The first tap starts the startup sound. The Start menu includes Shut down.

## Development

Serve this directory with a static HTTPS host or run `python3 -m http.server 3000 --bind 127.0.0.1` and open http://localhost:3000. Update the cache version and asset list in sw.js when changing files.

The renderer uses PDF.js under Apache 2.0. ZIP handling uses fflate under MIT. See the included license files. Publisher artwork and sound recordings remain with their respective rights holders.

## Reading and notes

For imports containing chapter text and page numbers, the section menu navigates to the corresponding PDF page. **Aa Text** opens the current section from its beginning. Change typeface, spacing and size there. **PDF** returns to the fixed pages. Text mode notes reference the beginning of the section. PDF mode notes reference the displayed page.

Use **Notes** to choose a local profile and save a reference. Choosing a saved note returns to its PDF page. Export notes as JSON and import them on another device under your desired local name. Profiles organize notes in the browser, without passwords or cloud sync. Anyone with access to that browser profile can see them.
