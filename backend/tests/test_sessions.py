# Tests for the sessions router.
# The database is mocked so no real PostgreSQL connection is needed.
# Each test uses the mock_db fixture from conftest.py.

from unittest.mock import MagicMock
from uuid import UUID

def test_get_sessions(client, mock_db):
    mock_db.scalars.return_value.all.return_value = []
    response = client.get("/sessions/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_create_session(client, mock_db):
    mock_experiment = MagicMock()
    mock_experiment.deleted_at = None
    mock_db.scalar.return_value = mock_experiment
    def fake_refresh(obj):
        obj.id = UUID("d3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44")
        obj.experiment_id = UUID("a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11")
        obj.experiment_name = None
        obj.participant_pseudonym = "teszt-alma-korte"
        obj.language = "hu"
        obj.paper_consent_confirmed_at = None
        obj.demographics_id = None
        obj.status = "in_progress"
        obj.started_at = "2026-11-20T08:00:00"
        obj.ended_at = None
        obj.responses = []
    mock_db.refresh.side_effect = fake_refresh
    response = client.post(
        "/sessions/?experiment_id=a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
        json={"participant_pseudonym": "teszt-alma-korte", "language": "hu"}
    )
    assert response.status_code == 201

def test_confirm_consent(client, mock_db):
    mock_session = MagicMock()
    mock_session.paper_consent_confirmed_at = None
    mock_db.scalar.return_value = mock_session
    def fake_refresh(obj):
        obj.id = UUID("d3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44")
        obj.experiment_id = UUID("a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11")
        obj.experiment_name = None
        obj.participant_pseudonym = "teszt-alma-korte"
        obj.language = "hu"
        obj.paper_consent_confirmed_at = "2026-11-20T08:05:00"
        obj.demographics_id = None
        obj.status = "in_progress"
        obj.started_at = "2026-11-20T08:00:00"
        obj.ended_at = None
        obj.responses = []
    mock_db.refresh.side_effect = fake_refresh
    response = client.post("/sessions/d3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44/consent")
    assert response.status_code == 200
    
def test_complete_session(client, mock_db):
    mock_session = MagicMock()
    mock_session.status = "in_progress"
    mock_db.scalar.return_value = mock_session
    def fake_refresh(obj):
        obj.id = UUID("d3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44")
        obj.experiment_id = UUID("a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11")
        obj.experiment_name = None
        obj.participant_pseudonym = "teszt-alma-korte"
        obj.language = "hu"
        obj.paper_consent_confirmed_at = "2026-11-20T08:05:00"
        obj.demographics_id = "demo-001"
        obj.status = "completed"
        obj.started_at = "2026-11-20T08:00:00"
        obj.ended_at = "2026-11-20T09:00:00"
        obj.responses = []
    mock_db.refresh.side_effect = fake_refresh
    response = client.patch("/sessions/d3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44/complete")
    assert response.status_code == 200

def test_complete_nonexistent_session(client, mock_db):
    mock_db.scalar.return_value = None
    response = client.patch("/sessions/00000000-0000-0000-0000-000000000000/complete")
    assert response.status_code == 404