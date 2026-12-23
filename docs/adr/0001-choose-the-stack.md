# ADR-0001: Choose the stack

- **Status:** Proposed (becomes Accepted when Utkarsh merges the PR)
- **Date:** 2026-12-23
- **Deciders:** Utkarsh

## Context

LoopReady is a full-stack, multi-agent interview prep app: resume vs job description gaps, cited company research, and rubric-scored mock interviews. A user pastes a job description and uploads a resume. Then:

1. A **Research Agent** studies the company and role (rounds, format, what the level's bar looks for, recent tech news) and cites its sources.
2. A **Critic Agent** compares the resume to the job description (gaps, weak bullets, missing numbers) and suggests rewrites.
3. A **Mock Interviewer** runs timed interview rounds scored against a rubric.

What matters for the stack:

- **It is a learning and portfolio project** for senior software engineer interviews. Choices should be ones Utkarsh can defend in depth, and that show up in real job descriptions.
- **Utkarsh's day job stack** is Java 21, Spring Boot, Kafka, MongoDB and Angular. Reusing it lets him go deep on the AI parts instead of learning a new language.
- **AI features need:** calling LLMs, tool calling (agents that search and read), structured output (rubric scores as JSON), chat memory, retrieval (RAG) over resumes, job descriptions and research notes, which means a **vector store**, and **MCP** (Model Context Protocol) so agents can use tools in a standard way.
- **Zero budget to start.** Everything must run locally for free; hosting is a later decision.
- **Support windows matter.** We should start on versions that still get free security fixes for the life of the project.

### Facts checked on 2026-12-23

- **Spring Boot 3.x free (OSS) support has ended.** Boot 3.5, the last 3.x line, reached end of standard support in June 2026; fixes after that are commercial only.
- **Spring Boot 4.0** free support ends December 2026. **Spring Boot 4.2** is current (4.2.1), supported to about December 2027.
- **Spring AI 2.x requires Spring Boot 4.** Spring AI 2.1 is built on Boot 4.2 (released November 2026; current 2.1.1). Spring AI 1.x is the line that pairs with Boot 3.
- **Angular 22** is current (22.3.x), active support until 30 June 2027. New projects get standalone components, signals, zoneless change detection and Vitest by default.
- **MongoDB Search and Vector Search** became generally available for the free Community Edition on 30 June 2026 (previously Atlas cloud only). MongoDB 9.0 is out. The `mongodb/mongodb-atlas-local` Docker image gives MongoDB plus the search engine in one container for local dev.
- **Spring AI 2.1 includes MCP support:** client and server starters (`spring-ai-starter-mcp-client`, `spring-ai-starter-mcp-server-webmvc`) are in its BOM.
- **Java 21** is an LTS release. **Java 25** (September 2025) is the newer LTS.

## Decision

| Layer | Choice | Version in the skeleton |
|-------|--------|-------------------------|
| Language | Java | 21 (LTS) |
| Backend framework | Spring Boot | **4.2.1** |
| AI framework | Spring AI | 2.1.1 (via its BOM) |
| Agent tools | MCP through Spring AI's MCP client and server starters | Added when the agents are built |
| Database + vector store | MongoDB, with MongoDB Vector Search | `mongodb/mongodb-atlas-local:9.0` locally |
| Frontend | Angular (standalone, signals) | 22.3 |
| Build tools | Maven (wrapper) for backend, npm + Angular CLI for frontend | Maven 3.9.11, Node 22 |
| Local runtime | Docker Compose (mongodb, backend, frontend behind nginx) | |
| CI | GitHub Actions: backend build + tests, frontend tests + build, Docker image build | |
| Repo layout | One repo (monorepo): `backend/`, `frontend/`, `docs/` | |

**The one change from the original plan:** Utkarsh leaned toward Spring Boot **3**. This ADR recommends Spring Boot **4.2** instead, because Boot 3 no longer gets free security fixes and the current Spring AI line (2.x) only runs on Boot 4. Starting on 3.x would mean an upgrade before the project is even finished. This is listed below for his OK.

**Not decided here (on purpose):** which LLM provider to use (for example Ollama locally vs a hosted model) is **ADR-0002**. The skeleton includes Spring AI's core (`spring-ai-client-chat`) but no provider starter, so the app boots with no API key.

## Alternatives considered

### Backend framework

| Option | Good | Bad | Verdict |
|--------|------|-----|---------|
| **Spring Boot 4.2** | Free support to ~Dec 2027; required by Spring AI 2.x; built on Spring Framework 7 and Jakarta EE 11; modular starters | Newer, so fewer blog posts; some Boot 3 habits changed (e.g. test starters split per technology) | **Chosen** |
| Spring Boot 3.5 | What Utkarsh knows best; most tutorials | Free support ended June 2026; only Spring AI 1.x works on it; forced upgrade soon | Rejected |
| Quarkus / Micronaut | Fast startup, small memory | Less common in Indian job postings than Spring; new framework to learn alongside AI | Rejected |
| Python (FastAPI) | Most AI examples are Python | Throws away 4 years of Java depth; the point is to show senior Java + AI | Rejected |

### AI framework

| Option | Good | Bad | Verdict |
|--------|------|-----|---------|
| **Spring AI 2.1** | Official Spring project; Boot auto-configuration; ChatClient, tool calling, structured output, chat memory, advisors for RAG; MCP client and server; MongoDB Atlas vector store support; swap providers by config | Moves fast; tied to Boot release train | **Chosen** |
| LangChain4j (1.25) | Mature, framework-neutral, strong agent and tool support, big community | Spring integration is a separate module; a second way of doing config and DI | Strong runner-up. Reconsider if Spring AI's agent support blocks us |
| Raw HTTP to the model API | No framework to learn | Rebuild retries, tool calling, memory and RAG ourselves | Rejected |

### Database and vector store

| Option | Good | Bad | Verdict |
|--------|------|-----|---------|
| **MongoDB + Vector Search** | Utkarsh's day job database; flexible documents fit resumes, JDs, research notes and interview transcripts; vectors live next to the data; free locally (Community/Atlas Local) and on Atlas's free tier later | Vector search needs the separate search process (`mongot`); Atlas Local image is bigger than plain `mongo` | **Chosen** |
| PostgreSQL + pgvector | SQL, strong transactions, pgvector very popular | Second database to learn; the data here is document-shaped | Rejected for now |
| Dedicated vector DB (Qdrant, Pinecone, Weaviate) | Best-in-class vector features | Two databases to keep in sync; Pinecone is paid at scale | Rejected: overkill for our size |

### Frontend

| Option | Good | Bad | Verdict |
|--------|------|-----|---------|
| **Angular 22** | Utkarsh's day job frontend; full framework (router, forms, HTTP, DI); signals and zoneless are modern talking points | Heavier than React for small apps | **Chosen** |
| React + Vite | Biggest ecosystem | New to Utkarsh; many choices to make (router, state, forms) | Rejected |

### Java version

| Option | Good | Bad | Verdict |
|--------|------|-----|---------|
| **Java 21** | LTS; virtual threads; records and pattern matching; same as day job | Not the newest LTS | **Chosen** |
| Java 25 | Newest LTS, longer runway | Small extra learning; no feature we need yet | Easy later upgrade (one property and the CI line) |

### Build tool

| Option | Good | Bad | Verdict |
|--------|------|-----|---------|
| **Maven** | Most common in Spring job postings; simple, declarative | Verbose XML | **Chosen** |
| Gradle | Faster builds, flexible | More to learn, build logic can grow complex | Rejected |

## Consequences

**Easier**
- One language and familiar tools, so time goes into agents, prompts, RAG and evaluation.
- Spring AI gives tool calling, structured output, memory and MCP through Spring beans and config.
- Data and vectors in one database: no sync job between two stores.
- `docker compose up --build` starts the whole app on any laptop for free.
- CI checks every PR: backend tests (including one against a real MongoDB via Testcontainers), frontend tests, production build, and Docker images.

**Harder / to watch**
- Spring Boot 4 and Spring AI 2 are newer; some answers online are for Boot 3 / Spring AI 1. Check versions when copying examples.
- Spring AI moves quickly: keep the BOM version current and read upgrade notes on each minor release.
- Upgrade path: Boot 4.2 free support runs to about December 2027, so plan one minor upgrade a year.
- The Atlas Local image is larger and slower to start (~10 to 20 seconds) than plain MongoDB.
- Which MCP servers we use or expose (for example a web search server for the Research Agent) is decided when we build each agent.
- Agent orchestration style (single orchestrator vs multiple agents talking) is still open; it will get its own ADR when we build the agents.

## Decisions for review

Please OK or change each one in the PR:

1. **Spring Boot 4.2 instead of 3.** Recommended because Boot 3 lost free support in June 2026 and Spring AI 2.x needs Boot 4.
2. **Java 21** (not 25).
3. **Spring AI** over LangChain4j.
4. **MongoDB with Vector Search** over Postgres + pgvector, using the Atlas Local image for development.
5. **Maven** over Gradle.
6. **One repo** for backend, frontend and docs.
7. **LLM provider deferred to ADR-0002.**
8. **MCP through Spring AI's starters**, added when the agents need tools, not in this skeleton.

## References

- Spring Boot support dates: https://endoflife.ai/spring-boot/3.5
- Spring AI 2.1.0 GA (built on Spring Boot 4.2): https://spring.io/blog/2026/11/20/spring-ai-2-1-0-GA-available-now/
- Angular versions and support: https://endoflife.date/angular
- MongoDB Search and Vector Search GA for Community Edition: https://www.mongodb.com/products/updates/now-ga-mongodb-search-and-vector-search-for-community-edition/
