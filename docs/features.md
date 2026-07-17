# Feature Reference — My Jar of Stars

## Pages

### Home (`/`)
Landing page with hero section, animated floating stars, glass jar
illustration, and calls to action ("Create a Star", "Open the Jar").

### Create Star (`/create`)
Form to create or edit a memory:
- Title (required, <=80 chars, live counter)
- Memory (required, <=2000 chars, live counter)
- Date (required) and time (optional)
- Mood selector (8 moods, single choice)
- Color selector (6 star colors, single choice)
- Image upload with live preview and remove option
- Client + server-side validation

### Jar (`/jar`)
- Illustrated glass jar containing every memory as a colorful floating
  paper star.
- Click a star to open its memory in a modal.
- Search bar (title + body).
- Filter by mood and by exact date.
- "Random Memory" button.
- Edit and delete actions from within the memory modal.
- Empty and no-results states.

### Memory Modal
Shown when a star is clicked or a random memory is drawn. Displays title,
full memory text, image (if any), date, time, mood, and color, with Edit
and Delete actions. Delete requires a confirmation step.

### Not Found (`*`)
Friendly 404 page that links back home.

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
