# My Jar of Stars

*Little moments, kept in stars.*

![A glass jar of glowing folded stars on a desk overlooking the mountains at twilight](frontend/src/assets/night.webp)

A journal where every memory becomes a folded paper star. Pick a color and a mood, tuck in a photo, then open your jar to revisit the day.

## Try the journal

1. Choose **Create a star**. Add a title and a memory. The dice beside the writing prompt offers a new question.
2. Choose a color and a mood, then **Fold into a star**.
3. Tap a star in **My Jar** to read it, edit it or print a keepsake. Choose **Save as PDF** in the print window if your browser supports it.
4. Search the title or text, filter by mood and date, or switch to **Timeline** to browse by month.

**For a portfolio demo**, select **Explore a sample jar** from an empty jar, or **Try a sample** from a populated one. The ten fictional memories stay separate. Filter by *Peaceful*, shuffle the stars and choose **Surprise me**. Switch between night and day with the sun or moon. Music is optional and starts muted.

## Running the project

The downloadable edition includes **Open-My-Jar.html**. Extract the ZIP first, then open that file in a recent desktop browser. It contains the illustrations, fonts and app code.

For development, use a current Node.js LTS release with npm. From the project root run

```sh
cd frontend
npm ci
npm run dev
```

Open the local link printed by Vite. The default is [localhost:5173](http://localhost:5173).

| Command in `frontend` | Result |
| --- | --- |
| `npm run build` | Production website in `dist/` |
| `npm run preview` | Local preview of the production build |
| `npm run portable` | One self-contained file in `portable/index.html` |
| `npm test` | Frontend data and filter tests |

## Where the stars live

**Browser mode** is the default. IndexedDB stores text and photos in the current browser profile. No account or server is needed. The hosted site, development server, and portable file may have separate storage. Some browsers limit storage for local files or private windows.

**Backup & restore** downloads a plain JSON copy including photos. Keep it somewhere private before changing browsers, moving the file or clearing site data. Restore adds missing entries and skips exact duplicates. A changed entry is kept separately. A backup is readable by anyone with the file.

**Flask mode** is optional. For an existing local jar, use its existing database and uploads folder. Start the API from the project root in a separate terminal. On Windows PowerShell run

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe backend/app.py
```

On macOS or Linux use `.venv/bin/python` in place of the Windows Python path. Copy `frontend/.env.example` to `frontend/.env` and restart Vite. The example uses `VITE_API_URL=http://localhost:5000`. The API stores entries in `database/mystars.db` and photos in `backend/uploads/`. Switching modes does not move existing entries. A failed server connection prompts a retry. The portable build always uses browser storage.

The original Flask API has no user accounts or access controls. Keep it local for personal memories. Use browser mode for a public demo and keep database files, uploads, backups and secrets out of version control.

## Publishing a portfolio demo

Build in browser mode with `VITE_API_URL` unset. Serve the contents of `frontend/dist` from a static host. For Vercel, choose `frontend` as the project root, `npm run build` as the build command and `dist` as the output directory. Hash navigation and relative asset paths also work under a project subdirectory. Append `#/jar?sample=1` to the site URL to open the interactive demo directly.

## Implementation

- React 18, Vite, React Router and responsive CSS
- IndexedDB with an optional Flask and SQLite backend
- SVG paper stars, illustrated WebP scenes and a Web Audio melody
- Keyboard-accessible star buttons, native dialogs and reduced motion support
- Tests for filtering, shuffling, persistence, photo retention and backup validation

Run the Python tests from the project root with `python -m pytest tests/test_api.py -q` in the prepared environment.

[Feature and API reference](docs/features.md) · [Original requirements](docs/SRS.md) · [User stories](docs/USER_STORIES.md) · [Original roadmap](docs/ROADMAP.md)

## Credits

The night, sunrise and empty jar illustrations were created for this project with AI image generation. The typefaces are Fraunces, DM Sans and Caveat. Interface icons come from Lucide. The paper stars, sparkle ornaments and jar icon are drawn with SVG.

[MIT license](LICENSE) · [Third-party licenses](frontend/public/third-party-notices.txt)
