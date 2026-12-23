# Contributing to Harakat Tashkeel

Thank you for helping improve Harakat Tashkeel.

## Reporting Issues

When opening an issue on [GitHub Issues](https://github.com/mdananga/harakat-tashkeel/issues), please include:

- Mode used (`Offline (Mishkal)` or `Hybrid (Mishkal + AI)`), plus the Tashkeel mode (`Full`, `Reduced`, `Strip`, `Normalize`)
- Sample Arabic input (short snippet is enough)
- Expected vs actual behavior
- OS and Node.js version (or note if using the portable Windows zip)
- Any error text shown in the browser or terminal (never paste your real API key)

## Development Setup

1. Fork and clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Make sure Mishkal is available in `./mishkal-engine` or set `MISHKAL_DIR`.
4. Start the server:
   ```bash
   npm start
   ```
5. Check syntax before submitting a PR:
   ```bash
   node --check server.mjs
   node --check public/app.js
   ```

## Guidelines

- Keep `EN` and `ID` UI strings in sync in `public/app.js` and `public/index.html`.
- Never commit API keys, `node_modules/`, `runtime/`, `mishkal-engine/`, or `.zip` archives.
- Preserve attribution to **Taha Zerrouki / `@linuxscout`** and the GPL license terms.
- For Arabic diacritization dictionary or core morphology bugs, consider reporting them upstream at [`linuxscout/mishkal`](https://github.com/linuxscout/mishkal).
