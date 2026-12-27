// ─────────────────────────────────────────────────────────────────────────────
// THE STATS — the Stats tab: how I'm leveling up while building Hexmoire.
//
// Two kinds of progress, shown side by side:
//
//   LEVEL (0–100 per skill)  earned by doing. Each skill is a checklist of milestones worth
//                            100 points in all, drawn from Hexmoire's master plan. A milestone
//                            counts only when it has a `proof`. 100 means everything Hexmoire
//                            asks of that skill, done and proven to a professional standard,
//                            so most skills start low. That's the point.
//   XP                       earned by learning. Counted from journal.js and the Study tab when
//                            the page loads, so nothing here needs updating for it: every new
//                            journal entry, review question, cited commit and study review adds
//                            XP and moves the bars even when no milestone was earned.
//
// HOW TO LEVEL UP: when you finish a milestone, give it `proof` and `date`. That's all.
//   proof   a Hexmoire commit hash ("c16712a") or a journal.js entry id ("break-it")
//           that shows the work. No proof, no points: don't add one you can't point to.
//   date    "YYYY-MM-DD", when you earned it (shown beside the milestone)
//
// Skill fields:
//   key        three letters, like STR / MAG in a game (shown in the list and the radar)
//   name       full name
//   blurb      one line: what the skill covers
//   xpFrom     journal.js cluster, topic or entry ids whose entries count as practice XP for
//              this skill (an entry can feed more than one skill). Empty = no notes yet.
//   milestones { title, pts, phase, proof, date }. pts across a skill add up to 100.
//              phase = the Hexmoire phase it belongs to (0–11), or null if it's general.
//
// Phase fields (the milestone track):
//   n, name, milestone ("A"–"E"), status ("done" | "mostly" | "progress" | "todo"),
//   doneWhen (from the plan), build: [{ item, done, proof }] (the phase's Build list).
//   When a build item is finished, set done: true and add its proof.
//
// XP rules (xp below): change the numbers to reweight. Overall level: reaching level n+1
// takes levelBase + levelStep × (n − 1) more XP than reaching level n.
// ─────────────────────────────────────────────────────────────────────────────

