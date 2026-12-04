# Experiment Module

The control module for managing experiments and participant sessions. Part of a three-module experiment management system.

## Technologies

- **FastAPI** — REST API framework
- **SQLAlchemy** — ORM for database access
- **PostgreSQL** — database
- **React + Vite** — frontend
- **Docker** — containerization

## Configuration

Create a `.env` file based on the example below:

```env
DATABASE_URL=postgresql+psycopg2://postgres:postgres@db:5432/experiment_modul
```

| Variable       | Description                  | Default                                                            |
| -------------- | ---------------------------- | ------------------------------------------------------------------ |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql+psycopg2://postgres:postgres@db:5432/experiment_modul` |

## Getting started

### Prerequisites

- Docker
- Docker Compose
- A running `shared-network` Docker network (shared with the Participant module)

```bash
docker network create shared-network
```

### Start with Docker

```bash
docker compose up --build
```

- API: `http://localhost:8000`
- API documentation: `http://localhost:8000/docs`
- Frontend: `http://localhost:5173` (development)

### Run tests

```bash
cd backend
python -m pytest tests/ -v
```

## API endpoints

### Experiments

| Method   | Path                | Description                      |
| -------- | ------------------- | -------------------------------- |
| `GET`    | `/experiments`      | List all non-deleted experiments |
| `GET`    | `/experiments/{id}` | Get an experiment by ID          |
| `POST`   | `/experiments`      | Create a new experiment          |
| `DELETE` | `/experiments/{id}` | Soft delete an experiment        |

### Sessions

| Method  | Path                          | Description                     |
| ------- | ----------------------------- | ------------------------------- |
| `GET`   | `/sessions`                   | List all sessions               |
| `POST`  | `/sessions`                   | Start a new session             |
| `POST`  | `/sessions/{id}/consent`      | Confirm paper consent           |
| `POST`  | `/sessions/{id}/demographics` | Save demographics ID            |
| `POST`  | `/sessions/{id}/responses`    | Record a questionnaire response |
| `PATCH` | `/sessions/{id}/complete`     | Complete a session              |
| `GET`   | `/health`                     | Health check                    |

## Notes

- The Questionnaire module integration is not yet implemented
- The participant-facing screens are not yet implemented
- This module communicates with the Participant module via the shared Docker network
