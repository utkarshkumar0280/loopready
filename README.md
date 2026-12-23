# LoopReady

Multi-agent interview prep. Paste a job description and upload your resume, and LoopReady:

1. **Finds the gaps** between your resume and the job description, with rewrite suggestions.
2. **Researches** the company and role (interview rounds, format, what the level's bar looks for), with citations.
3. **Runs mock interviews** in timed rounds, scored against a rubric.

> Status: Milestone 1, a working skeleton. The agents come next.

## Stack

Java 21 · Spring Boot 4.2 · Spring AI 2.1 · MCP · MongoDB (with Vector Search) · Angular 22 · Docker Compose · GitHub Actions.
Why each one: [ADR-0001](docs/adr/0001-choose-the-stack.md). Plain-English explanations and interview questions: [docs/stack-explained.md](docs/stack-explained.md).

## Run it

You need Docker.

```bash
docker compose up --build
```

- App: http://localhost:4200 (shows "Backend: UP" when everything is connected)
- API status: http://localhost:8080/api/v1/status
- Health (includes MongoDB): http://localhost:8080/actuator/health

## Develop without Docker for the apps

Start only the database, then run each side yourself:

```bash
docker compose up -d mongodb

cd backend && ./mvnw spring-boot:run      # needs Java 21
cd frontend && npm install && npm start   # needs Node 22; proxies /api to :8080
```

## Test

```bash
cd backend && ./mvnw verify   # unit + integration tests (integration test needs Docker)
cd frontend && npm test
```

## Layout

```
backend/    Spring Boot API and (later) the AI agents
frontend/   Angular app
docs/adr/   Architecture Decision Records
docs/       Explainers
.github/    CI workflow
```
