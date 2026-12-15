# Tests for the experiments router.
# The database is mocked so no real PostgreSQL connection is needed.
# Each test uses the mock_db fixture from conftest.py.

from unittest.mock import MagicMock
from uuid import UUID

def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_get_experiments(client, mock_db):
    mock_db.scalars.return_value.all.return_value = []
    response = client.get("/experiments/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_create_experiment(client, mock_db):
    def fake_refresh(obj):
        obj.id = UUID("a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11")
        obj.name = "Test experiment"
        obj.ethics_approval_number = "ETH-TEST-001"
        obj.information_text = "Test"
        obj.created_at = "2026-11-20T08:00:00"
        obj.deleted_at = None
        obj.questionnaires = []
    mock_db.refresh.side_effect = fake_refresh
    response = client.post("/experiments/", json={
        "name": "Test experiment",
        "ethics_approval_number": "ETH-TEST-001",
        "information_text": "Test",
        "questionnaires": []
    })
    assert response.status_code == 201

def test_delete_experiment(client, mock_db):
    mock_experiment = MagicMock()
    mock_experiment.deleted_at = None
    mock_db.scalar.return_value = mock_experiment
    response = client.delete("/experiments/a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11")
    assert response.status_code == 204

def test_delete_nonexistent_experiment(client, mock_db):
    mock_db.scalar.return_value = None
    response = client.delete("/experiments/00000000-0000-0000-0000-000000000000")
    assert response.status_code == 404