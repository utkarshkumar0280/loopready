# The LoopReady stack, explained simply (with interview questions)

Each section says **what it is**, **why we picked it** in plain words, and **questions an interviewer might ask**, with short answers you can say out loud.
The formal decision is in [ADR-0001](adr/0001-choose-the-stack.md).

---

## 1. Java 21

**What it is.** The language the backend is written in. Version 21 is an LTS (long-term support) release, so it gets fixes for years.

**Why.** It is your day job language, so you can go deep on the AI parts. Java 21 also has modern features worth talking about.

**Interview questions**

- **What are virtual threads and when would you use them?**
  Very cheap threads managed by the JVM, not the OS. You can have millions. Good for apps that wait a lot on I/O, like calling an LLM API or a database. Spring Boot can use them with `spring.threads.virtual.enabled=true`. Not useful for CPU-heavy work.
- **What are records?**
  A short way to write an immutable data class. The compiler writes the constructor, getters, `equals`, `hashCode` and `toString`. We use one for `StatusResponse`.
- **Why 21 and not 25?**
  Both are LTS. 21 matches what we run at work and has everything we need. Moving to 25 later is a one-line change plus CI.

## 2. Spring Boot 4.2

**What it is.** The framework that turns plain Java classes into a running web server, with sensible defaults ("auto-configuration") so you write less setup code.

**Why 4.2 and not 3.** Spring Boot 3 stopped getting free security fixes in June 2026. Spring AI's current version (2.x) only works on Boot 4. Starting on 3 would mean upgrading before the project is done.

**Interview questions**

- **What does auto-configuration do?**
  Boot looks at what is on the classpath and at your properties, then creates the beans you probably need. Add the MongoDB starter and you get a `MongoClient` and `MongoTemplate` without writing them. You can override any of it with your own bean.
- **What changed from Boot 3 to Boot 4?**
  It is built on Spring Framework 7 and Jakarta EE 11, the code base is split into smaller modules, and starters are more focused (for example separate test starters per technology like `spring-boot-starter-webmvc-test`). Some property names moved, for example MongoDB connection settings are now under `spring.mongodb.*`.
- **What is Actuator and what does `/actuator/health` check?**
  Actuator adds production endpoints. Health combines checks for things the app depends on; with MongoDB on the classpath it pings the database. We enabled liveness and readiness groups, which Kubernetes can use.
- **How do you test a Spring Boot app?**
  Two kinds here. A slice test (`@WebMvcTest`) loads only the web layer and is very fast. An integration test (`@SpringBootTest`) starts the whole app; we pair it with Testcontainers so it talks to a real MongoDB in Docker.

## 3. Spring AI 2.1

**What it is.** A Spring library for talking to AI models. It gives one API (`ChatClient`) for many providers, plus tool calling, structured output, chat memory and RAG helpers.

**Why.** It fits Spring Boot naturally (beans and config), it supports MongoDB as a vector store, and switching from a local model to a hosted one is mostly a config change. LangChain4j was a close second.

**Interview questions**

- **Spring AI vs LangChain4j?**
  Both are good. Spring AI is the official Spring project, so it uses Boot auto-configuration and Spring conventions everywhere. LangChain4j is framework-neutral and has very mature agent tools. We picked Spring AI because the whole app is Spring; we would revisit if agent features held us back.
- **What is tool calling?**
  The model does not run code. It replies "please call `searchCompany` with these arguments". Our code runs the method and sends the result back, and the model continues. In Spring AI you mark a method with `@Tool`.
- **What is RAG?**
  Retrieval-Augmented Generation. Before asking the model, we search our own data (the resume, the job description, research notes) for the most relevant pieces and put them in the prompt. The model answers from real facts instead of guessing.
- **How do you get reliable JSON out of an LLM?**
  Structured output: give the model a schema (Spring AI can build it from a Java record), ask for that format, then parse and validate it. Retry or fail cleanly when the output does not match.

## 3b. MCP (Model Context Protocol)

**What it is.** A standard way for an AI app to use tools and data sources. A tool is wrapped once as an "MCP server", and any AI app with an "MCP client" can use it. Think of it as USB for AI tools.

**Why.** LoopReady's agents need tools (web search for cited research, reading files, maybe calendars later). With MCP we plug in existing servers instead of writing an adapter for each, and we could expose LoopReady's own features as an MCP server too. Spring AI has MCP client and server starters, so it stays in the same stack. We add it when we build the agents, not in this skeleton.

**Interview questions**

- **What is MCP and what problem does it solve?**
  Before MCP, every AI app wrote its own glue for every tool. MCP gives one protocol: servers describe their tools (name, input schema), and clients discover and call them. N apps and M tools need N + M integrations instead of N x M.
- **MCP vs plain tool calling?**
  Tool calling is the model asking to run a function. MCP is how that function is found and reached when it lives outside your code. In Spring AI, tools from MCP servers show up as normal tool callbacks for the ChatClient.
- **What are the risks?**
  A tool's description and output are text the model reads, so a bad server can inject instructions (prompt injection). Only connect trusted servers, limit what each tool can do, and treat tool output as data.

## 4. MongoDB with Vector Search

