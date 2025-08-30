# Vincula Frontend (Fixed)

Static HTML/CSS/JS pages that talk to the Vincula backend.

## How to run (Windows-friendly)

1. Open this folder in VS Code.
2. Install the "Live Server" extension.
3. Right-click `index.html` → "Open with Live Server".
   - It will serve at `http://127.0.0.1:5500` (or `http://localhost:5500`).
4. Ensure your backend is running at `http://localhost:4000`.
5. The config is already set in `config.js`:
   ```js
   window.__CONFIG__ = { BASE_URL: "http://localhost:4000", USE_MOCK: false };
   ```
6. Navigate around: feed, forum, chat, settings. Create posts/threads and see them render.

If you want to use mock data (no backend), set `USE_MOCK: true` in `config.js`.
