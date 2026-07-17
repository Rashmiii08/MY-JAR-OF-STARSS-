# Software Requirements Specification — My Jar of Stars

## 1. Purpose
My Jar of Stars is a web application that lets a user privately record short,
positive memories ("stars") and revisit them inside a visual glass jar.

## 2. Scope
- Single-user, local-first application (no authentication in v1).
- Frontend: React (Vite) SPA.
- Backend: Flask REST API backed by SQLite.
- Images stored on local disk, referenced by filename in the database.

## 3. Functional Requirements
| ID | Requirement |
|----|-------------|
| FR-1 | User can create a memory with title, text, date, time, mood, color, optional image. |
| FR-2 | User can view all memories as stars inside an illustrated jar. |
| FR-3 | User can click a star to view its full memory in a modal. |
| FR-4 | User can edit an existing memory, including replacing or removing its image. |
| FR-5 | User can delete a memory, with a confirmation step. |
| FR-6 | User can search memories by title/body text. |
| FR-7 | User can filter memories by mood and/or date. |
| FR-8 | User can request a random memory. |
| FR-9 | Form inputs are validated client-side and server-side. |
| FR-10 | Character counters are shown for title and memory fields. |

## 4. Non-Functional Requirements
- Responsive layout from 320px to desktop widths.
- Reduced-motion preference is respected for all animations.
- API responses return structured JSON errors for validation failures.
- Uploaded images are limited to 8MB and common image formats.

## 5. Data Model
See `docs/features.md` for the `memories` table schema.

## 6. Out of Scope (v1)
- Multi-user accounts/authentication.
- Cloud image storage.
- Offline support / PWA.