**What it is.** A document database: you store JSON-like documents instead of rows. Vector Search lets you find documents by meaning, using embeddings (lists of numbers that represent text).

**Why.** It is your day job database. Resumes, job descriptions, research notes and interview transcripts are naturally documents. Since June 2026, vector search is free in MongoDB Community too, so data and vectors live in one place. Locally we run the `mongodb-atlas-local` image, which includes the search engine.

**Interview questions**

- **Why MongoDB and not Postgres with pgvector?**
  Our data is document-shaped and changes shape often while we build. Keeping vectors next to the documents means no second store to sync. Postgres + pgvector is a great choice when you need strong relational joins and transactions, which we do not need much here.
- **What is an embedding and how does vector search work?**
  An embedding model turns text into a list of numbers so that similar meanings are close together. Vector search finds the nearest vectors to your query, usually with an approximate nearest neighbour index (HNSW), and you can filter by normal fields at the same time.
- **How would you model a mock interview in MongoDB?**
  One `interview_sessions` document per session holding its questions, answers and scores as an embedded array, because they are always read together. Large or shared data, like the job description, sits in its own collection and is referenced by id.
- **What is `directConnection=true` in the connection string?**
  It tells the driver to talk to that one server and not try to discover a replica set. The Atlas Local container runs as a single-node replica set, so this avoids the driver looking for the container's internal hostname.

## 5. Angular 22

**What it is.** A full frontend framework: components, router, forms, HTTP client and dependency injection in one package.

**Why.** Your day job frontend. Version 22 is current, and new projects use standalone components, signals, zoneless change detection and Vitest by default.

**Interview questions**

- **What are signals?**
  Reactive values. When a signal changes, Angular updates only the parts of the page that read it. In our app the backend status is a signal (`toSignal` turns the HTTP observable into one).
- **What does zoneless mean?**
  Older Angular used Zone.js to guess when anything might have changed and re-checked everything. Zoneless Angular updates when signals change or events fire, so it is faster and easier to debug.
- **How does the frontend reach the backend without CORS problems?**
  The browser only calls its own origin (`/api/...`). In dev, the Angular dev server proxies `/api` to `localhost:8080`. In Docker, nginx forwards `/api` to the backend container. Same origin, so no CORS setup needed.

## 6. Maven

**What it is.** The backend build tool: downloads libraries, compiles, runs tests, packages the jar.

**Why.** Most Spring job postings use it, and the wrapper (`./mvnw`) means everyone gets the same Maven version without installing it.

**Interview questions**

- **What is a BOM?**
  A "bill of materials": a list of versions that work together. We import Spring AI's BOM so all Spring AI modules share one version; Spring Boot's parent POM does the same for Boot libraries.
- **What does `mvn verify` do that `mvn package` does not?**
  It runs the later lifecycle phases too, which is where integration-test plugins and checks run. In CI we use `verify` so nothing is skipped.

## 7. Docker Compose

**What it is.** One file (`docker-compose.yml`) that starts several containers together: MongoDB, backend and frontend.

**Why.** One command, `docker compose up --build`, gives anyone the full app on their laptop, free.

**Interview questions**

- **What is a multi-stage Dockerfile and why use one?**
  The first stage has the full JDK or Node to build. The last stage copies only the result into a small runtime image (JRE or nginx). Smaller images, fewer security holes, no build tools in production.
- **What does `depends_on` with `condition: service_healthy` do?**
  The backend container waits until MongoDB's health check passes before starting. Plain `depends_on` only waits for the container to start, not for the database to be ready.
- **Why run the app as a non-root user in the container?**
  If someone breaks into the app, they get fewer permissions. We create a `app` user in the backend image.

## 8. GitHub Actions CI

**What it is.** Automatic checks that run on every pull request and push to `main`.

**Why.** It catches broken builds and failing tests before they are merged.

**What it runs.** Backend: `./mvnw -B verify` (unit test + integration test against real MongoDB via Testcontainers). Frontend: `npm ci`, tests, production build. Then it builds both Docker images.

**Interview questions**

- **Why `npm ci` and not `npm install` in CI?**
  `npm ci` installs exactly what `package-lock.json` says and fails if it does not match `package.json`. Reproducible and faster.
- **How do you make CI faster?**
  Cache dependencies (we cache Maven and npm), run independent jobs in parallel (backend and frontend do), and cancel older runs on the same branch (`concurrency`).
- **What is Testcontainers?**
  A library that starts real services (here MongoDB) in Docker for a test and throws them away after. Tests hit a real database instead of mocks, so they catch real problems.

## 9. One repo (monorepo) and ADRs

**What it is.** Backend, frontend and docs live in one Git repository. ADRs are short notes in `docs/adr/` that record why we chose things.

**Why.** One PR can change the API and the page that uses it together. ADRs give you ready answers to "why did you build it this way?".

**Interview questions**

- **Monorepo or one repo per service?**
  For one small team and one product, a monorepo keeps changes atomic and CI simple. Separate repos make sense when teams and release schedules are independent.
- **What is an ADR and why write one?**
  A one-page record of a decision, its alternatives and its consequences. It stops the team re-arguing old choices and helps new people understand the system.