window.STATS = {
  asOf: "2026-12-27",
  who: "JOSH SOTERAS",
  job: "Building Hexmoire",
  source: "Hexmoire docs/master-plan.md §2 and §8, and its git log",

  xp: {
    perEntry: 10,     // each journal entry (a star)
    perPrompt: 2,     // each review question on an entry
    perCommit: 5,     // each distinct commit cited by the journal
    perMisstep: 5,    // each misstep written down: learning from it counts
    perReview: 1,     // each Study review graded (from this browser's progress)
    perBox: 2,        // per Leitner box a card has reached: box 3 = 8 XP
    levelBase: 100,
    levelStep: 50,
  },

  ranks: [
    { at: 0, name: "NOVICE" },
    { at: 25, name: "APPRENTICE" },
    { at: 50, name: "ADEPT" },
    { at: 75, name: "EXPERT" },
    { at: 90, name: "MASTER" },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // SKILLS — the five I'm tackling now first, then the ones the plan needs later
  // ═══════════════════════════════════════════════════════════════════════
  skills: [
    {
      key: "SQL", name: "Databases & SQL",
      blurb: "Designing tables from the data, enforcing rules in the database, and running Postgres for real.",
      xpFrom: ["sql"],
      milestones: [
        { title: "Design tables from the data: ER diagram, schema doc, data flows", pts: 8, phase: 0, proof: "fbb4fea", date: "2026-12-19" },
        { title: "Write a constrained schema by hand (schema.sql, four tables)", pts: 8, phase: 0, proof: "e52f384", date: "2026-12-24" },
        { title: "Test constraints by trying to break them, and prove persistence", pts: 4, phase: 0, proof: "break-it", date: "2026-12-21" },
        { title: "Connect from Python: db.py's get_connection, proven with SELECT 1", pts: 10, phase: 0 },
        { title: "Enforce a status lifecycle: pending → active only after approval", pts: 12, phase: 1 },
        { title: "Version the schema with migrations (Alembic) and recover from a bad one", pts: 18, phase: 2 },
        { title: "Search inside Postgres: full-text, pgvector, and the indexes behind them", pts: 24, phase: 3 },
        { title: "Run RDS with least-privilege roles, backups and a tested restore", pts: 16, phase: 6 },
      ],
    },
    {
      key: "DOC", name: "Docker & Compose",
      blurb: "Images, containers, volumes and healthchecks: from one Postgres container to services on ECS.",
      xpFrom: ["docker-images", "docker-compose-file", "docker-commands", "docker-health"],
      milestones: [
        { title: "Run Postgres in Compose with a named volume", pts: 8, phase: 0, proof: "046f3b5", date: "2026-12-18" },
        { title: "Readiness, not just running: a pg_isready healthcheck", pts: 6, phase: 0, proof: "427fdaf", date: "2026-12-24" },
        { title: "Keep secrets out of git: .env and .env.example", pts: 4, phase: 0, proof: "04d6a9a", date: "2026-12-24" },
        { title: "Write a Dockerfile for the Python app", pts: 14, phase: 6 },
        { title: "Compose the whole stack: app, database and network in one command", pts: 14, phase: 6 },
        { title: "Lean, safe images: multi-stage builds, a slim base, non-root", pts: 14, phase: 6 },
        { title: "Push to ECR and run as an ECS task", pts: 24, phase: 6 },
        { title: "Debug a container in production from its logs and metrics", pts: 16, phase: 6 },
      ],
    },
    {
      key: "PY", name: "Python & tooling",
      blurb: "Writing the backend: project tooling, config, drivers, a CLI, types and async.",
      xpFrom: ["py-drivers", "py-config", "py-uv"],
      milestones: [
        { title: "Manage a project with uv: dependencies and a lockfile", pts: 5, phase: 0, proof: "cc09f62", date: "2026-12-27" },
        { title: "A config module that reads the environment once", pts: 6, phase: 0, proof: "c16712a", date: "2026-12-27" },
        { title: "A database layer with psycopg 3 (db.py)", pts: 13, phase: 0 },
        { title: "A CLI with commands: sync, approve, ask", pts: 12, phase: 1 },
        { title: "Typed data with Pydantic models", pts: 12, phase: 5 },
        { title: "Async Python: asyncio and async psycopg behind FastAPI", pts: 22, phase: 6 },
        { title: "Lint, format and type-check in the loop (ruff, mypy)", pts: 15, phase: null },
        { title: "Profile and speed up a real hot path", pts: 15, phase: null },
      ],
    },
    {
      key: "TST", name: "Testing & evaluation",
      blurb: "Proving the code works: unit and integration tests, eval sets, and tests that run on every change.",
      xpFrom: ["py-pytest", "sql-testing"],
      milestones: [
        { title: "First unit tests with pytest, isolated from the real .env (monkeypatch)", pts: 6, phase: 0, proof: "c16712a", date: "2026-12-27" },
        { title: "An integration test against a throwaway Postgres that skips when it's down", pts: 14, phase: 0 },
        { title: "Test network code without the network (mocked HTTP for fetch.py)", pts: 10, phase: 1 },
        { title: "The rules eval runs on every parsing, retrieval or prompt change", pts: 16, phase: 3 },
        { title: "Tests run on every push (CI), with coverage", pts: 12, phase: 6 },
        { title: "Scripted coach scenarios: showdown, combat, chain", pts: 16, phase: 8 },
        { title: "A labeled photo set with the accuracy bar set beforehand", pts: 14, phase: 9 },
        { title: "Every correction becomes a regression test", pts: 12, phase: 8 },
      ],
    },
    {
      key: "NET", name: "Networking",
      blurb: "IPs, ports, NAT and how traffic reaches a service, at home and on AWS.",
      xpFrom: ["net-basics"],
      milestones: [
        { title: "Explain IPs, ports, NAT and the private ranges (RFC 1918)", pts: 4, phase: null, proof: "rfc1918", date: "2026-12-21" },
        { title: "Publish a port on loopback only (127.0.0.1:5432)", pts: 4, phase: 0, proof: "046f3b5", date: "2026-12-18" },
        { title: "Connect services by name on a Compose network", pts: 10, phase: 6 },
        { title: "Design a VPC: public and private subnets, security groups", pts: 18, phase: 6 },
        { title: "Put an ALB with TLS and a domain in front of the API", pts: 16, phase: 6 },
        { title: "Real-time sync over WebSockets", pts: 16, phase: 7 },
        { title: "Diagnose a network fault with real tools (dig, curl, tcpdump)", pts: 14, phase: null },
        { title: "Rate limits and abuse protection at the edge", pts: 18, phase: 6 },
      ],
    },
    {
      key: "ING", name: "Ingestion & parsing",
      blurb: "Getting the rules in: scraping, versioning, scheduling, then parsing the PDF into rules and chunks.",
      xpFrom: ["code-first"],
      milestones: [
        { title: "Draft a scraper that finds the Core Rules PDFs, downloads and hashes them", pts: 4, phase: 1, proof: "2b48300", date: "2026-12-12" },
        { title: "Make fetch.py robust: relative links, errors, retries", pts: 8, phase: 1 },
        { title: "Detect a new version, store it as pending, activate after approval", pts: 16, phase: 1 },
        { title: "Run sync on a schedule (launchd) and get told when a version waits", pts: 10, phase: 1 },
        { title: "Parse the 142-page PDF with Docling, word for word", pts: 16, phase: 2 },
        { title: "Build the rule tree and parent-child chunks with breadcrumbs and cross-references", pts: 18, phase: 2 },
        { title: "Sanity checks that catch a bad parse before it goes live", pts: 14, phase: 2 },
        { title: "Ingest the card catalog (Riftcodex, then the Riot API)", pts: 14, phase: 5 },
      ],
    },
    {
      key: "RAG", name: "Retrieval & evaluation",
      blurb: "Finding the right rules for a question, and measuring that it works.",
      xpFrom: [],
      milestones: [
        { title: "Write 30 to 50 test questions with known answers", pts: 14, phase: 3 },
        { title: "A whole-rulebook-in-context baseline", pts: 10, phase: 3 },
        { title: "BM25 keyword retrieval", pts: 12, phase: 3 },
        { title: "Embeddings in pgvector", pts: 14, phase: 3 },
        { title: "Rank fusion, and grouping children by parent", pts: 16, phase: 3 },
        { title: "Retrieval beats or matches the baseline at lower cost", pts: 18, phase: 3 },
        { title: "Track correct citations and correct \"unclear\" answers over time", pts: 16, phase: 4 },
      ],
    },
    {
      key: "AGT", name: "LLM agents & tool use",
      blurb: "A model that calls tools, cites rules, says \"unclear\" when it should, and stays within cost.",
      xpFrom: [],
      milestones: [
        { title: "An LLM interface that hides the provider", pts: 10, phase: 4 },
        { title: "A hand-written tool-use loop with capped rounds", pts: 18, phase: 4 },
        { title: "Citation rules and honest \"unclear\" answers", pts: 14, phase: 4 },
        { title: "The ask command answers the test set correctly", pts: 18, phase: 4 },
        { title: "Log tokens, latency and cost per question", pts: 10, phase: 4 },
        { title: "Cut cost: prompt caching, a cheaper model that passes, cached answers", pts: 14, phase: 6 },
        { title: "A coach that explains the position and suggests a next step", pts: 16, phase: 8 },
      ],
    },
    {
      key: "WEB", name: "Web backend & frontend",
      blurb: "Putting Hexmoire in front of people: an API, a chat page, accounts and the twin's UI.",
      xpFrom: [],
      milestones: [
        { title: "Interface design: arguments and outputs for the commands and tools", pts: 16, phase: 4 },
        { title: "A FastAPI server around ask", pts: 14, phase: 6 },
        { title: "A web chat frontend", pts: 14, phase: 6 },
        { title: "Accounts: Cognito with Riot Sign On", pts: 16, phase: 6 },
        { title: "Per-user quotas", pts: 10, phase: 6 },
        { title: "A twin UI driven by taps", pts: 16, phase: 7 },
        { title: "A responsive, accessible UI that works on a phone at the table", pts: 14, phase: 7 },
      ],
    },
    {
      key: "OPS", name: "Cloud & DevOps",
      blurb: "AWS, Terraform, CI/CD and keeping it running: ECS, RDS, CloudWatch and cost limits.",
      xpFrom: ["docker-aws", "net-aws", "aws-health"],
      milestones: [
        { title: "Infrastructure as code with Terraform", pts: 16, phase: 6 },
        { title: "Run the app on ECS with RDS", pts: 16, phase: 6 },
        { title: "CI/CD with GitHub Actions: test, build, deploy", pts: 16, phase: 6 },
        { title: "CloudWatch logs, metrics and alarms", pts: 12, phase: 6 },
        { title: "A budget alarm and cost limits before public signup", pts: 10, phase: 6 },
        { title: "A runbook and release notes", pts: 10, phase: 6 },
        { title: "Least-privilege IAM, and secrets in a secrets manager", pts: 20, phase: 6 },
      ],
    },
    {
      key: "GME", name: "Game state & logic",
      blurb: "The digital twin's brain: state, events, the turn-phase machine, undo, and legal options.",
      xpFrom: [],
      milestones: [
        { title: "Game state as Pydantic models", pts: 12, phase: 7 },
        { title: "An event-sourced store", pts: 18, phase: 7 },
        { title: "The turn-phase state machine (FSM)", pts: 16, phase: 7 },
        { title: "Cleanup and undo that stay correct", pts: 14, phase: 7 },
        { title: "Legal options from vetted rule primitives", pts: 20, phase: 8 },
        { title: "Debounced Awaken and Channel triggers, and anomaly tripwires", pts: 20, phase: 11 },
      ],
    },
    {
      key: "VIS", name: "Computer vision",
      blurb: "Seeing the table: card matching, detection, OCR, and events streamed into the twin.",
      xpFrom: [],
      milestones: [
        { title: "Shoot about 50 photos of a real table; set the accuracy bar first", pts: 8, phase: 9 },
        { title: "Match cards with DINOv3 embeddings", pts: 16, phase: 9 },
        { title: "Detect cards with a small YOLO model, real and synthetic photos", pts: 20, phase: 10 },
        { title: "Rerank crops with ORB or LightGlue", pts: 14, phase: 10 },
        { title: "OCR on card numbers", pts: 12, phase: 10 },
        { title: "Stream detections into the twin as events", pts: 14, phase: 10 },
        { title: "The twin stays accurate without constant corrections", pts: 16, phase: 10 },
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // THE PROJECT TRACK — Hexmoire's 12 phases in 5 milestones (master-plan.md §8)
  // ═══════════════════════════════════════════════════════════════════════
  milestones: [
    { id: "A", name: "Rules chatbot CLI", goal: "Ask a rules question in the terminal and get an answer that cites rule numbers." },
    { id: "B", name: "Cards", goal: "A question naming cards returns their current text plus the relevant rules." },
    { id: "C", name: "Public v1", goal: "People can sign up and use the chatbot within cost limits." },
    { id: "D", name: "Twin and coach", goal: "A digital twin of the table, and a coach that explains it." },
    { id: "E", name: "Camera", goal: "The camera keeps the twin accurate." },
  ],
  phases: [
    {
      n: 0, name: "Foundations", milestone: "A", status: "mostly",
      doneWhen: "Python connects to the database and the test suite runs.",
      build: [
        { item: "Postgres 18 in Docker with a named volume", done: true, proof: "046f3b5" },
        { item: "schema.sql", done: true, proof: "e52f384" },
        { item: "pg_isready healthcheck", done: true, proof: "427fdaf" },
        { item: ".env.example", done: true, proof: "04d6a9a" },
        { item: "Postgres driver in pyproject.toml", done: true, proof: "cc09f62" },
        { item: "config.py", done: true, proof: "c16712a" },
        { item: "db.py", done: false },
      ],
    },
    {
      n: 1, name: "Data ingestion", milestone: "A", status: "progress",
      doneWhen: "A new PDF is detected, stored as pending, and becomes active only after approval and its effective date.",
      build: [
        { item: "fetch.py (in progress: crashes on relative links)", done: false },
        { item: "sync.py", done: false },
        { item: "The approve command", done: false },
        { item: "Version statuses", done: false },
        { item: "launchd scheduler (written, untested)", done: false },
      ],
    },
    {
      n: 2, name: "Parsing and chunking", milestone: "A", status: "todo",
      doneWhen: "Spot-checked rules match the PDF word for word, including rule numbers.",
      build: [
        { item: "Docling parse", done: false }, { item: "Rule tree by number", done: false },
        { item: "Parent-child chunks with breadcrumbs", done: false }, { item: "Cross-references", done: false },
        { item: "rules and rule_references tables", done: false }, { item: "Sanity checks", done: false },
      ],
    },
    {
      n: 3, name: "Retrieval and evaluation", milestone: "A", status: "todo",
      doneWhen: "Expected rules appear in the top results and retrieval beats or matches the baseline at lower cost.",
      build: [
        { item: "30 to 50 test questions", done: false }, { item: "Whole-rulebook baseline", done: false },
        { item: "BM25", done: false }, { item: "Embedder plus pgvector", done: false },
        { item: "Rank fusion", done: false }, { item: "Grouping children by parent", done: false },
      ],
    },
    {
      n: 4, name: "Rules agent", milestone: "A", status: "todo",
      doneWhen: "ask gives correct, cited answers on the test set.",
      build: [
        { item: "LLM interface", done: false }, { item: "The tools", done: false },
        { item: "Tool-use loop with capped rounds", done: false }, { item: "Citation rules and \"unclear\"", done: false },
        { item: "The ask command", done: false }, { item: "Token and latency logging", done: false },
      ],
    },
    {
      n: 5, name: "Card catalog", milestone: "B", status: "todo",
      doneWhen: "A question naming two cards returns both cards' current text plus the relevant rules.",
      build: [
        { item: "Card table", done: false }, { item: "Exact-name lookup and get_card", done: false },
        { item: "Playstyle tags", done: false }, { item: "Search by mechanic", done: false },
      ],
    },
    {
      n: 6, name: "Ship to users", milestone: "C", status: "todo",
      doneWhen: "People can sign up and use the chatbot within cost limits.",
      build: [
        { item: "FastAPI server", done: false }, { item: "Web chat frontend", done: false },
        { item: "Cognito with Riot Sign On", done: false }, { item: "Terraform, ECS, RDS", done: false },
        { item: "GitHub Actions CI/CD", done: false }, { item: "CloudWatch", done: false },
        { item: "Rate limits, quotas, budget alarm", done: false }, { item: "Riot legal notice", done: false },
      ],
    },
    {
      n: 7, name: "Game state and twin", milestone: "D", status: "todo",
      doneWhen: "Manual play stays correct through phase changes, undo and cleanup.",
      build: [
        { item: "Pydantic game state", done: false }, { item: "Event-sourced store", done: false },
        { item: "Turn-phase FSM", done: false }, { item: "Cleanup and undo", done: false },
        { item: "Twin UI driven by taps", done: false }, { item: "WebSocket sync", done: false },
      ],
    },
    {
      n: 8, name: "Coach", milestone: "D", status: "todo",
      doneWhen: "Scripted scenarios (showdown, combat, chain) are explained correctly.",
      build: [
        { item: "Explain the position", done: false }, { item: "List legal options", done: false },
        { item: "Suggest a next step", done: false }, { item: "Beginner mode and follow-ups", done: false },
      ],
    },
    {
      n: 9, name: "Perception test", milestone: "E", status: "todo",
      doneWhen: "Card identification reaches an accuracy set beforehand. Can run any time after Phase 5.",
      build: [
        { item: "About 50 photos of a real table", done: false }, { item: "DINOv3 card matching", done: false },
        { item: "Orientation checks", done: false },
      ],
    },
    {
      n: 10, name: "Camera pipeline", milestone: "E", status: "todo",
      doneWhen: "The twin stays accurate without constant corrections.",
      build: [
        { item: "YOLO detector (real and synthetic photos)", done: false }, { item: "Crop matching with reranking", done: false },
        { item: "OCR on card numbers", done: false }, { item: "Events streamed into the twin", done: false },
      ],
    },
    {
      n: 11, name: "Turn tracking and judge", milestone: "E", status: "todo",
      doneWhen: "The false-alarm rate is acceptable to players.",
      build: [
        { item: "Debounced Awaken and Channel triggers", done: false }, { item: "Anomaly tripwires", done: false },
        { item: "Coaching nudges checked against hybrid RAG", done: false },
      ],
    },
  ],
};
