"""Run this once to create the SQLite database and memories table."""
from app import init_db

if __name__ == "__main__":
    init_db()
    print("Database initialized at database/mystars.db")
