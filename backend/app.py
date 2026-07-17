"""
My Jar of Stars - Flask Backend
A REST API for storing and managing "memory stars" inside a digital jar.
"""

import os
import sqlite3
import uuid
from datetime import datetime

from flask import Flask, request, jsonify, send_from_directory, g
from flask_cors import CORS
from werkzeug.utils import secure_filename

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
DATABASE_PATH = os.path.join(BASE_DIR, "..", "database", "mystars.db")
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif", "webp"}
MAX_CONTENT_LENGTH = 8 * 1024 * 1024  # 8 MB

VALID_MOODS = {"joyful", "grateful", "peaceful", "excited", "loved", "proud", "nostalgic", "hopeful"}

app = Flask(__name__)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["MAX_CONTENT_LENGTH"] = MAX_CONTENT_LENGTH
CORS(app)

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(os.path.dirname(DATABASE_PATH), exist_ok=True)


# ---------------------------------------------------------------------------
# Database helpers
# ---------------------------------------------------------------------------

def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DATABASE_PATH)
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA foreign_keys = ON")
    return g.db


@app.teardown_appcontext
def close_db(exception=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    conn = sqlite3.connect(DATABASE_PATH)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS memories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            memory TEXT NOT NULL,
            date TEXT NOT NULL,
            time TEXT,
            mood TEXT NOT NULL,
            color TEXT NOT NULL,
            image TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
        """
    )
    conn.commit()
    conn.close()


# ---------------------------------------------------------------------------
# Utility functions
# ---------------------------------------------------------------------------

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def row_to_dict(row):
    return {
        "id": row["id"],
        "title": row["title"],
        "memory": row["memory"],
        "date": row["date"],
        "time": row["time"],
        "mood": row["mood"],
        "color": row["color"],
        "image": f"/uploads/{row['image']}" if row["image"] else None,
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def validate_payload(form, require_all=True):
    errors = {}

    title = (form.get("title") or "").strip()
    memory = (form.get("memory") or "").strip()
    date = (form.get("date") or "").strip()
    time_ = (form.get("time") or "").strip()
    mood = (form.get("mood") or "").strip().lower()
    color = (form.get("color") or "").strip()

    if require_all or "title" in form:
        if not title:
            errors["title"] = "Title is required."
        elif len(title) > 80:
            errors["title"] = "Title must be 80 characters or fewer."

    if require_all or "memory" in form:
        if not memory:
            errors["memory"] = "Memory is required."
        elif len(memory) > 2000:
            errors["memory"] = "Memory must be 2000 characters or fewer."

    if require_all or "date" in form:
        if not date:
            errors["date"] = "Date is required."
        else:
            try:
                datetime.strptime(date, "%Y-%m-%d")
            except ValueError:
                errors["date"] = "Date must be in YYYY-MM-DD format."

    if require_all or "mood" in form:
        if not mood:
            errors["mood"] = "Mood is required."
        elif mood not in VALID_MOODS:
            errors["mood"] = f"Mood must be one of: {', '.join(sorted(VALID_MOODS))}."

    if require_all or "color" in form:
        if not color:
            errors["color"] = "Color is required."

    return errors, {
        "title": title,
        "memory": memory,
        "date": date,
        "time": time_,
        "mood": mood,
        "color": color,
    }


def save_uploaded_image(file_storage):
    if not file_storage or file_storage.filename == "":
        return None
    if not allowed_file(file_storage.filename):
        raise ValueError("Unsupported image type. Use png, jpg, jpeg, gif, or webp.")
    ext = file_storage.filename.rsplit(".", 1)[1].lower()
    filename = f"{uuid.uuid4().hex}.{ext}"
    filename = secure_filename(filename)
    file_storage.save(os.path.join(app.config["UPLOAD_FOLDER"], filename))
    return filename


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route("/")
def index():
    return jsonify({"status": "ok", "service": "My Jar of Stars API"})


@app.route("/uploads/<path:filename>")
def uploaded_file(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)


@app.route("/memories", methods=["GET"])
def get_memories():
    db = get_db()
    rows = db.execute("SELECT * FROM memories ORDER BY date DESC, id DESC").fetchall()
    return jsonify([row_to_dict(r) for r in rows])


@app.route("/memories/random", methods=["GET"])
def get_random_memory():
    db = get_db()
    row = db.execute("SELECT * FROM memories ORDER BY RANDOM() LIMIT 1").fetchone()
    if row is None:
        return jsonify({"error": "No memories saved yet."}), 404
    return jsonify(row_to_dict(row))


@app.route("/memories/search", methods=["GET"])
def search_memories():
    query = (request.args.get("q") or "").strip()
    db = get_db()
    if not query:
        rows = db.execute("SELECT * FROM memories ORDER BY date DESC, id DESC").fetchall()
    else:
        like = f"%{query}%"
        rows = db.execute(
            "SELECT * FROM memories WHERE title LIKE ? OR memory LIKE ? ORDER BY date DESC, id DESC",
            (like, like),
        ).fetchall()
    return jsonify([row_to_dict(r) for r in rows])


@app.route("/memories/filter", methods=["GET"])
def filter_memories():
    mood = (request.args.get("mood") or "").strip().lower()
    date_from = (request.args.get("date_from") or "").strip()
    date_to = (request.args.get("date_to") or "").strip()
    date_exact = (request.args.get("date") or "").strip()

    clauses = []
    params = []

    if mood:
        clauses.append("mood = ?")
        params.append(mood)
    if date_exact:
        clauses.append("date = ?")
        params.append(date_exact)
    if date_from:
        clauses.append("date >= ?")
        params.append(date_from)
    if date_to:
        clauses.append("date <= ?")
        params.append(date_to)

    sql = "SELECT * FROM memories"
    if clauses:
        sql += " WHERE " + " AND ".join(clauses)
    sql += " ORDER BY date DESC, id DESC"

    db = get_db()
    rows = db.execute(sql, params).fetchall()
    return jsonify([row_to_dict(r) for r in rows])


@app.route("/memories/<int:memory_id>", methods=["GET"])
def get_memory(memory_id):
    db = get_db()
    row = db.execute("SELECT * FROM memories WHERE id = ?", (memory_id,)).fetchone()
    if row is None:
        return jsonify({"error": "Memory not found."}), 404
    return jsonify(row_to_dict(row))


@app.route("/memories", methods=["POST"])
def create_memory():
    errors, data = validate_payload(request.form, require_all=True)
    if errors:
        return jsonify({"errors": errors}), 400

    try:
        filename = save_uploaded_image(request.files.get("image"))
    except ValueError as exc:
        return jsonify({"errors": {"image": str(exc)}}), 400

    now = datetime.utcnow().isoformat()
    db = get_db()
    cursor = db.execute(
        """
        INSERT INTO memories (title, memory, date, time, mood, color, image, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            data["title"],
            data["memory"],
            data["date"],
            data["time"],
            data["mood"],
            data["color"],
            filename,
            now,
            now,
        ),
    )
    db.commit()
    row = db.execute("SELECT * FROM memories WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return jsonify(row_to_dict(row)), 201


@app.route("/memories/<int:memory_id>", methods=["PUT"])
def update_memory(memory_id):
    db = get_db()
    existing = db.execute("SELECT * FROM memories WHERE id = ?", (memory_id,)).fetchone()
    if existing is None:
        return jsonify({"error": "Memory not found."}), 404

    errors, data = validate_payload(request.form, require_all=True)
    if errors:
        return jsonify({"errors": errors}), 400

    filename = existing["image"]
    remove_image = (request.form.get("remove_image") or "").lower() == "true"

    try:
        new_filename = save_uploaded_image(request.files.get("image"))
    except ValueError as exc:
        return jsonify({"errors": {"image": str(exc)}}), 400

    if new_filename:
        if filename:
            old_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
            if os.path.exists(old_path):
                os.remove(old_path)
        filename = new_filename
    elif remove_image and filename:
        old_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        if os.path.exists(old_path):
            os.remove(old_path)
        filename = None

    now = datetime.utcnow().isoformat()
    db.execute(
        """
        UPDATE memories
        SET title = ?, memory = ?, date = ?, time = ?, mood = ?, color = ?, image = ?, updated_at = ?
        WHERE id = ?
        """,
        (
            data["title"],
            data["memory"],
            data["date"],
            data["time"],
            data["mood"],
            data["color"],
            filename,
            now,
            memory_id,
        ),
    )
    db.commit()
    row = db.execute("SELECT * FROM memories WHERE id = ?", (memory_id,)).fetchone()
    return jsonify(row_to_dict(row))


@app.route("/memories/<int:memory_id>", methods=["DELETE"])
def delete_memory(memory_id):
    db = get_db()
    existing = db.execute("SELECT * FROM memories WHERE id = ?", (memory_id,)).fetchone()
    if existing is None:
        return jsonify({"error": "Memory not found."}), 404

    if existing["image"]:
        image_path = os.path.join(app.config["UPLOAD_FOLDER"], existing["image"])
        if os.path.exists(image_path):
            os.remove(image_path)

    db.execute("DELETE FROM memories WHERE id = ?", (memory_id,))
    db.commit()
    return jsonify({"message": "Memory deleted."})


@app.errorhandler(413)
def too_large(e):
    return jsonify({"error": "File is too large. Maximum size is 8MB."}), 413


@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "Resource not found."}), 404


if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5000)
