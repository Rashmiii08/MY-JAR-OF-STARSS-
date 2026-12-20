# My Jar of Stars feature reference

## Screens

| Route | Features |
| --- | --- |
| `#/` | Illustrated night or day scene, clickable jar, optional Web Audio music |
| `#/create` | Title up to 80 characters, memory up to 2,000 characters, date, optional time, eight moods, six paper colors and an optional photo |
| `#/create?edit=ID` | Edit a saved star, keep or replace the photo, or remove it |
| `#/jar` | Interactive stars, chronological list, full-text search, mood and date filters, shuffle, surprise and browser backups |
| `#/timeline` | Memories grouped by month with the same filters and random selection |
| `#/jar?sample=1` and `#/timeline?sample=1` | Read-only examples, independent of the saved collection |

Each glass jar holds up to 14 clickable stars. Larger collections have page controls. Shuffle only changes the order inside the glass. Surprise me draws from the filtered collection across all pages. Another excludes the open memory. Clearing the filters restores the chronological order.

A star opens in a dialog with the full text, mood, date, optional time and photo. Press Escape to close. The print control opens the browser print dialog. Delete asks for a second confirmation.

## Storage

Browser mode stores records and embedded photo data in the `stars` store of the `my-jar-of-stars` IndexedDB database. The theme preference is stored separately in local storage. Browser backups contain a format marker and entries. Import validates the collection, generates new IDs and skips exact duplicates in a single transaction.

If a Flask URL is configured, the app uses the original API instead. The SQLite schema and server endpoints below apply to that mode.

## Data Model — `memories` table

| Column | Type | Notes |
|---|---|---|
| id | INTEGER PK | autoincrement |
| title | TEXT | required |
| memory | TEXT | required |
| date | TEXT | `YYYY-MM-DD` |
| time | TEXT | `HH:MM`, optional |
| mood | TEXT | one of the 8 valid moods |
| color | TEXT | hex color string |
| image | TEXT | stored filename, nullable |
| created_at | TEXT | ISO timestamp |
| updated_at | TEXT | ISO timestamp |

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/memories` | List all memories |
| GET | `/memories/<id>` | Get one memory |
| POST | `/memories` | Create a memory (multipart/form-data) |
| PUT | `/memories/<id>` | Update a memory (multipart/form-data) |
| DELETE | `/memories/<id>` | Delete a memory |
| GET | `/memories/random` | Get one random memory |
| GET | `/memories/search?q=` | Search by title/body |
| GET | `/memories/filter?mood=&date=&date_from=&date_to=` | Filter |
| GET | `/uploads/<filename>` | Serve an uploaded image |
