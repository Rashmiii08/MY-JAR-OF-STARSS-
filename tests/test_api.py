"""
Basic API tests for My Jar of Stars backend.
Run with: pytest tests/test_api.py
(run from the repo root, with backend/ on the path)
"""
import os
import sys
import tempfile

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))

import pytest
import app as app_module


@pytest.fixture
def client(tmp_path, monkeypatch):
    db_path = tmp_path / "test.db"
    monkeypatch.setattr(app_module, "DATABASE_PATH", str(db_path))
    upload_dir = tmp_path / "uploads"
    upload_dir.mkdir()
    app_module.app.config["UPLOAD_FOLDER"] = str(upload_dir)
    app_module.init_db()
    app_module.app.config["TESTING"] = True
    with app_module.app.test_client() as c:
        yield c


def make_memory(client, **overrides):
    payload = {
        "title": "Test memory",
        "memory": "Something lovely happened today.",
        "date": "2026-01-15",
        "time": "10:00",
        "mood": "joyful",
        "color": "#D9A441",
    }
    payload.update(overrides)
    return client.post("/memories", data=payload)


def test_create_and_get_memory(client):
    res = make_memory(client)
    assert res.status_code == 201
    data = res.get_json()
    assert data["title"] == "Test memory"

    res = client.get(f"/memories/{data['id']}")
    assert res.status_code == 200


def test_list_memories(client):
    make_memory(client)
    make_memory(client, title="Second memory")
    res = client.get("/memories")
    assert res.status_code == 200
    assert len(res.get_json()) == 2


def test_validation_errors(client):
    res = client.post("/memories", data={})
    assert res.status_code == 400
    errors = res.get_json()["errors"]
    assert "title" in errors
    assert "memory" in errors
    assert "date" in errors
    assert "mood" in errors
    assert "color" in errors


def test_update_memory(client):
    res = make_memory(client)
    memory_id = res.get_json()["id"]
    res = client.put(
        f"/memories/{memory_id}",
        data={
            "title": "Updated title",
            "memory": "Updated body",
            "date": "2026-01-16",
            "time": "11:00",
            "mood": "grateful",
            "color": "#8FA998",
        },
    )
    assert res.status_code == 200
    assert res.get_json()["title"] == "Updated title"


def test_delete_memory(client):
    res = make_memory(client)
    memory_id = res.get_json()["id"]
    res = client.delete(f"/memories/{memory_id}")
    assert res.status_code == 200
    res = client.get(f"/memories/{memory_id}")
    assert res.status_code == 404


def test_search(client):
    make_memory(client, title="Beach day")
    make_memory(client, title="Rainy afternoon")
    res = client.get("/memories/search?q=beach")
    assert res.status_code == 200
    assert len(res.get_json()) == 1


def test_filter_by_mood(client):
    make_memory(client, mood="joyful")
    make_memory(client, mood="peaceful")
    res = client.get("/memories/filter?mood=peaceful")
    assert res.status_code == 200
    assert len(res.get_json()) == 1


def test_random_memory_empty(client):
    res = client.get("/memories/random")
    assert res.status_code == 404
