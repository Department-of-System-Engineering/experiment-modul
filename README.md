# Experiment Module

The control module for managing experiments and participant sessions. Part of a three-module experiment management system.

## Technologies

- **FastAPI** — REST API framework
- **SQLAlchemy** — ORM for database access
- **PostgreSQL** — database
- **React + Vite** — frontend
- **Docker** — containerization

## Configuration

### Backend

Create a `.env` file in `backend/src/` based on the example below:

```env
DATABASE_URL=postgresql+psycopg2://postgres:postgres@db:5432/experiment_modul
```

| Variable       | Description                  | Default                                                            |
| -------------- | ---------------------------- | ------------------------------------------------------------------ |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql+psycopg2://postgres:postgres@db:5432/experiment_modul` |

### Frontend

Create a `frontend/public/config.json` file:

```json
{
  "questionnaire_module": {
    "base_url": "http://localhost:8000",
    "api_key": "<your-api-key>"
  },
  "participant_module": {
    "base_url": "http://localhost:8090",
    "api_key": "<your-api-key>"
  }
}
```

## Getting started

### Prerequisites

- Docker
- Docker Compose
- Node.js
- A running `shared-network` Docker network (shared with the Participant and Questionnaire modules)

```bash
docker network create shared-network
```

### Start with Docker

```bash
docker compose up --build
```

The backend is available at `http://localhost:8001`.

### Start the frontend

```bash
cd frontend
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- API documentation: `http://localhost:8001/docs`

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
| `GET`   | `/sessions/{id}`              | Get a session by ID             |
| `POST`  | `/sessions`                   | Start a new session             |
| `POST`  | `/sessions/{id}/consent`      | Confirm paper consent           |
| `POST`  | `/sessions/{id}/demographics` | Save demographics ID            |
| `POST`  | `/sessions/{id}/responses`    | Record a questionnaire response |
| `PATCH` | `/sessions/{id}/complete`     | Complete a session              |
| `GET`   | `/health`                     | Health check                    |

## Notes

- The questionnaire fill-in interface (`/r/{id}`) is not yet implemented in the Questionnaire module
