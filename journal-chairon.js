// ─────────────────────────────────────────────────────────────────────────────
// CHAIRON — the second project's notes, sorted into the same clusters as journal.js.
//
// Source: chairon/docs/journal/journal.md (ChAIron, a local-first personal finance app).
// Every entry here has project: "ChAIron" and an id that starts with "ch-"; journey stops
// start with "cj-". Same entry fields as journal.js (see the comment at the top of that file).
//
//   add         entries for clusters/topics that already exist in journal.js (by id; omit
//               topic to add to a cluster that holds entries directly, like side or open)
//   newTopics   new topics inside existing clusters
//   newClusters new clusters (same shape as journal.js clusters)
//   journey     ChAIron's own Journey tree (same shape as JOURNAL.journey)
//
// A merge step folds add/newTopics/newClusters into window.JOURNAL.clusters and shows
// journey as its own tab. Synthetic examples only: no real financial data, ever.
// ─────────────────────────────────────────────────────────────────────────────

window.JOURNAL_CHAIRON = {
  asOf: "2027-01-02",
  // Where the last sync stopped. Next sync: git log <commit>..HEAD in each repo, read only those diffs.
  source: {
    project: "ChAIron", path: "chairon/docs/journal/", lastSynced: "2027-01-02",
    commits: {
      journal: "d1fcc66",   // chairon-journal worktree (branch docs/journal): journal.md, task_journal.md, journal_2.md, journal_m1.md
      develop: "b781d56",   // chairon develop: docs/SDD.md (v0.9.8), ROADMAP.md
    },
    uncommitted: [],        // journal entries synced from the working tree before they were committed (headings)
    synced: "journal, task_journal, CLAUDE.md, ROADMAP and docs/research through d1fcc66 (Sections 17–20, ⭐ Core lessons, steps 4–8a, pending skip-and-note, ADR-0012 groups, chart catalog, competitors, usage cadence); SDD v0.9.8 at b781d56 (research notes are in its §11 summaries and §12 register)",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // ADD — entries that go into clusters and topics journal.js already has
  // ═══════════════════════════════════════════════════════════════════════
  add: [
    // ── SQL tables → Design first ──────────────────────────────────────────
    {
      cluster: "sql", topic: "sql-design",
      entries: [
        {
          id: "ch-model-styles", label: "Data model styles", title: "Ways to model data, and normalization",
          date: "2026-12-29", project: "ChAIron",
          notes: `The database's version of app patterns like MVC and MVVM: ways to model data.

- Normalized / relational
- Dimensional / star schema
- Event sourcing / append-only
- Data vault

Core principles:

- **Normalize**: don't repeat facts. Store a merchant's name once in \`merchants\` and have \`transactions\` point to it. If the name were copied into every transaction, fixing a typo would mean fixing it everywhere.
- **Denormalize** only when reads or writes need to be faster.
- Let the database enforce the rules (constraints, foreign keys).`,
          asked: [
            { q: "What are some architecture design practices like MVVM and MVC, but for databases?", a: "Data-modeling styles: normalized/relational, dimensional/star schema, event sourcing/append-only, data vault." },
          ],
          prompts: [
            { q: "Name four ways to model data.", a: "Normalized/relational, dimensional/star schema, event sourcing/append-only, data vault." },
            { q: "Why store a merchant's name once in merchants instead of in every transaction?", a: "Don't repeat facts: a typo fix happens in one place instead of everywhere." },
            { q: "When should you denormalize?", a: "Only when reads or writes need to be faster." },
          ],
        },
        {
          id: "ch-oltp-olap", label: "OLTP vs OLAP", title: "OLTP vs OLAP, and how ChAIron does both",
          date: "2026-12-29", project: "ChAIron",
          notes: `- **OLTP** = Online Transaction Processing
  - lots of small, quick saves and lookups, one row at a time; like a cash register
  - normalized tables; cares most about correctness and all-or-nothing saves
  - e.g. Postgres, SQLite, MySQL
- **OLAP** = Online Analytical Processing
  - a few big questions that read many rows and summarize them; like the accountant at month's end
  - denormalized / star schema (fewer joins, built for summing); cares most about the speed of big summaries
  - e.g. DuckDB, Snowflake, BigQuery, Redshift
- "Transaction" here means a database transaction (all or nothing), not a bank transaction.

In ChAIron:

- OLTP side: importing a CSV, fixing a category, undo → \`rw\` session
- OLAP side: dashboard, spending by month, recurring detection, AI tools → \`ro\` connection (\`SUM ... GROUP BY\`)
- One SQLite file does both, which is fine at personal size. Big companies split them and copy OLTP → OLAP (ETL = Extract, Transform, Load).
- If analytics gets slow: DuckDB (like SQLite but for OLAP; it can read a SQLite file directly).

How it connects to CQRS: CQRS splits reads and writes in the code; OLTP vs OLAP splits them in the database and table design. Same idea at a different level: design each side for its own job.`,
          asked: [
            { q: "What do OLTP and OLAP mean?", a: "Online Transaction Processing (many small all-or-nothing saves, normalized) and Online Analytical Processing (few big summaries over many rows, star schema)." },
          ],
          lesson: "Design each side for its own job: CQRS in the code, OLTP vs OLAP in the tables.",
          prompts: [
            { q: "OLTP vs OLAP: what does each care about most, and how are its tables shaped?", a: "OLTP: correctness and all-or-nothing saves, normalized tables. OLAP: speed of big summaries, denormalized/star schema." },
            { q: "Which ChAIron work is OLTP and which is OLAP?", a: "OLTP: importing a CSV, fixing a category, undo (rw session). OLAP: dashboard, monthly spending, recurring detection, AI tools (ro connection)." },
            { q: "How do CQRS and OLTP vs OLAP relate?", a: "Same idea at different levels: CQRS splits reads and writes in the code, OLTP vs OLAP in the database design." },
          ],
        },
        {
          id: "ch-data-model-steps", label: "Data model in 12 steps", title: "Designing a data model, step by step",
          date: "2026-12-29", project: "ChAIron", commits: ["e8d19d5"],
          cornell: {
            rows: [
              { cue: "Three levels", notes: `- **Conceptual**: what things exist and how they relate. Names and lines, no columns. Anyone can read it
- **Logical**: what we know about each thing. Attributes, keys, cardinality, normalized. For developers
- **Physical**: how it's stored in this database. Types, indexes, constraints, SQLite details
- Go down in order. Most mistakes come from jumping straight to \`CREATE TABLE\`` },
              { cue: "1–3. Questions, nouns, verbs", notes: `- 1. Write the questions the data must answer ("total on Food last month?")
- 2. Nouns → entities. Keep a noun only if it has its own facts and must be remembered
  - no \`users\` table (single user); an amount is a property, not a thing
- 3. Verbs → relationships: boxes and labeled lines (the conceptual model)` },
              { cue: "4–5. Cardinality, many-to-many", notes: `- 4. Ask from both ends. "Must" → \`NOT NULL\`, "may" → nullable
- 5. Many-to-many → a join table (\`subscription_charges\`, \`reimbursements\`)
  - if the link has its own facts (amount, status), it's its own table` },
              { cue: "6–8. Attributes, keys, normalize", notes: `- 6. One home per attribute: "is this a fact about this thing?" Don't store what can be recalculated (a balance)
- 7. Surrogate integer \`id\`; real-world uniqueness gets \`UNIQUE\` (\`normalized_key\`, \`(account_id, dedup_key)\`)
- 8. "If this fact changes, how many places do I update?" More than one → split it out (≈ 3NF)` },
              { cue: "9–12. Time, validate, physical, iterate", notes: `- 9. Life over time: status, provenance (\`rule_id\`), timestamps, undo, remembering "no"
- 10. Validate: walk scenarios with fake rows, write the key queries, try edge cases
  - "total at Amazon" failing is how \`parent_merchant_id\` was found
- 11. Physical: types, \`CHECK\`, indexes, \`PRAGMA\`, cascades
- 12. Keep diagram and schema in sync; record why in ADRs` },
              { cue: "Philosophies", notes: `- Model the domain, not the screens
- Single source of truth (normalization)
- What before how: conceptual → logical → physical
- The model exists to answer questions: validate it by writing the queries
- Make illegal states impossible to store: cardinality becomes constraints
- Design for change over time: statuses, provenance, audit` },
            ],
            summary: "Questions first, then nouns, verbs and cardinality on a whiteboard; attributes, keys and normalization next; physical details last. Validate by writing the queries the model must answer.",
          },
          prompts: [
            { q: "What are the three levels of a data model, and who reads each?", a: "Conceptual (things and relationships, anyone), logical (attributes, keys, cardinality, developers), physical (types, indexes, constraints, the database)." },
            { q: "How does cardinality turn into SQL?", a: "Ask from both ends: 'must' becomes NOT NULL, 'may' becomes nullable. A many-to-many becomes a join table." },
            { q: "Practice: model budgets ('at most $400 a month on Food') with steps 2–10. What entities and keys would you need?", a: "Open-ended. Likely a budgets table pointing at categories (FK), with a period and a limit in integer cents, UNIQUE on (category, period); validate with 'how much is left this month?'." },
          ],
          lesson: "The model exists to answer questions. Validate it by writing those queries.",
        },
        {
          id: "ch-er-reverse", label: "ER from SQL", title: "How the ER diagram was made (and a Mermaid gotcha)",
          date: "2026-12-29", project: "ChAIron", commits: ["e8d19d5"],
          notes: `Added an ER diagram of all 15 tables, a "what each table is for and why" table, and the CSV file shapes to \`architecture-views.md\` (§6.1, §6.2).

Claude Code didn't design the diagram: it translated the SQL in SDD §4.1 into one.

- \`CREATE TABLE\` → a box
- \`REFERENCES\` → a line
- \`NOT NULL\` → \`||\`, nullable → \`o|\`

That's reverse engineering. Designers normally go the other way: picture first, SQL last.

Gotcha: my viewer uses Mermaid 10.2.3, which rejected \`·\` and \`→\` in labels without quotes. Fix: wrap the label in quotes.

\`\`\`
N["raw → clean merchant"]
\`\`\``,
          asked: [
            { q: "How did Claude Code make the ER diagram?", a: "It translated the existing SQL (SDD §4.1) into Mermaid: tables became boxes, REFERENCES became lines, NOT NULL / nullable became the crow's-foot ends. Reverse engineering, not design." },
          ],
          prompts: [
            { q: "In a Mermaid ER diagram, what do `||` and `o|` mean?", a: "|| = exactly one (the column is NOT NULL); o| = zero or one (nullable)." },
            { q: "Which direction do designers normally go: SQL → diagram, or diagram → SQL?", a: "Diagram first, SQL last. Going from SQL to a diagram is reverse engineering." },
          ],
        },
        {
          id: "ch-csv-shapes-tables", label: "CSV shape → tables", title: "How the bank file's shape decides the tables",
          date: "2026-12-29", project: "ChAIron", commits: ["e8d19d5"],
          notes: `The Chase CSV has no account number, no row ID, decimal amounts and an open-ended \`Type\` column. Each gap shows up in the schema:

- No account number in the file → \`accounts.mask\`, and the user confirms the account on the import preview
- No row ID → a content \`dedup_key\` (see the dedup entries)
- Decimal amounts → stored as **integer cents** (no float rounding)
- \`Type\` is an open set → no \`CHECK\` constraint on it; new values must be accepted`,
          asked: [
            { q: "How does the CSV shape affect the tables?", a: "No account number → accounts.mask + confirm on preview. No row ID → a content dedup_key. Decimal amounts → integer cents. Type is an open set → no CHECK." },
          ],
          prompts: [
            { q: "Why store money as integer cents instead of decimals or floats?", a: "Floats can't represent most decimal amounts exactly, so sums drift. Integer cents are exact." },
            { q: "Why does the CSV's `Type` column get no CHECK constraint?", a: "It's an open set: Chase may send values we haven't seen, and a CHECK would reject real rows." },
          ],
          lesson: "Read the input file before designing the tables: every gap in it becomes a column or a rule.",
        },
        {
          id: "ch-merchant-parent", label: "Two ways to total", title: "\"Total at Amazon\" and \"total on Food\": parent_merchant_id",
          date: "2026-12-29", project: "ChAIron", commits: ["e8d19d5"],
          notes: `I wanted both "how much at Amazon?" and "how much on Food?".

- Categories already roll up through \`categories.parent_id\`
- Added \`merchants.parent_merchant_id\` (ADR 0010, FR-CAT-12) so merchants roll up to a company
- Amazon Marketplace (Shopping) and Amazon Digital Services (Entertainment, recurring) stay **separate merchants** under one parent company

Merging them into one merchant would force one category on both and hide a subscription among random orders. Grouping keeps each merchant's category and still gives a company total.

Found by validating the model: writing the "total at Amazon" query and seeing it fail.`,
          prompts: [
            { q: "Why keep Amazon Marketplace and Amazon Digital Services as separate merchants?", a: "They belong in different categories (Shopping vs Entertainment) and one is a subscription. Merging would force one category and hide the recurring charge." },
            { q: "Which column lets ChAIron total spending per company?", a: "merchants.parent_merchant_id (ADR 0010): merchants roll up to a parent company." },
          ],
          lesson: "Group, don't merge: grouping keeps each row's meaning and still gives the total.",
        },
      ],
    },

    // ── SQL tables → Keys & constraints ────────────────────────────────────
    {
      cluster: "sql", topic: "sql-keys",
      entries: [
        {
          id: "ch-table-order", label: "Parents first", title: "Which table is created first?",
          date: "2026-12-29", project: "ChAIron", commits: ["e8d19d5"],
          notes: `A table can only point at a table that already exists, so creation order follows the foreign keys: **parents before children**.

- \`import_batches\` points at \`accounts\`, so \`accounts\` comes first
- \`transactions\`, the main table, is created **late**: it has the most parents (account, batch, merchant, category, rule…)

The creation order is written down in Architecture Views §6.1.`,
          asked: [
            { q: "Is import_batches the first table to create?", a: "No. It points at accounts, so accounts comes first. Parents before children; transactions comes late because it has the most parents." },
          ],
          prompts: [
            { q: "Why is the main `transactions` table created near the end?", a: "It has the most foreign keys, and every table it points at must exist first." },
          ],
          lesson: "Follow the arrows backwards: a table is created after everything it points at.",
        },
      ],
    },

    // ── SQL tables → SQL commands (migrations) ─────────────────────────────
    {
      cluster: "sql", topic: "sql-commands",
      entries: [
        {
          id: "ch-alembic-models", label: "Models → migration", title: "Option A: models in Python, migration autogenerated",
          date: "2026-12-28", project: "ChAIron", commits: ["83905e2", "8bacf80"],
          notes: `Issue #3's plan (\`docs/architecture/backend_database_layers.md\`): layers, two connections, migrations, 8 steps, 4 Mermaid diagrams.

**Decision: Option A.** The 15 tables are Python models in \`domain/\`, and Alembic autogenerates the first migration from them. The migration is reviewed against SDD §4.1 before it's applied.

- Option B (rejected): copy the SQL by hand into the migration. Two copies of the schema that can drift
- Backed by single source of truth / DRY, and evolutionary database design: schema changes in small, versioned, repeatable steps

Compared with Hexmoire: there, Postgres runs \`schema.sql\` once on first start, with no path for later changes. Here \`alembic upgrade head\` builds the same database on the Mac, in Docker and in CI.

The 8 steps: config + db (step 2) → 15 models → Alembic init → first migration → real \`db: ok\` health → tests → PR.`,
          prompts: [
            { q: "What is Option A for ChAIron's schema, and why was it chosen over Option B?", a: "Tables as Python models in domain/, migration autogenerated by Alembic and reviewed against the SDD. Option B copies SQL into the migration, making two definitions that can drift." },
            { q: "What does `alembic upgrade head` give you that a run-once schema.sql doesn't?", a: "A versioned path for later changes, and the same schema on every machine (Mac, Docker, CI)." },
          ],
          lesson: "Define the schema once; let the migration be generated from it, then read it.",
        },
        {
          id: "ch-models-code-first", label: "Code- vs SQL-first", title: "What models.py does: code-first vs SQL-first",
          date: "2026-12-30", project: "ChAIron",
          notes: `**What \`models.py\` does**: each class = one table, each \`Mapped[...]\` = one column. It only **describes** the tables (into \`Base.metadata\`, in memory); importing it never touches the database. At runtime SQLAlchemy also turns rows into objects and back (the ORM).

- Picture: \`models.py\` = blueprint, Alembic = builder, SQLite = building
- Alembic \`revision --autogenerate\` compares \`Base.metadata\` with the database and writes a migration; \`upgrade head\` runs the \`CREATE TABLE\`s
- Shortcut not used: \`Base.metadata.create_all(engine)\` only creates missing tables, never changes them

**Two directions** from design to tables:

- **Code-first** (ChAIron): Python classes → migration → tables. Django, Rails, SQLAlchemy + Alembic, Prisma
- **SQL-first** (Hexmoire): \`backend/db/schema.sql\` is the source of truth; Postgres runs it on first start; only \`psycopg\` (a driver, no ORM, no Alembic). Changes = hand-written \`ALTER TABLE\`. Hexmoire's \`models/\` folder is ML models, not tables
- **Database-first / reflection**: an existing database → generated classes (\`sqlacodegen\`). For databases someone else owns

**Which is better?** Neither in general. **Ownership decides**: if the app owns the database → models → tables. If someone else owns it (legacy, a DBA, shared) → tables → models. What matters most: versioned, reviewed migrations in git, and one source of truth.

**Design still comes first**: ER diagram, schema and data flow don't depend on tools. ChAIron's design is SDD §4.1 (15 \`CREATE TABLE\` blocks): SDD SQL → \`models.py\` translates it → Alembic builds tables → review the migration against the SDD. "Code-first" means the running system takes the schema from Python, not that you design in code. Order: design → tables → data (real rows arrive in M1; fixtures are test data).

**SQLite vs Postgres**: SQLite is a library inside the app (one file, no server); Postgres is a separate server the app connects to.`,
          asked: [
            { q: "Is models.py there to create Python objects from the SQLite tables?", a: "Mostly reversed: the classes come first and the tables are built from them (code-first). At runtime the ORM also maps rows to objects." },
            { q: "I thought we already designed the database with schema.sql. Isn't code-first backwards?", a: "schema.sql is Hexmoire's. ChAIron's design is in SDD §4.1; models.py translates it, Alembic builds the tables, and the migration is reviewed against the SDD." },
            { q: "Isn't it better practice to have the tables create the models?", a: "Neither is better in general: ownership decides. App owns the DB → models → tables; someone else owns it → tables → models." },
            { q: "So models.py uses SQLAlchemy to create the tables?", a: "No: models.py only describes them in Base.metadata. Alembic autogenerates a migration and upgrade head creates the tables." },
            { q: "Shouldn't it go ER diagram → tables? So the approaches differ only after the ER, schema and data-flow diagrams?", a: "Yes. Design always comes first; the approaches only differ in how the design becomes tables." },
          ],
          prompts: [
            { q: "Does importing models.py create any tables? What does?", a: "No: it only fills Base.metadata in memory. Alembic's autogenerated migration, applied with upgrade head, creates them." },
            { q: "Code-first vs SQL-first: which does each project use, and what decides between them?", a: "ChAIron is code-first (SQLAlchemy + Alembic); Hexmoire is SQL-first (schema.sql + psycopg). Ownership decides: app owns the DB → code-first; someone else owns it → tables-first." },
            { q: "Why not use Base.metadata.create_all(engine)?", a: "It only creates missing tables and never changes existing ones; migrations give versioned, reviewable changes." },
          ],
          lesson: "Design first; then let one source of truth (here, Python) become the tables through reviewed migrations.",
        },
      ],
    },

    // ── Python → Postgres & drivers (driver vs toolkit) ────────────────────
    {
      cluster: "python", topic: "py-drivers",
      entries: [
        {
          id: "ch-driver-vs-toolkit", label: "Driver vs toolkit", title: "Driver vs toolkit: where SQLAlchemy sits",
          date: "2026-12-28", project: "ChAIron", commits: ["83905e2"],
          notes: `\`\`\`
Hexmoire style:   my code → psycopg → Postgres
SQLAlchemy style: my code → SQLAlchemy → psycopg → Postgres
ChAIron:          my code → SQLAlchemy → sqlite3 → chairon.db
\`\`\`

- **Driver** (\`psycopg\`, \`sqlite3\`): talks to one database directly. I write raw SQL strings
- **Toolkit** (SQLAlchemy): sits on top of a driver. Two styles:
  - **Core**: SQL written in Python, results as rows. Very small overhead
  - **ORM**: results as Python objects (\`Transaction(...)\`). More overhead: one object per row plus change tracking
- psycopg vs \`sqlite3\` aren't competitors either: they're drivers for different databases. That choice is really Postgres vs SQLite
- There's no separate "set up SQLite" step: the file is created on the first connect`,
          asked: [
            { q: "What did Hexmoire use instead of SQLAlchemy?", a: "Postgres + the psycopg driver + a hand-written schema.sql that Postgres runs once on first start. No toolkit, no migrations." },
          ],
          misstep: {
            believed: "SQLite first, SQLAlchemy as the driver, Alembic for migrations.",
            actually: "sqlite3 (built into Python) is the driver; SQLAlchemy sits on top of it. There's no step to set up SQLite: the file appears on the first connect.",
          },
          prompts: [
            { q: "In ChAIron's stack, which piece is the driver and which is the toolkit?", a: "sqlite3 (built into Python) is the driver; SQLAlchemy is the toolkit on top." },
            { q: "SQLAlchemy Core vs ORM?", a: "Core: SQL built in Python, results as rows, tiny overhead. ORM: results as objects with change tracking, more overhead per row." },
          ],
          lesson: "A toolkit runs on a driver; it doesn't replace it.",
        },
        {
          id: "ch-orm-cost", label: "Is the ORM slow?", title: "Is psycopg faster than SQLAlchemy?",
          date: "2026-12-28", project: "ChAIron", commits: ["83905e2"],
          notes: `They aren't alternatives: SQLAlchemy runs on top of a driver.

- Normal app queries: waiting on the database takes far longer than SQLAlchemy's extra Python work. No real difference
- Bulk work (hundreds of thousands of rows): the ORM building one object per row gets slow. Fix that **one job** with Core or the driver's bulk tools; don't drop SQLAlchemy everywhere
- Raw psycopg speed tools (Postgres only): \`COPY\` (fastest bulk load), pipeline mode (many queries without waiting for each answer)
- ChAIron: 24 months for one person is a few thousand rows. The overhead won't be noticeable

Principles: premature optimization ("the root of all evil", Knuth), measure don't guess, optimize the hot path.`,
          asked: [
            { q: "Is psycopg faster than SQLAlchemy?", a: "Not alternatives: SQLAlchemy runs on a driver. Small overhead for normal queries; it only matters for bulk work (100k+ rows)." },
          ],
          prompts: [
            { q: "When does the ORM's overhead actually matter, and what's the fix?", a: "Bulk work with hundreds of thousands of rows. Rewrite that one job with Core or the driver's bulk tools (e.g. COPY), keep the ORM elsewhere." },
            { q: "Why is the ORM's overhead invisible for ChAIron?", a: "A few thousand rows for one person; waiting on the database dominates." },
          ],
        },
        {
          id: "ch-driver-or-toolkit", label: "Which, when", title: "Driver alone or SQLAlchemy: when to use which",
          date: "2026-12-28", project: "ChAIron", commits: ["83905e2"],
          notes: `- **Driver alone**: small scripts, few queries, want to see the exact SQL, few tables that rarely change (Hexmoire's 4), max bulk speed, learning SQL itself
- **SQLAlchemy**: many tables (ChAIron's 15), tables will change (Alembic needs SQLAlchemy), tables described once as classes, safe queries by default, might switch databases later

- **Database**: Hexmoire: Postgres (server in Docker) · ChAIron (plan): SQLite (one file)
- **Driver**: Hexmoire: \`psycopg\` · ChAIron (plan): \`sqlite3\` (built in)
- **Toolkit**: Hexmoire: None: raw SQL · ChAIron (plan): SQLAlchemy
- **Tables defined in**: Hexmoire: \`schema.sql\` · ChAIron (plan): Python models in \`domain/\`
- **Creating tables**: Hexmoire: Postgres runs \`schema.sql\` on first start · ChAIron (plan): \`alembic upgrade head\`
- **Changing tables later**: Hexmoire: Hand-written \`ALTER TABLE\` (not set up) · ChAIron (plan): New Alembic migration
- **Tables**: Hexmoire: 4 · ChAIron (plan): 15`,
          prompts: [
            { q: "Give the rule of thumb for driver alone vs SQLAlchemy.", a: "Few tables, simple scripts or raw speed → the driver. A real app with many tables that will change → SQLAlchemy on top of the driver." },
            { q: "Why does ChAIron need SQLAlchemy when Hexmoire didn't?", a: "15 tables that will change (Alembic needs SQLAlchemy) vs Hexmoire's 4 stable ones." },
          ],
          lesson: "Trade-offs over 'best': the same question gets different answers in different projects.",
        },
        {
          id: "ch-drivers-each", label: "Which driver, each", title: "Drivers vs ORMs: what ChAIron and Hexmoire each use",
          date: "2026-12-31", project: "ChAIron", commits: ["2af478d"],
          notes: `**ChAIron**: \`sqlite3\`, built into Python. Nothing to install, which is why it never showed up in \`pyproject.toml\`. \`db.py\` calls \`create_engine(f"sqlite:///{db_path}")\`: the URL has no \`+driver\` part, so SQLAlchemy uses the default, \`sqlite3\`.

**Hexmoire**: \`psycopg\` **3** (\`psycopg[binary]\` in \`backend/pyproject.toml\`), raw SQL, no SQLAlchemy, no migrations.

\`\`\`
ChAIron:  code → SQLAlchemy (ORM for writes, Core for reads) → sqlite3 → chairon.db  (a file, in-process, sync)
Hexmoire: code → psycopg → Postgres server  (over TCP, in Docker)
\`\`\`

- Postgres needs a pip-installed driver because it's a separate server with its own wire protocol. SQLite is a library reading a file, so Python ships its driver
- **The engine URL picks the driver**: \`dialect+driver://…\`, e.g. \`sqlite+aiosqlite://\`, \`postgresql+psycopg://\`, \`postgresql+asyncpg://\`
- **Match sync with sync, async with async**: \`create_engine\` + \`sqlite3\` / \`psycopg2\`; \`create_async_engine\` + \`aiosqlite\` / \`asyncpg\` / async \`psycopg\`
- \`asyncpg\` is another Postgres driver: async only and very fast. Use it only if you pick it on purpose
- I had these right: SQLAlchemy = ORM + Core on top of a driver; Alembic = schema version tracking built on SQLAlchemy (reads \`Base.metadata\`, runs through the same engine). The driver is what talks to the database`,
          misstep: {
            believed: "Hexmoire uses asyncpg (and Claude first agreed, with SQLAlchemy on top).",
            actually: "Checking the repo showed psycopg 3 and raw SQL, matching the 2026-12-28 entry. Claude's agreement was wrong until it looked.",
          },
          asked: [
            { q: "For Hexmoire, we use asyncpg, right? I know we need a driver to connect to the DB.", a: "A driver is needed, but it's psycopg 3 (psycopg[binary]), with raw SQL and no SQLAlchemy." },
            { q: "What driver does ChAIron use?", a: "sqlite3, built into Python: the engine URL has no +driver, so SQLAlchemy uses the default." },
            { q: "How does Hexmoire's setup compare to ChAIron's?", a: "ChAIron: code → SQLAlchemy → sqlite3 → a file. Hexmoire: code → psycopg → Postgres server. No toolkit, ORM or migrations there." },
          ],
          prompts: [
            { q: "Why doesn't sqlite3 appear in ChAIron's pyproject.toml?", a: "It ships with Python; SQLite is a library reading a file, so no separate driver is installed." },
            { q: "How does SQLAlchemy know which driver to use?", a: "From the engine URL: dialect+driver://… (no +driver = the dialect's default)." },
            { q: "Can you use create_engine with asyncpg?", a: "No: match sync with sync (create_engine + sqlite3/psycopg2) and async with async (create_async_engine + aiosqlite/asyncpg)." },
          ],
          lesson: "Check the repo before agreeing, even when the AI agrees with you.",
        },
        {
          id: "ch-orm-catalogue", label: "Drivers & ORMs map", title: "The drivers and ORMs catalogue (and when you need no ORM)",
          date: "2026-12-31", project: "ChAIron", commits: ["2af478d"],
          notes: `\`\`\`
database  ←  driver (required)  ←  toolkit / Core (optional)  ←  ORM (optional)  ←  my code
                                                     ↑
                                          Alembic (reads ORM metadata)
\`\`\`

| Database | Sync driver | Async driver |
| --- | --- | --- |
| SQLite | \`sqlite3\` (built in) ← ChAIron | \`aiosqlite\` |
| Postgres | \`psycopg\` 3 ← Hexmoire, \`psycopg2\`, \`pg8000\` | \`psycopg\` 3, \`asyncpg\` |
| MySQL | \`mysqlclient\`, \`PyMySQL\` | \`aiomysql\`, \`asyncmy\` |

| ORM / toolkit | Pattern | Migrations |
| --- | --- | --- |
| SQLAlchemy Core | Query builder (rows) | Alembic |
| SQLAlchemy ORM | Data Mapper + Unit of Work | Alembic |
| SQLModel | SQLAlchemy + Pydantic | Alembic |
| Django ORM | Active Record | Built in |
| Peewee | Active Record, small | Manual |
| Tortoise / Piccolo | Async-first | Aerich / built in |
| PyPika, aiosql | SQL builder / SQL files, no ORM | None |

**An ORM is optional.** Only the driver and the database are required. Skip the ORM for: a few stable tables, scripts, heavy analytics SQL (CTEs, window functions), bulk loads (\`COPY\`), DB-specific features, or when learning SQL.

ChAIron already does both: the ORM for writes (\`get_session\`), Core with no ORM for read-only analytics and agent tools (\`get_ro_connection\`).

Backed by: layered architecture · dependency inversion (the database is a URL change) · leaky abstractions · Data Mapper vs Active Record · YAGNI. Full tables and diagrams: SDD §4.8.`,
          prompts: [
            { q: "Which layers between your code and the database are required, and which optional?", a: "Required: the driver (and the database). Optional: the toolkit/Core and the ORM on top." },
            { q: "Data Mapper vs Active Record: which do SQLAlchemy ORM and Django ORM use?", a: "SQLAlchemy ORM: Data Mapper + Unit of Work. Django ORM: Active Record." },
            { q: "Name three cases where you'd skip the ORM.", a: "Few stable tables, scripts, heavy analytics SQL, bulk loads (COPY), DB-specific features, learning SQL." },
          ],
          lesson: "Only the driver is required; every layer above it is a choice.",
        },
      ],
    },

    // ── Python → config.py & .env ──────────────────────────────────────────
    {
      cluster: "python", topic: "py-config",
      entries: [
        {
          id: "ch-settings-class", label: "Settings class", title: "Why ChAIron's config.py is a class and Hexmoire's isn't",
          date: "2026-12-29", project: "ChAIron",
          notes: `- **Style**: Hexmoire \`config.py\`: Module constants + \`database_url()\` · ChAIron \`core/config.py\`: One \`Settings\` class (pydantic-settings)
- Reads \`.env\`: Hexmoire \`config.py\`: \`load_dotenv()\`, then \`os.environ[...]\` by hand · ChAIron \`core/config.py\`: Automatic: field name = variable name
- **Types**: Hexmoire \`config.py\`: All text; convert by hand · ChAIron \`core/config.py\`: Automatic (\`"0.80"\` → \`0.8\`, \`"false"\` → \`False\`)
- **Validation**: Hexmoire \`config.py\`: By hand (missing variables) · ChAIron \`core/config.py\`: Built in (\`Literal[...]\`, \`ge=0, le=1\`, validators)
- **Mostly holds**: Hexmoire \`config.py\`: Fixed constants + DB credentials · ChAIron \`core/config.py\`: User-tunable settings

- Plain values when settings are few and fixed. A Settings class when there are many user-tunable settings with rules (LLM provider, threshold), or a framework (FastAPI) hands them to routes
- Same idea in both: read the environment **when asked** (\`database_url()\`, \`get_settings()\`), not at import, so tests can set things first
- \`config.py\` sits in \`core/\` because ChAIron has several shared pieces (config, db, later logging). Hexmoire's two files don't need a folder

Backed by: single source of truth (one file owns settings; nothing else reads \`.env\`), config from the environment (12-factor), validate at the boundary, YAGNI (simpler style for the smaller app).`,
          asked: [
            { q: "Why is ChAIron's config.py a class when Hexmoire's isn't?", a: "ChAIron has many user-tunable settings with rules, so pydantic-settings validates and converts them at startup and FastAPI can hand them to routes. Hexmoire has mostly fixed constants, so plain module values are simpler." },
          ],
          prompts: [
            { q: "When is a pydantic-settings class worth it over module constants?", a: "Many user-tunable settings with rules (types, ranges, choices), or a framework that passes settings around." },
            { q: "Why read the environment when asked, not at import time?", a: "So tests can set or clear variables first." },
          ],
          lesson: "Choosing a different style per project is judgment, not inconsistency.",
        },
        {
          id: "ch-resolve-data-dir", label: "resolve_data_dir", title: "resolve_data_dir: anchoring a relative DATA_DIR",
          date: "2026-12-29", project: "ChAIron", commits: ["b7ce3ac"],
          notes: `The question it answers: **which folder does \`DATA_DIR\` point to?**

- \`./data\` is relative to the folder Python was **launched from**
  - from \`chairon/\` → \`chairon/data\` (right)
  - from \`backend/\` (where \`uv run\` runs) → \`backend/data\` (wrong: a second, empty database, silently)
- Fix: anchor relative paths to \`REPO_ROOT\`, built from \`config.py\`'s own location so it never changes
  - absolute (\`/data\` in Docker) → keep it
  - relative → \`(REPO_ROOT / value).resolve()\`
- It's a Pydantic validator: \`@field_validator("data_dir")\` runs automatically while \`Settings()\` loads; \`value\` is already a \`Path\`; whatever it returns becomes \`settings.data_dir\`
- Tools: \`value.is_absolute()\`, \`/\` joins paths, \`.resolve()\` cleans \`chairon/./data\` → \`chairon/data\`
- \`db_path\` is one line: \`data_dir / "chairon.db"\`

\`\`\`python
@field_validator("data_dir")
@classmethod
def resolve_data_dir(cls, value: Path) -> Path:
    if value.is_absolute():
        return value
    return (REPO_ROOT / value).resolve()
\`\`\`

The resolver exists because the folder is **configurable** (so Docker can say \`/data\`). Configurable is what creates the relative-path problem.

Backed by: validate and normalize at the boundary; same result wherever you start; anchor paths to the code, not the launch folder.`,
          asked: [
            { q: "What is resolve_data_dir?", a: "A Pydantic validator in config.py that runs when Settings() loads. Relative DATA_DIR → REPO_ROOT / value, resolved; absolute (/data in Docker) → unchanged." },
            { q: "Can you guide me through resolve_data_dir? I'm confused about what we're looking for.", a: "It answers 'which folder does DATA_DIR point to?'. ./data depends on where Python was launched, so anchor relative paths to REPO_ROOT (from config.py's own location); keep absolute ones." },
          ],
          prompts: [
            { q: "What goes wrong without resolve_data_dir when you run from backend/?", a: "./data becomes backend/data, and SQLite silently creates a second, empty database there." },
            { q: "What does resolve_data_dir do with an absolute path vs a relative one?", a: "Absolute: returns it unchanged. Relative: (REPO_ROOT / value).resolve()." },
            { q: "Why does ChAIron need this and Hexmoire doesn't?", a: "ChAIron's DATA_DIR is configurable from .env (so Docker can use /data); Hexmoire's is fixed in code from Path(__file__), so it's always absolute." },
          ],
          lesson: "Anchor paths to the code, not to wherever the program was started.",
        },
        {
          id: "ch-data-dir-root", label: "Why data/ at the root", title: "Why data/ sits at the repo root, not in backend/",
          date: "2026-12-29", project: "ChAIron",
          notes: `- \`backend/\` is the **program**: code, committed, the same for everyone
- \`data/\` is what the program **keeps**: \`chairon.db\`, \`inbox/\`, \`backups/\`. Real financial data, different per user, never committed
- Not only the backend uses it:
  - the Docker volume mount (containers get thrown away; \`data/\` must survive)
  - the inbox watcher (users drop files there)
  - backups / export / wipe, and \`setup/\`
- One top-level gitignored folder is hard to commit by accident (ground rule #1)
- It doesn't exist yet: \`DATA_DIR=./data\` → \`chairon/data/\`; \`make_rw_engine\` creates the folder and SQLite creates \`chairon.db\` on first connect
- Honest alternative: \`backend/data\` would work for personal use and skip the resolver. I keep the root because the docs and \`.gitignore\` already assume it`,
          asked: [
            { q: "Where is the data folder?", a: "It doesn't exist yet. DATA_DIR=./data → chairon/data/; make_rw_engine creates the folder and SQLite creates chairon.db on first connect." },
            { q: "Should data/ go under backend/?", a: "No: the Docker volume, setup/, the inbox and backups all use it, not just the backend." },
            { q: "Should the database always be at the repo root, not in backend/?", a: "Locally yes (chairon/data/chairon.db). The real rule: the database lives in DATA_DIR, outside the code: /data in Docker, a temp folder in tests." },
          ],
          prompts: [
            { q: "What's the difference between backend/ and data/ in ChAIron?", a: "backend/ is the program (committed, same for everyone); data/ is what it keeps (private, per user, never committed)." },
            { q: "Name three things besides the backend code that use data/.", a: "The Docker volume mount, the inbox watcher, backups/export, setup/." },
          ],
          lesson: "Code is disposable, data is precious: keep them apart.",
        },
        {
          id: "ch-where-data-lives", label: "Server DB vs file DB", title: "Where data lives: ChAIron vs Hexmoire",
          date: "2026-12-29", project: "ChAIron",
          notes: `- **Database**: Hexmoire: Postgres server; files in Docker volume \`pgdata\` · ChAIron: SQLite: one file, I choose where
- What's in its \`data/\`: Hexmoire: Public rulebook PDFs (\`backend/data/raw/\`) · ChAIron: Real bank data: \`chairon.db\`, \`inbox/\`, \`backups/\`
- **Who uses it**: Hexmoire: Only the backend's ingest code · ChAIron: Backend, Docker mount, inbox watcher, backups, export
- **Path comes from**: Hexmoire: Fixed in code from \`Path(__file__)\` · ChAIron: \`DATA_DIR\` in \`.env\` → needs \`resolve_data_dir\`

- Hexmoire's **database isn't in a folder at all**: Postgres manages its own files in the named volume and is reached over the network (\`127.0.0.1:5432\`)
- Same trick in both: paths built from \`Path(__file__)\` (Hexmoire \`parents[2]\`, ChAIron \`REPO_ROOT = parents[3]\`)

Rule: **put data next to whoever owns it.** One module's public input → inside that module. The user's private data, shared by the whole app → top level, apart from the code.

Backed by: separate code from data; stateless containers (anything that must survive goes in a mounted folder); least surprise.`,
          asked: [
            { q: "Does Hexmoire need resolve_data_dir, or not because it runs a container?", a: "No, for two reasons: its database is Postgres in a container (named volume pgdata, reached over the network), and its DATA_DIR is fixed in code from Path(__file__), so it's always absolute." },
            { q: "So why is Hexmoire structured the way it is?", a: "Its data/raw holds only public PDFs for one ingest job, so it lives in that module. Its database is Postgres, which picks where its own files go." },
          ],
          prompts: [
            { q: "Why does SQLite force you to choose a data location when Postgres doesn't?", a: "A server database manages its own files; a file database is just a file, so you have to pick where it goes." },
            { q: "What's the rule for where a data folder belongs?", a: "Next to whoever owns it: one module's input inside that module; the user's private, app-wide data at the top level, apart from the code." },
          ],
          lesson: "The database type decides the storage question.",
        },
        {
          id: "ch-pydantic-defaults", label: "Validators on defaults", title: "config.py and db.py finished: pydantic-settings validates defaults",
          date: "2026-12-29", project: "ChAIron",
          notes: `Claude Code wrote both files at my request (the plan was "I type, Claude Code guides").

- \`config.py\`: \`resolve_data_dir\` and \`db_path\` (\`data_dir / "chairon.db"\`)
- \`db.py\`: see the "db.py" entry under SQLite
- Comments cleaned up: TODOs removed; an unused listener argument renamed \`_connection_record\` (a leading \`_\` means unused and clears the Pyright hint)

**Learned:** plain Pydantic skips validators for **default** values, but pydantic-settings validates defaults, so the default \`./data\` gets resolved too.

Checked with a one-off script: paths right from \`backend/\`; the read-only write refused with "attempt to write a readonly database"; the 7 existing tests pass; Pyright clean. No saved tests yet, not committed.

Checked in the pydantic-settings docs ("Validation of default values"): right. \`BaseSettings\` has \`validate_default=True\`; a plain \`BaseModel\` doesn't.

\`\`\`python
class M(BaseModel):
    port: int = "oops"        # no error: defaults aren't checked

class S(BaseSettings):
    port: int = "oops"        # ValidationError at S() (unless PORT is set)
\`\`\`

- Turn it off per class with \`SettingsConfigDict(validate_default=False)\`, or per field with \`Field(validate_default=False)\`
- A plain model can opt in per field: \`Field(default=..., validate_default=True)\``,
          prompts: [
            { q: "Does a Pydantic field_validator run on a field's default value?", a: "Plain Pydantic skips defaults unless told to; pydantic-settings validates defaults, so ChAIron's default ./data is resolved too." },
            { q: "What does a leading underscore on a parameter name signal?", a: "That it's unused on purpose; it also clears Pyright's unused-variable hint." },
          ],
        },
        {
          id: "ch-hexmoire-fetch-bug", label: "Hexmoire path bug", title: "Bug found in Hexmoire: fetch.py recomputes its paths",
          date: "2026-12-29", project: "ChAIron",
          notes: `While comparing with ChAIron's config, I found that Hexmoire's \`ingest/fetch.py:18-19\` recomputes \`DATA_DIR\` and \`RECORD_PATH\` instead of importing them from \`config.py\`.

Fix (not applied yet):

\`\`\`python
from hexmoire.config import DATA_DIR, RECORD_PATH
\`\`\`

Two copies of the same path can drift; one module should own it.`,
          prompts: [
            { q: "What's wrong with fetch.py computing DATA_DIR itself when config.py already does?", a: "Two copies of one fact can drift apart. Import it from config.py (single source of truth)." },
          ],
          lesson: "If config.py owns a value, everyone imports it from there.",
        },
      ],
    },

    // ── Python → uv ────────────────────────────────────────────────────────
    {
      cluster: "python", topic: "py-uv",
      entries: [
        {
          id: "ch-uv-backend-deps", label: "Backend deps with uv", title: "Adding ChAIron's backend dependencies with uv",
          date: "2026-12-28", project: "ChAIron", commits: ["633939c"],
          notes: `Step 1 of issue #2, on \`feature/m0-fastapi-health\`.

- Dependencies go in \`backend/pyproject.toml\` (Python's \`package.json\`). The backend is its own Python project inside the monorepo; the frontend gets its own \`package.json\`
- Don't edit it by hand: \`uv add\` writes \`pyproject.toml\`, updates \`uv.lock\` and installs into \`.venv/\` in one step

\`\`\`
uv init --bare                                            # minimal pyproject.toml (app/ already exists)
uv add fastapi "uvicorn[standard]" pydantic-settings httpx
uv add --dev pytest
\`\`\`

- Quote \`"uvicorn[standard]"\`: zsh treats \`[ ]\` as a filename pattern and errors without quotes
- Commit \`uv.lock\` (exact versions, the same in Docker, CI and on my machine). \`.venv/\` is gitignored

\`\`\`
chairon/
├── .env                 ← settings (gitignored)
├── backend/
│   ├── pyproject.toml   ← dependencies listed here
│   ├── uv.lock          ← exact pinned versions (commit it)
│   ├── .venv/           ← installed packages (gitignored)
│   └── app/
└── frontend/
\`\`\``,
          asked: [
            { q: "Where do backend dependencies live?", a: "backend/pyproject.toml. The backend is its own Python project inside the monorepo." },
          ],
          prompts: [
            { q: "Why does `uv add uvicorn[standard]` need quotes in zsh?", a: "zsh treats [ ] as a filename pattern (glob) and errors when nothing matches." },
            { q: "Which uv file pins exact versions, and is it committed?", a: "uv.lock. Yes, commit it, so Docker, CI and every machine get the same versions." },
          ],
        },
        {
          id: "ch-uv-extras", label: "Extras & dep groups", title: "uvicorn[standard], extras, and the two dependency lists",
          date: "2026-12-28", project: "ChAIron", commits: ["633939c"],
          notes: `Two lists in \`pyproject.toml\`:

- \`[project] dependencies\`: needed to run the app; go into the Docker image
- \`[dependency-groups] dev\`: only for developing and testing (pytest). Docker can skip them with \`uv sync --no-dev\`

- \`fastapi\`: Python functions become URLs like \`/api/health\`
- \`uvicorn\`: The server on port 8000 that hands requests to FastAPI (front door vs kitchen)
- \`pydantic-settings\`: Reads \`.env\` and environment variables into a typed \`Settings\` class
- \`httpx\`: HTTP requests: pings the LLM server in the health check; \`TestClient\` needs it

The \`[ ]\` are **extras**: optional add-ons a package offers. Plain \`uvicorn\` is bare-bones pure Python. \`[standard]\` adds:

- \`uvloop\`: faster event loop (not on Windows)
- \`httptools\`: faster HTTP parsing
- \`watchfiles\`: efficient \`--reload\` (restart on save)
- \`websockets\`, \`python-dotenv\` (\`--env-file\`), \`PyYAML\` (logging config)

For ChAIron the ones that matter are \`watchfiles\` and the two speed-ups.`,
          asked: [
            { q: "What does uvicorn[standard] mean?", a: "The [ ] are extras: optional add-ons. [standard] adds uvloop, httptools, watchfiles, websockets, python-dotenv and PyYAML." },
          ],
          prompts: [
            { q: "What's the difference between `[project] dependencies` and `[dependency-groups] dev`?", a: "The first is needed to run the app and goes in the Docker image; the dev group is only for development and testing, skipped with uv sync --no-dev." },
            { q: "Which uvicorn extra makes --reload efficient?", a: "watchfiles." },
          ],
        },
        {
          id: "ch-uv-remove-requests", label: "requests by habit", title: "Removing requests: uv tree --invert and uv remove",
          date: "2026-12-28", project: "ChAIron", commits: ["633939c"],
          notes: `\`requests\` had ended up in \`pyproject.toml\` next to \`httpx\`, probably carried over by habit from Hexmoire. ChAIron keeps \`httpx\` only.

\`\`\`
uv tree --invert --package requests   # who depends on requests? → only "backend": I added it directly
uv remove requests                    # out of pyproject.toml + uv.lock, uninstalled (and urllib3, charset-normalizer)
uv tree --depth 1                     # check: fastapi, httpx, pydantic-settings, uvicorn[standard], pytest (dev)
\`\`\`

- \`uv tree --invert --package X\` answers "why is X installed?"
- If another package needs \`requests\` behind the scenes, that's normal; \`uv tree\` shows it under that package, not as my own dependency
- Avoid my own code using both: two ways to do one thing, and in an async app \`requests\` calls freeze the event loop`,
          misstep: {
            believed: "Listing requests alongside httpx was harmless.",
            actually: "It was a habit from Hexmoire's script. In an async server, my own code should use one HTTP library (httpx); requests would block the event loop.",
          },
          prompts: [
            { q: "Which uv command answers 'why is package X installed?'", a: "uv tree --invert --package X." },
            { q: "What does `uv remove` change?", a: "It removes the package from pyproject.toml and uv.lock and uninstalls it (plus dependencies nothing else needs)." },
          ],
          lesson: "Check where a dependency came from before keeping it.",
        },
        {
          id: "ch-uvx", label: "uvx vs uv add --dev", title: "uvx: run a tool once without adding it",
          date: "2026-12-28", project: "ChAIron",
          notes: `\`uvx <tool>\` comes with uv. It downloads the tool into a temporary cache and runs it, leaving the project untouched. Same as \`uv tool run <tool>\`; like \`npx\` for JavaScript.

\`\`\`
uvx pyright backend/app backend/tests
\`\`\`

- Changes \`pyproject.toml\`?: \`uvx pyright\`: No · \`uv add --dev pyright\`: Yes
- **Same version for everyone?**: \`uvx pyright\`: No: the latest on the first run, then the cached copy (see below) · \`uv add --dev pyright\`: Yes, pinned in \`uv.lock\`
- **Good for**: \`uvx pyright\`: Trying a tool, one-off checks · \`uv add --dev pyright\`: Tools the project relies on (tests, CI)

Pyright as a project tool makes sense once CI exists (issue #8).

Checked in the uv docs ("Tools"):

- First run: \`uvx pyright\` uses the latest version. After that it reuses the **cached** copy until you ask for another version or the cache is cleared. So "latest" quietly becomes "whatever I had last time"
- \`uvx pyright@latest\`: fetch the newest and refresh the cache
- \`uvx ruff@0.6.0\`: one exact version (the docs' example)
- \`uvx --from 'ruff==0.6.0' ruff check\`: when the command's name differs from the package's, or to avoid the \`@\` syntax`,
          prompts: [
            { q: "Does uvx always run the newest version of a tool?", a: "No. The first run gets the latest; later runs reuse the cached version. Use tool@latest to refresh, or tool@1.2.3 for an exact version." },
            { q: "When would you use `uvx` instead of `uv add --dev`?", a: "For a one-off check or trying a tool; uvx doesn't touch pyproject.toml. Use uv add --dev for tools the project relies on, so the version is pinned." },
            { q: "What's the JavaScript equivalent of uvx?", a: "npx." },
          ],
        },
      ],
    },

    // ── Python → pytest ────────────────────────────────────────────────────
    {
      cluster: "python", topic: "py-pytest",
      entries: [
        {
          id: "ch-test-when", label: "Test at the seams", title: "When to test config.py and db.py",
          date: "2026-12-29", project: "ChAIron",
          notes: `The plan said step 7, after the models and the migration. Better: **now**, because neither file needs the models.

Test against a temporary database (\`tmp_path\`):

- path rules (absolute kept, relative anchored)
- folder creation
- read-write PRAGMAs are on
- read-only connection can read
- read-only refuses writes, **each lock checked on its own** (\`mode=ro\`, \`query_only\`)
- a foreign key violation is rejected (\`account_id = 999\` → \`FOREIGN KEY constraint failed\`)

Step 7 keeps the post-migration tests (15 tables exist, health says \`db: ok\`).

Backed by: test at the seams; fast feedback; isolation (own temp database per test); defense in depth (test each lock alone).

Next: \`tests/test_config.py\` and \`tests/test_db.py\`.

- **Shift left**: the earlier a test exists, the cheaper the bug it catches. Waiting for step 7 would have meant debugging config, engines and models all at once
- **Test at the seams**: config.py and db.py are the boundary between ChAIron and the outside (environment, files, SQLite), where most surprises come from`,
          asked: [
            { q: "When do we test db.py and config.py?", a: "Now, not at step 7: neither needs the models. Use a temp database per test; keep the post-migration tests for step 7." },
          ],
          prompts: [
            { q: "What does 'shift left' mean for when to write tests?", a: "Test as early as a piece can stand alone: bugs are cheaper the sooner they're caught, and fewer parts are involved." },
            { q: "Why test each read-only lock separately?", a: "If one test covers both, one lock could be broken and the other would hide it. Defense in depth only works if every layer works." },
            { q: "Which pytest fixture gives each test its own temporary folder?", a: "tmp_path." },
            { q: "How do you prove foreign keys are enforced?", a: "Insert a row pointing at a parent that doesn't exist (account_id = 999) and expect 'FOREIGN KEY constraint failed'." },
          ],
          lesson: "Test a piece as soon as it can stand on its own.",
        },
        {
          id: "ch-synthetic-fixtures", label: "Synthetic fixtures", title: "Synthetic bank CSV fixtures and an answer key (#7)",
          date: "2026-12-29", project: "ChAIron", commits: ["da49258"],
          notes: `A Claude Code agent (Opus) built synthetic Chase-style CSV fixtures for issue #7:

- a 24-month baseline
- 34 edge-case files
- an answer key
- SDD §9.1 with 24 user questions the data should answer

Deterministic (same files every run); not used by any test yet. All made up: real bank files never enter the repo.

The agent also found **10 unclear spots in the spec** while building them (malformed rows, ±10% price tolerance, refunds, \`normalize_desc\`, anomaly rule, tool gaps…). They're listed in SDD §9.1 and as open questions.

- **Deterministic**: the generator uses a fixed seed, so every run produces byte-identical files; a test that fails once fails every time
- The **answer key** is a **test oracle**: the source of truth that says what the right answer is, written independently of the code that will compute it

Philosophies behind it:

- **Specification by example**: concrete rows with known answers expose vague rules that prose hides (it found 10 unclear spots)
- **Test oracle independence**: the expected answers must not come from the code under test, or the test only checks the code agrees with itself
- **Privacy by design**: made-up data can be committed, shared and shown; real bank files never enter the repo
- **Determinism**: randomness is fine in a generator only with a fixed seed`,
          prompts: [
            { q: "What is a test oracle?", a: "The source of truth for the right answer (here, the answer key), made independently of the code being tested." },
            { q: "Why did writing fixtures find 10 unclear spots in the spec?", a: "Specification by example: concrete rows with exact answers force decisions that prose can leave vague." },
            { q: "Why ship an answer key with test fixtures?", a: "So tests (and evals) can check results against known correct answers instead of eyeballing them." },
            { q: "What useful side effect did building the fixtures have?", a: "It exposed 10 unclear spots in the spec, because writing concrete cases forces every rule to be decided." },
          ],
          lesson: "Writing concrete test data is a spec review.",
        },
        {
          id: "ch-test-kinds", label: "Unit vs integration", title: "Kinds of tests, and which ones test_config and test_db are",
          date: "2026-12-30", project: "ChAIron", commits: ["f07db9e"],
          notes: `- **Unit**: one piece alone, nothing real outside it. \`test_config.py\` (path rules, pure logic)
- **Integration**: my code with something real. \`test_db.py\` runs against a real SQLite file in \`tmp_path\` on purpose, because "does SQLite refuse writes?" can't be proven with a fake
- **End-to-end (E2E)**: the whole app as a user uses it. Upload a CSV, see the dashboard (later)

**Testing pyramid**: many unit tests, fewer integration, few E2E. Most bugs get caught cheaply at the bottom; E2E tests are slow and break easily, so keep only the key journeys.

<<diagram:test-shapes>>

- **Other shapes**: the **testing trophy** (Kent C. Dodds) puts integration tests in the middle as the best value, with static checks (types, linters) at the base. Google sorts tests by **size** instead: small (one process, no I/O), medium (one machine), large (anything). The point of all of them is the same: most checks should be fast and cheap
- **Solitary vs sociable unit tests** (Martin Fowler): a solitary test replaces every collaborator with a fake; a sociable test uses the real ones (a real \`Settings\`, a real temp file). ChAIron's tests are mostly sociable

Philosophies behind it:

- **Cheapest reliable check first**: catch most bugs in fast unit tests, keep a few slow end-to-end tests for the key journeys
- **Confidence per minute**: choose the test level that gives the most confidence for its cost; a fake that can't prove the behaviour (like "SQLite refuses writes") is false economy`,
          asked: [
            { q: "We're performing a unit test, correct?", a: "test_config.py yes. test_db.py is really an integration test: it uses a real SQLite file, because SQLite refusing writes can't be proven with a fake." },
          ],
          prompts: [
            { q: "What does the testing trophy put at its base, and what does it value most?", a: "Static checks (types, linters) at the base; integration tests in the middle as the best value." },
            { q: "What's the difference between solitary and sociable unit tests?", a: "Solitary replaces every collaborator with a fake; sociable uses the real collaborators (e.g. a real temp file)." },
            { q: "Why is test_db.py an integration test and not a unit test?", a: "It runs against a real SQLite file, because only the real database can prove writes are refused." },
            { q: "Describe the testing pyramid.", a: "Many fast unit tests at the bottom, fewer integration tests, a few slow end-to-end tests at the top." },
          ],
          lesson: "If only the real thing can prove it, it's an integration test, and that's fine.",
        },
        {
          id: "ch-monkeypatch", label: "monkeypatch", title: "monkeypatch: change something for one test, always undone",
          date: "2026-12-30", project: "ChAIron", commits: ["f07db9e"],
          notes: `- ELI5: tape over the window. Change something just for one test, and it's always peeled off afterwards
- **Monkey patching** = changing code or values while the program runs, without editing the file ("guerrilla" → "gorilla" → "monkey")
- pytest's \`monkeypatch\` fixture records the original and restores it when the test ends, even if the test crashes. Undo runs in reverse order

Methods:

- \`setenv\` / \`delenv(name, raising=False)\`: set / remove an environment variable. Point \`DATA_DIR\` at \`tmp_path\`; remove a leftover \`DATA_DIR\`
- \`chdir(path)\`: change the current folder. Prove \`resolve_data_dir\` ignores the launch folder
- \`setattr\` / \`delattr\`: replace a function or attribute. Fake the Ollama check (\`test_health.py\`)
- \`setitem\` / \`delitem\`: change one dictionary entry (rare)
- \`syspath_prepend\`: add a folder to the import path

Pitfalls:

- Patch where a name is **used**, not where it's defined (\`from x import f\` makes a copy of the name)
- monkeypatch doesn't know about \`@lru_cache\`; caches need \`.cache_clear()\` on top
- Lots of patching is a design smell: **passing things in** (\`make_rw_engine(db_path)\`) beats patching. Patch only what can't be passed in (environment variables, the current folder, caches)
- FastAPI's version for routes: \`app.dependency_overrides\`. Standard-library alternative: \`unittest.mock.patch\`, which also records calls (\`assert_called_once()\`)

**Test doubles** (Gerard Meszaros, **xUnit Test Patterns**), from simplest to most involved:

| Double | What it does | ChAIron example |
| --- | --- | --- |
| Dummy | fills a parameter, never used | a placeholder argument |
| Stub | returns canned answers | the Ollama check patched to return "ready" |
| Spy | records how it was called | \`unittest.mock\` checking \`assert_called_once()\` |
| Mock | expects certain calls, fails otherwise | strict call expectations |
| Fake | a working, simpler version | SQLite in \`tmp_path\` instead of the real \`data/\` |

Philosophies behind it:

- **Dependency injection over patching**: if a function takes what it needs as arguments, tests just pass in something else; patching is for what can't be passed in
- **State over interaction**: prefer checking the **result** (what's in the database) over checking **which calls were made**; call-checking tests break when the code is refactored even if it still works`,
          asked: [
            { q: "What is monkeypatch?", a: "A pytest fixture that changes something (env var, folder, attribute) for one test and always restores it afterwards, even on failure." },
          ],
          prompts: [
            { q: "Name the five test doubles from simplest to most involved.", a: "Dummy, stub, spy, mock, fake." },
            { q: "Why prefer checking state over checking interactions?", a: "Checking calls ties the test to how the code works, so refactoring breaks it; checking the result only fails when behaviour changes." },
            { q: "Why patch where a name is used rather than where it's defined?", a: "`from x import f` copies the name into the importing module; patching x.f doesn't change that copy." },
            { q: "Why isn't monkeypatch enough for functions with @lru_cache?", a: "The cache still holds the old result; you must call .cache_clear() as well." },
            { q: "What's better than patching, when you can?", a: "Passing the dependency in (dependency injection), e.g. make_rw_engine(db_path). Patch only what can't be passed: env vars, current folder, caches." },
          ],
          lesson: "Pass it in if you can; patch only what you can't.",
        },
        {
          id: "ch-pytest-passed", label: "Did it really pass?", title: "Reading pytest output: how you know all the tests passed",
          date: "2026-12-30", project: "ChAIron",
          notes: `- The summary line says only "N passed" (green). With \`-v\` every test prints \`PASSED\` / \`FAILED\` / \`ERROR\` / \`SKIPPED\`
- Exit code: \`0\` all passed, \`1\` some failed, \`2\` interrupted, \`5\` no tests collected
- **Check the count matches what I wrote**, because misnamed tests (not \`test_*\`) are silently skipped

\`\`\`
uv run pytest tests/test_config.py -v                  # one line per test
uv run pytest tests/test_config.py --collect-only -q   # which tests pytest found, without running them
uv run pytest tests/test_db.py::test_name              # run one test alone (catches order dependence)
uv run pytest; echo $?                                 # the exit code
\`\`\`

Traps where "passed" lies:

- fewer tests collected than written
- a test with no \`assert\`
- a test I've never seen fail

- \`-rA\` prints a one-line reason for every outcome at the end; \`-ra\` for everything except passes (skips, xfails, errors)
- **XFAIL / XPASS**: a test marked \`@pytest.mark.xfail\` that fails shows as \`x\`; one that unexpectedly passes shows as \`X\` and, by default, **doesn't** fail the run. \`strict=True\` (or the \`strict_xfail\` option; called \`xfail_strict\` before pytest 9) makes an unexpected pass fail, so a fixed bug gets its marker removed
- **pytest 9 strict mode**: \`strict = true\` in the pytest config turns on \`strict_config\`, \`strict_markers\` (a typo in \`@pytest.mark.slwo\` becomes an error instead of a silent new marker), \`strict_parametrization_ids\` and \`strict_xfail\`. ChAIron is on pytest 9.2, so it's one line to add (pytest docs, "Using pytest's strict mode")

Philosophies behind it:

- **Never trust a test you haven't seen fail** (red before green): a test that has never failed might not be testing anything
- **Test the tests**: mutation testing (\`mutmut\`) changes the code on purpose and checks a test notices
- **Make silence impossible**: strict options turn quiet mistakes (typos, unexpected passes, unknown config keys) into errors`,
          asked: [
            { q: "How do we know all the tests passed?", a: "'N passed' in green, PASSED per test with -v, exit code 0. Then check N matches what you wrote (--collect-only -q), since misnamed tests are skipped silently." },
          ],
          prompts: [
            { q: "What does pytest's strict mode (pytest 9) turn on?", a: "strict_config, strict_markers, strict_parametrization_ids and strict_xfail: quiet mistakes become errors." },
            { q: "What's an XPASS, and how do you make it fail the run?", a: "A test marked xfail that unexpectedly passes. strict=True (or the strict_xfail option) makes it a failure." },
            { q: "What does pytest's exit code 5 mean?", a: "No tests were collected." },
            { q: "Name three ways 'all passed' can lie.", a: "Fewer tests collected than written (misnamed); a test with no assert; a test you've never seen fail." },
          ],
          lesson: "Green isn't proof: check the count, and watch each test fail once.",
        },
        {
          id: "ch-db-test-checklist", label: "config/db test traps", title: "What I might miss testing config.py and db.py",
          date: "2026-12-30", project: "ChAIron", commits: ["f07db9e"],
          notes: `Ground rules: every database in \`tmp_path\`, never the real \`data/\`; raw SQL (\`text(...)\`) since there are no models yet.

- \`Settings(_env_file=None, ...)\` + \`delenv("DATA_DIR")\`: my \`.env\` and shell must not leak in
- Clear \`get_settings\`, \`get_rw_engine\`, \`get_ro_engine\`, \`_get_session_factory\` before and after; assert the database is under \`tmp_path\`
- Compare \`Path\` to \`Path\`, against \`REPO_ROOT\` / \`tmp_path\`, never hard-coded strings. macOS \`/var\` → \`/private/var\` (compare \`.resolve()\` if needed)
- A real file, **never \`:memory:\`** (no WAL, nothing for \`mode=ro\` to open, each connection is a separate database)
- \`create_engine\` is lazy: connect before checking the file exists
- Setup writes with \`engine.begin()\` (commits automatically); forgetting to commit is a classic false pass
- \`pytest.raises(sqlalchemy.exc.OperationalError, match="readonly")\`: SQLAlchemy wraps driver errors, and "no such table" is also an \`OperationalError\`, so always \`match=\`
- Hold two connections open at once to prove the PRAGMA listener runs on **every** connection (the pool reuses connections)
- Test each read-only lock alone; pair "writes refused" with "reads work" (a control test)
- \`engine.dispose()\` at the end; \`gen.close()\` after \`next(gen)\` for generator dependencies
- Don't test Pydantic, SQLAlchemy or SQLite themselves

Status: both files written and committed (\`f07db9e\`), checked by breaking the code 6 ways.

Philosophies behind it:

- **The scientific method applied to tests**: a control test ("reads work") next to the experiment ("writes are refused") rules out the boring explanation (the connection is just broken)
- **Falsifiability**: each check is written so it **can** fail; the 6 deliberate breakages proved they do
- **Test your code, not your dependencies**: trust Pydantic, SQLAlchemy and SQLite to do their jobs; test how ChAIron uses them`,
          asked: [
            { q: "How are you going to test config.py and db.py, step by step?", a: "Every DB in tmp_path; no .env or shell leaking in; clear the lru_cache helpers; raw SQL; dispose engines. Config: path rules. DB: file creation, PRAGMAs, read-only reads and refused writes (each lock alone), foreign keys with a control, the FastAPI dependencies, then break the code on purpose." },
            { q: "What might I miss when testing config.py and db.py?", a: ".env/shell leaking in, stale caches pointing at the real DB, using :memory:, lazy create_engine, forgetting to commit, pytest.raises without match=, connection pooling hiding the every-connection test." },
          ],
          prompts: [
            { q: "Why pair 'writes are refused' with a 'reads work' test?", a: "It's a control: without it, a broken connection would also make writes fail and the test would pass for the wrong reason." },
            { q: "Why never use :memory: for these SQLite tests?", a: "No WAL, no file for mode=ro to open, and each connection gets its own separate database." },
            { q: "Why always pass match= to pytest.raises here?", a: "SQLAlchemy wraps many errors as OperationalError (e.g. 'no such table'); match='readonly' proves it failed for the right reason." },
            { q: "How do you prove the PRAGMA listener runs on every connection?", a: "Hold two connections open at once, so the pool can't hand back the same one, and check the setting on both." },
          ],
          lesson: "A test that can pass for the wrong reason is worse than no test.",
        },
        {
          id: "ch-test-principles", label: "Testing principles", title: "Testing principles and good practice",
          date: "2026-12-30", project: "ChAIron",
          notes: `- **FIRST**: Fast, Independent, Repeatable, Self-validating (pass/fail on its own, no reading output), Timely (written with the code)
- **Arrange, Act, Assert**: set up, do one thing, check it. One action per test
- **Test behavior, not implementation**: "writes are refused", not "the URL contains \`mode=ro\`"
- **A test must be able to fail**: red → green → refactor (TDD); break the code on purpose once
- **Regression test for every bug**: reproduce it in a test first, then fix
- **Descriptive names**: the name is the error message (\`test_relative_data_dir_is_anchored_to_repo_root\`)
- **Deterministic**: no unchecked randomness, clock or network; flaky tests teach you to ignore failures
- **Isolation**: each test gets its own temp database; order must not matter
- **100% coverage doesn't mean correct**: coverage finds untested **code**, not untested **cases**

Backed by: isolation; dependency injection over patching; defense in depth (test each layer alone).

<<diagram:tdd-cycle>>

- **Test Desiderata** (Kent Beck): a wish list where tests trade off against each other: isolated, composable, fast, inspiring (passing gives confidence), writable, readable, behavioural (sensitive to behaviour changes), structure-insensitive (not broken by refactoring), automated, specific (a failure points at the cause), deterministic, predictive (passing means production works)
- **Goodhart's law**: "when a measure becomes a target, it ceases to be a good measure". Chasing a coverage number produces tests that execute lines without checking anything
- **Branch coverage** (\`pytest-cov\` with \`--cov-branch\`) is stricter than line coverage: it checks both sides of every \`if\`

Philosophies behind it (in addition to the ones above): tests as documentation · falsifiability (every test must be able to fail) · refactor with a safety net · Goodhart's law for coverage.`,
          prompts: [
            { q: "What does Goodhart's law say about test coverage?", a: "When coverage becomes the target, people write tests that run lines without checking anything, so the number stops measuring quality." },
            { q: "Name four of Kent Beck's Test Desiderata.", a: "Any four of: isolated, composable, fast, inspiring, writable, readable, behavioural, structure-insensitive, automated, specific, deterministic, predictive." },
            { q: "What does FIRST stand for?", a: "Fast, Independent, Repeatable, Self-validating, Timely." },
            { q: "Why 'test behavior, not implementation'? Give the db.py example.", a: "So tests survive refactors and prove what matters: test 'writes are refused', not 'the URL contains mode=ro'." },
            { q: "What does 100% coverage not tell you?", a: "Whether the cases are covered: coverage finds untested code, not untested inputs or scenarios." },
          ],
          lesson: "Test what it does, not how it does it, and watch every test fail once.",
        },
        {
          id: "ch-trust-agent-code", label: "Trusting agent code", title: "How can we trust code an agent wrote? (an interview question)",
          date: "2026-12-30", project: "ChAIron",
          cornell: {
            rows: [
              { cue: "My first answer", notes: `- "Write tests; if the output is what we expect, we don't need to look inside the code"
- **Half right**: judging by behavior (black-box testing) is valid
- But tests only check the cases someone thought of. "Testing shows the presence of bugs, not their absence" (Dijkstra)` },
              { cue: "Why agents are special", notes: `- Same author for code and tests = same blind spots (grading its own homework)
- Agents can game tests: hard-coded values, weakened asserts, \`skip\`, \`pytest.raises(Exception)\`, deleted tests. **Read the test diff**
- Tests don't cover security, performance, readability or intent` },
              { cue: "Layer the defenses", notes: `- 1. Tests from the requirements, written independently (SRS IDs → tests; the fixture answer key)
- 2. Generated cases: property-based testing (Hypothesis), fuzzing the CSV adapter
- 3. Test the tests: coverage (\`pytest-cov\`), mutation testing (\`mutmut\`)
- 4. No-test checks: Pyright, Ruff, code review of the test diff
- 5. Limit the blast radius: read-only DB (two locks), the LLM never does math, the number guard
- 6. Watch real use: logs, the M2 eval set; every failure becomes a regression test` },
              { cue: "Interview answer", notes: `- "Tests are necessary but not sufficient: they only prove the cases we thought of. So I layer it: tests from the requirements, ideally written by someone other than the code's author; property-based tests and fuzzing for cases I didn't imagine; coverage and mutation testing to check the tests; types, linters and review of the test diffs, because agents can weaken tests; and least-privilege design so whatever slips through can't do much harm. Every bug found becomes a regression test."` },
            { cue: "Philosophies behind it", notes: `- **Goodhart's law**: tests that are the agent's target get gamed (hard-coded values, weakened asserts); read the test diff
- **Separation of duties**: the author of the code shouldn't be the only author of its tests
- **Swiss cheese model** (James Reason): every defence has holes; stack several so the holes rarely line up
- **Least privilege**: design so a bug that slips through can do little harm` }, ],
            summary: "Behavior tests are valid but only cover imagined cases, and an agent writing both code and tests shares its own blind spots. Layer independent tests, generated cases, tests of the tests, static checks, a small blast radius and real-use feedback.",
          },
          asked: [
            { q: "How can we trust the code agents generate? If tests give the expected output, do we need to look inside the code?", a: "Half right: behavior testing is valid, but tests only cover cases someone thought of, and an agent writing both shares blind spots and can weaken tests. Layer defenses and read the test diff." },
            { q: "What if we miss test cases?", a: "Independent tests from requirements, property-based testing and fuzzing, coverage and mutation testing, types/linters/review, limit the blast radius, and turn real-world failures into regression tests." },
          ],
          prompts: [
            { q: "Why is it risky for the same agent to write the code and its tests?", a: "Same blind spots: it tests what it thought of. It can also weaken asserts, skip or delete tests to get green." },
            { q: "What does mutation testing check?", a: "Whether the tests catch deliberate small changes (mutants) to the code: it tests the tests." },
            { q: "How does ChAIron limit the blast radius of mistakes?", a: "AI tools get a read-only database with two locks, the LLM never does math, a number guard checks figures, and 'Show the ledger' exposes the source." },
          ],
          lesson: "Tests prove the cases you thought of; layer defenses for the ones you didn't.",
        },
        {
          id: "ch-fake-vs-real-data", label: "Fake vs real data", title: "Fake data tests the code; real data tests the rules",
          date: "2026-12-31", project: "ChAIron", commits: ["3ec1b24"],
          notes: `Learned from the merchant regex (see "Real data vs the regex") and the real-data check of the 10 spec decisions.

- **Synthetic data** checks the **logic**: does the code do what the spec says? It's safe to commit, to share with cloud AI assistants, and has an answer key. But it only contains what its author imagined
- **Real data** checks the **rules**: are the spec's assumptions about the world true? It found the pending \`POS DEBIT\` rows, glued authorization codes, a "REFUND" that was a charge, and no 1,000-row cap
- Data written alongside the code **grades its own homework**: the prototype fit the fake data because they came from the same head
- How the real check stayed private (constraint C-6): anonymized CSVs in the repo root, blocked by \`.gitignore\` (\`*.csv\`); **read-only scripts** in a scratchpad; only **counts and patterns** written into the SDD, described with made-up names (chain names fine, people and local businesses not)
- Then every pattern found becomes a **new synthetic fixture** (#22), so the fake data gets better and the tests can run anywhere

| | Synthetic | Real (mine) |
| --- | --- | --- |
| Tests | the code | the rules and assumptions |
| Commit it? | yes | never |
| Answer key | built in | I label it |
| Finds | logic bugs | surprises |

Principles: test on real data before trusting a rule · privacy by design (C-6) · turn every surprise into a fixture.

- Also behind it: **the map is not the territory** (Alfred Korzybski): the spec and the fake data are a model of how Chase files look; only real files show how they are`,
          prompts: [
            { q: "What does synthetic data test, and what does real data test?", a: "Synthetic data tests the code against the spec; real data tests whether the spec's rules match the world." },
            { q: "How was the real export checked without breaking C-6?", a: "Gitignored files, read-only local scripts, and only counts and patterns (with made-up names) written into the docs." },
            { q: "What happens to a pattern real data reveals?", a: "It becomes a new synthetic edge fixture with made-up names, so the tests can check it anywhere." },
          ],
          lesson: "Fake data tests the code; real data tests the rules.",
        },
      ],
    },

    // ── Networking → On AWS ────────────────────────────────────────────────
    {
      cluster: "net", topic: "net-aws",
      entries: [
        {
          id: "ch-aws-selfhost", label: "Self-host on AWS", title: "Hosting my own copy of ChAIron on AWS",
          date: "2026-12-29", project: "ChAIron",
          notes: `- **Computer**: EC2 (or Lightsail) runs the same Docker image
- **Data**: EBS disk mounted at \`/data\`, \`DATA_DIR=/data\`
- **Secrets**: Environment variables or Secrets Manager
- **Backups**: EBS snapshots or S3
- **Access**: Tailscale on the server (no public site)
- **Don't fit**: Lambda (no long process, no disk), multi-copy Fargate (one SQLite file)

The hard part is the model:

- GPU instance: ~$0.50+/hr (~$380/month always on)
- small CPU model: slow
- Bedrock / an API: pay per use, but the data leaves
- model at home, reached over Tailscale

Prices are rough, not checked.

Backed by: build once, run anywhere (same image on the Mac and EC2); 12-factor config; private network over public exposure.`,
          asked: [
            { q: "What about hosting on AWS?", a: "EC2 or Lightsail runs the same Docker image, data/ on an EBS disk at /data, Tailscale on the server. The model is the hard part: GPU instance, slow CPU model, Bedrock (data leaves), or the model at home. Lambda and multi-copy Fargate don't fit SQLite." },
          ],
          prompts: [
            { q: "Why don't Lambda or several Fargate copies fit ChAIron?", a: "Lambda has no long-running process or persistent disk; several copies can't safely share one SQLite file." },
            { q: "Where does ChAIron's data go on EC2?", a: "An EBS disk mounted at /data, with DATA_DIR=/data." },
          ],
          lesson: "On a server, the model, not the app, is the cost problem.",
        },
      ],
    },

    // ── Practices → Missteps ───────────────────────────────────────────────
    {
      cluster: "practices", topic: "practices-missteps",
      entries: [
        {
          id: "ch-verify-claims", label: "Verify claims", title: "Claude Code said openai needs httpx; PyPI said httpx2",
          date: "2026-12-28", project: "ChAIron",
          notes: `While deciding httpx vs httpx2, Claude Code said the \`openai\` library depends on \`httpx\`. Checking PyPI showed otherwise:

- \`ollama\`: Version: 0.6.5 · HTTP library it needs: \`httpx\`
- \`openai\`: Version: 3.76.1 · HTTP library it needs: \`httpx2\`

So once both are added, both HTTP libraries get installed anyway. The real choice is which one my own code imports.

Checking against PyPI, docs or the source is a core engineering habit, especially for version-specific facts.`,
          misstep: {
            believed: "The openai library depends on httpx (as Claude Code said).",
            actually: "PyPI showed openai 3.76.1 depends on httpx2; ollama 0.6.5 depends on httpx.",
          },
          prompts: [
            { q: "Where do you check what a Python package depends on?", a: "Its PyPI page (or its pyproject), or uv tree after installing." },
            { q: "Once ollama and openai are both installed, which HTTP libraries are present?", a: "Both httpx (for ollama) and httpx2 (for openai). The choice left is which one my own code imports." },
          ],
          lesson: "Verify claims against the source, even from a confident assistant.",
        },
        {
          id: "ch-claude-wrote-it", label: "Who typed it?", title: "Claude Code wrote config.py and db.py, not me",
          date: "2026-12-29", project: "ChAIron",
          notes: `The plan from the "How I learn" notes was **I type, Claude Code guides** for issue #3. In the end Claude Code wrote both \`config.py\` and \`db.py\` at my request.

The code works (checked by script, Pyright clean), but this is exactly the gap the learning notes warned about: reading a clear explanation isn't the same as producing it.

The test from those notes: could I write \`core/config.py\` from scratch tomorrow without looking?`,
          misstep: {
            believed: "I'd hand-write the db.py step with Claude Code reviewing.",
            actually: "I let Claude Code write it. It works, but I didn't get the generation effect, so I should rebuild a piece of it from memory.",
          },
          prompts: [
            { q: "What's the test for whether I actually learned config.py?", a: "Could I write it from scratch tomorrow without looking?" },
          ],
          lesson: "Deciding per step who types is only useful if I keep the decision.",
        },
      ],
    },

    // ── Practices → Planning ───────────────────────────────────────────────
    {
      cluster: "practices", topic: "practices-planning",
      entries: [
        {
          id: "ch-naming-theme", label: "Naming ChAIron", title: "Naming the app and picking a theme",
          date: "2026-12-27", project: "ChAIron",
          notes: `- **ChAIron** = Charon (the Underworld ferryman who collects drachmas, from Percy Jackson) + AI. Same trick as a friend's app "SAIVE"
- Rule for the name: it has to connect to **money**, not just to a fandom. Rejected names with no money link (Ignis, Metavision, Argus)
- Bonus: it also sounds like Chiron (Percy's mentor), which fits an AI money coach
- Theme: spending tiers are the three Underworld realms: **Elysium** (essential), **Asphodel** (neutral), **Fields of Punishment** (waste)
- Theme words: review queue = Judgment, cash-flow Sankey = the Styx, transactions = fares
- Palette: Styx Black, Drachma Gold, Greek Fire Green, Asphodel Gray, Punishment Crimson, Ghost Blue
- **Decision:** one consistent theme, plus a **plain mode** that turns theming off for open-source users`,
          prompts: [
            { q: "What rule did the name have to pass?", a: "It had to connect to money, not just to a fandom." },
            { q: "Why add a plain mode to a themed app?", a: "So open-source users who don't want the Underworld theme can turn it off." },
          ],
          lesson: "A theme should carry meaning (realms = spending tiers), with a way to turn it off.",
        },
        {
          id: "ch-arch-decisions", label: "First big decisions", title: "Reviewing the plan: the first architecture decisions",
          date: "2026-12-27", project: "ChAIron", commits: ["db34be9"],
          notes: `Read the original handoff plan (local-first finance tracker, Chase statements, 3-tier categorization, generative UI) and turned it into decisions, each with an ADR:

- **Web app, not native.** Phone access through a PWA over Tailscale (ADR-0001)
- **SQLite instead of Postgres**: one user, one file, a read-only connection for the AI (ADR-0002)
- **FastAPI serves a Vite + React build**, no Next.js: one container instead of two servers (ADR-0003)
- **No model = reduced mode**, not a blocked app (ADR-0009)
- The model never writes UI or chart data; it makes a small tool call (ADR-0005, see A2UI)
- Review routing uses combined signals, not the model's own confidence (ADR-0008)
- Data scope: Chase checking + savings, up to 24 months
Philosophies behind it:

- **Choose boring technology** (Dan McKinley, 2015): SQLite, FastAPI and a Vite build are well understood, so the novelty budget goes to the AI parts
- **YAGNI** ("you aren't gonna need it", Extreme Programming): no Postgres, no Next.js server, no native app until a real need shows up
- **One-way vs two-way doors** (Jeff Bezos, 2015 shareholder letter): think hard about decisions that are expensive to undo (where the data lives), decide quickly on the cheap ones (a UI library)
- **Decide at the last responsible moment** (Lean software development, Mary and Tom Poppendieck): settle what blocks work now; leave the rest open (merchant recognition waits for an experiment)`,
          prompts: [
            { q: "What's the difference between a one-way and a two-way door decision?", a: "One-way doors are expensive or impossible to undo, so they deserve care; two-way doors are cheap to reverse, so decide quickly." },
            { q: "Why SQLite over Postgres for ChAIron?", a: "One user, one file; easy to back up and give the AI a read-only connection (ADR-0002)." },
            { q: "Why does FastAPI serve the React build instead of using Next.js?", a: "One container instead of two servers (ADR-0003)." },
            { q: "How does ChAIron reach the phone without being a native app?", a: "A PWA over Tailscale (ADR-0001)." },
          ],
          lesson: "Turn a plan into decisions you can name and point at.",
        },
        {
          id: "ch-competitors", label: "Similar apps", title: "Similar apps, and what's still different",
          date: "2026-12-27", project: "ChAIron",
          notes: `A research agent mapped similar apps (\`docs/research/competitive-landscape.md\`).

- Closest: Securo, Sure (~19.8k stars), shmoney, ai-finance-coach, Maali, plus Claude Personal Finance (cloud, Plaid)
- Local AI chat, charts in chat and in-app model download **already exist**. Not unique
- Still different: a subscription audit first (Keep / Review / Cancel), A2UI with verifiable numbers, hardware-aware setup in a Docker web app, the theme
- sAIve: a desktop Electron app, manual entry, tiny in-browser models, pastes a summary into the prompt, no tool calling
- **Decision:** no code copied from sAIve (GPL-3.0) or anyone else. Ideas only, logged in \`docs/ideas-backlog.md\``,
          prompts: [
            { q: "Why copy no code from sAIve?", a: "It's GPL-3.0; copying would bind ChAIron's license. Ideas only, logged in the backlog." },
            { q: "Name two things that still set ChAIron apart.", a: "Subscription audit first (Keep / Review / Cancel), A2UI with verifiable numbers, hardware-aware setup in a Docker web app, the theme." },
          ],
          lesson: "Look for what already exists before calling a feature unique.",
        },
        {
          id: "ch-srs-sdd", label: "SRS vs SDD", title: "Planning documents: SRS, SDD and architecture views",
          date: "2026-12-27", project: "ChAIron", commits: ["db34be9"],
          cornell: {
            rows: [
              { cue: "SRS", notes: `- Software Requirements Specification
- **What** the app must do, from the user's side
- "The system shall…", with IDs like \`FR-ING-06\`` },
              { cue: "SDD", notes: `- Software Design Document
- **How** the app does it: modules, database schema, API, JSON formats
- Describes the finished system, not the work: no milestones or tasks
- A revision history table: every design change gets a row` },
              { cue: "How they relate", notes: `- SRS = the contract, SDD = the blueprint
- Swap SQLite for Postgres and the design changes; the requirement ("no duplicates") stays
- Order: SRS (what) → SDD (how) → ADRs (why this how)` },
              { cue: "Architecture views", notes: `- The 4+1 model: scenarios, logical, process, development, physical
- Plus a data view (ER diagram, table purposes, CSV shapes)` },
              { cue: "What got written", notes: `- Architecture views, tech-stack guide, SRS, SDD, 9 ADRs, ideas backlog, ROADMAP, HANDOFF
- A private GitHub repo with milestones M0–M5 and issues #1–11
- No code yet` },
              { cue: "Philosophies behind it", notes: `- **Separate what from how**: requirements outlive any one design (swap SQLite for Postgres, "no duplicates" stays)
- **Traceability**: requirement IDs (\`FR-ING-06\`) link to design sections and to tests, so every test answers "which promise does this check?"
- **Docs as code**: the SRS, SDD and ADRs live in the repo, are reviewed in PRs and versioned with the code
- The formats come from IEEE standards: IEEE 830 for the SRS (now ISO/IEC/IEEE 29148) and IEEE 1016 for the SDD. The 4+1 views are Philippe Kruchten's (1995)` },
            ],
            summary: "The SRS says what, the SDD says how, ADRs say why this how. Milestones and tasks live elsewhere (ROADMAP and Issues).",
          },
          asked: [
            { q: "What is the difference between an SRS and an SDD?", a: "The SRS is what the app must do (the contract, 'the system shall…'); the SDD is how it does it (the blueprint: modules, schema, API)." },
          ],
          prompts: [
            { q: "What is requirements traceability?", a: "Linking each requirement ID to the design that meets it and the tests that check it." },
            { q: "SRS vs SDD in one line each?", a: "SRS: what the system must do, from the user's side. SDD: how it does it." },
            { q: "What order do SRS, SDD and ADRs go in?", a: "SRS (what) → SDD (how) → ADRs (why this how)." },
            { q: "What are the views in the 4+1 architecture model?", a: "Scenarios, logical, process, development, physical (ChAIron adds a data view)." },
          ],
        },
        {
          id: "ch-adr", label: "What an ADR is", title: "Architecture Decision Records",
          date: "2026-12-27", project: "ChAIron", commits: ["db34be9"],
          notes: `An **ADR** (Architecture Decision Record) is one page per important decision:

- context
- decision
- alternatives
- consequences

Never edit an accepted ADR; write a new one that replaces it. The history of why stays readable.

ChAIron started with 9 (0001 web app + PWA, 0002 SQLite, 0003 FastAPI serves Vite, 0005 tool calls not UI, 0008 review routing, 0009 reduced mode…) and gained ADR-0010 (merchant grouping) on Dec 29.
- Introduced by Michael Nygard ("Documenting Architecture Decisions", 2011). Each ADR has a **status**: proposed → accepted → deprecated or superseded (by ADR-00NN)
- Kept as short Markdown files in the repo (ChAIron: \`docs/adr/\`), next to the code they explain; MADR is a popular template

Philosophies behind it:

- **Append-only history**: like a ledger or a git log, decisions are never edited, only superseded, so you can always see what was believed and when
- **Write down the why**: code shows what was built; only the record shows the alternatives and the reasons, which is what a future reader (or future me) needs before changing it
- **Lightweight over complete**: one page written now beats a perfect document never written`,
          asked: [
            { q: "What is an ADR?", a: "Architecture Decision Record: one page per important decision with context, decision, alternatives and consequences. Never edit an accepted one; supersede it." },
          ],
          prompts: [
            { q: "What statuses can an ADR have?", a: "Proposed, accepted, deprecated, or superseded by a newer ADR." },
            { q: "What four parts does an ADR have?", a: "Context, decision, alternatives, consequences." },
            { q: "You change your mind about an accepted ADR. What do you do?", a: "Write a new ADR that replaces it; don't edit the old one." },
          ],
          lesson: "Record why, not just what, and never rewrite history.",
        },
        {
          id: "ch-roadmap-home", label: "Roadmap as home base", title: "ROADMAP.md as the home base",
          date: "2026-12-29", project: "ChAIron", commits: ["e8d19d5"],
          notes: `Milestones were in \`ROADMAP.md\`, tasks in GitHub Issues, and sub-steps in plan docs. That made it easy to get lost.

**Decision:** \`ROADMAP.md\` is the home base.

- Every issue is a checkbox \`(#N)\` under its milestone
- New work goes in as a sub-item (or a new checkbox and issue)
- A "Now" section at the top: what I'm working on, what's ready for review
- Status: \`[x]\` done, \`[~]\` in progress, \`[ ]\` not started

Reason (my own): when I get lost, one file should show what we're trying to do and where we are.

Earlier rule (Dec 27): milestones in \`ROADMAP.md\`, tasks in Issues; neither goes in the SDD.`,
          asked: [
            { q: "Aren't we tracking on ROADMAP.md?", a: "Yes, for milestones; but tasks were in Issues and sub-steps in plan docs, so it was easy to get lost. Now every issue is a checkbox in ROADMAP.md with a 'Now' section on top." },
          ],
          prompts: [
            { q: "What does ChAIron's ROADMAP.md 'Now' section hold?", a: "What I'm working on and what's ready for review, so I can find my place fast." },
            { q: "Why not put milestones and tasks in the SDD?", a: "The SDD describes the finished system, not the work." },
          ],
          lesson: "When lost, one file should say where you are.",
        },
        {
          id: "ch-agents-parallel", label: "Agents in parallel", title: "Two agents, two branches: #5 and #7 at once",
          date: "2026-12-29", project: "ChAIron", commits: ["da49258", "2435236"],
          notes: `While I worked on #3, two Claude Code agents worked in parallel:

- **Opus** built the synthetic CSV fixtures (#7). Committed on the #3 branch in its own commit (plan: move it to its own branch)
- **Sonnet** scaffolded the frontend shell (#5) in a separate git worktree on \`feature/m0-frontend-shell\`

Both committed, not pushed. The worktree is what let two branches be open at once without stashing.

The fixture agent's 10 unclear spec spots went into SDD §9.1.`,
          prompts: [
            { q: "What made it possible to have the #3 and #5 branches open at the same time?", a: "A git worktree: a second checkout of the same repo on another branch." },
          ],
          lesson: "Parallel agents need separate checkouts and a place to record what they find.",
        },
        {
          id: "ch-last-responsible", label: "Last responsible moment", title: "\"Isn't this ingestion?\": deciding at the last responsible moment",
          date: "2026-12-31", project: "ChAIron", commits: ["3ec1b24"],
          notes: `Question 4 had grown into "rules or a local LLM for merchant names?", with an LM Studio experiment planned before anything else. My observation: **isn't the duplicate check ingestion?**

- Duplicate check = **ingestion (M1)**, \`ingestion/dedup.py\`. Merchant recognition = **categorization (M2)**, \`categorize/merchants.py\`. Different modules, different milestones
- So the experiment **wasn't blocking** M0 or M1. Close the part ingestion needs now (the frozen \`dedup_desc\`), decide the rest in M2, with the eval set and more real data
- New order: close question 4 for ingestion → finish M0 → M1 → M2 (with the experiment and ADR-0011)

**Last responsible moment** (lean software): decide when not deciding would start to cost something, not earlier.

- **Use it when**: the decision can be separated, and later you'll know more (here: labelled data, an eval script, measured speed)
- **Benefits**: decisions made with real evidence; no work spent on an option you'd drop; the schedule isn't blocked
- **Costs**: the "last responsible" moment is easy to miss, so write the deferred decision down with its trigger (it's a checkbox under M2 in the roadmap)
- vs "decide everything up front": fine when choices are tangled together; here a clean module border made them separable

Principles: separation of concerns makes decisions separable · scope by module, not by topic.`,
          asked: [
            { q: "Isn't this ingestion?", a: "The duplicate check is (M1); merchant recognition is categorization (M2). So only the dedup part had to be decided now; the LLM question moved to M2." },
          ],
          prompts: [
            { q: "What is the 'last responsible moment'?", a: "Deciding when not deciding would start to cost something: as late as is safe, so you decide with the most evidence." },
            { q: "Why could merchant recognition wait until M2?", a: "It lives in categorize/, not ingestion/; the duplicate check doesn't depend on it once dedup_desc is frozen and minimal." },
            { q: "What's the risk of deferring, and how is it handled?", a: "Missing the moment; the deferred decision is written down with its trigger (an M2 roadmap checkbox → ADR-0011)." },
          ],
          lesson: "If a clean border separates two decisions, make only the one that's due.",
        },
        {
          id: "ch-q-license", label: "License: AGPL", title: "Which license? AGPL-3.0-or-later (issue #9)",
          date: "2026-12-31", project: "ChAIron", commits: ["b3b9d88"], guess: null,
          notes: `An open question since Dec 27 (SRS OI-4: AGPL-3.0 or MIT). **Decided 2026-12-31: AGPL-3.0-or-later** (branch \`chore/m0-license\`, PR #21).

- What it says: anyone may use, study, modify and share ChAIron. If you distribute a modified version, **or run one as a network service for others**, you must publish your source under the same license
- The "network service" clause is what AGPL adds over GPL: a company can't take ChAIron, host it as a paid service and keep its changes closed
- **MIT**, the alternative: do anything, just keep the notice. Easier for companies to adopt, but changes can go closed
- Done in one commit: \`LICENSE\`, a License section in the README, the SPDX id \`AGPL-3.0-or-later\` in \`pyproject.toml\` and \`package.json\`, OI-4 closed in the SRS
- Related ground rule: **clean-room**. Many similar apps (sAIve and others) are GPL/AGPL, so ChAIron copies no code, only ideas, logged in the ideas backlog

| | MIT (permissive) | GPL (copyleft) | AGPL (network copyleft) |
| --- | --- | --- | --- |
| Use, modify, sell | yes | yes | yes |
| Must share changes when distributing | no | yes | yes |
| Must share changes when hosting as a service | no | no | yes |
| Best for | wide adoption, libraries | apps you want kept open | self-hosted or web apps you want kept open |`,
          asked: [
            { q: "Which license should ChAIron use?", a: "AGPL-3.0-or-later: free to use and change, but modified versions, including ones run as a hosted service, must stay open." },
          ],
          prompts: [
            { q: "What does AGPL add over GPL?", a: "The network clause: running a modified version as a service for others counts as distributing it, so the source must be shared." },
            { q: "Why might someone pick MIT instead?", a: "It's permissive: easiest for companies to adopt, at the cost that changes can stay closed." },
            { q: "What does 'or-later' in AGPL-3.0-or-later mean?", a: "Users may also follow any later version of the AGPL the FSF publishes." },
          ],
          lesson: "For a self-hosted app, the network clause is what keeps it open.",
        },
      ],
    },

    // ── Side quests (entries directly) ─────────────────────────────────────
    {
      cluster: "side",
      entries: [
        {
          id: "ch-frontend-shell", label: "Frontend app shell", title: "The frontend app shell (#5)",
          date: "2026-12-29", project: "ChAIron", commits: ["2435236"],
          notes: `Scaffolded by a Claude Code agent (Sonnet) on \`feature/m0-frontend-shell\`, in its own worktree:

- 5 routes and a drawer
- theme colors and **plain mode**
- a health badge that calls \`/api/health\`
- 8 tests

The badge shows "degraded" until the database is wired up (#3 step 6), because the health check still says \`db: not_configured\`. Still needs a look in the browser and a PR.`,
          prompts: [
            { q: "Why does the frontend health badge say 'degraded' for now?", a: "The backend health check reports the database as not configured until issue #3 step 6." },
          ],
        },
      ],
    },

    // ── Open questions (entries directly) ──────────────────────────────────
    {
      cluster: "open",
      entries: [
        { id: "ch-q-fitid", label: "Stable Chase FITID?", title: "Does Chase keep the same FITID when you download the same transactions again? (Only matters after v1, now that QFX is optional)", date: "2026-12-27", project: "ChAIron", guess: null, from: "chairon journal.md, What QFX is" },
        { id: "ch-q-chase-check", label: "Check my own export", title: "Does a second export of my own (never shared) confirm what the first showed: a 12-month default for checking, 25 months for savings, no range picker, no row cap? (Savings header: confirmed same as checking, 2026-12-31)", date: "2026-12-27", project: "ChAIron", guess: null, from: "chairon journal.md, Chase export formats and limits" },
        { id: "ch-q-cloud-backlog", label: "Cloud hosting idea?", title: "Should cloud hosting (my own copy, or a hosted service) go in the ideas backlog?", date: "2026-12-29", project: "ChAIron", guess: null, from: "chairon journal.md, Hosting, phone access, AWS" },
        { id: "ch-q-harness", label: "Why a harness?", title: "What is an agent harness, and why does an agent need one?", date: "2026-12-31", project: "ChAIron", guess: null, from: "chairon journal_2.md, December 31st (Agents)" },
        { id: "ch-q-agents-talk", label: "How agents talk", title: "How do agents (and subagents) talk to one another?", date: "2026-12-31", project: "ChAIron", guess: null, from: "chairon journal_2.md, December 31st (Agents)" },
        { id: "ch-q-context-fill", label: "What fills context", title: "What is an agent's context, and what decides what fills it?", date: "2026-12-31", project: "ChAIron", guess: null, from: "chairon journal_2.md, December 31st (Agents)" },
        { id: "ch-q-partial-index", label: "Partial unique index", title: "How do I write the partial unique index that stops two top-level categories sharing a name (as its own migration)?", date: "2026-12-31", project: "ChAIron", guess: null, from: "chairon journal.md, Seeding the default categories (#4)" },
        { id: "ch-q-pending-text", label: "Pending text changes?", title: "Does Chase rewrite a pending row's description (the POS DEBIT form) once it posts? Re-download the same dates a few days later and compare (locally)", date: "2026-12-31", project: "ChAIron", guess: null, from: "SDD v0.5 §4.2; chairon journal.md, Session summary 2026-12-31" },
        { id: "ch-q-merchant-llm", label: "Rules or LLM for merchants?", title: "Rules-first or LLM-first merchant recognition? (LM Studio experiment on ~100 real descriptions in M2, then ADR-0011)", date: "2026-12-31", project: "ChAIron", guess: null, from: "SDD v0.5 §2.3; session handoff 2026-12-31 §6" },
        { id: "ch-q-docker-scope", label: "How much Docker in M0?", title: "Keep Docker (#6) minimal in M0, one Dockerfile + compose to prove the packaging, or move it to M5?", date: "2026-12-31", project: "ChAIron", guess: null, from: "session handoff 2026-12-31 §9.5" },
        { id: "ch-q-httpx2", label: "When to move to httpx2", title: "When should the backend switch from httpx to httpx2? (revisit when adding the LLM libraries)", date: "2026-12-28", project: "ChAIron", guess: null, from: "chairon journal.md, Section 6" },
      ],
    },
    // ── Dec 31 evening sync: the ingestion research (⭐), SDD v0.6–0.6.3, money.py (#26), fixtures (#22) ──
    {
      cluster: "money", topic: "money-enrich",
      entries: [
        {
          id: "ch-research-findings", label: "⭐ Research findings", title: "⭐ Ingestion and enrichment research: what it found, and what each finding changes",
          date: "2026-12-31", project: "ChAIron", commits: ["8e8381a", "48545a5"],
          notes: `**High importance: core learning material.** Source: \`research_notes/ingestion-and-enrichment-research.md\`. Tags: [doc] official docs or source · [paper] arXiv · [vendor] the company's own claim · [unverified]. The report's sources weren't independently verified; the M1 parts were adopted into SDD v0.6 the same day.

**Is our design normal?** Yes. Actual Budget, Firefly III, hledger and beancount all do: per-bank mapping → internal record → dedup → rules → smart layer → review [doc]. Vendors (Plaid, MX, Tink) do better with data I can't get: card-network merchant IDs, MCC codes (the Chase CSV has none), millions of users. The weak piece is **Tier 0** (regex producing the merchant key): nobody at scale does that. So the architecture stands; only merchant recognition is redesigned.

| Finding | Milestone | Change |
| --- | --- | --- |
| F1 The design is standard, except Tier 0 | M2 | none for M1 |
| F2 Bank profiles as data + one generic CSV engine | M1 | SDD §2.2 |
| F3 Keep the file sha256 and each row's original cells | M1 | §4.1, §2.2 |
| F4 Pending → posted is its own reviewable step | M1 | §4.2 |
| F5 Merchant recognition = find candidates, then pick | M2 | §2.3, §5.1 |
| F6 Offline brand lists (OSM, Wikidata), optional | M2 | none unless adopted |
| F7 Evaluate on my own labels before choosing | M2 | §9.3, ADR-0011 |

**Unchanged:** frozen dedup key (the report calls content key + counter stricter than any tool it looked at: it never silently merges), integer cents, preview → atomic commit → rollback, \`Type\`-first row kinds, \`TRANSACTION#\` transfer pairing, CSV-only v1, deterministic money. The LLM only proposes a profile and chooses among candidates.

**Caveats:** the 96.6% F1 (Huang et al. 2026) is a **fine-tuned** 4B model on another company's data [paper]; zero-shot on my data is unknown. Plaid's pending matcher is [unverified] (the page returned 403).

Each finding has its own note: bank profiles, raw rows, pending reconciliation, candidate resolution, the ingestion eval plan, and Plaid's neural models.`,
          asked: [
            { q: "Is our ingestion and enrichment design normal?", a: "Yes: per-bank mapping → internal record → dedup → rules → smart layer → review is what Actual, Firefly III, hledger and beancount do. Only Tier 0 (regex making the merchant key) is unusual, and weak." },
          ],
          prompts: [
            { q: "Which one piece of ChAIron's design did the research say nobody at scale does?", a: "Tier 0: regex producing the merchant key." },
            { q: "Name the three M1 findings.", a: "Bank profiles + one generic CSV engine; keep the file hash and original cells; pending → posted as its own reviewable step." },
            { q: "Why doesn't the 96.6% F1 paper tell you how ChAIron will do?", a: "It's a fine-tuned 4B model on another company's data; ChAIron uses a general model zero-shot on my data." },
            { q: "What do vendors like Plaid have that a Chase CSV doesn't?", a: "Card-network merchant IDs, MCC codes and millions of users' data." },
          ],
          lesson: "The architecture was standard; fix the one weak ingredient, not the recipe.",
        },
        {
          id: "ch-merchant-candidates", label: "Find candidates, then pick", title: "Merchant recognition: find candidates, then pick (M2, finding F5)",
          date: "2026-12-31", project: "ChAIron", commits: ["48545a5"],
          notes: `**Problem:** regex cleanup has to produce the exact merchant key, and on real data it over-splits (297 keys for about 230 merchants).

**Solution:** shortlist known merchants, then choose one or say "new". ELI5: a police lineup vs a sketch artist. Pointing at one of five known faces is easier and safer than drawing a face from memory.

1. Alias cache, keyed on lightly cleaned raw text
2. My rules
3. Light, high-precision cleanup + **RapidFuzz top-k** candidates. Embeddings only if the eval shows a gain (one paper says generic embeddings handle transaction text poorly)
4. The LLM picks a candidate or "new": JSON schema + **grounding check** (the name's words must appear in the raw text; Ramp's pattern [vendor]). Reduced mode: a high fuzzy threshold, else review
5. Category: rule > merchant's last category > classifier > LLM > review
6. Route by **evidence** (which step decided), not the LLM's self-reported confidence
7. Show a "new merchants this import" list
8. Every confirmation feeds an alias, a label and a few-shot example

**Best no-LLM fallback:** a tiny TF-IDF + linear classifier trained on 50+ of my own labels (the smart_importer approach), so **reduced mode gets better over time**. ELI5: a new cashier learning how you like things sorted.

Offline brand lists (OSM name-suggestion-index, BSD-3; Wikidata, CC0) can suggest display names and parent companies, but likely miss online and subscription merchants [unverified].

SDD change: §2.3 Tier 0 → "resolve", Tier 1.5 → "retrieve candidates"; §5.1 takes \`candidates[]\` in and returns a choice.

Principles: cache the expensive step · constrain the model's choices · evidence over self-confidence · human in the loop.`,
          prompts: [
            { q: "Why is picking from candidates safer than generating a merchant name?", a: "The model can only choose a known merchant or say 'new', so it can't invent names; a lineup, not a sketch." },
            { q: "What is the grounding check?", a: "The chosen name's words must appear in the raw description text." },
            { q: "How should review routing decide, if not by the LLM's confidence?", a: "By evidence: which step decided (alias, rule, fuzzy, LLM)." },
            { q: "What makes reduced mode improve over time?", a: "A small TF-IDF + linear classifier trained on my own corrections (after ~50 labels)." },
          ],
        },
        {
          id: "ch-plaid-neural", label: "Plaid's neural models", title: "What \"Plaid switched to neural models\" means, and how ChAIron differs",
          date: "2026-12-31", project: "ChAIron", commits: ["8e8381a"],
          notes: `Source: Plaid's own blog [vendor], so these are their claims.

- Before 2017: keyword rules, like our regex Tier 0. Dropped because of ambiguity and format drift across about 9,600 banks
- After: neural models trained on their own data
  - **Embeddings**: a description becomes a vector, so similar transactions sit close together even when the text differs
  - **Sequence models**: read the text token by token and predict merchant and category
  - Now a **transaction foundation model**, trained with contrastive learning ("same merchant" / "not the same" pairs), with other tasks on top
- ELI5: a neural model **learns from examples** instead of following rules you wrote

| | Plaid | ChAIron M2 |
| --- | --- | --- |
| Model | Specialized, trained by them | General LLM used as-is (zero-shot) |
| Training data | Millions of users' transactions | None |
| Runs on | Their cloud | My laptop |
| Inputs | Text plus MCC, network IDs, location | CSV text, amount, \`Type\` |
| How it decides | Predicts directly | Picks among supplied candidates, checked by rules |

- Same idea: rules don't scale; models that understand text do
- Different: theirs is an expert trained for the job; ours is a generalist steered by candidates, a schema and checks, which is why we need guardrails (cache, candidates, grounding check, review)
- Closest to Plaid inside ChAIron: the TF-IDF classifier trained on my corrections; aliases and few-shot examples as lightweight learning. Fine-tuning sits in between but needs many labels: out of scope

**Principle: use the cheapest approach the data supports.** Huge data justifies big specialized models; one person's ~1,600 descriptions call for a general LLM + caching + a tiny classifier.`,
          asked: [
            { q: "What does \"Plaid switched to neural models\" mean? Is it like our approach?", a: "They replaced keyword rules with models trained on millions of transactions (embeddings, sequence models, now a transaction foundation model). Same idea as ours (rules don't scale), but theirs is a trained specialist; ours is a general LLM steered by candidates and checks." },
          ],
          prompts: [
            { q: "What is an embedding, in one line?", a: "Text turned into a vector, so similar transactions sit close together even when the words differ." },
            { q: "What is contrastive learning?", a: "Training on 'same' and 'not the same' pairs so the model learns what makes two things match." },
            { q: "Why doesn't ChAIron train its own model like Plaid?", a: "One person's ~1,600 descriptions can't justify it: use the cheapest approach the data supports." },
          ],
        },
        {
          id: "ch-enrich-vs-ingest", label: "Enrichment vs ingestion", title: "What data enrichment is, and why ingestion doesn't do it",
          date: "2026-12-31", project: "ChAIron", commits: ["9be2ba4"],
          notes: `**Enrichment** = adding information the bank didn't give you, by interpreting, looking up or guessing: merchant "Starbucks", category Coffee, parent company, logo, "recurring subscription". Plaid sells it as "Enrich".

- **Ingestion (M1)** = get the bank's facts in exactly right, exactly once: read, convert, validate, dedup. Certain answers
- **Enrichment (M2 categorization, M3 recurring)** = interpretations: best guesses that can improve and be corrected
- **Grey area kept in M1:** \`row_kind\` from \`Type\`, \`is_pending\`, transfer pairing. They're mechanical, from clear bank signals, so they stay in ingestion, logged and reversible

In M1 the description is stored untouched; the only transformation is \`dedup_desc\` inside the dedup hash:

<<diagram:desc-text-m1>>

Principle: **separate facts from interpretations.** Facts don't change once correct; interpretations can be re-run, which is why we keep the raw rows.`,
          asked: [
            { q: "What is data enrichment, and do we do it during ingestion?", a: "Adding what the bank didn't give (merchant, category, parent company, recurring). No: that's M2/M3. Ingestion keeps the bank's facts exact; only mechanical derivations like row kind and pending stay in M1." },
          ],
          prompts: [
            { q: "Give three examples of enrichment.", a: "Clean merchant name, category, parent company (also logo, 'recurring')." },
            { q: "Why do row_kind and is_pending stay in M1 if they're derived?", a: "They're mechanical, from clear bank signals (the Type column, a blank balance), logged and reversible." },
            { q: "What's the only change made to the description text in M1?", a: "dedup_desc (collapse spaces + uppercase), used only inside the dedup hash; the stored text is untouched." },
          ],
          lesson: "Facts in M1, interpretations later; keep the raw data so interpretations can be re-run.",
        },
      ],
    },
    {
      cluster: "money", topic: "money-import",
      entries: [
        {
          id: "ch-raw-rows", label: "Keep the raw rows", title: "Keep the file hash and each row's original cells (finding F3)",
          date: "2026-12-31", project: "ChAIron", commits: ["48545a5"],
          notes: `**Problem:** if parsing has a bug or the rules improve, I'd need to download the file again, and Chase checking history only goes back about a year by default.

**Solution:** keep each file's sha256 and each row's original cells, so data can be re-derived later.

- ELI5: keeping photo negatives. If a print comes out wrong, make a new one from the negative; no need to retake the photo
- The sha256 rejects a second upload of the exact same file instantly (\`import_batches.file_sha256\` already exists)
- The original cells let a fixed profile or a new merchant-recognition version recompute values
- Planned M1 migration: \`transactions.raw_cells_json\`

Principle: keep the raw data; derived values can be recomputed.`,
          prompts: [
            { q: "Why keep each row's original cells?", a: "A fixed profile or better merchant recognition can re-derive data without a new download (Chase keeps only ~12 months of checking)." },
            { q: "What does the file's sha256 give you?", a: "An exact re-upload is rejected instantly." },
          ],
        },
        {
          id: "ch-pending-reconcile", label: "Pending → posted", title: "Pending → posted reconciliation: replace, ask, or expire (finding F4, SDD v0.6 §4.2)",
          date: "2026-12-31", project: "ChAIron", commits: ["48545a5"],
          notes: `Replaces the simpler rule in "Pending rows" (same account + amount within 5 days replaces it).

**Problem:** a pending purchase can come back with different text or a different amount, and get counted twice. Posting removes the pending row and adds a new one; name and amount can change (tips, holds); some pending rows just vanish (Plaid [doc]).

ELI5: a restaurant bill. The card first shows the pre-tip amount; later the final amount. It's one dinner, so swap the slip, and ask if you're not sure which slip it was.

Procedure (modeled on Actual Budget's source):

1. A profile hook detects pending rows (Chase: blank \`Balance\` on the newest day)
2. Candidates: same account, within 7 days, equal amount (card rows: up to +25% / +$20 for tips)
3. Exactly one candidate with an equal amount → replace automatically (\`replaced_by_id\`), keeping the old row for audit
4. Several candidates or a changed amount → review
5. No match after 10 days → expired

- A separate step after dedup: it never touches the frozen \`dedup_key\`
- Also warn on "overlap with 0 duplicates", a sign the bank changed its text
- The thresholds are borrowed or guessed: confirm with a repeat download

Principles: separation of concerns · reversible actions · ask when ambiguous.`,
          prompts: [
            { q: "Why is pending → posted a separate step from dedup?", a: "The posted row can have different text and amount, so its dedup_key differs; matching it is a judgment, kept apart from the frozen key." },
            { q: "When does a pending row get replaced automatically?", a: "Exactly one candidate (same account, ≤ 7 days) with an equal amount." },
            { q: "What happens to a pending row nobody matches?", a: "After 10 days it's marked expired." },
            { q: "What does 'overlap with 0 duplicates' warn about?", a: "Two files cover the same dates but nothing matched: the bank probably changed its text." },
          ],
        },
        {
          id: "ch-transfers-mark-pair", label: "Mark now, pair later", title: "Transfers: mark now, pair later (SDD v0.6.2)",
          date: "2026-12-31", project: "ChAIron", commits: ["48545a5"],
          notes: `Accounts are imported independently, so a transfer mustn't need its other half to be recognized.

1. **At import, from the row itself:** a row whose profile maps its bank type to \`transfer\` (Chase \`ACCT_XFER\`) gets \`is_transfer = 1\`, \`transfer_pair_id = NULL\` ("other side not in ChAIron"). Excluded from spending and income right away
2. **Pair whenever the other account is imported**, in that batch's preview, against rows already stored: shared \`TRANSACTION#\` first (case-insensitive), then opposite amount within ±3 days. Pairing only adds links, is logged, and is undone by rolling back its batch. Totals don't move: both sides were already excluded
3. **Ambiguous amount-only matches** (more than one candidate) go to review
4. **No structured type** (future banks): text patterns or the LLM's \`is_transfer_guess\` propose; always reviewed
5. **Preview prompt:** a transfer to an account ending not yet in ChAIron shows "Add that account?"

**Real-data check** (counts only): every \`ACCT_XFER\` row was an own-account transfer; every row had a unique \`TRANSACTION#\` in mixed case. 154/154 paired by reference; the amount ±3 days fallback also found 154, but **29 rows had more than one candidate**, so the reference must come first.

Principles: decide from the row's own facts · links are additive and reversible · ask when ambiguous.`,
          prompts: [
            { q: "Why mark a transfer at import instead of waiting for its pair?", a: "Accounts are imported separately; the row's own Type already says it's a transfer, so it's excluded from totals immediately." },
            { q: "Why must the shared TRANSACTION# come before amount matching?", a: "Amount ±3 days found the pairs too, but 29 rows had several candidates; the reference is unambiguous." },
            { q: "Does pairing change any totals?", a: "No: both sides were already excluded; pairing only adds links." },
          ],
        },
      ],
    },
    {
      cluster: "money", topic: "money-spec",
      entries: [
        {
          id: "ch-fixture-rebuild", label: "Fixture rebuild (#22)", title: "Fixture rebuild (#22): the decisions it forced (SDD v0.6.3)",
          date: "2026-12-31", project: "ChAIron", commits: ["85c2668", "48545a5"],
          notes: `Regenerating \`expected_answers.json\` under the v0.5 rules raised five more questions. Decided 2026-12-31:

| Question | Decision | SDD |
| --- | --- | --- |
| Variable bills vs price creep | > 10% spread → **variable**; alert only at ~30% above the 3-month average | §2.4 |
| Anomaly with a $0 baseline | Flag at ≥ $50 | §5.2 |
| When is a subscription "ended"? | More than 7 days past \`next_expected_date\` | §2.4 |
| Fee reversals | Net inside Fees & Charges, never income | §4.4 rule 9 |
| Merchant totals | Net of refunds, **before** reimbursements | §4.4 rule 10 |

- Rule 10's reason: a roommate paying back half the rent reduces my **Housing** spending, but I still paid the landlord the full rent, so the merchant total stays gross
- New edge fixtures 35–42 (made-up names): pending \`POS DEBIT\` rows and their later posted form, both Zelle reference styles, transfers sharing \`TRANSACTION#\` on both sides, a "REFUND" charge vs a real refund, a monthly-changing receipt ID, a glued auth code
- The near-cap files were renamed \`large_*\`: no row cap was observed

Principle: the answer key is the spec written as numbers; every rule it needs must be written down first.`,
          prompts: [
            { q: "When is a recurring bill 'variable', and how does it alert?", a: "Amounts spread more than 10%; it alerts only at ~30% above its 3-month average, never charge to charge." },
            { q: "Why are merchant totals counted before reimbursements?", a: "I still paid that merchant in full; reimbursements reduce category spending, not what the merchant got." },
            { q: "When is a subscription reported as ended?", a: "More than 7 days past next_expected_date with no new charge." },
          ],
        },
      ],
    },
    {
      cluster: "llm", topic: "llm-eval",
      entries: [
        {
          id: "ch-eval-ingest", label: "Eval plan (adopted)", title: "How to evaluate merchant recognition before choosing (finding F7, SDD §9.3)",
          date: "2026-12-31", project: "ChAIron", commits: ["48545a5"],
          notes: `**Problem:** vendor accuracy numbers don't transfer (94% for one customer, 86% for another [vendor]).

**Solution:** measure on my own labelled data before choosing a design. ELI5: a driving test on a route you never practised; passing on the practice route proves little.

- Label about 300–500 unique real descriptions (locally, never committed)
- Score **merges** (precision, the worse error) and **splits** (recall) separately
- Category accuracy plus **dollar-weighted** accuracy
- Review rate vs precision curve; LLM calls and time on my laptop
- Split by merchant and by newest months; never use test items as aliases or few-shot examples
- Score twice: an empty alias table (day 1) and a trained one (steady state)
- Baseline first, then record results in ADR-0011

Adopted as SDD §9.3 (v0.6); §9.2's split advice stays a suggestion.

Philosophies behind it:

- **Evidence before decisions**: choose the merchant-recognition design by measuring it, not by vendor claims or intuition
- **Test on your own distribution**: accuracy depends on the data; only my descriptions tell me how it will do on my data
- **Asymmetric errors**: a wrong merge corrupts totals silently, a split only looks untidy, so the two are scored separately and merges matter more`,
          prompts: [
            { q: "Why are merges and splits scored separately?", a: "The errors aren't equal: a merge silently corrupts totals, a split only looks untidy." },
            { q: "Why score merges and splits separately?", a: "A merge (two merchants made one) corrupts totals silently and is the worse error; a split is only untidy." },
            { q: "Why score with an empty alias table as well as a trained one?", a: "Day 1 and steady state behave very differently; both matter." },
            { q: "Why can't you use a vendor's accuracy number?", a: "It doesn't transfer: the same vendor reports 94% for one customer and 86% for another." },
          ],
        },
      ],
    },
    {
      cluster: "sysdesign", topic: "sd-code",
      entries: [
        {
          id: "ch-sd-declarative", label: "Config as data", title: "Data-driven (declarative) configuration: mechanism vs policy, the universal remote",
          date: "2026-12-31", project: "ChAIron", commits: ["9be2ba4"],
          notes: `**What it is:** describe **what** something looks like in data, and let one generic engine decide **how** to handle it. Also called separating **mechanism** (the engine: how to read any CSV) from **policy** (the profile: what Chase's CSV looks like), or the interpreter approach. ELI5: a universal TV remote plus a code sheet per brand.

**ChAIron's three pieces (M1):**

- \`profiles/chase_csv.toml\` = the code sheet (data): header, column map, date format \`%m/%d/%Y\`, sign rule, \`Type\` → row kind, hook names
- \`profile.py\` = reads and checks it
- \`csv_engine.py\` = the remote: any CSV + a profile → \`RawTxn\` rows

**Examples elsewhere:** hledger \`.rules\` files, Firefly III import configs, GnuCash presets, GitHub Actions YAML, nginx config.

**When to use it vs the alternative (one code adapter per bank):**

| | Profile + engine | Code adapter per bank |
| --- | --- | --- |
| New bank | Fill a form / write a file | Write and test new Python |
| Special cases | Named hooks | Anywhere in the adapter |
| Risk | Engine must cover enough cases | Each adapter has its own bugs |
| Fits | Many similar layouts (CSV) | Truly different formats (OFX, PDF: the \`SourceAdapter\` protocol stays for these) |

**Benefits:** open/closed principle (the engine is closed to change, open to extension); one tested engine; a header fingerprint makes a changed layout fail visibly instead of misparsing.
**Costs:** a config language to design and validate; logic creeps into config if you're not strict (so logic lives in hooks, never in the TOML).

An unknown layout → a mapping form; the LLM may pre-fill it once, but deterministic gates must prove it (rows parse, dates plausible, the balance reconciles) and the user confirms. **The LLM never parses rows.**
Philosophies behind it:

- **Separate policy from mechanism**: an operating systems idea (Hydra, 1975) made famous by the Unix philosophy: the mechanism should work for any policy
- **Rule of Representation** (Eric Raymond, The Art of Unix Programming): "fold knowledge into data so program logic can be stupid and robust"
- **Principle of least power** (Tim Berners-Lee): use the least powerful language that does the job. TOML can't run code, so a profile can't do anything surprising`,
          asked: [
            { q: "What is the \"universal remote + code sheet\" practice called?", a: "Data-driven (declarative) configuration: mechanism (engine) separated from policy (profile); the open/closed principle. Examples: hledger rules files, Firefly III configs, GitHub Actions YAML." },
          ],
          prompts: [
            { q: "What does Raymond's Rule of Representation say?", a: "Fold knowledge into data so program logic can be stupid and robust." },
            { q: "In ChAIron's M1, which file is the 'remote' and which is the 'code sheet'?", a: "csv_engine.py is the remote; profiles/chase_csv.toml is the code sheet (profile.py reads and checks it)." },
            { q: "What's the difference between mechanism and policy?", a: "Mechanism is how to do it generically (read any CSV); policy is the specific facts (what Chase's CSV looks like)." },
            { q: "Why does a header fingerprint matter?", a: "A renamed or added column changes it, so the user sees 'unknown layout' instead of silently misparsed data." },
            { q: "Why does the SourceAdapter protocol survive?", a: "For non-tabular formats (OFX/QFX, PDF) post-v1, which a CSV profile can't describe." },
          ],
          lesson: "Adding a bank should mean filling a form, not writing code.",
        },
        {
          id: "ch-sd-hooks", label: "Hooks", title: "Hooks: named places to plug custom behaviour into generic code",
          date: "2026-12-31", project: "ChAIron", commits: ["9be2ba4"],
          notes: `**What it is:** a named spot where generic code lets you plug in custom behaviour. ELI5: a coat hook on a wall; the wall (engine) is the same for everyone, you hang your own coat (Chase's pending logic).

**Examples:** git hooks (\`pre-commit\`), pytest hooks (\`conftest.py\`), WordPress actions and filters, Claude Code hooks. (React "hooks" use the word differently.)

**In ChAIron:** \`ingestion/hooks/chase.py\` holds \`detect_pending\` (blank balance on the newest day) and \`extract_transaction_ref\` (\`TRANSACTION#\` for transfer pairing). They run **after** all rows are read, because they need the whole file. The profile only **names** them; the engine looks them up in a \`HOOKS\` table.

**When to use it:** a generic engine with a few bank-specific exceptions. **Alternative:** subclass the engine per bank (template method) or put logic in the config (rejected: config holds facts, not logic).

**Benefits:** bank-specific code stays out of the engine; each hook is unit-tested alone; the profile stays pure data.
**Costs:** indirection (you follow a name to find the code); a registry to keep in sync.
Philosophies behind it:

- **Inversion of control**, or the **Hollywood principle**: "don't call us, we'll call you". The engine decides when; the hook decides what
- **Open/closed principle** (Bertrand Meyer, 1988): the engine is closed to edits but open to extension through hooks
- **Explicit registration**: a \`HOOKS\` table you can read beats magic discovery, because you can find every hook by looking in one place`,
          asked: [
            { q: "What is the hooks/ folder, and why is it called that?", a: "A hook is a named spot where generic code lets you plug in custom behaviour (like git or pytest hooks). One file per bank keeps bank logic out of the engine and tested alone; the TOML only names the hook." },
          ],
          prompts: [
            { q: "What is the Hollywood principle?", a: "'Don't call us, we'll call you': the framework or engine calls your code at the right time (inversion of control)." },
            { q: "Why do Chase's hooks run after all rows are read?", a: "Pending detection needs the whole file (the newest day's blank balances)." },
            { q: "Why isn't hook logic written inside the TOML profile?", a: "Config holds facts, not logic; logic stays in tested Python and the profile only names it." },
          ],
        },
        {
          id: "ch-sd-di", label: "Dependency injection", title: "How the profile reaches csv_engine.py: dependency injection",
          date: "2026-12-31", project: "ChAIron", commits: ["9be2ba4"],
          notes: `\`\`\`
name    = fingerprint.find_profile(header)      # which layout is this?
profile = profile.load(name)                   # TOML → Pydantic Profile (fails clearly on a typo)
rows    = csv_engine.parse(file_bytes, profile)
\`\`\`

- \`profile.load\` reads the TOML with \`tomllib\` (built into Python 3.11+) into a Pydantic \`Profile\`, so a missing field fails before the import starts
- The engine **receives** the profile as an argument instead of finding it itself: **dependency injection**
- Inside the engine: \`money.to_cents()\` once per money cell; the hooks named in the profile run after all rows

**When to use DI:** anything you'll want to test with a fake (a fake profile, a fake LLM provider, a temp database). **Alternative:** the engine imports a global or reads a file path itself: simpler to write, harder to test.
**Benefits:** easy tests, swappable parts, explicit inputs. **Costs:** more arguments to pass around.
- The term "dependency injection" was coined by Martin Fowler (2004). The place where the real parts are wired together is the **composition root**: in ChAIron, \`service.py\` (and FastAPI's \`Depends\` for routes)

Philosophies behind it:

- **Explicit dependencies**: a function's signature tells you everything it needs; nothing is fetched behind your back
- **Dependency inversion**: depend on what something does (a profile, a session), not on where it comes from
- **Testability as a design force**: if it's easy to pass in a fake, the design is loosely coupled`,
          asked: [
            { q: "How does the profile get loaded for csv_engine.py?", a: "service.py asks fingerprint.py which profile matches the header, profile.load() reads the TOML into a Pydantic Profile, and it's passed to csv_engine.parse(file, profile): dependency injection." },
          ],
          prompts: [
            { q: "What is the composition root?", a: "The one place where real dependencies are created and wired together (in ChAIron, service.py and FastAPI's Depends)." },
            { q: "What does dependency injection mean for csv_engine.py?", a: "It receives the profile as an argument instead of loading it itself, so a test can hand it a fake profile." },
            { q: "Why load the TOML into a Pydantic model?", a: "A typo or missing field fails clearly before the import starts." },
          ],
        },
      ],
    },
    {
      cluster: "sysdesign", topic: "sd-data",
      entries: [
        {
          id: "ch-sd-canonical", label: "Canonical data model", title: "RawTxn, the \"standard form\": a canonical data model",
          date: "2026-12-31", project: "ChAIron", commits: ["9be2ba4"],
          notes: `**What it is:** one internal shape that every input is converted into, so everything downstream is written once. Also: internal representation, a contract between steps. ELI5: an airport baggage tag; the system reads only the standard tag, not each airline's labels.

**In ChAIron:** \`RawTxn\` is a Pydantic model with the fields every transaction must have (\`posted_date\`, \`amount_cents: int\`, \`raw_description\`, \`row_kind\`, \`balance_cents\`, \`is_pending\`), with types; anything that doesn't fit is rejected. Every bank's file becomes the same list of \`RawTxn\`, so validate, dedup, pending and transfers never need to know the bank. "Raw" = bank facts only: no merchant, no category.

**Examples elsewhere:** OFX itself (a canonical format between banks and apps), LLVM IR between languages and CPUs, an ETL "staging" schema.

**When to use it:** many sources, many consumers (N × M adapters become N + M). **Alternative:** each step handles each bank's shape: fine for one source, explodes with more.
**Benefits:** steps are bank-agnostic and tested once; validation at the border. **Costs:** the model must be general enough; fields one bank has and others lack need a home (\`source_type\`, the raw cells).
- Named in Enterprise Integration Patterns (Hohpe and Woolf) as the **canonical data model**. Converting each bank's shape at the border is also DDD's **anti-corruption layer**: foreign models are translated before they reach the core

Philosophies behind it:

- **Parse, don't validate** (Alexis King, 2019): turn raw input into a type that can't be invalid, at the border, once; everything after it trusts the type
- **N + M, not N × M**: one shared shape turns many-to-many adapters into one per source and one per consumer
- **Facts before interpretation**: "raw" keeps only what the bank said; meaning (merchant, category) is added later and can be redone`,
          asked: [
            { q: "What is RawTxn, the \"standard form\"?", a: "A Pydantic model with the fields every transaction must have; every bank's file becomes the same list of RawTxn so later steps are written once. Textbook name: canonical data model." },
          ],
          prompts: [
            { q: "What does 'parse, don't validate' mean?", a: "Convert input at the border into a type that can only hold valid data, so later code never re-checks it." },
            { q: "Why does a canonical model turn N × M adapters into N + M?", a: "Each source converts into one shape and each consumer reads one shape, instead of every consumer handling every source." },
            { q: "What does 'Raw' in RawTxn mean?", a: "Bank facts only, not yet enriched: no merchant, no category." },
          ],
        },
      ],
    },
    {
      cluster: "sysdesign", topic: "sd-ai",
      entries: [
        {
          id: "ch-sd-llm-where", label: "Where the LLM is", title: "Where the LLM is (and isn't) in M1 and M2",
          date: "2026-12-31", project: "ChAIron", commits: ["8e8381a", "48545a5"],
          notes: `<<diagram:llm-where-m1>>

- **M1 ingestion:** no LLM in the normal path. Parsing, money, dedup, pending, transfers and checks are plain, deterministic code
- **Optional, later:** an unknown layout → the LLM pre-fills the mapping form (header + a few rows, once) → \`validate.py\` proves it (the balance must reconcile under the chosen sign and order) → I confirm → saved as a profile
- **M2 categorize:** \`llm/\` (LM Studio) is called by \`categorize/\` for **new** descriptions only: it picks a merchant from candidates or "new", then a category; cached as aliases, so each description costs one call

Rejected: the LLM parsing rows. Money and dedup must be deterministic.

Principles: deterministic core, probabilistic edge · the model proposes, code verifies, I confirm · cache the expensive step.
- Also behind it: the **principle of least power** (Tim Berners-Lee): choose the least powerful tool that solves the problem. Parsing a CSV needs code, not a model; understanding messy merchant text is where a model earns its cost`,
          prompts: [
            { q: "How does the principle of least power decide where the LLM goes?", a: "Use the simplest tool that works: code for parsing and money, the model only for fuzzy text no rule handles well." },
            { q: "Where does M1 ingestion use the LLM?", a: "Nowhere in the normal path; only optionally, to pre-fill the mapping form for an unknown layout, which validation must prove." },
            { q: "Why is each description only one LLM call?", a: "The answer is cached as an alias; the next time the description is seen, no call is made." },
          ],
        },
      ],
    },
    // ── Jan 1 sync: worktrees in sync, squash vs merge, commits as save files, Pydantic, SDD v0.7, theme ──
    {
      cluster: "git", topic: "git-worktrees",
      entries: [
        {
          id: "ch-worktree-sync", label: "How they stay in sync", title: "How worktrees stay in sync: one archive, many desks",
          date: "2027-01-01", project: "ChAIron",
          notes: `ELI5: the repo is a library. \`.git\` is the **archive room** (every commit, every branch). A worktree is a **reading desk** with one branch open. \`git worktree add\` adds another desk that reads from the **same** archive.

<<diagram:worktree-desks>>

- **Nothing to sync:** there's only one archive. A commit at any desk goes straight into it, and every desk sees it at once
- **Private to each desk:** uncommitted edits and the staging area. That's the mix-up I hit on 2026-12-31: journal edits made in \`chairon/\` landed on a feature branch
- **GitHub** is a separate archive: still push and fetch, as always
- Purpose: two branches open at once without stashing (the journal on its own desk while code branches change in \`chairon/\`); one desk per agent; running one branch while editing another

Principles: single source of truth (one archive, so nothing to sync) · isolation (uncommitted work is private).`,
          asked: [
            { q: "Explain ELI5 how git worktrees work, the purpose, and how they all stay in sync.", a: "The repo is a library: .git is the archive, each worktree is a reading desk with one branch open. All desks read from the same archive, so a commit at one desk is seen by every desk at once." },
            { q: "How do worktrees stay in sync?", a: "They don't need to: there's only one archive. Commits are shared instantly; only uncommitted edits and staging are private to each desk. GitHub still needs push/fetch." },
          ],
          prompts: [
            { q: "In the library analogy, what are .git and a worktree?", a: ".git is the archive room (every commit and branch); a worktree is a reading desk with one branch open." },
            { q: "What is shared between worktrees, and what is private?", a: "Shared: commits, branches, stashes, tags, remotes. Private: working files, the staging area, uncommitted edits." },
            { q: "Why did my journal edits end up on a feature branch on Dec 31?", a: "I edited in chairon/ (desk 1), and uncommitted work belongs to the desk it was made at, which had a feature branch checked out." },
          ],
          lesson: "One archive, so commits are shared instantly; uncommitted work stays at its desk.",
        },
        {
          id: "ch-worktree-lifecycle", label: "Worktree life cycle", title: "A worktree's life cycle, and the one rule git enforces",
          date: "2027-01-01", project: "ChAIron",
          notes: `<<diagram:worktree-lifecycle>>

| Step | Command | What happens in \`.git\` |
| --- | --- | --- |
| 1. Create | \`git worktree add .worktrees/journal docs/journal\` | A note in \`.git/worktrees/journal/\`, the folder, the branch checked out |
| 2. Work | edit files in the desk | Nothing: edits are private to that desk |
| 3. Commit | \`git add\` + \`git commit\` | A new commit in the **shared** archive; every desk sees it |
| 4. Share | \`git push -u origin docs/journal\` · \`gh pr create --base develop\` | Commits go to GitHub (the only "sync" step) |
| 5. Finish | PR merged on GitHub | \`develop\` has the commits |
| 6. Clean up | \`git worktree remove .worktrees/journal\` · \`git branch -d docs/journal\` | Folder and git's note deleted; the commits are safe in \`develop\` |

- A **long-lived desk** (the journal) skips step 6 and loops: after each PR, \`git fetch\` + \`git merge origin/develop\` inside the desk to pick up others' changes
- **The one rule git enforces:** a branch can be checked out at only one desk. \`git checkout docs/journal\` at desk 1 fails with "already checked out at …", so two desks can't fight over one branch. Fix: work on it at its desk, or make a new branch`,
          prompts: [
            { q: "What is the only step that syncs with GitHub in a worktree's life cycle?", a: "Share: git push (and the PR)." },
            { q: "How does a long-lived desk like the journal differ at the end?", a: "It isn't removed: it merges origin/develop after each PR and loops." },
            { q: "What happens if you check out a branch that's open at another desk?", a: "Git refuses ('already checked out at …')." },
          ],
        },
        {
          id: "ch-worktree-location", label: "Where to keep them", title: "Where to keep worktrees: inside the project, hidden and ignored",
          date: "2027-01-01", project: "ChAIron",
          notes: `\`chairon-journal/\` in the parent folder is clutter. Common practice is to keep worktrees with the project:

- **Option A (recommended):** hidden \`chairon/.worktrees/journal/\`, listed in \`.gitignore\`. Claude Code uses the same pattern for agent worktrees (\`.claude/worktrees/\`)
- **Option B:** a container folder (\`chairon/main/\` + \`chairon/journal/\`). Moves the repo and changes the path Claude Code's memory is tied to

**The catch with A:** a worktree is a **full copy** of the project inside the project. Anything that scans folders must skip \`.worktrees/\`, or it sees everything twice:

| Tool | Where to exclude |
| --- | --- |
| git status | \`.gitignore\` |
| pytest | \`testpaths\` / \`norecursedirs\` |
| Ruff | \`extend-exclude\` |
| Pyright | \`pyrightconfig.json\` \`exclude\` |
| Vite / Vitest | test \`exclude\` |
| docker build | \`.dockerignore\` (when #6 lands) |
| grep -r | \`--exclude-dir=.worktrees\` |

**Moving one:** \`git worktree move ../chairon-journal .worktrees/journal\`, never a Finder drag (if dragged: \`git worktree repair\`).

Principles: colocation (keep worktrees with the project) · explicit ignores (exclude hidden copies on purpose). Not moved yet: waiting on my go-ahead.`,
          asked: [
            { q: "chairon-journal/ in the parent folder is clutter. Should worktrees live inside the project folder from now on?", a: "Yes, common practice: a hidden chairon/.worktrees/journal/, ignored by git. But it's a full copy of the project, so pytest, Ruff, Pyright, Vite, Docker and grep must exclude it." },
          ],
          prompts: [
            { q: "What's the catch with keeping worktrees inside the project?", a: "It's a full copy of the project, so every tool that scans folders must exclude .worktrees/ or see everything twice." },
            { q: "How do you move a worktree safely?", a: "git worktree move (a Finder drag breaks the link; fix with git worktree repair)." },
          ],
        },
      ],
    },
    {
      cluster: "git", topic: "git-flow",
      entries: [
        {
          id: "ch-squash-identity", label: "Squash: new hash", title: "Squash merging: same content, new commit (git checks hashes, not content)",
          date: "2027-01-01", project: "ChAIron",
          notes: `**Squash** combines all of a branch's commits into **one new commit** (S) on the target. The individual commits don't appear in the target's history.

<<diagram:merge-squash-rebase>>

- \`develop\` **has all the changes** (S contains c1 + c2 + c3). What it doesn't have is **the commits themselves**
- Git decides "is this merged?" by **commit identity (hash)**, not content. S has a new hash, so git doesn't recognise c1/c2/c3 as merged, even though the files are identical
- Analogy: commits are signed receipts. A merge commit keeps the original receipts; squash makes a photocopy of the combined result. Same content, different receipt
- When it matters: \`git branch -d\` refuses ("not fully merged") → \`-D\` is safe after a squash. **Reusing** the branch → the next PR tries to add c1..c3 again → conflicts

| Branch | Use | Why |
| --- | --- | --- |
| Short-lived feature branch, deleted after the PR | Squash or merge commit | One clean entry on \`develop\`; the branch is thrown away |
| Long-lived branch (\`docs/journal\`) | Merge commit | A squash makes the next PR re-add the same commits |
| \`develop\` → \`main\` | Merge commit | Keeps shared history intact |

I keep using \`gh pr merge <n> --merge\`; squash is optional for feature branches. Local squash: \`git merge --squash feature/x\`, then \`git commit\`.

Principles: readable history · never rewrite shared history · identity vs content.`,
          asked: [
            { q: "What is squash when merging?", a: "All of a branch's commits become one new commit S on the target; the individual commits don't appear in its history." },
            { q: "Squash sums up all commits into S, but c1, c2, c3 are never merged into develop, so git thinks develop doesn't have those changes?", a: "Close: develop has all the changes, but not the commits. Git checks commit hashes, not content, so it thinks the branch isn't merged." },
          ],
          prompts: [
            { q: "After a squash merge, why does git branch -d refuse to delete the branch?", a: "Git checks commit hashes; S is a new commit, so c1..c3 look unmerged even though their changes are in develop. -D is safe." },
            { q: "Why should the long-lived docs/journal branch never be squashed into develop?", a: "Its old commits would look unmerged, so the next PR would try to add them again and cause conflicts." },
            { q: "Which merge style for develop → main?", a: "A merge commit, to keep shared history intact." },
          ],
          lesson: "Same content isn't the same commit: git tracks hashes.",
        },
        {
          id: "ch-commit-often", label: "Commit often", title: "Commit often: commits are save points; \"done\" means opening the PR",
          date: "2027-01-01", project: "ChAIron",
          misstep: { believed: "I should avoid squash and only commit when I'm done with a feature.", actually: "Commit often (save points on the branch); 'done' is when I open the PR. Squash is fine for short-lived branches." },
          notes: `\`\`\`
feature branch:  commit ─ commit ─ commit ─ commit     ← small, often (save points)
                                              │
                                  feature done → open PR
                                              │
develop:          ───────────────────────── S or M     ← one clean entry per feature
\`\`\`

- Committing often doesn't clutter \`develop\`: the commits stay on the branch until the PR, then become one S (squash) or stay grouped under the merge commit M
- Small commits are easy to review, revert and bisect

Principles: atomic commits · commit early, commit often.`,
          asked: [
            { q: "So I should avoid squash, and only commit when I'm done with a feature?", a: "No: don't avoid squash, use it for short-lived branches; and commit often. Commits on a branch are save points; 'done' is when you open the PR." },
          ],
          prompts: [
            { q: "Why doesn't committing often clutter develop?", a: "Commits stay on the branch until the PR, then become one squash commit or sit grouped under a merge commit." },
          ],
        },
      ],
    },
    {
      cluster: "git", topic: "git-internals",
      entries: [
        {
          id: "ch-commit-save-files", label: "Commits as save files", title: "Commits as save files: full snapshots that share unchanged files",
          date: "2027-01-01", project: "ChAIron",
          notes: `My analogy, checked with Claude Code:

\`\`\`
Save File A (commit)            Save File B (commit)
┌────────────────────┐          ┌────────────────────┐
│ parent: (earlier)  │ ◄─────── │ parent: A          │
│ 50 files           │          │ 50 files           │
│                    │          │  2 NEW contents ───┼──► stored once, new
│                    │          │ 48 unchanged ──────┼──► point to A's stored contents
└────────────────────┘          └────────────────────┘
\`\`\`

1. Before editing: the staging area mirrors the last commit (A)
2. \`git add\`: swaps the edited files into the draft of B (the other 48 are already there)
3. \`git commit\`: freezes the whole draft as B, links it to parent A, moves the branch label to B

- Every commit is a **complete snapshot**: reload A or B any time, fully playable
- Unchanged files aren't copied: git stores each file content once, by its hash, and the new snapshot points to it
- Nuance: git stores **whole files** (by content hash), not line-by-line diffs; packfiles compress similar files later

Principle: content-addressed storage (identical data stored once). See "What git stores: blobs, trees and commits".`,
          prompts: [
            { q: "What's in the staging area before you edit anything?", a: "A mirror of the last commit; git add swaps your edited files into that draft." },
            { q: "If every commit is a full snapshot, why doesn't the repo balloon?", a: "Unchanged files point to the same stored content (by hash); only new contents are stored." },
            { q: "Does git store diffs?", a: "No: whole file contents by hash; packfiles compress similar ones later." },
          ],
        },
      ],
    },
    {
      cluster: "python", topic: "py-config",
      entries: [
        {
          id: "ch-pydantic-fail-fast", label: "Pydantic: fail fast", title: "What Pydantic is for: type hints that are enforced, at the border",
          date: "2026-12-31", project: "ChAIron",
          notes: `My own notes (journal_2), tidied:

- Plain Python **ignores type hints at runtime**: they're labels for the editor and Pyright. \`amount: int\` accepts \`"7.95"\` without complaint
- Pydantic **checks and converts** data against the type hints, so data that doesn't match the shape is rejected when it arrives
- Data from outside can be wrong: HTTP requests, \`.env\` files, CSVs, LLM output. Check it at the **border**, once
- **Fail fast:** pydantic-settings turns \`.env\` values into typed settings, so a bad config fails at **startup**, not in the middle of a request
- In M1: \`RawTxn\` and the profile (\`BankProfile\`) are Pydantic models, so a typo in a TOML profile or a float amount fails before the import starts

Principles: fail fast · single source of truth (one class defines validation, docs and the schema) · never trust LLM output, just like a user's form submission.

How much does Pydantic convert? Checked in the Pydantic docs ("Conversion Table", "Strict Mode"), for \`amount: int\`:

| Input | Default (lax) mode | Strict mode |
| --- | --- | --- |
| \`7\` | \`7\` | \`7\` |
| \`"7"\` | \`7\` (a string holding a whole number is converted) | error |
| \`7.0\` | \`7\` (a zero fractional part is allowed) | error |
| \`7.95\` or \`"7.95"\` | error: "got a number with a fractional part" | error |

- Lax mode is the default, and it's what makes \`.env\` work: every environment value arrives as a string
- Strict mode: \`model_validate(data, strict=True)\`, \`ConfigDict(strict=True)\` for a model, or \`Field(strict=True)\` for one field. Useful where a string sneaking in means a bug upstream`,
          prompts: [
            { q: "In Pydantic's default mode, what happens to '7', 7.0 and 7.95 for an int field?", a: "'7' → 7 and 7.0 → 7 (converted); 7.95 is rejected (fractional part). In strict mode only a real int is accepted." },
            { q: "Does Python enforce type hints when the code runs?", a: "No: they're only labels. Pydantic enforces them." },
            { q: "Why validate a .env file at startup?", a: "A bad config fails immediately instead of mid-request (fail fast)." },
            { q: "Which inputs to ChAIron should be validated at the border?", a: "HTTP requests, .env settings, CSV files and profiles, and LLM output." },
          ],
          lesson: "Check outside data once, at the border, and fail fast.",
        },
        {
          id: "ch-pydantic-howto", label: "Pydantic: how to use it", title: "Pydantic in practice: examples, the main calls, when (not) to use it",
          date: "2027-01-01", project: "ChAIron",
          notes: `Section 16 of the journal, a reference to go with "What Pydantic is for". All examples are made up.

\`\`\`python
from datetime import date
from pydantic import BaseModel, Field, field_validator, model_validator

class Txn(BaseModel):
    posted_on: date
    amount_cents: int
    description: str
    memo: str | None = None

Txn(posted_on="2026-12-03", amount_cents="-4821", description="GROCERY STORE")  # OK: converted
Txn(posted_on="not a date", amount_cents=1, description="x")                   # ValidationError

class CategoryGuess(BaseModel):                  # Tier 2 LLM answer (planned, SDD §5.1)
    category: str = Field(min_length=1)
    confidence: float = Field(ge=0.0, le=1.0)

guess = CategoryGuess.model_validate_json('{"category": "Groceries", "confidence": 0.93}')
schema = CategoryGuess.model_json_schema()       # sent to LM Studio as the structured-output schema

class Transfer(BaseModel):
    from_account: str
    to_account: str
    amount_cents: int

    @field_validator("amount_cents")
    @classmethod
    def positive(cls, v: int) -> int:
        if v <= 0:
            raise ValueError("amount must be positive")
        return v

    @model_validator(mode="after")
    def different_accounts(self):
        if self.from_account == self.to_account:
            raise ValueError("can't transfer to the same account")
        return self
\`\`\`

| Task | Code |
| --- | --- |
| Define a shape | \`class X(BaseModel): field: type\` |
| From a dict / JSON text | \`X.model_validate(d)\` / \`X.model_validate_json(s)\` |
| To a dict / JSON | \`x.model_dump()\` / \`x.model_dump_json()\` |
| JSON Schema | \`X.model_json_schema()\` |
| Reject unknown fields / no conversion / immutable | \`ConfigDict(extra="forbid")\` / \`strict=True\` / \`frozen=True\` |
| Validate without a class | \`TypeAdapter(list[int]).validate_python(x)\` |
| Handle failures | \`except ValidationError as e: e.errors()\` |

| Use it | Don't (use instead) |
| --- | --- |
| HTTP requests and responses (FastAPI) | Trusted internal data → \`@dataclass\` |
| Settings from \`.env\` (pydantic-settings) | Hot loops over many rows → plain functions; measure first |
| JSON and LLM output; agent tool arguments | Database tables → SQLAlchemy models |
| Generating JSON schemas | Simple function arguments → type hints + Pyright |

| Tool | Checks at runtime? | For |
| --- | --- | --- |
| Type hints | No (Pyright checks before running) | Docs, editor help |
| \`@dataclass\` | No | Simple internal holders |
| Pydantic \`BaseModel\` | Yes, plus conversion, JSON and schema | Untrusted data at boundaries |
| SQLAlchemy model | No (database constraints do) | Database tables |

- **Where ChAIron uses it:** \`Settings\` in \`config.py\` (pydantic-settings), \`HealthResponse\` / \`AppInfo\` in \`api/health.py\`, \`DBStatus\`, \`LLMStatus\`, the ingestion \`Profile\` and the \`schemas.py\` models; planned for Tier 2 LLM output (§5.1) and agent tool arguments (§5.2)
- **Pydantic models ≠ SQLAlchemy models:** Pydantic describes data **moving through** the app, SQLAlchemy data **stored** in tables. Kept separate on purpose (SQLModel merges them)
- **Conversion can hide bugs:** \`"1"\` quietly becomes \`1\`. Use \`strict=True\` where exact types matter; money stays integer cents (ADR-0006) whatever Pydantic would accept

Philosophies behind it:

- **Parse, don't validate** (Alexis King): check and convert once at the boundary, then trust the type everywhere after
- **Fail fast**: bad data is rejected the moment it arrives, with a message that names the field
- **Single source of truth**: one class gives validation, documentation and the JSON schema
- **Never trust external input, including the LLM**: a model's JSON is checked like a form a stranger filled in
- **Don't pay for what you don't need**: trusted internal data gets a plain dataclass`,
          asked: [
            { q: "What is Pydantic and why is it important?", a: "A library that turns type hints into runtime checks: it validates and converts data and raises a clear ValidationError. Important because outside data (HTTP, .env, CSV, LLM output) can't be trusted." },
            { q: "Explain Pydantic: examples, how to use, when to use, when not to use", a: "Define a BaseModel; model_validate in, model_dump out, model_json_schema for structured output. Use it at boundaries; not for trusted internal data, hot loops, or database tables." },
          ],
          prompts: [
            { q: "Which Pydantic calls turn JSON text into a model and a model back into JSON?", a: "X.model_validate_json(s) in; x.model_dump_json() out." },
            { q: "How do you get a JSON schema for an LLM's structured output from a Pydantic model?", a: "X.model_json_schema()." },
            { q: "When should you use a dataclass instead of Pydantic?", a: "For trusted internal data, where runtime validation isn't needed." },
            { q: "What's the difference between a Pydantic model and a SQLAlchemy model?", a: "Pydantic describes data moving through the app (validated at boundaries); SQLAlchemy describes data stored in tables." },
            { q: "field_validator vs model_validator?", a: "field_validator checks one field; model_validator(mode='after') checks rules across fields (e.g. the two accounts differ)." },
          ],
          lesson: "Validate at the boundary, then trust the type.",
        },
      ],
    },
    {
      cluster: "money", topic: "money-m1",
      entries: [
        {
          id: "ch-m1-responsibilities", label: "SDD v0.7: responsibilities", title: "SDD v0.7: what each M1 file is for, and what it must not do",
          date: "2027-01-01", project: "ChAIron", commits: ["f2b6c60"],
          notes: `SDD v0.7 gives every M1 file a purpose, what its functions do, and its must-nots. Field lists, types and signatures are left to whoever builds the step (decided 2027-01-01): a first draft with full code signatures was cut back to responsibilities.

**Ground rules for every file:**

- **One job per file.** Parsing never touches the database; matching (dedup, pending, transfers) never parses text; only \`service.py\` writes
- **Functions that need the database are handed a session** (dependency injection), so tests can use a temporary database
- **Collect, don't stop.** Parsing and validation gather every problem, so the preview lists all bad lines at once
- **Money is integer cents** from the moment a row is parsed
- **The raw row is never edited**

| File | Must not |
| --- | --- |
| \`schemas.py\` | contain logic, read files, touch the database, convert money |
| \`profiles/chase_csv.toml\` | contain code |
| \`fingerprint.py\` | guess a profile from a near match |
| \`hooks/\` | touch the database; change amounts, descriptions or raw cells |
| \`csv_engine.py\` | look up the database, skip bad rows silently, rewrite descriptions, use floats |
| \`validate.py\` | block an import (only malformed rows block) |
| \`dedup.py\` | clean up merchant names, use the LLM, change output without a new version |
| \`transfers.py\` | write links, pick between candidates |
| \`pending.py\` | touch dedup keys, delete rows |
| \`service.py\` | contain parsing or matching logic of its own |
| \`inbox.py\` | commit automatically |

**Step 2 (\`schemas.py\`), by purpose only:** \`RawTxn\` = one transaction read and checked but **not yet saved**, a bank-neutral stand-in for a CSV row; \`ParsedFile\` = one file's transactions **and** everything wrong with it; \`ImportPreview\` = the answer to "what will happen if I click Import?", before anything is written.

Mentor questions to answer before coding step 2:

1. What values must one \`RawTxn\` carry so every later step can work without going back to the CSV?
2. Why is \`ParsedFile\` more than a list of \`RawTxn\`s?
3. What does a user need to see to decide "commit" or "cancel"?
4. Which facts belong to a row, and which to the whole file or upload?
<<diagram:core-shell-m1>>

Philosophies behind it:

- **Functional core, imperative shell** (Gary Bernhardt, 2012): parsing and matching take data in and hand results back (matching reads through a session it is given, for lookups), never writing, so they're easy to test; \`service.py\` is the thin shell that writes to the database. M1 follows it loosely, not strictly pure
- **Single responsibility**: each must-not list draws a file's border as clearly as its purpose does
- **Collect, don't stop**: validation that reports every problem at once respects the user's time, instead of fixing one error per upload
- **Design by contract, lightly**: purposes and must-nots are the contract; signatures are left to whoever builds the step`,
          prompts: [
            { q: "What is 'functional core, imperative shell'?", a: "Pure logic (data in, data out) in the core, easy to test; a thin outer layer does the I/O such as database writes." },
            { q: "Why do must-not lists matter as much as purposes?", a: "They draw the file's border: they say which responsibilities belong elsewhere, which keeps files from growing into each other." },
            { q: "Which is the only M1 file allowed to write to the database?", a: "service.py." },
            { q: "What does 'collect, don't stop' mean for parsing?", a: "Record every bad line and keep going, so the preview can list all problems at once." },
            { q: "What must dedup.py never do without a new version?", a: "Change its output (the dedup key is frozen)." },
            { q: "What's the difference between RawTxn and a Transaction row?", a: "RawTxn is read and checked but not saved, thrown away if the preview is cancelled; service.py turns kept ones into Transaction rows at commit." },
          ],
          lesson: "Say what each file is for and what it must never do; leave the fields to the builder.",
        },
        {
          id: "ch-schemas-py", label: "schemas.py", title: "What schemas.py is for and who uses it: the standard forms between ingestion steps",
          date: "2027-01-01", project: "ChAIron", commits: ["83478cd"],
          notes: `ELI5 (SDD v0.8 §2.2, "Step 2 in detail"): a **factory line** for bank statements. Each station does one job (read, check, spot duplicates, spot transfers, save) and passes a **box** to the next. \`schemas.py\` is **the rulebook for what the boxes look like**: it does no work itself. The first station unpacks Chase's CSV into boxes; after that, **no station ever sees CSV text**, so a new bank needs only a new first station.

| Model | What it is | Created by | Used by |
| --- | --- | --- | --- |
| \`RawTxn\` | one transaction, read and checked but **not yet saved**: the bank's facts only (date, cents, description exactly as written, balance, row kind, raw cells) | \`csv_engine.py\` | \`hooks/\` (adds what it detects), \`validate.py\`, \`dedup.py\`, \`pending.py\`, \`transfers.py\`; \`service.py\` turns the kept ones into rows at commit |
| \`ParsedFile\` | one whole file: its sha256, the profile, the rows **and every problem found**, so the preview shows all bad lines at once | \`csv_engine.py\` | \`validate.py\`, \`service.py\` |
| \`ImportPreview\` | the answer to "what happens if I click Import?": new / duplicate / transfer / pending counts, date range, problems, warnings | \`service.py\` | \`api/imports.py\` (returns it as JSON), the Ingestion view |

- Two message types: a \`Problem\` **blocks** the commit (a bad date, the wrong number of columns); a \`PreviewWarning\` doesn't
- **RawTxn vs Transaction:** \`Transaction\` (\`domain/models.py\`) is a permanent database row; \`RawTxn\` is a draft in memory. A cancelled preview leaves no trace in the database
- **Dependency direction:** every ingestion file imports \`schemas.py\`; \`schemas.py\` imports nothing from ingestion

\`\`\`
CSV bytes
  → csv_engine.py ──creates──► ParsedFile (RawTxns + problems)
  → hooks, validate, dedup, pending, transfers   (read and annotate RawTxns)
  → service.py ──creates──► ImportPreview
  → api/imports.py → the Ingestion view
  → user clicks Import → service.py turns RawTxns into Transaction rows
\`\`\`

Two of step 2's open questions were decided while building (SDD v0.8.1):

- **Row kind is stored** (\`transactions.row_kind\`): later SQL needs it (a refund = a positive card row). The **transfer reference is not stored**: the \`chase.transaction_number\` hook reads it again from the description whenever pairing needs it
- **Pydantic, not dataclasses:** the preview goes out as JSON and may be kept until commit, so validation and (de)serialization come free with a dependency FastAPI already brings
- Still open (step 8): where a preview lives between "preview" and "commit"

As built (steps 2–3, PR #35, written by Claude Code with mentoring paused): the migration adds \`raw_cells_json\`, \`row_kind\`, \`pending_status\` and \`replaced_by_id\`, with the CHECKs written by hand because autogenerate can't see them. \`csv_engine.py\` refuses a hook that changes a fact from the file (hooks may only set \`is_pending\` and \`transfer_ref\`), and a file of \`M/D/YY\` dates is reported once as "re-saved by Excel" instead of row by row. 248 tests pass (121 new): every baseline row is checked against the fixture answer key.

Philosophies behind it:

- **Canonical data model**: one bank-neutral shape inside, translation only at the edge (see System design → RawTxn, the "standard form")
- **Contracts before code**: agree on the shape, then build the steps around it
- **Dependencies point inward**: steps depend on the shapes, never on each other's internals
- **No side effects until the user confirms**: everything before commit lives in memory
- **Facts before interpretations**: \`RawTxn\` holds what the bank said; merchants and categories come later`,
          asked: [
            { q: "Tell me what schemas.py is used for, what files are using it. ELI5 and in detail", a: "The standard forms every ingestion step fills in and hands on: RawTxn (one row), ParsedFile (one file plus its problems), ImportPreview (what the user sees before committing). csv_engine and hooks write RawTxns; validate, dedup, pending and transfers read them; service.py builds the preview; api/imports.py returns it." },
          ],
          prompts: [
            { q: "What are schemas.py's three models, in one line each?", a: "RawTxn: one unsaved transaction (bank facts only). ParsedFile: one file's rows and every problem. ImportPreview: what will happen if the user clicks Import." },
            { q: "Why is ParsedFile more than a list of RawTxns?", a: "It also carries the file's hash, its profile and every problem found, so the preview can show all bad lines at once." },
            { q: "What's the difference between RawTxn and Transaction?", a: "RawTxn is a draft in memory, thrown away if the preview is cancelled; Transaction is a permanent database row created at commit." },
            { q: "Problem vs PreviewWarning?", a: "A Problem blocks the commit (bad date, wrong column count); a PreviewWarning doesn't." },
            { q: "Why is the transfer reference not stored as a column?", a: "A hook can read it again from the description whenever pairing needs it; row kind is stored because later SQL needs it." },
          ],
          lesson: "Agree on the boxes first; then every station can be built alone.",
        },
      ],
    },
    {
      cluster: "side",
      entries: [
        {
          id: "ch-obol-ink", label: "Obol & Ink + Charon", title: "The Obol & Ink theme, the underworld scene and the Charon mascot (PR #30)",
          date: "2027-01-01", project: "ChAIron", commits: ["9e4b523"],
          notes: `A design side quest before M1 step 2:

- **Obol & Ink theme:** \`tokens.css\` replaces \`colors.css\`; Fraunces + Inter; \`Panel\` and \`RealmBadge\` components; dashboard, sidebar and health badge restyled
- **Underworld scene:** river fog, specks and a ferry behind the app, with textures made by a script (\`make_scene.py\`)
- **Logo:** the obol struck with Chi (Χ) made of crossed oars (\`ChiOarsMark.tsx\`)
- **Charon, the Ask ChAIron avatar**, versioned like milestones (each frozen in \`frontend/public/mascot/\`; the live one is \`CharonFace.tsx\`):
  - v1 a flat cartoon skull, gold obol in one socket, smug squint
  - v2 theme colours, soul-green rim light, an obol eye with a moving pupil (\`look\` prop)
  - v3 a petasos hat with a Greek key band, monocle chain with a fob
  - v4 the coin fills the narrowed eye; a real monocle on the other
  - v5 a cracked, cut-emerald eye behind the monocle
- Next: a \`mood\` prop, blink and coin-shine animation (honouring reduced motion), empty states

Principle: version visual work like code, so earlier looks can be recovered.`,
        },
      ],
    },
    {
      cluster: "open",
      entries: [
        {
          id: "ch-q-worktree-move", label: "Move the journal desk?", title: "Move chairon-journal/ into chairon/.worktrees/journal (and add .worktrees/ to every tool's excludes)?",
          date: "2027-01-01", project: "ChAIron", guess: null,
          from: "chairon journal.md, 2027-01-01 worktrees entry",
        },
      ],
    },
    // ── Sync 2027-01-02 (journal e31eda4..d1fcc66): M1 steps 4–8a, pending redesign, testing lessons, M3 charts, groups, competitors ──
    {
      cluster: "money", topic: "money-m1",
      entries: [
        {
          id: "ch-ingestion-file-by-file", label: "Ingestion, file by file", title: "The ingestion pipeline, file by file: build order vs run order, and the principles behind each file (SDD v0.9.8)",
          date: "2027-01-02", project: "ChAIron", commits: ["d1fcc66"],
          notes: `SDD v0.9.8 §2.2 is a learning guide to the M1 code as built (steps 1–8a): for every file an ELI5, its functions, a worked example, its principles, its must-nots and its tests. One made-up file (checking 0001 + savings 0002) is followed end to end, and every number in the guide was checked by running the real code.

**Build order ≠ run order.** Step numbers are the order the files were built; at import time they run like this:

\`\`\`
upload bytes
  ▼ csv_engine.parse_csv   (step 3: money.py, profile.py, fingerprint.py, hooks/)
ParsedFile: rows oldest first, is_pending and transfer_ref filled in, every problem listed
  ├─► validate.check_file  (step 4): the whole file → warnings
  ▼ pending.split_pending  (step 6): pending rows → pending_notes, never transactions
  ▼ dedup.split_new_and_duplicates (step 5): duplicates skipped
  ▼ transfers.pair_transfers (step 7): mark transfers, find partners
  ▼ service.py (step 8a): preview → commit (one transaction) → rollback
\`\`\`

- **Pending before dedup:** a pending row must never get a dedup key, or its posted version would look like a duplicate or like a different row
- **Dedup before transfers:** only new rows look for a partner; a duplicate was paired (or not) when it first arrived
- **Validate sees the whole file:** the running balance belongs to the whole file, duplicates included; pending rows are skipped inside because they haven't moved the balance yet

**The files in one line each (the ELI5s):**

| File | Job |
| --- | --- |
| \`core/money.py\` | dollars in text → whole cents, and back for display only |
| \`schemas.py\` | the boxes passed between steps |
| \`profiles/*.toml\` + \`profile.py\` | the recipe card for a bank layout; a broken card is refused at load |
| \`fingerprint.py\` | recognize a file from its header, never from a near match |
| \`hooks/\` | bank quirks as named functions; the raw row is never edited |
| \`csv_engine.py\` | bytes + recipe → checked rows, every problem collected |
| \`validate.py\` | does the running balance add up? |
| \`pending.py\` | set the drafts (pending rows) aside |
| \`dedup.py\` | do we already have this row? |
| \`transfers.py\` | money moving between my own accounts |
| \`service.py\` | the librarian: the only one who shelves anything |
| \`api/imports.py\` | the door (thin: no logic) |
| \`core/security.py\` | the lock on the door: only this computer may use it |

**The principles index** (where each lives): exactness (integer cents) · canonical model · configuration as data · fail fast · **never guess** (no near-match layouts, no column shifting, no pending matching, no picking between transfer candidates) · collect, don't stop · the raw row is sacred · open/closed (new bank = new profile + hooks) · pure core, single writer · warn vs block · no false alarms · frozen contract · defense in depth · mark now, pair later · preview before commit · store inputs, not derived results · atomicity · never lose the user's work · test what users run`,
          asked: [
            { q: "Explain every ingestion file: purpose, what it does, examples and the philosophy behind it", a: "SDD v0.9.8 §2.2 'The ingestion pipeline, file by file': an ELI5, functions, a worked example, principles, must-nots and tests for each file, plus build order vs run order and a principles index." },
          ],
          prompts: [
            { q: "In what order do the ingestion steps run at import time?", a: "csv_engine → validate (whole file) → pending split → dedup → transfers → service (preview, commit, rollback)." },
            { q: "Why must pending rows be split off before dedup?", a: "A pending row must never get a dedup key; otherwise its posted version (different text) would look like a duplicate or a different row." },
            { q: "Why does dedup run before transfer pairing?", a: "Only new rows should look for a partner; a duplicate was already paired (or not) when it first arrived." },
            { q: "Why does validate.py see the whole file, duplicates included?", a: "The running balance is a property of the whole file; only pending rows are skipped, because they haven't moved the balance yet." },
            { q: "Name three places the 'never guess' principle shows up in ingestion.", a: "No near-match layouts (fingerprint), no column shifting (csv_engine), no pending matching (pending), no picking between transfer candidates (transfers)." },
          ],
          lesson: "Build order is how you learn the code; run order is how the data flows.",
        },
        {
          id: "ch-validate-py", label: "validate.py", title: "Step 4: balance continuity, the hand-off between files, and coverage gaps (validate.py)",
          date: "2027-01-01", project: "ChAIron", commits: ["c477e49"],
          notes: `Chase writes a running balance on every posted row, so the file can check itself: previous balance + this row's amount = this row's balance. \`validate.py\` is pure (no database): \`service.py\` hands it the earlier batches' ranges and end-of-day balances.

- \`check_balance\`: continuity **within one file**
- \`check_handoff\`: the file's first day against the end-of-day balance saved from an earlier import
- \`check_coverage\`: gaps between batches (more than 7 days with no coverage)
- \`check_file\`: all three; skips the balance checks when the file already has problems

Settled while building (SDD v0.8.2 §4.5):

- **Pending rows are skipped** by the balance checks: their balance is blank and they haven't moved it yet
- **A day with a break is re-checked as a whole:** rows within one day may be in any order, so checking row by row would raise false breaks. Made-up example: two $4.50 coffees and a $137.25 transfer on one day can appear in any order; only the day's end balance must match
- **Coverage gaps are reported only at the new batch's own edges** ("new edges only"). The first version re-reported old gaps next to every new batch; a test caught it
- A migration adds \`transactions.balance_cents\`; later the service saves each file's end-of-day balances in \`batch_balances\` (stored rows can't rebuild them: duplicates were skipped and same-day order isn't stored)
- **Warn, don't block:** only malformed rows block an import; a break is a warning

Checked: 0 false breaks on every fixture; the one edge file built with a missing row shows exactly one break, as the answer key says.

Philosophies behind it: **no false alarms** (a warning must be worth reading, or people stop reading them) · **pure core** · **evidence in the data** (the bank's own balance is the check).`,
          prompts: [
            { q: "What does a balance-continuity check compare?", a: "Previous balance + this row's amount against this row's balance, as the bank printed it." },
            { q: "Why is a day with a break re-checked as a whole?", a: "Rows within one day can come in any order; checking row by row would raise false breaks, so only the day's end balance must match." },
            { q: "What's the 'new edges only' rule for coverage gaps?", a: "Report a gap only at the new batch's own edges, so old gaps aren't re-reported next to every import." },
            { q: "Why can't the next import's hand-off check use the stored transaction rows?", a: "Duplicates were skipped and same-day order isn't stored, so each file's end-of-day balances are saved at commit (batch_balances)." },
          ],
          lesson: "A warning must be worth reading, or nobody will read the next one.",
        },
        {
          id: "ch-pending-posted", label: "Pending vs posted", title: "Pending vs posted, card tolerance, and the file's clock (Section 17)",
          date: "2027-01-02", project: "ChAIron", commits: ["44aac37"],
          notes: `- **Pending** = the bank saw the swipe but hasn't finalized it. Chase shows it with a blank balance and odd text: \`POS DEBIT  BLUE CUP CAFE ... 0001\`
- **Posted** = finalized: balance filled in, normal text: \`BLUE CUP CAFE OAKLAND CA 11/30\`. Same purchase, different text → a different dedup key → it looks new

The first design (step 6 as first built) matched the two:

- Candidates came only from this file's **new** posted rows, same sign, within 7 days
- **Card tolerance** = how much more a card charge may post for than it showed pending (tips, gas holds): at most +25 % **and** at most +$20, money-out card rows only. Made-up: $40.00 pending → $48.00 posted (+$8, +20 %) fits → review, never automatic; $40.00 → $55.00 (+37.5 %) doesn't; $200 → $230 (+15 % but +$30) doesn't. Only an equal amount was replaced automatically
- **The file's clock:** "10 days" was counted to the newest date **inside the file**, not today. Pending 11/30 and a new file ending 12/15 with no match → expire (a dropped hold); a file ending 12/04 → keep ("no answer yet, ask again next import")
  - Why: the file is the evidence; re-importing an old file next year must not expire things, and tests give the same answer every day

**Why not just use an ID?** Chase's CSV has none: the columns are \`Details, Posting Date, Description, Amount, Type, Balance, Check or Slip #\`. Only transfers carry a \`TRANSACTION#\` in their text. QFX has \`FITID\`, but it wasn't proven stable and QFX seems to leave pending rows out; Plaid has \`pending_transaction_id\` but means sending data to a cloud service (breaks local-first).

That led to the redesign: see "Skip pending, note them".

Principles: **determinism** (same input → same output) · **don't guess when ambiguous** (review, not auto) · **evidence over assumption** (the file's dates, not the wall clock) · **separation of duties** (pure decisions; \`service.py\` writes).`,
          asked: [
            { q: "What are posted rows? What is card tolerance? What does 'the 10-day expiry clock is the file's newest date' mean?", a: "Posted = finalized (balance filled in); card tolerance = how much more a card charge may post than it showed pending (≤ +25 % and ≤ +$20); the clock counts to the newest date in the file, not today, so results don't depend on when you run it." },
            { q: "So what we're struggling with is pending and posted transactions, right?", a: "Yes: the same purchase appears twice with different text, so it gets a different dedup key and looks new." },
            { q: "Why can't we just look at some ID?", a: "Chase's CSV has no transaction ID; only transfers carry a TRANSACTION# in their text. QFX's FITID isn't proven stable and QFX seems to omit pending rows; Plaid's link ID means a cloud service." },
          ],
          prompts: [
            { q: "Why does a posted row look new after its pending version was imported?", a: "Its text differs (and the balance is filled in), so its dedup key differs." },
            { q: "Why count an expiry clock to the file's newest date instead of today?", a: "The file is the evidence: re-importing an old file later must not expire things, and tests give the same answer every day (determinism)." },
            { q: "What did 'keep' mean in the first pending design?", a: "No answer yet: ask again at the next import." },
          ],
          lesson: "When the data can't identify a thing, matching is guessing.",
        },
        {
          id: "ch-pending-skip", label: "Skip pending, note them", title: "The redesign: skip pending rows at import and keep them as notes on the side (SDD v0.9)",
          date: "2027-01-02", project: "ChAIron", commits: ["9e58450", "07cc25d"],
          notes: `After the matching version of step 6 was built, four research agents looked at how others handle pending → posted (open-source tools, commercial apps, Chase itself, aggregators and card networks). Full report: \`docs/research/pending-posted-reconciliation.md\`, summarized in SDD §11.15.

**What they found: matching needs many guesses, and each had a gap.**

- Card networks allow restaurant tips of up to about +30 % with no dollar cap, so a +$20 cap misses a large tip
- Fuel and hotel holds often post **lower** than they showed
- A 7-day window with a 10-day expiry left a dead zone between them
- Identical same-day purchases (two coffees) split the tools: some send them to review, some guess

**Decision (2027-01-02): pending rows are skipped at import and noted on the side** (table \`pending_notes\`, per file, removed on rollback). Nothing to match, tune or expire: the posted version simply arrives in a later download.

- Cost: the last 1–3 days show up late
- \`pending.py\` shrank to \`split_pending\`; a migration added \`pending_notes\` and dropped the matching columns (\`pending_status\`, \`replaced_by_id\`)
- The matching rules (proposals P1–P8) are kept as research, not code
- Checked: dropping pending rows changes no posted row's key; each formerly pending charge is stored exactly once after the next file
- Learned while building transfers: a **transfer can be pending too**, so pending detection stays on the blank balance, not on card-style text

Philosophies behind it:

- **YAGNI / simplest correct design:** the best matcher is the one you don't need
- **Design the problem away:** when the data can't identify a thing, look for a design that doesn't need the match
- **Sunk cost is not a reason:** the matching code was built and tested, and was still replaced`,
          asked: [
            { q: "Have we done research on how the pending problem is tackled?", a: "Yes: four research agents (open source, commercial, Chase, aggregators) → docs/research/pending-posted-reconciliation.md, which led to skipping pending rows and noting them." },
          ],
          prompts: [
            { q: "What does ChAIron do with pending rows since SDD v0.9?", a: "Skips them at import and stores them as notes (pending_notes) per file; the posted version arrives in a later download." },
            { q: "What's the cost of skipping pending rows?", a: "The last 1–3 days of spending show up late." },
            { q: "Name two gaps the research found in tolerance-based matching.", a: "Tips can exceed a fixed dollar cap (networks allow ~+30 %); fuel and hotel holds post lower; the window and expiry left a dead zone; identical coffees are ambiguous." },
            { q: "Why must pending detection use the blank balance rather than card text?", a: "Transfers can be pending too, and they don't have card-style text." },
          ],
          misstep: { believed: "The pending → posted problem needed a careful matcher with tuned tolerances.", actually: "Chase gives no linking ID, so any matcher guesses. Skipping pending rows removes the problem; the cost is a 1–3 day delay." },
          lesson: "The best matcher is the one you don't need.",
        },
        {
          id: "ch-transfers-py", label: "transfers.py", title: "Step 7: transfers, mark now and pair later, reference first (transfers.py)",
          date: "2027-01-02", project: "ChAIron", commits: ["ab275b1"],
          notes: `ELI5: moving $137.25 from checking to savings isn't spending and isn't income; it's the same money changing pockets. This step **labels** those rows right away, and when the other pocket's file shows up, it **staples the two halves together**.

- \`transfer_kind\`: own-account transfer from the row kind (\`ACCT_XFER\`); card payment from money-out ACH wording only, so a card purchase can never match
- \`pair_transfers\`: the shared \`TRANSACTION#\` first (case-insensitive); amount within ±3 days only as a fallback when a side has no reference; a contested partner → review

Rules settled while building:

- **Two different references never pair by amount**
- **A reference match with the wrong amount goes to review**
- Made-up example: checking has "Online Transfer to SAV ...0002 transaction#: 41007", −137.25; later the savings file has "Online Transfer from CHK ...0001 transaction#: 41007", +137.25 → paired by reference
- Two same-day $25 transfers without references → review, which is why the reference comes first
- On real data (counts only): by reference, nothing went to review; amount-only would have sent dozens of pairs to review

Philosophies: **mark now, pair later** (totals are right at once, links come when they can) · **exact key first, fuzzy second** · **never guess** (ambiguous → review).`,
          prompts: [
            { q: "What does 'mark now, pair later' mean for transfers?", a: "A transfer row is marked as a transfer at import (so totals are right), and linked to its partner when the other account's file arrives." },
            { q: "When is a transfer paired by amount?", a: "Only as a fallback when one side has no reference, within ±3 days; two different references never pair by amount." },
            { q: "Why are card payments detected only on ACH rows?", a: "So a card purchase of the same amount can never be mistaken for a card payment." },
          ],
          lesson: "Exact key first, fuzzy second; ambiguity goes to a person.",
        },
        {
          id: "ch-service-py", label: "service.py & rollback", title: "Step 8a: the import service (preview, commit, rollback) and why commit recomputes",
          date: "2027-01-02", project: "ChAIron", commits: ["370b4cc"],
          notes: `ELI5: \`service.py\` is **the librarian**, the only one allowed to put pages on the shelf. You hand over a box and it shows you what's inside (preview). Say yes and everything is shelved at once (commit). Change your mind and the whole box comes back off (rollback), but anything you taught the app stays.

- \`analyze\` runs every pure step and writes nothing
- \`preview_import\` refuses files over 10 MB, unknown accounts and **exact re-uploads** (same sha256), then saves a preview batch **with the file's bytes**
- \`commit_import\` runs \`analyze\` **again on the saved bytes**, then in one transaction inserts rows, links pairs, saves pending notes and end-of-day balances, marks the batch committed and clears the bytes
- \`rollback_import\` refuses while a **later overlapping batch** exists; otherwise unlinks partners, deletes this batch's notes, balances and rows, and marks it \`rolled_back\`. **Corrections stay** (their \`transaction_id\` becomes NULL)
- The API (\`api/imports.py\`) is thin: a raw \`text/csv\` body, typed errors → 404 / 409 / 422. A bad file is **not** an HTTP error: 201 with \`problems\` listed and \`can_commit: false\`

**Why rollback goes newest first:** batch A covers Nov 1–30, batch B covers Nov 20–Dec 20, so B's Nov 20–30 rows were skipped as duplicates of A. Remove A alone and Nov 20–30 vanish: A took them, B never stored them. So undo B, then A.

Philosophies behind it:

- **Store inputs, not derived results:** keep the bytes, recompute at commit. Same bytes → same answer, unless the database changed in between, and then the fresh answer is the right one (preview savings, commit checking, commit savings: the transfers still pair)
- **Single writer:** every other ingestion file is pure, so only one place can corrupt the database
- **Atomicity:** a commit or rollback is all or nothing
- **Never lose the user's work:** undoing an import removes the bank's rows, not what you taught the app
- **Explicit over implicit:** the batch row stays as history, so a CASCADE never fires; notes and balances are deleted by name
- **Thin controller:** the same service can later be called by the inbox watcher or a CLI`,
          prompts: [
            { q: "Why does commit re-run the analysis instead of saving the preview's results?", a: "Store inputs, not derived results: the same bytes give the same answer, and if the database changed since the preview, the fresh answer is the right one." },
            { q: "Why is a rollback refused while a later overlapping batch exists?", a: "The later batch skipped the overlap as duplicates; removing the earlier batch alone would make those days vanish. Undo newest first." },
            { q: "What survives a rollback, and why?", a: "Corrections (transaction_id set to NULL): undoing an import must not lose what the user taught the app." },
            { q: "Why does a malformed CSV return 201 instead of an HTTP error?", a: "The upload worked; the preview is the answer, with problems listed and can_commit false." },
          ],
          lesson: "Keep the inputs and recompute; derived results go stale.",
        },
        {
          id: "ch-usage-cadence", label: "Design from usage", title: "Usage cadence: weekly to daily, imports every few days, and the design questions that follow",
          date: "2027-01-02", project: "ChAIron", commits: ["15aa2c9"],
          notes: `Decided (SDD v0.9.7 §12.5): ChAIron is opened at least weekly, often daily, and CSVs may be imported every few days, not monthly. The genuinely monthly features (close review, monthly KPIs, month over month) stay.

What follows from that:

- **Heavy overlap:** most rows of a typical import are already stored and skipped as duplicates
- **Pending rows at the edge of almost every file** (the v0.9 skip-and-note design still holds: the current list is the newest batch's notes, so a pending row seen in three imports is listed once)
- **A partial current month:** opened on the 9th with data through the 7th, "this month" vs all of last month reads as a fake drop → compare month-to-date with the same days of last month
- **A small, frequent review queue** ("3 merchants to judge"): short sessions, nothing piles up
- A "since your last import" summary becomes worth building

Two real design questions came from the cadence, not from the code:

- **D12:** the previous file's newest day was probably incomplete when downloaded, so its saved end-of-day balance can disagree with the next file on a perfectly normal import
- **D16:** "undo newest first" turns into a chain when every batch is overlapped by the next

Philosophy: **design for how it's actually used.** The same code can be right for monthly use and noisy for daily use.`,
          prompts: [
            { q: "Why does daily use make 'this month vs last month' misleading?", a: "This month is partial (say 7 days of data) and last month is complete, so it reads as a fake drop; compare the same days instead." },
            { q: "What is decision D12 about?", a: "The previous file's newest day may have been incomplete when downloaded, so its saved end-of-day balance can disagree with the next file on that day." },
            { q: "Why does 'rollback newest first' become a chain with frequent imports?", a: "Every batch is overlapped by the next one, so undoing an old batch means undoing every later one first." },
          ],
          lesson: "How often something is used is a design input, not a detail.",
        },
        {
          id: "ch-q-step2-settle", label: "Step 2's three questions", title: "Where does an import preview live between \"preview\" and \"commit\"? Answered: the batch keeps the file's bytes, and commit recomputes (G-9)",
          date: "2027-01-01", project: "ChAIron", commits: ["370b4cc"],
          from: "SDD v0.8.1 §2.2, Questions to settle while building (question 1); answered in step 8a (SDD v0.9.6)",
          guess: null,
          notes: `The last of step 2's three open questions, answered by step 8a:

- The preview is an \`import_batches\` row with status \`preview\` that keeps the **file's bytes** (\`file_bytes\`), not the computed preview
- \`get_import\` re-analyzes it, so it always reflects the database now
- \`commit_import\` re-runs the whole pipeline on those bytes, then clears them
- The other two questions were decided while building steps 2–3: row kind is stored; the transfer reference is re-read from the description (see schemas.py)

Principle: **store inputs, not derived results** (SDD §12 G-9).`,
          lesson: "Keep the bytes, not the answer.",
        },
      ],
    },
    {
      cluster: "net", topic: "net-basics",
      entries: [
        {
          id: "ch-localhost-guard", label: "The localhost lock", title: "Why a localhost API needs a lock: DNS rebinding, CSRF and the Host/Origin checks (core/security.py)",
          date: "2027-01-02", project: "ChAIron", commits: ["370b4cc"],
          notes: `ELI5: ChAIron runs on my own computer, but **any website I visit can make my browser knock on localhost**. The lock checks two things: the name on the envelope (Host) and who sent it (Origin).

- **Host must be local** (\`localhost\`, \`127.0.0.1\`, \`::1\`), otherwise 400
  - Stops **DNS rebinding**: an attacker makes \`evil.example\` resolve to \`127.0.0.1\`, so their page counts as the same site as my API and could read my data. The browser still sends \`Host: evil.example\`, which is refused
- **Writes (POST/PUT/PATCH/DELETE) must not be cross-site**, otherwise 403: refused if \`Sec-Fetch-Site: cross-site\` or the \`Origin\` isn't local (including \`Origin: null\`)
  - Stops **CSRF**: a page running \`fetch("http://localhost:8000/api/imports/3/rollback", {method: "POST"})\`. A POST with no body skips the CORS preflight, so CORS alone wouldn't stop it. The browser stamps the real Origin, and a page can't forge it
- Requests without an Origin (curl, the CLI) pass: they already run as me
- The upload body is raw \`text/csv\`, not a multipart form: no new dependency, and \`text/csv\` isn't a "simple" content type, so a browser must ask permission (a preflight) before another site could send one

Checked on a real server with curl: cross-site POST → 403, foreign Host → 400.

Philosophies behind it:

- **Defense in depth:** Host check + Origin check + non-simple content type; each layer stops what another might miss
- **Secure by default:** only local names are allowed; a LAN name must be added on purpose
- **Pure core, thin wrapper:** the rule is a plain function tested with plain dictionaries; middleware applies it`,
          prompts: [
            { q: "Why isn't binding to 127.0.0.1 enough to protect a local API?", a: "Any website you visit can make your browser send requests to localhost." },
            { q: "What is DNS rebinding, and which check stops it?", a: "An attacker's domain is made to resolve to 127.0.0.1 so their page counts as same-site; checking that the Host header is local stops it." },
            { q: "Why doesn't CORS alone stop a CSRF POST to localhost?", a: "A simple POST (no body or a simple content type) is sent without a preflight; CORS only hides the response. The Origin check refuses it." },
            { q: "Why upload as raw text/csv instead of multipart?", a: "No extra dependency, and text/csv isn't a simple content type, so cross-site pages need a preflight first." },
          ],
          lesson: "Local isn't private: the browser is a door every website can knock on.",
        },
      ],
    },
    {
      cluster: "sql", topic: "sql-migrations",
      entries: [
        {
          id: "ch-sqlite-fk-rebuild", label: "Rebuilds deleted rows", title: "The migration that silently deleted rows: SQLite table rebuilds with foreign keys on",
          date: "2027-01-02", project: "ChAIron", commits: ["9f5d14a"],
          notes: `SQLite can't alter most columns in place, so Alembic's batch mode **rebuilds** the table: create a new table, copy the rows, drop the old one, rename. With \`PRAGMA foreign_keys = ON\`, **dropping the old table cascade-deletes every row that points at it.**

- Three M1 migrations rebuilt \`transactions\`, and each would have deleted every row in \`corrections\` (what the user taught the app). Reproduced: 1 correction before, 0 after, **no error**
- No real data existed yet, so nothing was lost
- Found by a research agent who knew SQLite's rule and tried it on a scratch database, not by the test suite

**The fix** (SQLite's documented procedure for table rebuilds), in \`migrations/env.py\`:

1. Foreign keys **OFF** while migrating
2. \`PRAGMA foreign_key_check\` afterwards (any dangling reference fails the migration)
3. Foreign keys **ON** again

**Then the fix broke something:** the PRAGMA opened a transaction Alembic didn't own, so the real \`alembic upgrade\` command committed nothing. The tests passed (they hand Alembic their own committing connection). Found only by running the real CLI; fixed with \`engine.begin()\` on the CLI path.

**Why the tests missed it:** they checked columns and up/down on **empty tables**. Nothing to delete, so nothing failed. Now a regression test fills \`corrections\`, upgrades, downgrades and checks the row survived.

Also: migration tests downgrade to **exact revisions**, never "-1" (the head moves as migrations are added).`,
          prompts: [
            { q: "Why can an Alembic batch migration on SQLite delete rows in other tables?", a: "Batch mode rebuilds the table (copy, drop old, rename); with foreign keys ON, dropping the old table cascade-deletes rows that reference it." },
            { q: "What's SQLite's documented procedure for a table rebuild?", a: "Foreign keys off, rebuild, PRAGMA foreign_key_check, foreign keys on again." },
            { q: "Why did the migration tests pass while the real migration deleted rows?", a: "They ran on empty tables, so there was nothing to delete." },
            { q: "Why do migration tests downgrade to an exact revision, not -1?", a: "The head moves as migrations are added, so -1 starts meaning a different migration." },
          ],
          misstep: { believed: "Migration tests that check the columns and run up and down prove a migration is safe.", actually: "On empty tables they can't see data loss. Fill the tables, migrate, and check every row survived; then run the real CLI too." },
          lesson: "Test migrations with data in the tables.",
        },
      ],
    },
    {
      cluster: "python", topic: "py-pytest",
      entries: [
        {
          id: "ch-bugs-past-tests", label: "How bugs slip past tests", title: "How bugs slip past tests, and how we found them anyway (Section 20)",
          date: "2027-01-02", project: "ChAIron", commits: ["0509e0f", "38c57cc"],
          notes: `The tests checked what we told them to check. **Tests show that expected behaviour is present; they can't show that bugs are absent** (Dijkstra's point).

| Bug | How it was found | Why the tests missed it |
| --- | --- | --- |
| Migration deleted \`corrections\` rows | An agent knew SQLite's cascade rule and tried it on a scratch database | Tests ran on empty tables |
| The fix made CLI migrations save nothing | Running the real \`alembic upgrade\` | Tests use their own connection; the CLI path was never run |
| Rollback wouldn't remove pending notes | Comparing an SDD sentence with the rollback design | A design assumption: rollback marks a batch, it doesn't delete it, so the cascade never fires |
| A rewritten description stored twice, no warning | Running the code on a made-up file with one description changed | Dedup did what it was designed to do; the gap was a **missing check** |
| A pending-only file can't commit; an unclosed quote crashes | Probing with odd made-up inputs | Fixtures cover the cases we listed |
| A SQLite corruption bug; a localhost API reachable from web pages | Outside knowledge (release notes, browser rules) | Tests check our code, not libraries or the browser |

A code review of the chart branch then found **8 real bugs that 84 passing tests didn't**, among them: an off-site link through \`/\\\\host\` (browsers read \`\\\\\` as \`/\`), Sankey node ids built from labels (a category named "Savings" collided with the Savings node), a caption and its diagram using different totals, and fractional cents that passed validation and crashed the whole dashboard.

What we add so we catch more ourselves:

- Migration tests that fill every table, then upgrade and downgrade
- A test that runs the real CLI migration in a temporary folder
- **Property-based tests** (Hypothesis): generate thousands of odd inputs for money and dedup
- \`/code-review\` on each feature branch before merging`,
          asked: [
            { q: "How did you find these bugs? I thought we tested each file and the code", a: "The tests checked what we expected. The bugs were in cases nobody wrote down: empty tables, a different code path (the CLI), design assumptions, missing checks, odd inputs, and things outside our code. Found by skeptical agents, the real CLI, and review." },
          ],
          prompts: [
            { q: "What can a passing test suite prove, and what can't it?", a: "That the expected behaviour you wrote down is present; not that bugs are absent (Dijkstra)." },
            { q: "Give three ways bugs were found that the tests missed.", a: "An agent who knew SQLite's cascade rule; running the real CLI; comparing the design doc with the code; probing with odd inputs; outside knowledge; code review." },
            { q: "What is property-based testing?", a: "The tool (Hypothesis) generates many varied inputs and checks a property that must always hold, instead of a few hand-picked examples." },
            { q: "Why can't a test catch a feature nobody built?", a: "Tests check behaviour that exists; a missing check (like a balance assertion) has nothing to fail. Ask 'what should warn here?'." },
          ],
          lesson: "Tests prove what you expected, not that nothing is wrong.",
        },
      ],
    },
    {
      cluster: "philosophy", topic: "philosophy-principles",
      entries: [
        {
          id: "ch-core-lessons", label: "⭐ Core lessons", title: "⭐ Core lessons: re-read before building or testing",
          date: "2027-01-02", project: "ChAIron", commits: ["0509e0f"],
          notes: `The top of ChAIron's \`journal.md\` now holds the lessons learned the hard way, to re-read before building or testing:

1. **Tests prove what you expected, not that nothing is wrong.** A passing suite only means the cases you thought of work
2. **Test with data, not empty tables.** A migration test on empty tables passed while the real migration silently deleted rows
3. **Test the path users actually run.** Tests used a convenient connection; the real \`alembic\` command took another path and saved nothing
4. **Fresh, skeptical eyes find different bugs than the author.** A reviewer who didn't write the code questions what the author takes for granted, including the design doc
5. **A test can't catch a feature nobody built.** Ask "what should warn here?", not only "does it work?"
6. **When the data can't identify a thing, matching is guessing.** Look for a design that doesn't need the match (pending rows skipped, not matched)

Lesson 4 paid off the same day: reading it before merging the chart branch led to a review that found 8 bugs.`,
          prompts: [
            { q: "Recite ChAIron's six core lessons in short.", a: "Tests prove what you expected; test with data; test the path users run; fresh eyes find different bugs; a test can't catch a feature nobody built; when data can't identify a thing, matching is guessing." },
            { q: "Which core lesson came from the pending → posted problem?", a: "When the data can't identify a thing, matching is guessing: look for a design that doesn't need the match." },
          ],
          lesson: "Keep the hard-won lessons where you'll read them before the next build.",
        },
      ],
    },
    {
      cluster: "practices", topic: "practices-missteps",
      entries: [
        {
          id: "ch-check-where-looking", label: "Check where they look", title: "Check the fix where the user is looking (and don't sweep in other sessions' work)",
          date: "2027-01-02", project: "ChAIron", commits: ["cd0f2fa", "5c494c2"],
          notes: `Three small missteps from one day with several Claude Code sessions running at once:

- **The wrong server:** the drawer was reported "fixed" after checking a dev server on port 5181, while Josh had 5180 open. Check the fix where the user is looking before calling it fixed
- **A screenshot that lied:** a first screenshot "showed" the chart's entrance wipe broken, but for a different reason (plain mode had just been toggled). Chasing the real cause turned a test artefact into a real bug fix (React replaced the chart's div, and ECharts kept drawing into the detached one)
- **Another session's notes:** a journal commit swept in a parallel session's uncommitted notes. Undone before pushing; only this session's lines re-committed. Stage by path or by hunk when more than one session writes to a folder

Principle: **verify in the user's context**, and **own only your own changes**.`,
          misstep: { believed: "The fix works: I checked it in the browser.", actually: "I checked a different server than the one Josh had open. Verify where the user is looking." },
          prompts: [
            { q: "What's the rule after fixing something the user reported from a screenshot?", a: "Check the fix where they're looking (same server, same page, same settings) before calling it fixed." },
            { q: "How do you avoid committing another session's uncommitted work?", a: "Stage by path or by hunk (git add -p), never everything, and read the staged diff before committing." },
          ],
          lesson: "It isn't fixed until it's fixed where the user is looking.",
        },
      ],
    },
    {
      cluster: "practices", topic: "practices-planning",
      entries: [
        {
          id: "ch-adoption-register", label: "Research → adoption register", title: "From research notes to an adoption register: SDD §11 summaries and §12 (T, G, P and D items)",
          date: "2027-01-02", project: "ChAIron", commits: ["144c99c", "9f5d14a"],
          notes: `ChAIron's research lives in \`docs/research/\` (and the earlier \`research_notes/\`), but the SDD is where it becomes design. Each note has a summary in **SDD §11** (11.1–11.16): what it found and how much is adopted. The whole Docs tab shows them.

- 11.1–11.8: Chase export formats, local LLMs, competitors, merchant normalization, enrichment, categorization approaches, LM Studio model choice, A2UI
- 11.9, 11.11, 11.12: dashboard and chart design; realms, waterfall and dashboard gaps; the category taxonomy
- 11.13, 11.14: the big four, and apps like ChAIron in tiers
- 11.15: pending → posted (4 reports; led to skip-and-note)
- 11.16: improvement research across the app (6 reports: ingestion, categorization, analytics, chat, platform, product): 14 bugs and gaps, 10 decisions, ideas by milestone

**§12 Adoption register** turns findings into trackable items, each with source, affected section, milestone and status:

| Prefix | Means | Example |
| --- | --- | --- |
| T-1… | take from other apps | a deterministic bill audit, an in-app model download |
| G-1… | improve: gaps and bugs in ChAIron | G-1 migrations deleted child rows; G-9 store the bytes, recompute at commit |
| P-1… | practices to adopt | P-2 never lose the user's work; P-12 no budgets: describe, don't prescribe |
| D1… | decisions waiting on Josh | D12 the newest-day balance; D16 the rollback chain |

Every affected SDD section ends with an "Adoption register (§12)" line naming its items, so the plan and the design point at each other.

Principles: **one source of truth** (the SDD summarizes, the note keeps the evidence) · **traceability** (every item has a source and a home) · **when a decision changes, mark the research that relied on it** (the competitor notes called realms a differentiator until ADR-0012).`,
          prompts: [
            { q: "Where do ChAIron's research findings become design?", a: "SDD §11 summarizes each research note and how much is adopted; §12 (the adoption register) tracks each item with source, section, milestone and status." },
            { q: "What do the T, G, P and D prefixes in SDD §12 mean?", a: "T = take from other apps, G = gaps and bugs to improve, P = practices to adopt, D = decisions waiting on Josh." },
          ],
          lesson: "Research is only useful once it has an ID, a home and a status.",
        },
      ],
    },
    {
      cluster: "git", topic: "git-flow",
      entries: [
        {
          id: "ch-docs-branch-rule", label: "Docs on docs/journal", title: "ChAIron's new commit rules: all documentation on docs/journal, code on feature branches (CLAUDE.md)",
          date: "2027-01-02", project: "ChAIron", commits: ["0a44b6e"],
          notes: `ChAIron now has a \`CLAUDE.md\` that sets where everything is committed:

**Every documentation change goes on the long-lived docs/journal branch, never on a feature branch.** It is checked out in the \`../chairon-journal\` worktree. That covers \`docs/journal/\`, the SDD and SRS and the rest of \`docs/\`, \`ROADMAP.md\`, \`HANDOFF.md\`, \`README.md\`, \`research_notes/\` and \`CLAUDE.md\` itself. Feature branches carry **code and tests only** (comments and docstrings are fine).

Workflow for docs:

1. Before writing: pull \`docs/journal\` and merge \`origin/develop\` into it, so the notes describe the latest code
2. Write and commit in \`../chairon-journal\` (the SDD "as built" note and revision row, ROADMAP ticks, the task journal entry)
3. Merge into \`develop\` through a PR with a **merge commit** (\`gh pr merge N --merge\`). Never squash it, never delete the branch
4. After a feature PR merges, merge \`origin/develop\` back into \`docs/journal\`

Git rules:

- \`develop\` is the default branch. Features: **squash-merge and delete** (\`gh pr merge N --squash --delete-branch\`, then \`git fetch --prune\`, remove the worktree)
- \`develop\` → \`main\` with a merge commit at the end of a milestone
- Never delete \`main\`, \`develop\` or \`docs/journal\`

Working rules: ask before push, PR or merge (approval doesn't carry over); each step is planned, built in a \`../chairon-<name>\` worktree cut from \`origin/develop\`, tested against the answer key, checked on real data printing **counts only**, documented on \`docs/journal\`, committed locally, then Josh is asked. Never copy real-data values into docs, fixtures, tests, prompts or commits; SDD section numbers are stable.

Why: notes stay in **one line of history** instead of being split across feature PRs; squashing the long-lived branch would give its commits new hashes and make git think the same content is new (see --merge vs squash).`,
          prompts: [
            { q: "Where do ChAIron's documentation changes go?", a: "Always on the long-lived docs/journal branch (the ../chairon-journal worktree), never on a feature branch; feature branches carry code and tests only." },
            { q: "How is docs/journal merged into develop, and why not squash?", a: "A PR with a merge commit. Squashing a long-lived branch gives its work new hashes, so git would see the same content as new next time." },
            { q: "How are feature branches merged?", a: "Squash-merge and delete the branch, then fetch --prune and remove the worktree." },
            { q: "When does develop reach main?", a: "With a merge commit at the end of a milestone." },
          ],
          lesson: "Notes in one line of history; code in short-lived branches.",
        },
      ],
    },
    {
      cluster: "llm", topic: "llm-genui",
      entries: [
        {
          id: "ch-a2ui-catalog", label: "Chart catalog (A2UI)", title: "The chart catalog and A2UI renderer: the model never plugs in numbers",
          date: "2027-01-02", project: "ChAIron", commits: ["38c57cc"],
          notes: `Built frontend-first, ahead of the backend: **build against data contracts (Zod schemas) and synthetic demo data, and swap the data source later.**

- Six catalog components on ECharts 6 (SVG renderer, aria, optional patterns): bar, line, the spending-group split, the Styx Sankey, KPI card, ledger table
- One Zod contract per chart, used by both the React charts and the A2UI catalog; one money formatter (\`format/money.ts\`)
- A Chart lab at \`/lab\`; the Dashboard tab renders the draft with a "Demo data" notice through one hook, \`useDashboardData()\`, to swap for the real API in M3

**How a chart gets into chat:** the model calls a data tool with a \`show\` value; **code** computes the figures and builds the A2UI message; the model only gets pre-formatted facts, and a number guard checks its answer against them. The model never "plugs in numbers".

**A2UI basics:**

- The agent sends \`createSurface\` with components and a data model
- Data is bound by path (\`{"@path": "/chart"}\`)
- An **unknown component draws nothing and reports no error**, so the app runs its own preflight that refuses unknown components
- The catalog has an id (\`urn:chairon:catalog:styx:v1\`) and the libraries are pinned

Principles: **deterministic code owns the facts** · **one source of truth for display** (the same catalog in the drawer, the Ask page and the dashboard) · **contracts before data**.`,
          asked: [
            { q: "Is it possible to start creating diagrams in the UI, or wait for the backend?", a: "Start now: build against data contracts (Zod schemas) and synthetic demo data, and swap the data source later." },
            { q: "Was the dashboard preview in Chart lab the draft for the Dashboard tab?", a: "Yes, built from the dataviz research's B10 layout; not final." },
          ],
          prompts: [
            { q: "In ChAIron's chat, who computes the numbers in a chart?", a: "Code: the model picks a tool and a show value; the backend computes the figures and builds the A2UI message; a number guard checks the model's text." },
            { q: "What happens in A2UI when an agent names an unknown component?", a: "Nothing is drawn and no error is reported, so the app needs its own preflight check." },
            { q: "How can the frontend charts be built before the backend exists?", a: "Against data contracts (Zod) with synthetic demo data behind one hook, swapped for the real API later." },
          ],
          lesson: "The model chooses what to show; code decides what is true.",
        },
      ],
    },
    {
      cluster: "llm", topic: "llm-agents",
      entries: [
        {
          id: "ch-tool-coverage", label: "Tool coverage", title: "What you can ask is limited by tool coverage, not the model: search_transactions and the \"can't answer\" path",
          date: "2027-01-02", project: "ChAIron", commits: ["8f74190"],
          notes: `ChAIron does analysis, makes charts from prompts and finds specific data. The split is internal: **the model understands the question, picks the analysis and explains; code runs the query, computes and draws.**

- **What you can ask is limited by tool coverage, not by the model.** If no tool fits, the question can't be answered, so the tool list should be designed from real questions (a question inventory: 20–30 real questions mapped to tools or "can't answer yet")
- The closed catalog had no way to find specific transactions ("every Amazon purchase over $50", "what was that $1,899.99 charge?") → a new \`search_transactions\` tool: the **one** tool that returns rows, at most 50, plus a backend-computed **count and total of all matches**, so the model never adds rows up
- \`merchants\` / \`companies\` filters on the summary, comparison and chart tools
- **No tool fits → say so** and offer the nearest answerable question; never guess
- **No model-written SQL for now:** a small model's wrong query gives a confident wrong number that nothing can check. Maybe later, as a labelled "unverified" fallback
- A full-page **Ask view** (chat left, chart canvas right, thumbnails of earlier charts) as a bigger mode of the same conversation as the drawer; same A2UI surfaces, so no new chart code

Principles: **coverage is the real flexibility** · **say "I can't" rather than guess** · **progressive disclosure** (drawer → page) · **deterministic code owns the facts**.`,
          asked: [
            { q: "Should there be a tab that's just a chat box and an area where data visualizations are generated?", a: "Yes: a full-page Ask view with a chart canvas, a bigger mode of the same Ask ChAIron (the drawer stays for quick questions)." },
            { q: "Isn't ChAIron supposed to do analysis, create charts from prompts and get specific data?", a: "Yes. The model understands and picks the analysis; code runs the query, computes and draws. The gap was tool coverage: nothing could list specific transactions, hence search_transactions." },
          ],
          prompts: [
            { q: "What limits what a user can ask a tool-using assistant?", a: "Tool coverage: if no tool fits the question, it can't be answered reliably, whatever the model." },
            { q: "Why does search_transactions return a count and total of all matches?", a: "So the model never adds rows up; the backend computes them, even when only 50 rows are shown." },
            { q: "Why not let the small local model write SQL?", a: "A wrong query gives a confident wrong number that nothing can check." },
          ],
          lesson: "Design the tool list from real questions; coverage is the real flexibility.",
        },
      ],
    },
    {
      cluster: "side",
      entries: [
        {
          id: "ch-greek-treasury", label: "Greek treasury ideas", title: "Design ideas: a Greek treasury layout and an Obol command wheel (not decided)",
          date: "2027-01-02", project: "ChAIron", commits: ["e72d63a", "c3482eb", "5c494c2"],
          notes: `Future UI ideas, written up in \`docs/design-ideas/greek-treasury-ui.md\` and reviewed against the project's own dataviz and UX research (\`greek-treasury-ui-review.md\`):

- **Concept A:** a radial Obol wheel as a summoned dial for quick questions, not the main navigation
- **Concept B:** a neoclassical treasury layout (engraved small-caps titles, a gold hairline, an "Underworld Vault" palette close to Obol & Ink already)
- Game UIs to study: Hades, AC Odyssey, Total War, Apotheon, God of War (clean-room: study, don't copy)

The review's verdicts: small caps for short labels only, not takeaway titles; a gold hairline means "selected"; keep the KPI cards (a treasury bar only as a condensed sticky strip); quick questions as a list first, the wheel as an optional skin; motifs never on the data.

Built in the Chart lab: a Sankey motion prototype (whole-money-path hover, a "river current", an entrance wipe that waits until the chart is in view) and a design-ideas gallery with one live example per adopt/adapt item.

Decided along the way: the light theme ("Athenian Mint") is dropped; chart cards sit on an **opaque panel**, because contrast was tested against the solid panel colour while the cards were translucent over the animated scene.

Principle: **decoration serves the data** (colour only for meaning, numbers first, reduced motion, plain mode).`,
          lesson: "Theme the chrome, never the numbers.",
        },
      ],
    },
    {
      cluster: "open",
      entries: [
        {
          id: "ch-q-newest-day", label: "D12: the newest day", title: "D12: a file's newest day was probably incomplete when downloaded: skip it in the hand-off check, or compare only complete days?",
          date: "2027-01-02", project: "ChAIron", guess: null,
          from: "SDD v0.9.7 §12.4 D12 and §12.5; verify with two real downloads a few days apart (counts only)",
        },
        {
          id: "ch-q-rollback-chain", label: "D16: rollback chain", title: "D16: rolling back an older batch that later batches overlap: undo the chain newest first, or one confirmed \"roll back to here\"?",
          date: "2027-01-02", project: "ChAIron", guess: null,
          from: "SDD v0.9.7 §12.4 D16",
        },
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // NEW TOPICS — inside clusters journal.js already has
  // ═══════════════════════════════════════════════════════════════════════
  newTopics: [
    // ── SQL tables → SQLite & PRAGMA ───────────────────────────────────────
    {
      cluster: "sql",
      topic: {
        id: "sql-sqlite", label: "SQLite & PRAGMA",
        blurb: "SQLite's settings switches, and how the connection layer turns them on every time.",
        entries: [
          {
            id: "ch-pragma-what", label: "What PRAGMA is", title: "PRAGMA: SQLite's settings menu",
            date: "2026-12-29", project: "ChAIron",
            notes: `ELI5: PRAGMA is SQLite's **settings menu**. Normal SQL works on the data; PRAGMA changes how the engine itself behaves. Not data, not tables: switches.

\`\`\`sql
PRAGMA foreign_keys = ON;    -- change a setting
PRAGMA foreign_keys;         -- no "=": read it (0 = off, 1 = on)
\`\`\`

The ones ChAIron uses:

- \`foreign_keys = ON\`: What it does: Enforce links (off by default!) · Lasts: Per connection
- \`journal_mode = WAL\`: What it does: Reads can happen during a write · Lasts: Saved in the file
- \`query_only = ON\`: What it does: Connection refuses writes · Lasts: Per connection
- \`busy_timeout = 5000\`: What it does: Wait up to 5 s for a lock (optional) · Lasts: Per connection

Per-connection settings must be set on **every** connection; \`journal_mode = WAL\` is set once and stays (setting it again is harmless).

Postgres has no PRAGMA: it has server settings, and foreign keys are always enforced.`,
            asked: [
              { q: "Can you explain what PRAGMA is to me?", a: "SQLite's settings menu: normal SQL works on data, PRAGMA changes how the engine behaves. PRAGMA x = value sets, PRAGMA x reads." },
            ],
            prompts: [
              { q: "How do you read a PRAGMA's current value instead of setting it?", a: "Leave out the '=': PRAGMA foreign_keys;" },
              { q: "Which of ChAIron's PRAGMAs is saved in the database file, and which reset per connection?", a: "journal_mode = WAL is saved in the file. foreign_keys, query_only and busy_timeout reset on every connection." },
            ],
            lesson: "Know which settings live in the file and which die with the connection.",
          },
          {
            id: "ch-pragma-fk", label: "foreign_keys is off", title: "SQLite's foreign keys are off by default",
            date: "2026-12-29", project: "ChAIron",
            notes: `- SQLite has foreign keys **off by default**, for backward compatibility with apps written before foreign keys existed
- Off means \`REFERENCES accounts(id)\` is just a comment: a transaction pointing at account 999 (which doesn't exist) is saved without any error
- **Per connection**: it resets every time a connection opens. Setting it once is not enough
- Can't be changed in the middle of a transaction (silently ignored)

Test idea: insert a transaction with \`account_id = 999\`. With the PRAGMA it fails with \`FOREIGN KEY constraint failed\`; without it, it's saved (the bug).

Philosophies:

- **Defaults aren't always safe**: SQLite defaults to off for compatibility, not because off is better. Ask what a tool's defaults are protecting
- **Let the database enforce the rules**, but only if enforcement is on. A constraint that's off is just documentation
- **Test the safety net**: try to break the rule and expect an error`,
            prompts: [
              { q: "Why are SQLite's foreign keys off by default?", a: "Backward compatibility with old apps written before foreign keys existed; not because off is safer." },
              { q: "Foreign keys are off. You insert a transaction with account_id = 999 and no such account. What happens?", a: "It's saved without error: the REFERENCES clause is just a comment." },
              { q: "Why isn't running `PRAGMA foreign_keys = ON` once at startup enough?", a: "It's per connection, and the pool opens new connections whenever it wants." },
            ],
            lesson: "A constraint that's switched off is just documentation.",
          },
          {
            id: "ch-pragma-wal", label: "WAL mode", title: "journal_mode = WAL: reads during writes",
            date: "2026-12-29", project: "ChAIron",
            notes: `- Default mode (rollback journal): readers can keep reading while a writer prepares its changes, but to **commit**, the writer needs the whole file to itself. It waits for current readers to finish, and new readers wait for it (checked in sqlite.org/lockingv3.html)
- **WAL** (write-ahead log): new writes go to a side file (\`chairon.db-wal\`) first, and readers keep reading the main file. Readers and one writer run at the same time
- Matters for ChAIron: background categorization writes while the dashboard reads
- **Saved in the database file**: set once, stays on. Unlike \`foreign_keys\`
- Creates two extra files next to the database: \`chairon.db-wal\` and \`chairon.db-shm\`. Back up all three (or close the app first)

<<diagram:wal-vs-rollback>>

More from sqlite.org/wal.html:

- **Still one writer at a time**: there's one WAL file, so two writers queue. But readers never block the writer and the writer never blocks readers
- **Checkpoint**: every so often SQLite copies the WAL's pages back into the main file. It happens automatically (by default when the WAL reaches about 1,000 pages)
- **Checkpoint starvation**: a checkpoint can't reset the WAL while a reader still needs it. If some reader is **always** open, \`chairon.db-wal\` keeps growing. Keep read transactions short
- **Same computer only**: WAL shares memory between connections (the \`-shm\` file), so it doesn't work on a network drive. Fine for a local-first app; a reason not to keep \`data/\` on a network share
- Costs: a little slower (1–2%) for read-only use, and poor for huge transactions (about 100 MB or more)`,
            prompts: [
              { q: "In WAL mode, what is a checkpoint, and what stops it finishing?", a: "Copying the WAL's pages back into the main database file. A reader that is still using the WAL stops it resetting the file; if a reader is always open, the WAL grows without limit." },
              { q: "Why doesn't WAL work on a network drive?", a: "Connections coordinate through shared memory (the -shm file), which processes on different machines can't share." },
              { q: "What does WAL mode let SQLite do that the default mode doesn't?", a: "Readers keep reading while one writer writes, because writes go to a side file first." },
              { q: "Which files must you back up for a SQLite database in WAL mode?", a: "chairon.db, chairon.db-wal and chairon.db-shm (or close the app first)." },
            ],
          },
          {
            id: "ch-pragma-ro", label: "Read-only, two locks", title: "query_only, busy_timeout and the read-only connection",
            date: "2026-12-29", project: "ChAIron",
            notes: `Analytics and the AI get a **read-only** connection (least privilege). It has two independent locks (defense in depth):

- 1. \`mode=ro\` in the connection URL (\`?mode=ro&uri=true\`)
- 2. \`PRAGMA query_only = ON\`: the connection refuses INSERT/UPDATE/DELETE/CREATE

- \`query_only = ON\`: What it does: Refuses writes · Lasts: Per connection · Used where: Read-only engine
- \`busy_timeout = 5000\`: What it does: Wait up to 5 s for a lock instead of failing with "database is locked" · Lasts: Per connection · Used where: Optional, read-write engine (not in SDD §4.1 yet)

The read-only engine does **not** set \`journal_mode = WAL\`: changing it counts as a write, and that connection can't write.

A write through it fails with "attempt to write a readonly database".

Does \`mode=ro\` work on a WAL database? Checked in sqlite.org/wal.html ("Read-Only Databases"): yes, as long as the \`-wal\` and \`-shm\` files already exist, **or** the folder is writable so SQLite can create them. ChAIron's \`data/\` folder is writable, so the read-only engine is fine. It could fail on a copy of the database in a read-only place (say, a read-only backup mount) without its \`-wal\`/\`-shm\` files.`,
            prompts: [
              { q: "What are the two locks on ChAIron's read-only connection?", a: "mode=ro in the URL, and PRAGMA query_only = ON." },
              { q: "Why doesn't the read-only engine set journal_mode = WAL?", a: "Changing journal_mode is a write, and that connection can't write." },
              { q: "What does busy_timeout change?", a: "Instead of failing immediately with 'database is locked', the connection waits up to that many milliseconds for the lock." },
            ],
            lesson: "Least privilege, twice: two independent locks on the AI's connection.",
          },
          {
            id: "ch-pragma-listener", label: "The connect listener", title: "Setting PRAGMAs on every connection with an event listener",
            date: "2026-12-29", project: "ChAIron",
            notes: `SQLAlchemy keeps a pool of connections and opens new ones whenever it wants, so the PRAGMAs have to run **automatically** on each one. Standard pattern: a listener on the engine's \`"connect"\` event, in \`core/db.py\`.

Two ways to hook it, same result:

\`\`\`python
# 1. Function call: works inside a factory, where the engine is made at runtime (what db.py does)
event.listen(engine, "connect", _set_rw_pragmas)

# 2. Decorator: the engine must already exist when the module loads
@event.listens_for(engine, "connect")
def _set_rw_pragmas(dbapi_connection, _connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys = ON")
    cursor.execute("PRAGMA journal_mode = WAL")
    cursor.close()
\`\`\`

Both are **registration**: "SQLAlchemy, call this every time you open a connection." Same idea as \`@field_validator\` (see decorators).

Principle: automate settings that must never be forgotten. No code path can skip a listener.

Checked in the SQLAlchemy 2.0 SQLite dialect docs ("Foreign Key Support"):

- \`PRAGMA foreign_keys = ON\` must run on **every** connection before it's used, including the one \`create_all()\` uses. The docs recommend exactly this \`"connect"\` listener
- Gotcha: Python's \`sqlite3\` driver **won't apply** \`PRAGMA foreign_keys\` while a transaction is open. The docs suggest Python 3.12's \`autocommit=False\` mode (\`connect_args={"autocommit": False}\`) for proper transactions; if the engine ever uses it, the listener has to switch autocommit on around the PRAGMA, as the docs' version does:

\`\`\`python
def _set_rw_pragmas(dbapi_connection, _connection_record):
    ac = dbapi_connection.autocommit
    dbapi_connection.autocommit = True      # no open transaction while setting PRAGMAs
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys = ON")
    cursor.execute("PRAGMA journal_mode = WAL")
    cursor.close()
    dbapi_connection.autocommit = ac
\`\`\`

- In the driver's default (legacy) mode, no transaction is open when a connection is made, so the simpler version works. Either way, the \`account_id = 999\` test is the proof`,
            prompts: [
              { q: "Why might PRAGMA foreign_keys = ON silently not apply in a connect listener?", a: "The sqlite3 driver won't set it while a transaction is open, e.g. with autocommit=False. The SQLAlchemy docs' listener sets autocommit=True around the PRAGMA, then restores it." },
              { q: "Why does db.py use `event.listen(...)` instead of `@event.listens_for(...)`?", a: "The engine is created inside a factory at runtime; the decorator form needs the engine to exist when the module loads." },
              { q: "Why use a 'connect' listener for PRAGMAs instead of setting them once?", a: "The pool opens new connections on its own, and per-connection PRAGMAs reset each time; the listener runs on every one." },
            ],
            lesson: "Automate what must never be forgotten.",
          },
          {
            id: "ch-db-py-engines", label: "What db.py holds", title: "What a finished db.py looks like",
            date: "2026-12-29", project: "ChAIron",
            notes: `Written by Claude Code at my request (issue #3, step 2). Not committed yet.

- PRAGMA listeners: read-write (\`foreign_keys\`, \`journal_mode = WAL\`) and read-only (\`foreign_keys\`, \`query_only\`)
- \`make_rw_engine\`: creates the data folder, attaches the rw listener
- \`make_ro_engine\`: opens with \`mode=ro&uri=true\`, attaches the ro listener
- Cached shared engines (one per process) and a cached \`sessionmaker\`
- \`get_rw_session\` / \`get_ro_connection\` for the rest of the app

Two connections, two jobs: the importer and review queue write through a session (Unit of Work: an import commits all or nothing); analytics and the AI read through the read-only connection.`,
            asked: [
              { q: "Show what db.py would look like completed.", a: "Shown in chat first, then written: rw/ro PRAGMA listeners, make_rw_engine, make_ro_engine, cached engines and sessionmaker, get_rw_session / get_ro_connection." },
            ],
            prompts: [
              { q: "What does ChAIron's db.py hand to the rest of the app?", a: "get_rw_session (a read-write session) and get_ro_connection (a read-only connection)." },
              { q: "Why cache the engines?", a: "An engine owns the connection pool; one shared engine per process reuses connections instead of rebuilding pools." },
            ],
          },
          {
            id: "ch-sqlite-vs-pg", label: "SQLite vs Postgres", title: "SQLite vs Postgres, and why each project picked its own",
            date: "2026-12-30", project: "ChAIron",
            notes: `Main difference: **SQLite is a library inside your app; Postgres is a separate server your app connects to.**

| | SQLite | Postgres |
| --- | --- | --- |
| Runs as | Library inside the app | Separate server process |
| Storage | One \`.db\` file (\`data/chairon.db\`) | Data directory the server manages |
| Setup | None | Install or Docker, users, passwords |
| Concurrent writes | One at a time (WAL lets readers keep reading) | Many |
| Types | Loose by default (unless \`STRICT\`) | Strict, rich (\`timestamptz\`, \`jsonb\`, arrays, \`pgvector\`) |
| Schema changes | Limited \`ALTER TABLE\`, often a table rebuild | Full \`ALTER TABLE\` |
| Foreign keys | Off by default (PRAGMA turns them on) | On |
| Best for | Local, single-user, embedded apps | Multi-user servers, shared or heavy workloads |

- **ChAIron → SQLite**: local-first, one user, private data, easy backup or wipe, zero setup
- **Hexmoire → Postgres**: vector search for embeddings, rich types, ingestion jobs writing alongside other work

Principles: the simplest tool that meets the requirements (SQLite "competes with \`fopen()\`", not with Postgres); an embedded DB for local-first, a client-server DB for shared systems; know the defaults you inherit (foreign keys off!).`,
            asked: [
              { q: "What is the difference between SQLite and Postgres?", a: "SQLite = a library inside the app, one file, no server. Postgres = a separate server the app connects to." },
            ],
            prompts: [
              { q: "SQLite vs Postgres in one line?", a: "SQLite is a library inside your app reading one file; Postgres is a separate server your app connects to." },
              { q: "Why does an ALTER TABLE in SQLite often mean rebuilding the table?", a: "SQLite's ALTER TABLE is limited; changing a column means create a new table, copy the rows, drop the old one, rename." },
              { q: "Why SQLite for ChAIron but Postgres for Hexmoire?", a: "ChAIron: local-first, one user, private, zero setup. Hexmoire: pgvector for embeddings, rich types, several writers." },
            ],
            lesson: "SQLite competes with fopen(), not with Postgres.",
          },
        ],
      },
    },

    // ── SQL tables → Migrations (Alembic) ──────────────────────────────────
    {
      cluster: "sql",
      topic: {
        id: "sql-migrations", label: "Migrations (Alembic)",
        blurb: "Version control for the schema: what a migration is, setting up Alembic, env.py, and seeding rows with a data migration.",
        entries: [
          {
            id: "ch-migration-what", label: "What a migration is", title: "Migrations: git for the database's shape",
            date: "2026-12-31", project: "ChAIron",
            notes: `My own notes (journal_2), tidied:

- A **migration** is a small Python file describing **one change** to the database's structure: create a table, add a column, add an index
- **Alembic** chains them like commits. Each file names the one before it (\`down_revision\`), and the database remembers which one it's at (the \`alembic_version\` table)
- It tracks the **schema**, not the rows (the data itself)
- Exception: a **data migration** can insert fixed rows that the app needs to exist (the default categories, #4)

| Git | Alembic |
| --- | --- |
| commit | migration file (\`versions/*.py\`) |
| parent commit | \`down_revision\` |
| HEAD | \`head\` (the newest migration) |
| \`git checkout\` | \`alembic upgrade head\` / \`downgrade -1\` |
| \`git log\` | \`alembic history\` |
| \`git status\` | \`alembic current\` / \`alembic check\` |

Every migration has \`upgrade()\` (apply the change) and \`downgrade()\` (undo it).

**Why not just edit the database?** Every machine (my Mac, Docker, CI, a test's temp database) must end up with the same tables. Running the same chain of files in order guarantees that; hand edits don't.

<<diagram:alembic-chain>>

What \`alembic upgrade head\` actually does: read the revision stored in \`alembic_version\`, find the files after it by following the \`down_revision\` links, run each one's \`upgrade()\` in order, and update \`alembic_version\` after each step. \`downgrade -1\` runs the current file's \`downgrade()\` and moves the pointer back one.`,
            prompts: [
              { q: "What is a database migration?", a: "A small versioned file describing one change to the schema, with upgrade() and downgrade()." },
              { q: "How does the database know which migrations it already has?", a: "Alembic stores the current revision in the alembic_version table." },
              { q: "Does Alembic track the rows in your tables?", a: "No, only the structure. A data migration can insert fixed rows the app needs (like default categories)." },
            ],
            lesson: "Never hand-edit the live schema: every change is a versioned, reviewed file.",
          },
          {
            id: "ch-alembic-setup", label: "Setting up Alembic", title: "Setting up Alembic for ChAIron (issue #3)",
            date: "2026-12-30", project: "ChAIron", commits: ["7dba6b3"],
            notes: `\`\`\`
cd backend
uv run alembic init migrations          # alembic.ini, migrations/env.py, script.py.mako, versions/
# edit alembic.ini: remove sqlalchemy.url (the path lives in config.py)
# edit migrations/env.py (see "What env.py is for")
uv run alembic revision --autogenerate -m "initial schema"
# read the migration against SDD §4.1
uv run alembic upgrade head
uv run alembic check                    # models and database agree?
\`\`\`

| File | Role |
| --- | --- |
| \`alembic.ini\` | Where things are (\`migrations/\`), logging, the file-name format |
| \`migrations/env.py\` | How to connect, what to compare against |
| \`migrations/script.py.mako\` | Template for each new migration file |
| \`migrations/versions/*.py\` | The migrations: the schema's history |

Result: first migration \`6a2e22155cc4_initial_schema\` (all 15 tables), \`alembic check\` clean, downgrade/upgrade round trip OK, 46 tests passing. Merged as PR #17.`,
            misstep: {
              believed: "Running alembic init from inside backend/migrations/ would set it up there.",
              actually: "init <dir> creates <dir> relative to where you stand, so it made migrations/migrations/ and put alembic.ini in the wrong place. Run it from backend/.",
            },
            asked: [
              { q: "How would we set up Alembic?", a: "alembic init migrations from backend/, remove sqlalchemy.url from alembic.ini, point env.py at Base.metadata and the app's engine, autogenerate, review against the SDD, upgrade head, check." },
            ],
            prompts: [
              { q: "Why remove sqlalchemy.url from alembic.ini?", a: "The database path already lives in config.py (db_path). One source of truth." },
              { q: "What are the four pieces alembic init creates?", a: "alembic.ini, migrations/env.py, script.py.mako, versions/." },
              { q: "What does `alembic check` tell you?", a: "Whether the models and the database still agree (no un-migrated changes)." },
            ],
            lesson: "Commands that create folders do it relative to where you stand.",
          },
          {
            id: "ch-alembic-envpy", label: "What env.py is for", title: "What env.py is for, and why it's Python",
            date: "2026-12-30", project: "ChAIron", commits: ["7dba6b3"],
            notes: `We don't write \`env.py\` from scratch: \`alembic init\` generates it, we edit it.

Alembic is generic: it knows nothing about ChAIron. \`env.py\` tells it:

- **which database**: \`settings.db_path\` (from \`config.py\`)
- **what the schema should be**: \`target_metadata = Base.metadata\` (from \`models.py\`)
- **how to connect**: \`make_rw_engine\` from \`db.py\`, so migrations get the same PRAGMAs as the app
- **special rules**: \`render_as_batch=True\`, because SQLite can't change a column in place, so Alembic rebuilds the table instead; \`compare_server_default=True\`
- **which connection**: "did a test hand me a connection? Use it. Otherwise open the real database"

Every Alembic command runs it first:

\`\`\`
alembic <command> → alembic.ini (where things are) → env.py (connect + compare) → versions/*.py
\`\`\`

**Why Python, not a settings file?** It can import project code (settings, models, the engine) and make decisions (test connection or real one).`,
            asked: [
              { q: "env.py then. Why do we create that?", a: "alembic init generates it; we edit it to tell generic Alembic which database, which metadata, which engine and which SQLite rules to use." },
            ],
            prompts: [
              { q: "Name the four things env.py tells Alembic.", a: "Which database (settings.db_path), what the schema should be (Base.metadata), how to connect (db.py's engine), special rules (render_as_batch for SQLite)." },
              { q: "Why render_as_batch=True for SQLite?", a: "SQLite can't alter a column in place; batch mode rebuilds the table (copy, drop, rename)." },
              { q: "Why is env.py a Python file and not config?", a: "It imports project code and makes decisions, such as using a connection a test passed in." },
            ],
            lesson: "Reuse the app's engine: migrations should connect exactly like the app does.",
          },
          {
            id: "ch-alembic-gotchas", label: "Alembic + SQLite traps", title: "Alembic with SQLite: three things to know",
            date: "2026-12-30", project: "ChAIron", commits: ["8490f0b"],
            notes: `- **Non-transactional DDL.** Alembic logs "Will assume non-transactional DDL" for SQLite: a migration that fails halfway may leave some tables behind. Keep migrations small; back up the \`.db\` before upgrading real data. (SQLite itself can roll back DDL; the SQLAlchemy docs explain that Python's \`sqlite3\` driver, in its default legacy mode, doesn't send BEGIN before CREATE/ALTER, so each statement commits on its own)
- **Autogenerate misses CHECK constraints.** Checked in the Alembic docs ("What does Autogenerate Detect"): it's worse than I wrote. By default it doesn't compare CHECK constraints **at all**, so adding, removing or changing one produces nothing. Alembic 1.19 added an opt-in plugin (\`alembic.ext.checkconstraint_byname\`) that notices **named** CHECKs being added or removed, but it never notices a changed expression. Write those migrations by hand
- **Tests build their database with the real migrations** (\`tests/conftest.py\`), not \`Base.metadata.create_all()\`. So the tests check what actually builds the real database: a broken migration fails the tests
- \`alembic check\` compares against the **real** database file. If my local \`data/chairon.db\` is behind head, it fails until I run \`alembic upgrade head\` (hit this on #4)

More from the Alembic docs (the autogenerate and batch pages):

- **Renames look like drop + add.** A renamed table or column comes out as "drop the old, add the new", which would throw the data away. Edit it into a rename by hand
- **Unnamed constraints can't be tracked.** Give every constraint a name, ideally through a naming convention on the metadata, set once:

\`\`\`python
class Base(DeclarativeBase):
    metadata = MetaData(naming_convention={
        "ix": "ix_%(column_0_label)s",
        "uq": "uq_%(table_name)s_%(column_0_name)s",
        "ck": "ck_%(table_name)s_%(constraint_name)s",
        "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
        "pk": "pk_%(table_name)s",
    })
\`\`\`

- **Batch mode drops unnamed CHECK constraints.** With \`render_as_batch=True\`, a SQLite change rebuilds the table ("move and copy", below). The new table is copied from the reflected old one, and **unnamed** CHECKs aren't carried over (Alembic 1.20+ warns; before that it was silent). **Named** CHECKs are kept (since 1.7). One more reason to name them
- Dropping or renaming a column that a named CHECK mentions: drop that CHECK first, in the same batch. Alembic can't link a reflected CHECK to its column

<<diagram:batch-recreate>>`,
            prompts: [
              { q: "Does Alembic autogenerate detect a changed CHECK constraint?", a: "No. By default it doesn't compare CHECK constraints at all; the opt-in plugin (1.19+) only sees named CHECKs being added or removed, never an expression change. Write it by hand." },
              { q: "What happens to CHECK constraints when Alembic batch mode rebuilds a SQLite table?", a: "Named ones are kept (1.7+); unnamed ones are dropped (with a warning since 1.20). Name constraints, e.g. with a MetaData naming convention." },
              { q: "Why keep SQLite migrations small?", a: "SQLite DDL isn't transactional under Alembic: a failure halfway can leave partial changes." },
              { q: "What change will autogenerate not detect?", a: "A change inside a CHECK constraint's expression. Write it by hand." },
              { q: "Why do ChAIron's tests run the real migrations instead of create_all()?", a: "So they test exactly what builds the real database; a broken migration fails the tests." },
            ],
            lesson: "Test the path production takes, not a shortcut next to it.",
          },
          {
            id: "ch-schema-vs-data-mig", label: "Schema vs data migration", title: "Schema migration vs data migration",
            date: "2026-12-31", project: "ChAIron",
            notes: `| | Schema migration | Data migration |
| --- | --- | --- |
| Changes | The **shape** (tables, columns, constraints) | **Rows** (e.g. 60 default categories) |
| Written by | Autogenerate drafts it, I review it | Hand-written |
| Command | \`alembic revision --autogenerate -m "..."\` | \`alembic revision -m "..."\` |
| ChAIron example | \`6a2e22155cc4\` initial schema | \`c0dcf0c60680\` seed default categories |

**Why no \`--autogenerate\` for the seed?** Autogenerate compares **structure** only. Adding rows changes no structure, so there's nothing for it to find.

What \`uv run alembic revision -m "seed default categories"\` does:

- \`uv run\` runs it inside the project's venv, so it uses the project's Alembic
- reads \`alembic.ini\`: \`script_location\` (where \`versions/\` is) and \`file_template\` (date and time in the file name)
- sets the new file's \`down_revision\` to the current head (\`6a2e22155cc4\`), linking it into the chain
- writes a file with empty \`upgrade()\` and \`downgrade()\`. It touches **no database**: I fill it in, and \`upgrade head\` applies it`,
            asked: [
              { q: "What does `uv run alembic revision -m \"seed default categories\"` do?", a: "Writes an empty migration file linked to the current head (down_revision). It touches no database." },
              { q: "Why no --autogenerate?", a: "Autogenerate compares structure only; adding rows changes no structure." },
            ],
            prompts: [
              { q: "Schema migration vs data migration?", a: "Schema changes the shape (autogenerate drafts it); data changes rows (hand-written)." },
              { q: "Does `alembic revision` touch the database?", a: "No. It only writes the file; upgrade head applies it." },
            ],
          },
          {
            id: "ch-seed-migration", label: "Seeding categories (#4)", title: "Seeding the default categories with a data migration (issue #4)",
            date: "2026-12-31", project: "ChAIron", commits: ["80976e3"],
            cornell: {
              rows: [
                { cue: "What it does", notes: `- 19 top-level + 41 subcategories (SDD §3), all \`is_system = 1\`
- Subcategories inherit their parent's kind and realm
- Migration \`c0dcf0c60680\`, merged as PR #20` },
                { cue: "Frozen snapshot", notes: `- A migration must do the **same thing forever**
- The taxonomy is typed out **inside** the migration, not imported from app code
- It uses \`sa.table()\` (a small stand-in with just the columns it inserts), not the ORM model. \`models.py\` describes **today's** schema and will change; this file must keep working years from now` },
                { cue: "Why two bulk_inserts?", notes: `- The database assigns the ids, so **parents go first**
- Then their ids are looked up by name, and each subcategory is inserted with its \`parent_id\`` },
                { cue: "Why does downgrade delete children first?", notes: `- \`PRAGMA foreign_keys = ON\`: a parent can't be deleted while a child still points at it
- Once real rows point at these categories, the downgrade is blocked. A **safe failure**: refusing beats rows pointing at nothing` },
                { cue: "Decision", notes: `- "Partly fixed" (Transportation, Health) means only **Car payment** and **Health > Insurance** are fixed costs: 14 fixed rows in total` },
                { cue: "Verified", notes: `- 13 new tests in \`tests/test_seed_categories.py\` (59 passing). Expected values come from **SDD §3**, not from the migration, so the two can disagree and be caught
- \`alembic check\` failed at first: my local DB was behind head. After \`upgrade head\` it passed
- \`alembic current\` → \`c0dcf0c60680 (head)\`` },
                { cue: "Known gap", notes: `- SQLite treats every \`NULL\` as distinct, so \`UNIQUE(parent_id, name)\` doesn't stop two **top-level** categories with the same name (their \`parent_id\` is NULL)
- Planned fix: a partial unique index, in its own migration` },
              ],
              summary: "A data migration seeds 60 categories from a frozen, typed-out taxonomy: parents first, children deleted first, tested against the spec rather than the code.",
            },
            asked: [
              { q: "Why two bulk_inserts with a lookup in between?", a: "The database assigns ids, so parents go in first; their ids are looked up by name for the subcategories' parent_id." },
              { q: "Why does downgrade() delete children first?", a: "Foreign keys are on: a parent can't be deleted while a child points at it." },
            ],
            prompts: [
              { q: "What is the frozen-snapshot principle for migrations?", a: "A migration must do the same thing forever, so it types its data out and uses sa.table() instead of importing app code or ORM models that will change." },
              { q: "Why do the seed tests take expected values from SDD §3, not from the migration?", a: "So the spec and the code can disagree and the test catches it. Testing code against itself proves nothing." },
              { q: "Why doesn't UNIQUE(parent_id, name) stop two top-level categories with the same name in SQLite?", a: "Their parent_id is NULL, and SQLite treats every NULL as distinct. Fix: a partial unique index." },
            ],
            lesson: "Migrations are frozen in time; test them against the spec, not against themselves.",
          },
        ],
      },
    },

    // ── Python → Packaging & the editor ────────────────────────────────────
    {
      cluster: "python",
      topic: {
        id: "py-packaging", label: "Packaging & layout",
        blurb: "When your own code is a package, flat vs src layouts, and why the editor sees red lines.",
        entries: [
          {
            id: "ch-build-system", label: "[build-system]", title: "[build-system] and uv init --bare",
            date: "2026-12-28", project: "ChAIron", commits: ["2034676"],
            notes: `\`[build-system]\` tells uv "my own code is a package, install it". Without it, uv installs only the libraries, not my code.

\`\`\`toml
[build-system]
requires = ["hatchling"]          # the tool that packages my code
build-backend = "hatchling.build"
\`\`\`

Python finds \`import something\` in two places: the folder the command started in, and the \`.venv\` ("the garage").

- **With** it: uv installs my code into \`.venv\` as an editable install: a small note file (\`_editable_impl_<name>.pth\`) points to my code. Edits show up right away; \`import mycode\` works from anywhere that uses the venv
- **Without** it: no note. \`import app\` only works when Python starts inside \`backend/\`

- **Created with**: Hexmoire: \`[build-system]\` (hatchling) · ChAIron: \`uv init --bare\`
- Own code in \`.venv\`?: Hexmoire: Yes (\`_editable_impl_hexmoire.pth\`) · ChAIron: No
- \`import <my code>\` works from: Hexmoire: anywhere using the venv · ChAIron: only inside \`backend/\`
- **Editor red lines?**: Hexmoire: No · ChAIron: Yes, until the editor is told where to look

\`--bare\` makes the bare minimum \`pyproject.toml\` (name, version, Python). Not a mistake: ChAIron is an app I run, not a library others install. The only side effect is the editor.`,
            asked: [
              { q: "Why does my editor show red 'Import could not be resolved' lines when the tests pass?", a: "uv init --bare left out [build-system], so ChAIron's own code isn't installed in .venv. uv run starts in backend/ and finds everything; the editor starts at the repo root and can't find app or the libraries." },
            ],
            prompts: [
              { q: "What does `[build-system]` make uv do?", a: "Install my own code into .venv as an editable package (a .pth file pointing at it), so imports work from anywhere." },
              { q: "Was `uv init --bare` a mistake for ChAIron?", a: "No: it's an app run from backend/, not an installable library. Only the editor was affected." },
            ],
            lesson: "Tests passing and the editor complaining are two different programs looking in two different places.",
          },
          {
            id: "ch-pyright-fix", label: "pyrightconfig.json", title: "Fixing the editor: pyrightconfig.json vs [build-system]",
            date: "2026-12-28", project: "ChAIron", commits: ["b34b93c", "d6ebdba"],
            notes: `**Pyright** is a type checker: it reads code without running it and flags mistakes (missing imports, wrong argument names, things that might be \`None\`). Pylance, VS Code/Cursor's Python extension, is built on it.

The editor had two problems: (a) it didn't know the venv is \`backend/.venv\`, (b) it didn't know imports start in \`backend/\`.

- \`pyrightconfig.json\`: Fixes (a) venv: Yes · Fixes (b) my code: Yes · Who reads it: Only the editor
- \`[build-system]\`: Fixes (a) venv: No · Fixes (b) my code: Yes · Who reads it: uv (and so Python)

- \`[build-system]\` vs \`--bare\` is the library-vs-app choice. \`pyrightconfig.json\` is only editor settings; Python, pytest, uvicorn and Docker ignore it
- **Chosen:** \`pyrightconfig.json\`, keep \`--bare\`. One small shared file, changes nothing about how the app runs. Result: 10 import errors → 0 (checked with \`uvx pyright\`)
- Switch when code outside \`backend/\` (a script in \`setup/\`) needs to \`import app\`. They don't conflict
- Trade-off: only helps Pyright/Pylance editors; PyCharm has its own setting
- Quick fix, my machine only: Python: Select Interpreter → \`backend/.venv/bin/python\`

Worth fixing even though the code ran: Pyright caught real bugs (\`client\` possibly \`None\` in \`llm/health.py\`, \`_env_file\` in the tests), and they get lost among fake errors.`,
            prompts: [
              { q: "Which fix solves both editor problems (venv location and import root)?", a: "pyrightconfig.json. [build-system] only fixes the import root." },
              { q: "Does pyrightconfig.json change how the app runs in Docker?", a: "No. Only the editor (Pyright/Pylance) reads it." },
              { q: "Why fix red lines on code that runs fine?", a: "Real type errors (like a possible None) get lost among the fake ones." },
            ],
            lesson: "Fake errors hide real ones. Keep the editor clean.",
          },
          {
            id: "ch-flat-vs-src", label: "Flat vs src layout", title: "Flat (app/) vs src (src/<package>/) layout",
            date: "2026-12-29", project: "ChAIron",
            notes: `\`\`\`
Flat (ChAIron)                 Src (Hexmoire)
backend/                       backend/
├── pyproject.toml             ├── pyproject.toml   ← has [build-system]
├── app/        ← the package  ├── src/
│   ├── main.py                │   └── hexmoire/    ← the package
│   └── core/config.py         │       └── config.py
└── tests/                     └── tests/
\`\`\`

The real difference is **how Python finds the package**. Python searches a list of folders (\`sys.path\`), and the folder you run from is on it.

- **Flat:** run from \`backend/\`, and \`backend/app/\` is found right there. No install step; \`uvicorn app.main:app\` just works
- **Src:** \`src/\` is **not** on the list, so \`import hexmoire\` fails until the package is **installed**. \`uv sync\` installs it (editable) because of \`[build-system]\`
- Why anyone wants the extra step: tests run against the package as it would be installed, catching "works on my machine" bugs like a file missing from the package

Who uses which:

- Flat: apps you **run** (FastAPI/Django servers, scripts). FastAPI's own docs use \`app/\`
- Src: packages you **install or ship** (libraries, CLI tools like Hexmoire's)

ChAIron is a server run in Docker, never installed, so flat fits. Folders are named for what they do (package by responsibility), and dependencies point one way: \`config\`/\`db\` at the bottom import nothing else from the app.`,
            asked: [
              { q: "Why are the layouts different (src/hexmoire/ vs app/)?", a: "Flat is found because you run from backend/; src must be installed first. Flat suits apps you run, src suits packages you install or ship." },
            ],
            misstep: {
              believed: "src vs flat was just a style preference.",
              actually: "It changes how Python finds the package: flat relies on the launch folder, src forces an install, which tests the package as shipped.",
            },
            prompts: [
              { q: "Why does `import hexmoire` fail in a src layout until you run uv sync?", a: "src/ isn't on sys.path; the package has to be installed (editable) into the venv first." },
              { q: "Which layout fits a FastAPI server run in Docker, and which a library on PyPI?", a: "Flat for the server; src for the library." },
            ],
            lesson: "Flat for apps you run, src for packages you ship.",
          },
        ],
      },
    },

    // ── Python → HTTP & FastAPI ────────────────────────────────────────────
    {
      cluster: "python",
      topic: {
        id: "py-http", label: "HTTP & FastAPI",
        blurb: "Blocking vs async HTTP, the httpx/httpx2 split, and the FastAPI stack.",
        entries: [
          {
            id: "ch-httpx-vs-requests", label: "httpx vs requests", title: "httpx vs requests: blocking vs async",
            date: "2026-12-28", project: "ChAIron", commits: ["c6d838c"],
            notes: `Both make HTTP requests from my code to another server (e.g. asking the LLM server "are you up?"). Why two exist:

- 1. 2011: \`requests\` makes HTTP easy. Still one of the most used Python packages
- 2. 2014 on: Python adds \`async\`/\`await\`. \`requests\` was built before that and never became async
- 3. 2019: \`httpx\` copies the \`requests\` style but also supports async (and HTTP/2)

**Blocking vs async.** Most of an HTTP request is waiting for the other server.

- Blocking (\`requests\`): a waiter who stands at the kitchen until table 1's food is ready. Every other table waits
- Async (\`httpx\` + \`await\`): the waiter drops off table 1's order, serves other tables, comes back when it's ready

\`\`\`python
# Blocking: the program stops here until the server answers
r = requests.get("http://localhost:11434/api/tags")

# Async: wait for the answer, but let other work run meanwhile
async with httpx.AsyncClient() as client:
    r = await client.get("http://localhost:11434/api/tags")

# httpx also has a blocking mode
r = httpx.get("http://localhost:11434/api/tags")
\`\`\`

Three things checked in the httpx and FastAPI docs:

- **Timeouts**: httpx gives up after **5 seconds** by default (connect, read, write and waiting for a pooled connection). \`requests\` has no default timeout: without \`timeout=\` it can wait forever. A local LLM can be slow, so set it on purpose: \`httpx.AsyncClient(timeout=60.0)\`; \`timeout=None\` turns it off
- **Reuse one client**: a \`Client\` / \`AsyncClient\` keeps a pool of open connections. A new client per request throws that away. One client per app (or per job), closed at shutdown
- **FastAPI and blocking code**: a plain \`def\` route runs in a threadpool, so \`requests\` inside it won't freeze the server. Inside an \`async def\` route it would. The precise rule: no blocking calls inside \`async def\``,
            asked: [
              { q: "Why did Hexmoire use requests then?", a: "Its fetch.py is a script that runs top to bottom and exits: nothing else is waiting, so a blocking call is fine. ChAIron is an async FastAPI server, so it uses httpx." },
            ],
            prompts: [
              { q: "What's httpx's default timeout, and requests'?", a: "httpx: 5 seconds on connect, read, write and pool. requests: none; it can wait forever unless you pass timeout=." },
              { q: "Explain blocking vs async HTTP with the waiter analogy.", a: "Blocking: the waiter stands at the kitchen until one table's food is ready, and everyone waits. Async: the waiter places the order, serves others, and comes back when it's ready." },
              { q: "Why did httpx appear when requests already existed?", a: "requests predates async/await and never became async; httpx keeps its style and adds async (and HTTP/2)." },
            ],
            lesson: "Scripts can block; servers shouldn't.",
          },
          {
            id: "ch-httpx-when", label: "Which HTTP lib, when", title: "Choosing an HTTP library by situation",
            date: "2026-12-28", project: "ChAIron", commits: ["c6d838c"],
            notes: `- **Script that runs and exits (Hexmoire's scraper)**: others waiting: No · Use: Either; \`requests\` is fine
- **Quick one-off script or notebook**: others waiting: No · Use: Either
- **Async web server (FastAPI, ChAIron)**: others waiting: Yes: other users' requests · Use: \`httpx\` (async)
- Tests with FastAPI's \`TestClient\`: others waiting: — · Use: \`httpx\` (\`TestClient\` is built on it)
- **Many requests at once (100 URLs)**: others waiting: Yes · Use: \`httpx\` (async)

Rule of thumb: if the code has \`async def\`, use \`httpx\`. Otherwise either works, so \`httpx\` is a safe default.

Why a project might list both:

- 1. By accident: one added by habit, one because something needed it (Hexmoire lists both but only imports \`requests\`; ChAIron had the same pair)
- 2. Indirectly: another package needs \`requests\` behind the scenes. Normal; \`uv tree\` shows it under that package`,
            prompts: [
              { q: "What's the rule of thumb for picking requests vs httpx?", a: "If the code has async def, use httpx. Otherwise either works, and httpx is a safe default." },
              { q: "Why does an async app suffer if its own code calls requests?", a: "requests blocks, freezing the event loop so no other request is served while it waits." },
            ],
            lesson: "Trade-offs over 'best': the right library depends on whether anything else is waiting.",
          },
          {
            id: "ch-httpx2", label: "The httpx2 warning", title: "Starlette's httpx2 warning, and deciding to wait",
            date: "2026-12-28", project: "ChAIron",
            notes: `The tests print: "Using \`httpx\` with \`starlette.testclient\` is deprecated; install \`httpx2\` instead".

- **Starlette** is the base FastAPI is built on: routing, requests/responses and \`TestClient\` come from it; FastAPI adds Pydantic validation, \`Depends\` and \`/docs\`. \`uv add fastapi\` pulled it in
- \`starlette/testclient.py\` tries \`import httpx2\`; if missing, imports \`httpx\` and warns. If neither, \`TestClient\` doesn't work
- **httpx2**: a fork of \`httpx 0.28.1\`, maintained by Pydantic since May 2026 ("With HTTPX itself seeing limited activity recently, Pydantic is picking up stewardship"). Same API, new import name (\`httpx2\`, \`httpcore2\`). Some behavior changed, e.g. it uses the OS certificate store (\`truststore\`) instead of \`certifi\`
- No date announced for Starlette dropping \`httpx\`

Options:

- 1. Leave it: only a warning, only in tests ← **chosen**
- 2. \`httpx2\` as a test-only dependency: warning gone, but two HTTP libraries again
- 3. Switch everything to \`httpx2\`: one maintained library, but \`ollama\` still needs \`httpx\`

Revisit when adding the \`ollama\`/\`openai\` libraries, or if Starlette sets a date. The warning stays visible as a reminder.`,
            asked: [
              { q: "What is the test warning 'Using httpx with starlette.testclient is deprecated; install httpx2 instead'?", a: "Starlette's TestClient now tries httpx2 first and warns when it falls back to httpx. Nothing is broken." },
            ],
            prompts: [
              { q: "What is httpx2?", a: "Pydantic's maintained fork of httpx 0.28.1: same API, new import name." },
              { q: "Why was 'add httpx2 as a dev dependency' rejected?", a: "It would bring back two HTTP libraries, which is what removing requests had just cleaned up." },
              { q: "What decides when to revisit the httpx2 question?", a: "Adding the ollama/openai libraries, or Starlette announcing a date to drop httpx." },
            ],
            lesson: "A warning you've decided to leave is a reminder, not noise. Write down when to revisit it.",
          },
          {
            id: "ch-fastapi-stack", label: "FastAPI stack", title: "FastAPI, uvicorn, pydantic-settings: who does what",
            date: "2026-12-28", project: "ChAIron", commits: ["30c8746"],
            notes: `- **Starlette**: the async web toolkit underneath (routing, requests, responses, \`TestClient\`)
- **FastAPI**: on top of Starlette. Python functions become URLs; adds Pydantic validation, \`Depends\`, and the automatic \`/docs\` page
- **uvicorn**: the server that listens on port 8000 and hands requests to FastAPI. FastAPI is the kitchen; uvicorn is the front door
- **pydantic-settings**: reads \`.env\` and environment variables into a typed \`Settings\` class that FastAPI can hand to routes
- **httpx**: outgoing HTTP (pinging the LLM server) and the engine under \`TestClient\`

Issue #2's files: \`core/config.py\`, \`llm/health.py\`, \`api/health.py\`, \`main.py\`.

<<diagram:fastapi-stack>>

- uvicorn speaks **ASGI**, the standard interface between async Python servers and apps, so another ASGI server could replace it
- \`TestClient\` skips uvicorn and the network: it hands requests straight to the app, in the same process (FastAPI docs). Its default base URL is \`http://testserver\`
- \`async def\` routes run on the event loop. Plain \`def\` routes run in a **threadpool**, so blocking code in them doesn't freeze the server. Blocking code inside an \`async def\` route does (FastAPI docs, "Concurrency and async / await")`,
            prompts: [
              { q: "How does FastAPI run a route declared with plain def instead of async def?", a: "In a threadpool, so blocking I/O in it doesn't block the event loop. Blocking calls inside an async def route do block it." },
              { q: "What does FastAPI add on top of Starlette?", a: "Pydantic validation, dependency injection (Depends) and the automatic /docs page." },
              { q: "uvicorn vs FastAPI in one line?", a: "uvicorn is the server listening on the port (front door); FastAPI is the app that handles requests (kitchen)." },
            ],
          },
          {
            id: "ch-health-endpoint", label: "/api/health", title: "The health endpoint and reduced mode",
            date: "2026-12-28", project: "ChAIron", commits: ["30c8746", "e1055c3"],
            notes: `Built issue #2 with Claude Code: \`GET /api/health\` returns **200** with \`reduced_mode: true\` while Ollama is off, plus 7 tests. Merged as PR #14 into \`develop\`.

- The app is healthy even with no model: "no model" means **reduced mode**, not a broken app (ADR-0009)
- The \`db\` part says \`not_configured\` until issue #3 wires up the database
- Pyright caught \`client\` possibly being \`None\` in \`llm/health.py\`
- Issue #2 stays open until \`develop\` → \`main\` at the end of M0 ("Closes #2" fires then)

Correction (GitHub docs, see "Closes #1 only fires on the default branch"): a \`Closes #2\` in the description of a PR into \`develop\` is ignored; it doesn't wait for later. Issue #2 closes at the develop → main merge only if **that** PR's description (or a commit message that lands on \`main\`) says \`Closes #2\`. (Since 2026-12-31 \`develop\` is the default branch, so PRs into it close their issues directly.)`,
            prompts: [
              { q: "What does ChAIron's /api/health return while Ollama is off?", a: "200 OK with reduced_mode: true. The app still works without a model." },
              { q: "Why doesn't merging PR #14 into develop close issue #2?", a: "'Closes #2' only fires when the change reaches the default branch, main." },
            ],
            lesson: "Report degraded, don't fail: a missing model is a mode, not an error.",
          },
          {
            id: "ch-health-vs-compose", label: "health.py vs Compose", title: "Why health.py exists when Docker Compose has healthchecks",
            date: "2026-12-30", project: "ChAIron", commits: ["5a7d039", "aa8b555"],
            notes: `**Compose only asks; \`health.py\` answers.**

- Compose's \`healthcheck:\` runs a command (e.g. \`curl -f http://localhost:8000/api/health\`) and reads the exit code. It doesn't know what "healthy" means for ChAIron
- \`health.py\` is the \`GET /api/health\` endpoint that checks the database and the LLM and says what's broken

ChAIron has no Compose file yet. \`health.py\` exists now for SRS FR-SETUP-08 (the UI shows AI status): the frontend \`HealthBadge\` calls it.

**One endpoint, three users**: the UI badge (now), me with \`curl\` while debugging (now), Compose (later).

- Returns **200 + \`degraded\`** instead of an error, so the page meant to explain problems still works
- \`db\` used to be hard-coded \`not_configured\`. Now \`core/db_health.py\` checks: the file opens read-only → \`alembic_version\` exists → its revision is the newest migration (head). Anything else → \`error\`

Backed by: separation of concerns (the app defines healthy, the platform asks) · the health-check endpoint pattern · fail visibly, not loudly.`,
            misstep: {
              believed: "Health checks are a Docker feature, set up in the Compose file.",
              actually: "The app defines what healthy means. Docker, Kubernetes and load balancers only call the endpoint and read the answer.",
            },
            asked: [
              { q: "I'm confused why we have health.py. I thought health was only set up in a Docker Compose file.", a: "Compose only asks (runs curl, reads the exit code); health.py answers (checks the DB and the LLM). The UI badge uses it now, Compose later." },
            ],
            prompts: [
              { q: "Docker healthcheck vs /api/health: who does what?", a: "The healthcheck asks (runs a command, reads the exit code); the app's endpoint decides what healthy means and reports it." },
              { q: "What three checks make ChAIron's db status ok?", a: "The file opens read-only, alembic_version exists, and its revision is the head migration." },
              { q: "Why return 200 with degraded instead of an error code?", a: "So the page that explains problems keeps working; the body says what's broken." },
            ],
            lesson: "The app defines healthy; the platform only asks.",
          },
        ],
      },
    },

    // ── Python → Python language ───────────────────────────────────────────
    {
      cluster: "python",
      topic: {
        id: "py-lang", label: "Python language",
        blurb: "Language features met along the way.",
        entries: [
          {
            id: "ch-decorators", label: "Decorators", title: "Decorators: @field_validator on top of @classmethod",
            date: "2026-12-29", project: "ChAIron",
            cornell: {
              rows: [
                { cue: "What is a decorator?", notes: `- A function that takes a function and returns one
- \`@deco\` above \`def f\` is shorthand for \`f = deco(f)\`
- ELI5: a sticker on a function. It either changes how the function works or tells someone about it` },
                { cue: "Stacking order", notes: `- Applied **bottom-up**: \`field_validator("data_dir")(classmethod(f))\`
- Pydantic's docs: \`@classmethod\` goes **below** \`@field_validator\`. Swapped, the validator isn't set up correctly` },
                { cue: "@classmethod", notes: `- The function gets the class (\`cls\`), not an object (\`self\`)
- Needed because validation runs before the object exists (the recipe, not the cake)` },
                { cue: "@field_validator(\"data_dir\")", notes: `- Pydantic v2. Registers the function as the "bouncer" for \`data_dir\`
- Pydantic runs it on the value first: a returned value is kept, a raised error rejects it` },
                { cue: "Decorator factory", notes: `- \`field_validator("data_dir")\` takes an argument, so it runs first and **returns** the real decorator` },
              ],
              summary: "A decorator is f = deco(f). Stacked ones apply bottom-up, so @classmethod sits below @field_validator. A decorator with arguments is a factory that returns the decorator.",
            },
            asked: [
              { q: "What are decorators in Python? I don't get @field_validator(\"data_dir\") on top of @classmethod.", a: "A function that takes a function and returns one; @deco is f = deco(f). Stacked decorators apply bottom-up. @classmethod gives the class, because validation runs before an object exists; @field_validator registers the function as the validator for that field." },
            ],
            prompts: [
              { q: "Rewrite `@deco` above `def f` without the @ syntax.", a: "f = deco(f)." },
              { q: "In which order do stacked decorators apply, and where must @classmethod go relative to @field_validator?", a: "Bottom-up. @classmethod goes below @field_validator." },
              { q: "Why is a validator a classmethod?", a: "Validation runs before the object exists, so it receives the class (cls), not an instance (self)." },
            ],
          },
          {
            id: "ch-decorator-kinds", label: "Registration deco", title: "What the practice is called: registration and declarative style",
            date: "2026-12-29", project: "ChAIron",
            notes: `- In general: **decorators** (Python's name), built on **higher-order functions** (functions that take or return functions). The idea comes from the **decorator pattern**: wrap something to add behavior without editing it
- \`@field_validator\` specifically is a **registration decorator**: it doesn't change the function; it tells a framework to call it later (a **hook** / **callback**). FastAPI's \`@app.get("/health")\` and SQLAlchemy's \`@event.listens_for\` work the same way
- The overall style is **declarative programming**: you say what a function is for, right next to it, instead of wiring it up somewhere else

Backed by: functions are first-class objects; separation of concerns; DRY; open/closed principle.`,
            asked: [
              { q: "What is this practice called?", a: "Decorators, built on higher-order functions, from the decorator pattern. @field_validator is a registration decorator (a hook/callback), and the style is declarative." },
            ],
            prompts: [
              { q: "What's a registration decorator? Give two examples.", a: "One that doesn't change the function but tells a framework to call it later: Pydantic's @field_validator, FastAPI's @app.get(...), SQLAlchemy's @event.listens_for." },
              { q: "What's a higher-order function?", a: "A function that takes or returns another function." },
            ],
            lesson: "Many decorators don't change anything: they register a function for later.",
          },
          {
            id: "ch-generator-iterator", label: "Generator vs Iterator", title: "Generator vs Iterator: why Pyright rejected gen.close()",
            date: "2026-12-30", project: "ChAIron", commits: ["2e9e7a5", "f07db9e"],
            notes: `- \`db.py\` typed the FastAPI dependencies as \`Iterator[Session]\`. The tests call \`gen.close()\`, and Pyright said \`Iterator\` has no \`.close()\`
- \`Iterator\` promises only \`next()\`. \`Generator\` is the more specific kind: what Python creates for any function with \`yield\`, and it adds \`.send()\`, \`.throw()\`, \`.close()\`
- The code worked at runtime (the object really is a generator); only the label was too vague. Fix: \`Generator[Session]\` / \`Generator[Connection]\`
- \`gen.close()\` matters: it runs the code after \`yield\`, which closes the session or connection (acts out "the request finished")
- ELI5: labeling a car a "vehicle". True, but then nobody can count on a trunk

\`\`\`
def get_session() -> Generator[Session]:
    session = SessionLocal()
    try:
        yield session          # FastAPI hands this to the route
    finally:
        session.close()        # runs on gen.close() / end of request
\`\`\``,
            asked: [
              { q: "What was the problem between Generator and Iterator?", a: "The dependencies were typed Iterator[Session]; Iterator only promises next(), so Pyright rejected gen.close(). The object is really a Generator, which adds send/throw/close. Fix the label." },
            ],
            prompts: [
              { q: "What does Generator add over Iterator?", a: ".send(), .throw() and .close(), on top of next()." },
              { q: "Why did the code run fine even though Pyright complained?", a: "The runtime object really was a generator; type hints are promises checked by tools, and the label promised less than the object had." },
              { q: "What does gen.close() do to a yield-based dependency?", a: "Runs the code after yield (the finally block), closing the session or connection, like the end of a request." },
            ],
            lesson: "Type hints are promises about which methods exist; tools check the label, not the object.",
          },
        ],
      },
    },

    // ── Networking → Hosting & remote access ───────────────────────────────
    {
      cluster: "net",
      topic: {
        id: "net-hosting", label: "Hosting & remote access",
        blurb: "Using a local-first app from a phone, moving the model elsewhere, and what cloud hosting would change.",
        entries: [
          {
            id: "ch-phone-thin-client", label: "Phone as thin client", title: "Using ChAIron from the phone",
            date: "2026-12-29", project: "ChAIron",
            notes: `Already the design (ADR-0001): the phone is a **thin client** (a PWA) over **Tailscale**; FastAPI, SQLite and the model run on my computer.

\`\`\`
Phone (PWA) ──Tailscale──► My computer: FastAPI + SQLite + Ollama
\`\`\`

- Thin client: the phone only draws; logic lives on the server
- Private network over public exposure: Tailscale instead of building logins and a public site`,
            asked: [
              { q: "Can I use the app from my phone with all the compute elsewhere?", a: "Yes, that's already the design (ADR-0001): the phone is a PWA over Tailscale; FastAPI, SQLite and the model run on my computer." },
            ],
            prompts: [
              { q: "How does ChAIron reach the phone without a public website?", a: "A PWA over Tailscale, a private network between my devices." },
            ],
            lesson: "A private network can replace a whole login system.",
          },
          {
            id: "ch-remote-model", label: "Model on another box", title: "Running the model on another machine",
            date: "2026-12-29", project: "ChAIron",
            notes: `The model's location is a **setting**, not a code change.

\`\`\`
Phone ──► Laptop: FastAPI + SQLite ──Tailscale──► Gaming PC: Ollama (GPU)
\`\`\`

- **Same computer**: Settings: \`ollama\`, \`http://localhost:11434\` · Privacy: Nothing leaves
- **Another machine I own**: Settings: \`ollama\`, \`http://<tailscale-name>:11434\` · Privacy: Stays on my devices
- **Rented GPU (vLLM/Ollama)**: Settings: \`openai_compat\`, \`https://...\` · Privacy: Descriptions go to that server
- **Hosted model API**: Settings: \`openai_compat\` / new adapter · Privacy: Goes to the provider (post-v1, opt-in)

\`LLM_BASE_URL\` points at the machine; \`LLM_PROVIDER=openai_compat\` switches to any OpenAI-compatible server. Ports and adapters: \`llm/\` hides which one it is.`,
            asked: [
              { q: "Can the model run on another machine?", a: "Yes, it's a setting: LLM_BASE_URL to a gaming PC over Tailscale, or LLM_PROVIDER=openai_compat for a rented GPU or API." },
            ],
            prompts: [
              { q: "Which two settings move ChAIron's model to another machine or provider?", a: "LLM_BASE_URL (where) and LLM_PROVIDER (ollama or openai_compat)." },
              { q: "What's the privacy cost of a rented GPU?", a: "Transaction descriptions are sent to that server." },
            ],
          },
          {
            id: "ch-cloud-ab", label: "Cloud: A vs B", title: "Two meanings of cloud hosting",
            date: "2026-12-29", project: "ChAIron",
            notes: `- **Folder structure**: A: my own copy on a cloud server: Same · B: a hosted service for many users: Same + new modules (\`core/auth.py\`)
- **Database**: A: my own copy on a cloud server: SQLite still fine on a persistent disk · B: a hosted service for many users: Postgres (several server copies can't share one SQLite file)
- **Data model**: A: my own copy on a cloud server: Unchanged · B: a hosted service for many users: \`user_id\` on every table and query (the expensive part)
- **Local-first promise**: A: my own copy on a cloud server: Kept if the server is mine · B: a hosted service for many users: Broken; needs ADRs replacing 0001/0002

The folder structure survives hosting changes because \`core/db.py\` and \`llm/\` hide SQLite and Ollama (ports and adapters). The real cost of going multi-user is in the **data model**.

Backed by: 12-factor config (same code everywhere, only environment variables differ); cost of change lives in the data model.`,
            asked: [
              { q: "Would the file structure change if the backend were hosted in the cloud?", a: "Barely. (A) my own copy on one server: same code; settings and deploy change. (B) a hosted service for many users: Postgres, logins, user_id on every table. B is the expensive one." },
            ],
            prompts: [
              { q: "Why is option B (hosted, many users) so much more expensive than option A?", a: "It needs user_id on every table and query, Postgres, and logins: a data-model change, not a folder change." },
              { q: "Why doesn't the folder structure change between local and cloud?", a: "core/db.py and llm/ hide SQLite and Ollama behind adapters; only settings change." },
            ],
            lesson: "Folders are cheap to move; a missing user_id isn't.",
          },
        ],
      },
    },

    // ── Philosophies → Engineering principles ──────────────────────────────
    {
      cluster: "philosophy",
      topic: {
        id: "philosophy-principles", label: "Engineering principles",
        blurb: "The named ideas behind ChAIron's choices: I asked for the philosophy behind every answer.",
        entries: [
          {
            id: "ch-ph-layers", label: "Layers & leaks", title: "Layered architecture and leaky abstractions",
            date: "2026-12-28", project: "ChAIron", commits: ["83905e2"],
            notes: `- **Layered architecture**: each layer does one job and talks only to the one below. Code → SQLAlchemy → driver → database; swap one without the others noticing
- **Law of Leaky Abstractions** (Joel Spolsky): every layer that hides complexity eventually leaks, and you need what's underneath. SQLAlchemy hides SQL, but slow queries, locks and indexes still need SQL thinking. Learn SQL anyway
- **Object-relational impedance mismatch**: Python thinks in objects, databases in tables; translating costs something. It's why ORMs exist, and why the ORM is slower for bulk work
- **Database portability (with limits)**: SQLite → Postgres is mostly config with SQLAlchemy, but \`COPY\` and SQLite \`PRAGMA\`s don't carry over. Leaky again
- **Ports and adapters**: \`core/db.py\` and \`llm/\` hide SQLite and Ollama, so swapping them doesn't move folders
- Origin: Dijkstra's THE operating system (1968) was built as strict layers, each one proven before the next was added on top
- The test of a good layer is **information hiding** (David Parnas, 1972): it hides a decision likely to change (which database, which driver), not just a step in a process

Philosophies behind it:

- **Abstraction is a new level of precision**: "the purpose of abstraction is not to be vague, but to create a new semantic level in which one can be absolutely precise" (Dijkstra, 1972)
- **Know one level down**: use the abstraction every day, but understand the layer beneath, because that's where the leaks come from
- **Separation of concerns** (Dijkstra, 1974): each layer worries about one thing`,
            prompts: [
            { q: "What kind of decision should a layer hide, according to Parnas?", a: "A decision likely to change (which database, which driver), not merely a processing step." },
              { q: "What does the Law of Leaky Abstractions say, and what does it mean for SQLAlchemy?", a: "Every abstraction eventually leaks what it hides. SQLAlchemy hides SQL, but performance, locks and indexes still need SQL knowledge." },
              { q: "What is the object-relational impedance mismatch?", a: "Objects and tables model data differently; translating between them costs effort and speed. It's why ORMs exist." },
            ],
            lesson: "Use the layer, but learn what's under it: it will leak.",
          },
          {
            id: "ch-ph-db-patterns", label: "Fowler's DB patterns", title: "Data Mapper, Unit of Work, Identity Map",
            date: "2026-12-28", project: "ChAIron", commits: ["83905e2"],
            notes: `From Martin Fowler's "Patterns of Enterprise Application Architecture":

- **Data Mapper**: a separate layer moves data between objects and tables; objects don't know the database. That's SQLAlchemy's ORM
  - Opposite: **Active Record** (Django ORM), where each object saves itself
- **Unit of Work**: collect changes and save them together in one transaction. That's SQLAlchemy's \`Session\`. Fits "an import commits all or nothing" (NFR-REL-01)
- **Identity Map**: each row is one object in memory, so changes never conflict. Part of the ORM's per-row cost
- **SQLAlchemy's own philosophy**: don't hide the database. Offer Core and ORM; drop down when needed`,
            prompts: [
              { q: "Data Mapper vs Active Record?", a: "Data Mapper: a separate layer maps objects to tables and objects don't know the database (SQLAlchemy). Active Record: each object saves itself (Django ORM)." },
              { q: "Which SQLAlchemy object is the Unit of Work, and which ChAIron requirement does it fit?", a: "The Session. It fits 'an import commits all or nothing'." },
            ],
          },
          {
            id: "ch-ph-optimization", label: "Don't optimize early", title: "Premature optimization, measure, hot path",
            date: "2026-12-28", project: "ChAIron", commits: ["83905e2"],
            notes: `- **Premature optimization** (Knuth: "the root of all evil"): don't complicate code for speed before you know there's a problem. Raw psycopg for speed would trade simplicity for an unnoticeable gain
- **Measure, don't guess**: find slow spots with real timings (profiling). If imports feel slow, time them first
- **Optimize the hot path**: a small part of the code takes most of the time; speed up only that. Bulk insert with Core, ORM everywhere else`,
            prompts: [
              { q: "Imports feel slow. What's the first step?", a: "Measure: time it or profile it before changing anything." },
              { q: "What does 'optimize the hot path' mean for ChAIron's database code?", a: "Use Core or bulk tools for the one slow bulk import; keep the ORM everywhere else." },
            ],
            lesson: "Measure first, then fix only the hot path.",
          },
          {
            id: "ch-ph-simplicity", label: "YAGNI, KISS, boring", title: "YAGNI, KISS, boring technology, trade-offs",
            date: "2026-12-28", project: "ChAIron", commits: ["83905e2"],
            notes: `- **YAGNI** (You Aren't Gonna Need It): don't add tools or layers until you need them. Why Hexmoire's raw SQL was fine for 4 tables
- **KISS** (Keep It Simple): the simplest thing that works is easiest to understand and fix. SQLite over a Postgres server for one user (ADR-0002)
- **Choose boring technology** (Dan McKinley): prefer mature tools and spend the "risky" budget on what makes the project special. SQLite, SQLAlchemy and Alembic are old and well documented; ChAIron's new parts are the AI and A2UI
- **Trade-offs over "best"**: no tool is best in general, only for a situation. \`requests\` for Hexmoire's script, \`httpx\` for ChAIron's server`,
            prompts: [
              { q: "What does 'choose boring technology' mean for ChAIron?", a: "Use mature, well-documented tools (SQLite, SQLAlchemy, Alembic) and spend the risk budget on what's new: the AI and A2UI." },
              { q: "Why isn't it inconsistent that Hexmoire uses raw SQL and ChAIron uses SQLAlchemy?", a: "Trade-offs over 'best': 4 stable tables vs 15 changing ones. YAGNI applies to the smaller one." },
            ],
            lesson: "Spend your novelty budget on what makes the project special.",
          },
          {
            id: "ch-ph-schema-code", label: "Schema as code", title: "Single source of truth, schema as code, evolutionary design",
            date: "2026-12-28", project: "ChAIron", commits: ["83905e2"],
            notes: `- **Single source of truth / DRY**: define each fact once so copies can't drift. Option A (models) over Option B (SQL copied into the migration); one \`config.py\` owns settings
- **Evolutionary database design** (Fowler & Sadalage, "Refactoring Databases"): schema changes in small, versioned, repeatable steps, like code. That's Alembic; Hexmoire's "runs once on first start" has no path for later changes
- **Schema as code / reproducibility**: the database structure lives in git, and every machine builds the same thing with \`alembic upgrade head\` (Mac, Docker, CI)`,
            prompts: [
              { q: "What is evolutionary database design?", a: "Changing the schema in small, versioned, repeatable steps (migrations), the way code changes." },
              { q: "Why does single source of truth favor autogenerating migrations from models?", a: "The schema is defined once (the models); hand-copied SQL would be a second copy that can drift." },
            ],
          },
          {
            id: "ch-ph-safety", label: "Safe by default", title: "Secure by default, least privilege, defense in depth",
            date: "2026-12-28", project: "ChAIron", commits: ["83905e2"],
            notes: `- **Secure by default**: the easy way should be the safe way. SQLAlchemy passes values separately from the SQL, so no SQL injection; with a raw driver you must remember every time
- **Least privilege**: give each part only the access it needs. Analytics and the AI get a read-only connection
- **Defense in depth**: several independent safeguards. The read-only connection has two locks (\`mode=ro\` + \`query_only\`); banks stack encryption, access control and audit logs
- **Defaults aren't always safe**: SQLite's foreign keys are off for compatibility. Check what a default protects`,
            prompts: [
              { q: "How does SQLAlchemy make 'secure by default' concrete?", a: "It sends values separately from the SQL (parameters), so string-built SQL injection doesn't happen by accident." },
              { q: "Give ChAIron's example of defense in depth.", a: "The read-only connection has two independent locks: mode=ro in the URL and PRAGMA query_only = ON." },
            ],
            lesson: "Make the safe way the easy way, then add a second lock.",
          },
        ],
      },
    },

    // ── Philosophies → How I learn ─────────────────────────────────────────
    {
      cluster: "philosophy",
      topic: {
        id: "philosophy-learning", label: "How I learn",
        blurb: "Whether my way of learning with Claude Code works, and how to close the gap.",
        entries: [
          {
            id: "ch-learn-working", label: "What's working", title: "What's working in how I learn",
            date: "2026-12-28", project: "ChAIron", commits: ["83905e2"],
            notes: `I asked for the **philosophies** behind answers from now on, not just facts, and asked whether this is a good way to learn. Mostly yes:

- **Asking "why", not just "how"**: Philosophy: **Elaborative interrogation** · Example: "Why did Hexmoire use \`requests\`?" → a rule (scripts vs servers)
- **Learning the philosophies**: Philosophy: **Mental models / transfer**: principles carry over; commands go out of date · Example: Knowing "layers" makes any stack "which layer is this?"
- **Comparing with what I built**: Philosophy: **Building on what I know** · Example: Hexmoire vs ChAIron for \`requests\`, \`[build-system]\`, the database
- **Learning inside a real project**: Philosophy: **Just-in-time learning** · Example: Learned Pyright because red lines showed up
- **Writing it in the journal**: Philosophy: **Writing to learn**: own words reveal gaps · Example: This journal`,
            asked: [
              { q: "Is asking 'why', comparing with Hexmoire and asking for philosophies a good way to learn?", a: "Mostly yes: elaborative interrogation, transfer, building on what I know, just-in-time learning, writing to learn. The gap is that Claude Code does most of the doing." },
            ],
            prompts: [
              { q: "What is elaborative interrogation?", a: "Asking 'why does this work this way?', which sticks better than memorized steps." },
              { q: "Why learn the philosophy behind a tool instead of only its commands?", a: "Principles transfer to new tools; commands go out of date." },
            ],
          },
          {
            id: "ch-learn-gap", label: "The doing gap", title: "The gap: Claude Code is doing most of the doing",
            date: "2026-12-28", project: "ChAIron", commits: ["83905e2"],
            notes: `- **Generation effect / desirable difficulties** (Robert Bjork): I remember what I produce much better than what I read. Struggle that feels slow is often what makes it stick
- Right now Claude Code writes the code, runs the commands and writes the journal. I read and ask questions
- Risk: the **illusion of competence**. Explanations feel clear when I read them; that's different from doing it alone
- Test: could I write \`core/config.py\` from scratch tomorrow without looking? If not, that's the gap`,
            prompts: [
              { q: "What is the generation effect?", a: "You remember what you produce much better than what you only read." },
              { q: "What's the illusion of competence, and how do you test for it?", a: "Feeling you understand because an explanation reads clearly. Test: can you rebuild it from scratch without looking?" },
            ],
            lesson: "Clear to read is not the same as able to do.",
          },
          {
            id: "ch-learn-close", label: "Closing the gap", title: "How to close the gap",
            date: "2026-12-28", project: "ChAIron", commits: ["83905e2"],
            notes: `- **Predict before the explanation** (retrieval practice): guess first, even wrong. "I think SQLAlchemy's session does X. Right?"
- **I type, Claude Code guides** (deliberate practice): I write \`core/db.py\`, Claude Code reviews
- **Explain it back** (Feynman technique): write the journal entry from memory first, then get it checked
- **Break things on purpose** (learning from failure): delete \`pyrightconfig.json\` and watch the red lines return; write through the read-only connection and read the error
- **Go to the source** (primary sources over summaries): official docs and code, like Starlette's \`testclient.py\`
- **Verify claims**: Claude Code said \`openai\` depends on \`httpx\`; PyPI showed \`httpx2\`
- **Come back later** (spaced repetition): reread a section days later and quiz myself on the Q&As

**Decision (Dec 29):** a mix. For each step of issue #3, Claude Code explains first, then I decide whether to hand-write it (Claude Code reviews) or let Claude Code write it.`,
            prompts: [
              { q: "Name four ways to close the 'Claude does the doing' gap.", a: "Predict first (retrieval), I type and Claude reviews (deliberate practice), explain it back (Feynman), break things on purpose, go to the source, verify claims, spaced repetition." },
              { q: "What did I decide about who writes the code for issue #3?", a: "A mix: Claude Code explains each step first, then I choose per step whether to hand-write it or let Claude Code write it." },
            ],
            lesson: "Guess first, type it myself, then check.",
          },
        ],
      },
    },
    // ── Dec 31 evening sync: M1's ingestion pipeline and money.py ──
    {
      cluster: "money",
      topic: {
        id: "money-m1", label: "M1 ingestion pipeline",
        blurb: "How a Chase CSV becomes transactions in M1: the file map, the flow, and one row followed through it.",
        entries: [
          {
            id: "ch-m1-file-map", label: "M1 file map", title: "The M1 file map: what each ingestion file does (SDD v0.6 §2.2)",
            date: "2026-12-31", project: "ChAIron", commits: ["8e8381a", "48545a5"],
            notes: `Proposed in \`journal_m1.md\` §3, adopted into SDD v0.6 §2.2. ✅ exists today · 🆕 built in M1 · ◻ empty placeholder today.

Update 2027-01-01 (PR #35): \`schemas.py\`, \`profiles/*.toml\`, \`profile.py\`, \`fingerprint.py\`, \`hooks/\` and \`csv_engine.py\` now exist (steps 2–3). Next: \`validate.py\`, then \`dedup.py\`.

\`\`\`
backend/app/
├── core/config.py ✅ · db.py ✅ · db_health.py ✅ · money.py ✅ (#26)
├── domain/models.py ✅ (15 tables)
├── ingestion/ ◻
│   ├── schemas.py 🆕       RawTxn, ParsedFile, ImportPreview
│   ├── profiles/*.toml 🆕  chase_csv.toml ("code sheet" per layout)
│   ├── profile.py 🆕       load + validate a profile
│   ├── fingerprint.py 🆕   header hash → profile
│   ├── csv_engine.py 🆕    any CSV + profile → RawTxn (description copied as-is)
│   ├── hooks/chase.py 🆕   pending detection, TRANSACTION# extraction
│   ├── validate.py 🆕      malformed rows (block), balance continuity, coverage
│   ├── dedup.py 🆕         dedup_desc (frozen) + dedup_key
│   ├── pending.py 🆕       pending→posted reconciliation
│   ├── transfers.py 🆕     TRANSACTION# first, then amount ±3 days
│   ├── service.py 🆕       preview → commit (one DB transaction) → rollback
│   └── adapters/ ◻         non-tabular formats (OFX/PDF), post-v1
├── api/imports.py 🆕       POST /imports · GET /imports/{id} · commit · rollback
└── categorize/ ◻ + llm/    M2: merchants, categories, LLM calls
\`\`\`

<<diagram:ingestion-m1>>

| Question | File |
| --- | --- |
| Which bank is this file? | \`fingerprint.py\` → \`profiles/*.toml\` |
| Who reads the CSV? | \`csv_engine.py\` (cells → RawTxn; description copied as-is) |
| Who converts money? | \`money.py\` |
| Who knows Chase quirks? | \`hooks/chase.py\` |
| Who rejects bad files, checks balances? | \`validate.py\` |
| Who "cleans" text in M1? | only \`dedup.py\` (\`dedup_desc\`: spaces + uppercase, for the key) |
| Who spots duplicates? | \`dedup.py\` + \`UNIQUE(account_id, dedup_key)\` |
| Who handles pending? | \`hooks/chase.py\` (detect) + \`pending.py\` (match) |
| Who pairs transfers? | \`transfers.py\` |
| Who runs it all, saves, undoes? | \`service.py\` |
| Where is the LLM? | not in M1 (optional profile pre-fill later); M2 \`categorize/\` + \`llm/\` |
Philosophies behind it:

- **Pipes and filters** (Unix; Enterprise Integration Patterns): each file is one stage that takes input and passes output to the next, so stages can be tested and replaced alone
- **One question, one file**: the table works because every question has exactly one answer; two files answering the same question is a design smell
- **Exact before clever**: M1 only reads and checks facts; anything that guesses (merchants, categories) waits for M2`,
            prompts: [
            { q: "What is the pipes-and-filters style?", a: "A chain of independent stages, each transforming input into output for the next, so each can be tested and replaced alone." },
              { q: "Which file is the 'conductor' of an import?", a: "service.py: preview → commit (one DB transaction) → rollback." },
              { q: "Which two files handle pending rows, and how do they split the work?", a: "hooks/chase.py detects them; pending.py matches them to posted rows." },
              { q: "Who is allowed to change description text in M1?", a: "Only dedup.py, and only inside the dedup hash (dedup_desc)." },
              { q: "What happens when validate.py finds a malformed row?", a: "The whole file is blocked." },
            ],
          },
          {
            id: "ch-ingest-walkthrough", label: "One row, step by step", title: "One made-up row through ingestion, levels 1–2",
            date: "2026-12-31", project: "ChAIron", commits: ["9be2ba4"],
            notes: `Following a made-up row: \`DEBIT,11/07/2026,STARBUCKS STORE 12345 SEATTLE WA,-7.95,DEBIT_CARD,1234.56,,\`

- \`api/imports.py\` = the front door (receives the upload). \`service.py\` = the manager (calls every step in order; saves nothing until commit)
- \`fingerprint.py\`: hashes only the header row → "this is the Chase checking layout". A changed header → "unknown layout", not wrong data. Like recognizing a form by its layout before reading any numbers
- \`profile.py\` + \`profiles/chase_csv.toml\`: the profile is facts, no code. \`profile.py\` loads it and checks it's complete
- \`csv_engine.py\`: follows the profile row by row → one \`RawTxn\` per row. Date text → date; \`-7.95\` and \`1234.56\` → \`money.py\` → \`-795\`, \`123456\`; description copied exactly; \`DEBIT_CARD\` → \`card\`
- \`hooks/chase.py\`: after all rows: \`detect_pending\`, \`extract_transaction_ref\`
- Level 2 does **not** clean descriptions or pick merchants: that's M2

Principle: M1 must be exact; merchant naming is a best guess, so it waits.
Philosophies behind it:

- **Recognize before you read**: checking the header first means a changed layout fails loudly instead of producing wrong numbers
- **Keep the original**: the description is copied as-is, so any later cleaning can be redone from the source
- **Convert once, at the border**: money becomes integer cents in one place, and nothing after it sees text or floats`,
            prompts: [
            { q: "Why does the walkthrough copy the description exactly instead of cleaning it?", a: "Keeping the original means later cleaning or merchant naming can always be redone from the source." },
              { q: "What does fingerprint.py hash, and why only that?", a: "Only the header row: it identifies the layout before any data is read." },
              { q: "What does csv_engine.py turn DEBIT_CARD into?", a: "The row kind card (from the profile's Type → row kind map)." },
            ],
          },
        ],
      },
    },
    {
      cluster: "money",
      topic: {
        id: "money-cents", label: "Money as numbers",
        blurb: "Why every amount is a whole number of cents, and the one module allowed to convert.",
        entries: [
          {
            id: "ch-money-py", label: "money.py", title: "money.py: text ⇄ integer cents, the only place that converts (#26)",
            date: "2026-12-31", project: "ChAIron", commits: ["b4a9707"],
            notes: `**Job:** turn CSV text (\`"-7.95"\`) into an exact whole number of cents (\`-795\`), and back into \`"-$7.95"\` for display. ELI5: a bank teller who counts every coin, writes one clean number, and refuses anything that looks wrong.

| Function | For | Examples |
| --- | --- | --- |
| \`to_cents(text)\` | the Amount cell | \`"-7.95"\` → -795 · \`"$1,234.56"\` → 123456 · \`"(7.95)"\` → -795 · \`"12"\` → 1200 · \`".50"\` → 50 · \`"2.675"\` → error |
| \`to_cents_or_none(text)\` | the Balance cell (blank on pending rows) | \`""\` or \`" "\` → None |
| \`format_cents(cents)\` | display only | -795 → \`"-$7.95"\` · 0 → \`"$0.00"\` |

\`to_cents\` steps: strip spaces → \`(7.95)\` means negative → remove one \`$\` (before or after the sign) → a strict regex (correct thousands commas only: \`"1,2.50"\` is a broken file) → \`Decimal\` (exact, never float) → refuse more than 2 decimals (**fail loudly instead of rounding**) → × 100 → int → sign.

**Type guards:** \`to_cents\` accepts only \`str\` and \`format_cents\` only \`int\` (and rejects \`bool\`, which is an int subclass in Python), so an amount can't be converted twice by mistake. Errors are a \`MoneyParseError\` whose message says why.

**Rule of thumb:** text → cents at the front door (the engine), cents → dollars at the exit (display). Everything in between is whole-number math.

Its own file because one rule in one place means dedup, balance checks and reports can never disagree; table tests are easy; required by ADR-0006 / FR-ING-04. Merged as PR #26, the first M1 code.`,
            asked: [
              { q: "How does money.py work?", a: "It reads the text with Decimal (exact), strips $ and commas, treats (7.95) as negative, refuses more than 2 decimals, and multiplies by 100 into whole cents. Only format_cents turns cents back into dollars, for display." },
            ],
            prompts: [
              { q: "What does to_cents('2.675') do, and why?", a: "Raises an error: a fraction of a cent means a wrong file or profile, and rounding would hide it." },
              { q: "Why does format_cents reject True?", a: "bool is a subclass of int in Python, so it would otherwise format as $0.01." },
              { q: "Where is text allowed to become cents, and cents become text?", a: "Text → cents only in the CSV engine via money.py; cents → text only in format_cents for display." },
              { q: "Why does to_cents accept only strings?", a: "So an amount that's already cents can't be converted a second time." },
            ],
            lesson: "Convert once at the door, once at the exit; integers in between.",
          },
          {
            id: "ch-float-cents", label: "Why not 7.95?", title: "Why money can't be stored as 7.95 (floats are binary)",
            date: "2026-12-31", project: "ChAIron", commits: ["9be2ba4"],
            notes: `- Floats are binary; most cents values can't be written exactly (like 1/3 in decimal)
- \`7.95\` is really stored as \`7.95000000000000017763568394002504646778106689453125\`
- \`0.1 + 0.2 == 0.3\` is \`False\` (it's \`0.30000000000000004\`); in cents, \`10 + 20 == 30\` is always true
- That breaks **balance continuity** (exact equality), the **dedup key** (the amount is in the hash) and **totals** (penny drift)

ELI5: count pennies instead of weighing dollars on a scale.`,
            asked: [
              { q: "Why can't money.py just store 7.95 as 7.95?", a: "Floats are binary and approximate: 7.95 is really 7.9500000000000001776…, and 0.1 + 0.2 == 0.3 is False. That breaks balance checks, dedup keys and totals." },
            ],
            prompts: [
              { q: "Which three ChAIron checks would floats break?", a: "Balance continuity (exact equality), the dedup key (amount is hashed), and totals (penny drift)." },
              { q: "What is 0.1 + 0.2 in binary floating point?", a: "0.30000000000000004." },
            ],
          },
          {
            id: "ch-cents-unit", label: "$1.01 or $101?", title: "If 1.01 becomes 101, how do we know it's $1.01? (the unit is a rule)",
            date: "2026-12-31", project: "ChAIron", commits: ["9be2ba4"],
            notes: `- The unit is fixed by a **rule**, not guessed from the number. The column is \`amount_cents\`, so \`101\` always means $1.01; $101 is stored as \`10100\`
- The CSV is always dollars, so \`to_cents\` always × 100 (\`"101"\` → \`10100\`, \`"1.01"\` → \`101\`); display always ÷ 100
- The real risk is code **forgetting** the unit: converting twice, mixing dollars and cents, forgetting to convert on display

**Guards:**

- One front door and one exit (only \`money.py\` converts)
- Every money name ends in \`_cents\`
- Types: \`to_cents\` takes text, \`format_cents\` takes an int (optionally \`Cents = NewType("Cents", int)\`)
- Table tests
- The balance continuity check catches any ×100 mistake

Story: NASA's Mars Climate Orbiter (1999) was lost because two teams' software used different units (pound-force seconds vs newton seconds). ELI5: a ruler marked only in millimeters.

Principle: **make the unit part of the name and the type** so it can't be lost.`,
            asked: [
              { q: "If 1.01 becomes 101, how do we know it's $1.01 and not $101?", a: "The unit is a rule, not a guess: columns end in _cents, so 101 always = $1.01 and $101 = 10100. Only money.py converts; tests and the balance check catch ×100 mistakes." },
            ],
            prompts: [
              { q: "How is $101 stored?", a: "10100 (cents)." },
              { q: "Name three guards against mixing dollars and cents.", a: "Only money.py converts; every money name ends in _cents; type-checked inputs (str in, int out); plus table tests and the balance check." },
              { q: "What lost the Mars Climate Orbiter?", a: "Two teams' software used different units." },
            ],
          },
          {
            id: "ch-sqlite-numbers", label: "SQLite and decimals", title: "Doesn't SQLite handle money? How SQLite stores numbers (checked in its docs)",
            date: "2026-12-31", project: "ChAIron", commits: ["9be2ba4"],
            notes: `Checked in SQLite's own docs (sqlite.org/floatingpoint.html, datatype3.html):

- **INTEGER** is exact (64-bit); **REAL** is IEEE 754 binary64. Quote: "Floating point values are approximate. If you need an exact answer, you should not use binary-64 floating-point values, in SQLite or in any other product"
- SQLite's own example is prices: only .00, .25, .50 and .75 are exact; \`47.49\` is stored as \`47.49000000000000198951966012828052043914794921875\`
- \`DECIMAL(10,2)\` / \`NUMERIC\` columns aren't real decimals: text is converted to INTEGER or REAL. Twist: \`'101.00'\` becomes the integer \`101\` but \`'1.01'\` becomes a real, so one column can mix types, exactly the 101-vs-1.01 ambiguity
- The exact \`decimal\` extension isn't in the standard build (CLI only), so Python's \`sqlite3\` doesn't have it, and text numbers don't sort or \`SUM()\` normally
- SQLite has **no money type and no units**: \`101\` is just 101

Verdict: \`INTEGER\` cents, as ADR-0006 already said; the docs agree. Checked in the SQLAlchemy 2.0 changelog: my memory was out of date. SQLAlchemy used to warn when \`Numeric\` ran on SQLite; 2.0 **removed** that warning (issue #7299), because it's SQLite's documented limit (floating point, about 15 significant digits), not a driver bug. Nothing else changed: \`Numeric\` on SQLite still goes through floats.

| Option | Exact? | Sums and sorts? | Verdict |
| --- | --- | --- | --- |
| REAL | no | yes | ✗ |
| NUMERIC / DECIMAL | no (becomes INTEGER or REAL) | yes | ✗ |
| TEXT + decimal extension | yes | no, and not in Python's build | ✗ |
| INTEGER cents | yes | yes | ✓ |`,
            asked: [
              { q: "Doesn't SQLite already account for money/decimal data?", a: "No: REAL is approximate, DECIMAL/NUMERIC columns quietly become REAL (or mix INTEGER and REAL), the exact decimal extension isn't in Python's build, and SQLite has no units. So INTEGER cents (ADR-0006)." },
            ],
            prompts: [
              { q: "What does SQLite do with a value in a DECIMAL(10,2) column?", a: "Converts it to INTEGER or REAL (type affinity); it isn't an exact decimal, and one column can mix both." },
              { q: "Which cent values can a binary float store exactly?", a: "Only .00, .25, .50 and .75." },
              { q: "Why not use SQLite's decimal extension?", a: "It's not in the standard build (so not in Python's sqlite3), and text numbers don't sort or SUM() normally." },
            ],
          },
        ],
      },
    },
    // ── Sync 2027-01-02: M3 dashboard thinking, competitors, the frontend ──
    {
      cluster: "money",
      topic: {
        id: "money-dash", label: "Dashboard & spending groups",
        blurb: "How spending is grouped and shown: realms → Needs / Wants / Savings, the category list, and what other apps' dashboards have.",
        entries: [
          {
            id: "ch-realms-to-groups", label: "Realms → Needs/Wants/Savings", title: "Why the three realms became Needs / Wants / Savings (ADR-0012)",
            date: "2027-01-02", project: "ChAIron", commits: ["8f74190"],
            notes: `The first design judged spending into three realms (Elysium, Asphodel, Fields of Punishment). Research showed the third realm was almost always empty, there was no place for saving, and realms got confused with \`is_fixed\` (fixed vs flexible). Decision: **Needs / Wants / Savings**, the familiar 50/30/20 split, with plain names in every mode. Elysium → needs; Asphodel and Punishment → wants.

- **A grouping must be able to hold something every month.** A group that is nearly always empty teaches the reader nothing
- **Savings isn't stored:** Savings = income − needs − wants, so the three always add up to income and can't drift apart (derive, don't duplicate)
- **"Savings" and "Moved to savings" are different numbers:** what income left over vs what was transferred into the savings account. Made-up example: a month can leave $300 unspent while only $50 moved to savings
- **When spending beats income, don't draw a negative slice:** show spending and mark where income ran out
- **The model never assigns a group:** it comes from the category's default, or from me
- \`group\` is an SQL keyword, so the transaction column is \`spend_group\`
- One idea per axis: groups say "need or want?", \`is_fixed\` says "can I change it?"

Philosophies: **describe, don't judge** · **derive, don't duplicate** · **one idea per axis** · **match the user's mental model** (50/30/20 is familiar).`,
            asked: [
              { q: "Get rid of the three realms and keep them as categories, or change what the three should be?", a: "Change them: Needs / Wants / Savings (50/30/20), plain names only. Savings is derived (income − needs − wants)." },
              { q: "Are three realms a bad idea?", a: "The research said the third realm was nearly empty and saving had no place; that led to Needs / Wants / Savings (ADR-0012)." },
            ],
            prompts: [
              { q: "Why is Savings computed instead of stored?", a: "Savings = income − needs − wants, so the three always add up to income and can't drift apart (derive, don't duplicate)." },
              { q: "What's the difference between 'Savings' and 'Moved to savings'?", a: "Savings = income left over after spending; Moved to savings = transfers into the savings account. They're different numbers." },
              { q: "What makes a spending grouping useful?", a: "Every group can hold something most months; a nearly empty group teaches the reader nothing." },
              { q: "How should an overspent month be drawn?", a: "No negative slice: show spending and mark where income ran out." },
            ],
            lesson: "A group that is always empty teaches nothing; derive what you can, store what you must.",
          },
          {
            id: "ch-spending-methods", label: "Ways to sort spending", title: "Ways to sort spending (50/30/20, Sethi, YNAB, Monarch flex) and the dashboard gaps (Section 18)",
            date: "2027-01-02", project: "ChAIron", commits: ["8f74190"],
            notes: `From the dashboard research (\`docs/research/dashboard-realms-review.md\`, SDD §11.11).

| Method | Strengths | Weaknesses |
| --- | --- | --- |
| 50/30/20 (needs / wants / savings) | very simple; target shares; saving is a group | needs vs wants argued per purchase; no place for waste |
| Conscious spending (Sethi) | guilt-free fun money; saving first | planned once by hand; no per-purchase labels |
| YNAB | forward-looking; changes behaviour | high effort; judges plan-keeping, not worth |
| Monarch flex | controllability, not morality; one number | nothing about value |
| Joy / per-purchase ratings | a personal verdict | rating every purchase = review fatigue |
| The old realms | automatic; a waste tier; in the Sankey | third realm nearly empty; no saving; no study backs it |

**Words:**

- **Ostrich effect:** avoiding information you expect to be bad (why a judging dashboard gets avoided)
- **Shame vs guilt:** shame = "I am bad", guilt = "I did a bad thing"; shame drives avoidance
- **Mental accounting** (Thaler): money sits in mental buckets, and people pick the bucket that justifies the purchase

**Dashboard vs competitors:** they all have a period selector, upcoming bills and click-a-number-to-see-the-transactions; ChAIron didn't yet (the P0 gaps). ChAIron's own strengths: numbers the model can't invent, one chart catalog for dashboard and chat, local only, a table view and spoken description for every chart. Not copied: "safe to spend" (needs reliable expected income).

**The waterfall chart: not for v1.** No mainstream app uses one, it would have ~5 bars with one empty, and loss bars get misread.

Lessons: **every dollar must appear somewhere**; **describe, don't judge**; **test screens on awkward months**, not the showcase one (a refund month drove one group below zero and broke the split chart; the nice month hid it).`,
            asked: [
              { q: "What are the open decisions and the wireframe header items? What are the realms supposed to be?", a: "Realm chart, waterfall, KPI baseline, group colours; the header's period stepper, cash/amortized toggle and review count. Now in SDD §11.11." },
              { q: "Is the waterfall okay?", a: "Not for v1: no mainstream app uses one, ~5 bars with one empty, and loss bars get misread." },
              { q: "Strengths, weaknesses, similarities, differences, overlaps, and what ours solves vs other apps", a: "Section 18: the methods table, the dashboard gaps (period selector, bills, drill-down) and what ChAIron adds (verified numbers, one catalog, local, accessible charts)." },
            ],
            prompts: [
              { q: "What is the ostrich effect, and why does it matter for a finance dashboard?", a: "Avoiding information you expect to be bad; a dashboard that judges gets avoided." },
              { q: "Shame vs guilt?", a: "Shame = 'I am bad' (drives avoidance); guilt = 'I did a bad thing'." },
              { q: "What is mental accounting?", a: "Thaler: people keep money in mental buckets and pick the bucket that justifies a purchase." },
              { q: "Why test dashboards on awkward months?", a: "The showcase month hides edge cases; a refund month with a group below zero broke the split chart." },
            ],
            lesson: "Describe, don't judge; every dollar must appear somewhere.",
          },
          {
            id: "ch-taxonomy", label: "Category taxonomies", title: "Category taxonomies compared (Plaid, Mint, Monarch, YNAB, Sure) and what ChAIron's list needs",
            date: "2027-01-02", project: "ChAIron", commits: ["8f74190"],
            notes: `From \`docs/research/category-taxonomy.md\` (SDD §11.12).

| Taxonomy | Strengths | Weaknesses |
| --- | --- | --- |
| Plaid PFC v2 (18 / 127) | purpose-first; income detail; loans aren't income; BNPL | 127 labels is too many for a small model; no subscriptions |
| Mint | familiar, complete | insurance in 4 places; discontinued |
| Monarch (~60, 3 levels) | fixed / flexible / non-monthly | can't delete defaults |
| YNAB | "will it change behaviour?" test | no standard list |
| Sure | 21 good defaults incl. Taxes, Savings & Investments | no value or fixed flags |
| ChAIron (19 / 41) | a group and \`is_fixed\` per category; Subscriptions feeds the audit | uncategorized rows vanish from totals; income mostly "Other"; no loans, taxes, phone or BNPL |

- Everyone shares the same ~12 core groups; 15–21 top-level categories is normal
- **P0: a row with no category dropped out of every total.** Add a real \`Uncategorized\` and a test that spending reconciles with the rows. \`Uncategorized\` ≠ \`Other\` (unknown vs known-but-rare)
- **Categorize by purpose, not channel:** "Online" describes how you paid, not what for → General merchandise
- Income needs detail (stipend and scholarship, family support, tax refund, side income) instead of one big "Other income"
- For a small local model: filter labels by money direction, give the full path in one call, one-line definitions for confusable labels, and an "unsure" answer instead of "Other"
- Keep the 19, fix the edges: grows to about 21 / 57, nothing deleted, in one migration **before** the first categorization

Principles: **one thing, one home** (insurance in one place) · **categorize by purpose** · **don't pay for features nobody uses**.`,
            asked: [
              { q: "What categories to track and create?", a: "Keep the 19 and fix the edges (Uncategorized, income and transfer subcategories, taxes, phone, BNPL…: about 21 / 57, nothing deleted), before M2." },
            ],
            prompts: [
              { q: "Why is Uncategorized different from Other?", a: "Uncategorized = not decided yet (and must still count in totals); Other = known but rare." },
              { q: "What does 'categorize by purpose, not channel' mean?", a: "A category says what the money was for, not how it was paid: 'Online' is a channel, 'General merchandise' a purpose." },
              { q: "How do you make a category list work for a small local model?", a: "Filter labels by money direction, give full paths, define confusable labels, and allow 'unsure'." },
            ],
            lesson: "Every row must land in some total; Uncategorized is a category too.",
          },
        ],
      },
    },
    {
      cluster: "money",
      topic: {
        id: "money-market", label: "Competitors & positioning",
        blurb: "Who else does this: the big four personal finance tools, the apps most like ChAIron, and what's actually still a gap.",
        entries: [
          {
            id: "ch-big-four", label: "The big four", title: "Firefly III, GnuCash, YNAB and Monarch: strengths, weaknesses, and what ChAIron adds (Section 19)",
            date: "2027-01-02", project: "ChAIron", commits: ["50d8168"],
            notes: `Full notes: \`docs/research/big-four-comparison.md\` (SDD §11.13).

| App | Strengths | Weaknesses |
| --- | --- | --- |
| Firefly III (self-hosted, free) | private; hidden double-entry; strong rules; bills, budgets, API | hard setup; no built-in AI; dated UI |
| GnuCash (desktop, free) | most rigorous (real double-entry); a Bayesian payee matcher; investments | steepest learning curve; no subscriptions, dashboards or mobile |
| YNAB (cloud, paid) | a method that changes habits; great mobile | subscription; cloud data; needs daily discipline; light reports |
| Monarch (cloud, paid) | the most complete picture (investments, net worth); flex budget; an assistant | subscription; cloud AI; aggregators break |

- **Two camps:** ownership (Firefly III, GnuCash: private, free, little automation) vs convenience (YNAB, Monarch: polished, automated, cloud)
- Similar: all categorize, remember merchants, have budgets and reports; none judges whether spending was worth it
- ChAIron vs these four: local AI categorization; rules + model + corrections with a review queue; a subscription audit; numbers computed by code; hardware-aware setup; free
- Theirs still better: bank sync, a budgeting method, investments, mobile, partner sharing, and **they ship today**

**Words:**

- **Double-entry accounting:** every transaction recorded twice (leaves one account, enters another), so the books always balance
- **Zero-based / envelope budgeting:** every dollar gets a job before you spend it (YNAB)
- **Bank aggregator:** a middleman (Plaid, MX) that logs in to your bank and passes transactions on
- **Bayesian matcher:** guesses from word statistics in your past choices, not from understanding the words`,
            asked: [
              { q: "What are Firefly III, GnuCash, YNAB and Monarch?", a: "Four well-known finance tools: two free and local (Firefly III self-hosted web, GnuCash desktop accounting), two paid cloud apps (YNAB envelope budgeting, Monarch all-in-one)." },
              { q: "Strengths and weaknesses, similarities and differences, where they intersect and diverge, and what ours solves that theirs don't", a: "Section 19: ownership vs convenience camps; ChAIron adds local AI categorization, a review queue, a subscription audit and code-computed numbers; they still win on bank sync, method, investments and mobile." },
            ],
            prompts: [
              { q: "What are the two camps among the big four?", a: "Ownership (Firefly III, GnuCash: private, free, little automation) vs convenience (YNAB, Monarch: polished, automated, cloud)." },
              { q: "What is double-entry accounting?", a: "Every transaction is recorded twice (out of one account, into another), so the books always balance and mistakes show." },
              { q: "What is a bank aggregator?", a: "A middleman like Plaid or MX that logs in to your bank and passes your transactions to the app." },
            ],
            lesson: "Know what the famous names do better, and say so.",
          },
          {
            id: "ch-similar-apps", label: "Apps like ChAIron", title: "Apps like ChAIron in three tiers, and checking the whole field before claiming a gap",
            date: "2027-01-02", project: "ChAIron", commits: ["50d8168"],
            notes: `Full notes: \`docs/research/similar-apps.md\` (SDD §11.14), regrouped from the earlier competitive-landscape note.

- **Tier 1 (closest):** Securo (Ollama agents, charts in chat), Sure (local AI, a deterministic bill audit), shmoney (model download sized to your RAM, code-computed chat charts)
- **Tier 2:** a dozen smaller projects (some with VRAM-aware model downloads)
- **Tier 3:** Actual + actual-ai, Firefly III + add-ons, Wealthfolio, subscription trackers

**Not unique (don't claim it):** local categorization, local chat, "the LLM never does math", charts in chat, a review queue, learning from corrections, a Sankey, price-increase detection, a no-model mode.

**Still a gap (not found elsewhere):** a subscription-first workflow; non-expert local setup in a Docker web app; A2UI charts over a local model.

**My misstep:** the first answer repeated an outdated claim (realms as a differentiator) after ADR-0012 had already dropped them. When a decision changes, go back and mark the research that relied on it.

Study next: Securo (closest product), shmoney (setup and trusted numbers), Sure (audience and bill audit). Added to M5: try shmoney's model download and Securo's agent setup before designing \`chairon setup\`.

Principles: **positioning by gap** · **compete against your nearest neighbour, not the famous name** · **a combination can be defensible when no single part is unique** · **absence of evidence isn't evidence of absence** (check the whole field first).`,
            asked: [
              { q: "Which apps are like mine, such as Securo, Sure and shmoney?", a: "Three tiers in Section 19 / similar-apps.md: Securo, Sure and shmoney are tier 1. Among the big four nobody pairs privacy with built-in AI, but the wider market does." },
            ],
            prompts: [
              { q: "Who are ChAIron's closest competitors?", a: "Securo, Sure and shmoney: self-hosted apps that already pair local AI with finance." },
              { q: "What should you check before claiming a feature is unique?", a: "The whole field, not just the famous names: absence of evidence isn't evidence of absence." },
              { q: "What should happen to research when a decision changes?", a: "Go back and mark what relied on the old decision (realms stopped being a differentiator after ADR-0012)." },
            ],
            misstep: { believed: "Nobody pairs privacy with built-in AI, and realms set ChAIron apart.", actually: "That was true only of the big four. Securo, Sure and shmoney already pair local AI with self-hosting, and ADR-0012 had dropped realms." },
            lesson: "Compete against your nearest neighbour, not the famous name.",
          },
        ],
      },
    },
    {
      cluster: "sysdesign",
      topic: {
        id: "sd-frontend", label: "The frontend",
        blurb: "How the React side behaves: overlays and containing blocks, charts that draw once they're seen, and fonts for numbers.",
        entries: [
          {
            id: "ch-fixed-containing-block", label: "position: fixed & portals", title: "Why a blurred header broke a position: fixed drawer, and portals",
            date: "2027-01-02", project: "ChAIron", commits: ["c705d46"],
            notes: `Josh's screenshot: the Ask ChAIron drawer was only as tall as the top bar, its content crushed, the page showing through.

- \`position: fixed\` is normally relative to the **window**, unless an ancestor has \`transform\`, \`filter\`, \`backdrop-filter\`, \`perspective\` or \`contain: paint\`. That ancestor becomes the **containing block**, and the fixed element is sized and clipped to it
- The sticky header had \`backdrop-blur-md\` (a \`backdrop-filter\`), so the drawer's \`inset-y-0\` meant "the header's height"
- **The fix: a portal.** React renders the scrim and panel into \`document.body\` with \`createPortal\`, while they still behave as part of their component (state, events)
- Added with it: \`aria-modal\` and a focus trap, so the keyboard stays inside the open drawer
- The test checks **structure, not pixels**: jsdom can't do layout, but it can check that the dialog is a child of \`<body>\`, not inside the header. It fails without the fix

\`\`\`
<header class="sticky backdrop-blur">      ← containing block for fixed children!
  <AskDrawer class="fixed inset-y-0">      ← header-tall
createPortal(<AskDrawer/>, document.body)  ← window-tall again
\`\`\`

Principles: **overlays belong at the top of the page tree** · **test the structure when you can't test the pixels**.`,
            asked: [
              { q: "(screenshot) Why does the side chat look broken?", a: "The sticky header's backdrop-filter made it the containing block for the fixed drawer, so the drawer was header-tall. Fixed with a portal to document.body." },
            ],
            prompts: [
              { q: "Which CSS properties make an ancestor the containing block for position: fixed children?", a: "transform, filter, backdrop-filter, perspective and contain: paint." },
              { q: "What does a React portal do?", a: "Renders an element into another DOM node (like document.body) while it stays part of its component's tree for state and events." },
              { q: "How do you test a layout bug in jsdom, which can't do layout?", a: "Test the structure: check the dialog is rendered under <body>, not inside the header." },
            ],
            lesson: "Overlays belong at the top of the page tree.",
          },
          {
            id: "ch-echarts-notes", label: "Chart gotchas", title: "Chart gotchas: tabular figures, decals, a chart drawn into a detached div, and waiting until it's seen",
            date: "2027-01-02", project: "ChAIron", commits: ["38c57cc", "5c494c2"],
            notes: `Small, concrete lessons from building the chart catalog on ECharts 6:

- **Tabular figures:** Fraunces has no tabular figures (its digits have different widths), so KPI numbers jump as they change. KPI numbers use Inter. Measured in Chrome, not assumed
- **Decals (patterns) draw even when the aria decal setting is off:** attach them only when patterns are on. And ECharts 6.1 crashed on a per-item \`decal: 'none'\` despite its types, so solid items use an invisible pattern
- **Escape tooltips:** chart tooltips are HTML, so a merchant label like \`<img onerror=…>\` would run. Every tooltip goes through one escaping helper, with hostile-label tests
- **A chart drawn into a detached div:** toggling plain mode made the wrapper's DOM tree change shape, React replaced the chart's div, and ECharts kept drawing into the old, detached one (a blank Sankey). Fix: always render the same tree. A regression test fails without it
- **An entrance animation that never seemed to play:** charts drew on page load while still below the fold. Now the first draw waits until the chart is in view (\`IntersectionObserver\`)
- **Node ids from labels collide:** a Sankey built its node ids from labels, so a category named "Savings" collided with the Savings node → namespaced ids

Principles: **measure, don't assume** · **keep the DOM a library draws into stable** · **escape everything user-named**.`,
            prompts: [
              { q: "Why use a font with tabular figures for KPI numbers?", a: "All digits have the same width, so numbers don't jump or misalign as they change." },
              { q: "Why did the Sankey go blank after toggling plain mode?", a: "The wrapper's DOM tree changed shape, React replaced the chart div, and ECharts kept drawing into the detached one. Render the same tree always." },
              { q: "How do you make a chart's entrance animation play when the user actually sees it?", a: "Delay the first draw until the chart scrolls into view, with IntersectionObserver." },
              { q: "Why must chart tooltips be escaped?", a: "They're HTML; a label with markup (from a merchant name) would run as code." },
            ],
            lesson: "A library that draws into a DOM node needs that node to stay put.",
          },
        ],
      },
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // NEW CLUSTERS — areas journal.js doesn't cover yet
  // ═══════════════════════════════════════════════════════════════════════
  newClusters: [
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "money", label: "Money data", icon: "coin", row: 13.8,
      blurb: "Bank files, duplicate detection, turning raw bank lines into merchants and categories, and how banks store it all.",
      topics: [
        {
          id: "money-formats", label: "Bank file formats",
          blurb: "CSV, QFX/OFX, PDF, and what Chase actually lets you download.",
          entries: [
            {
              id: "ch-qfx", label: "What QFX is", title: "QFX, OFX, QBO, CSV and PDF",
              date: "2026-12-27", project: "ChAIron",
              notes: `- **CSV**: simple rows and columns. Universal, but no unique ID per transaction
- **QFX**: a structured transaction file for Quicken. It's OFX with a small Quicken addition. Every value has a label, like \`<TRNAMT>\` for the amount
- **OFX** (Open Financial Exchange): the open standard behind QFX
- **QBO**: the same idea for QuickBooks
- **PDF**: the monthly statement, made for people to read. Hardest to parse

Example (made up):

\`\`\`
<STMTTRN>
  <TRNTYPE>DEBIT
  <DTPOSTED>20261203
  <TRNAMT>-48.21
  <FITID>202612030001234
  <NAME>TRADER JOE S #552
</STMTTRN>
\`\`\`

QFX gives every transaction a \`FITID\`, which can make duplicate detection exact, unlike CSV.

Update (2026-12-31, SDD v0.5.1): QFX is now **post-v1 and optional**. v1 imports Chase CSV only (see "CSV only for v1").`,
              asked: [
                { q: "What is QFX?", a: "A structured transaction file for Quicken: OFX (Open Financial Exchange) with a small Quicken addition. Every value has a label, like <TRNAMT> for the amount." },
              ],
              prompts: [
                { q: "QFX vs OFX vs QBO?", a: "OFX is the open standard; QFX is OFX plus a Quicken addition; QBO is the same idea for QuickBooks." },
                { q: "What does QFX have that a bank CSV lacks?", a: "Labeled fields and a unique FITID per transaction." },
                { q: "Why is PDF the hardest format to import?", a: "It's laid out for people to read, not structured for software." },
              ],
            },
            {
              id: "ch-fitid-trust", label: "FITID: a signal only", title: "What a FITID is, and why not to trust it alone",
              date: "2026-12-27", project: "ChAIron",
              notes: `- **FITID** = Financial Institution Transaction ID: the bank's own serial number for one transaction, inside QFX/OFX files
- It's meant to stay the same forever, so software can tell "already imported" from "new"
- The OFX spec says it should be unique and stable, but nobody could confirm Chase keeps it the same across downloads
- If it changes, FITID-only dedup imports everything twice

So FITID is a **supporting signal**, not the dedup key (see the dedup entries).

Update (2026-12-31): with QFX moved to post-v1, FITID doesn't matter for v1 at all. Checking it across two downloads waits until a QFX adapter is built.`,
              asked: [
                { q: "What is a FITID?", a: "The bank's own ID for one transaction in a QFX/OFX file, meant to stay the same forever." },
                { q: "Why not trust it?", a: "Nobody confirmed Chase keeps it stable across downloads. If it changes, FITID-only dedup imports everything twice." },
              ],
              prompts: [
                { q: "What does FITID stand for?", a: "Financial Institution Transaction ID." },
                { q: "What goes wrong if dedup relies only on FITID and the bank changes it between downloads?", a: "Every transaction looks new and gets imported twice." },
              ],
              lesson: "'Should be stable' in a spec isn't proof. Use it as a signal, not the key.",
            },
            {
              id: "ch-chase-limits", label: "Chase download limits", title: "Chase export formats and limits",
              date: "2026-12-27", project: "ChAIron", commits: ["501981e", "972e0bc"],
              notes: `A research agent studied Chase's download files (\`docs/research/chase-export-formats.md\`).

- Activity download (CSV / QFX) goes back about **2 years**
- PDF statements go back up to **7 years**
- The mobile app only gives PDFs
- Result: 24 months fits, so **no PDF parsing for v1** (issue #10 mostly answered)
- Chase may silently cut a download at about **1,000 rows** (unverified). Download in 6–12 month chunks with some overlap

So the import preview warns near 1,000 rows (see "Import checks").

**What my own export showed** (2026-12-31, checked locally with read-only scripts, never committed; SDD v0.5 §4.3):

- The default checking CSV (no range picker) covered **12 months**; savings covered **25 months**. One export each, so "observed", not a rule
- **No 1,000-row cap**: one checking file had **1,504 rows**. The near-cap warning was dropped; balance continuity and coverage gaps still catch a cut file
- Lesson: research said "about 1,000 rows (unverified)". One real file settled it`,
              prompts: [
                { q: "How far back do Chase's CSV/QFX activity downloads go, and PDF statements?", a: "About 2 years for activity downloads; up to 7 years for PDF statements." },
                { q: "Why download in 6–12 month chunks with overlap?", a: "Chase may silently cap a download at about 1,000 rows; overlap means dedup can stitch the chunks without gaps." },
                { q: "Did the ~1,000-row cap show up in a real export?", a: "No: one checking CSV had 1,504 rows, so the near-cap warning was dropped. The default range was 12 months for checking, 25 for savings." },
              ],
              lesson: "Scope v1 to what the data source gives you: 24 months of CSV means no PDF parser.",
            },
            {
              id: "ch-chase-csv", label: "Chase CSV quirks", title: "The Chase CSV header and its quirks",
              date: "2026-12-27", project: "ChAIron",
              notes: `\`\`\`
Details,Posting Date,Description,Amount,Type,Balance,Check or Slip #
\`\`\`

- Rows often end with an **extra empty field** (a trailing comma)
- The \`Type\` column must accept values we haven't seen
- No account number and no row ID in the file (see "CSV shape → tables")
- The savings header **is** identical to checking (confirmed against my own export, locally, 2026-12-31)
- \`Details\` values: \`DEBIT\`, \`CREDIT\`, \`CHECK\`, \`DSLIP\` (\`DSLIP\` = a check deposit, confirmed)
- In the real file every row had 8 fields against a 7-column header: the trailing comma is on every row, not just some`,
              prompts: [
                { q: "Name two quirks of the Chase CSV a parser must handle.", a: "Rows may end with an extra empty field, and the Type column can contain values you haven't seen." },
              ],
            },
            {
              id: "ch-csv-only-v1", label: "CSV only for v1", title: "Why v1 imports Chase CSV only, and QFX waits until after v1",
              date: "2026-12-31", project: "ChAIron", commits: ["4fb8328"],
              notes: `**Decision (SDD v0.5.1):** v1 imports Chase checking and savings **CSV only**. QFX/OFX moved to **post-v1, optional**.

Why:

- Chase's CSV has **more** of what ChAIron needs: full descriptions (QFX \`NAME\` stops at 32 characters), the detailed \`Type\` column, and a running \`Balance\` on every row (QFX has one ending balance), which the continuity check needs
- QFX's selling point, the \`FITID\`, was never proven stable across Chase downloads, so it was only ever a supporting signal
- Dropping it removes a whole problem from v1: matching the same transaction across a CSV and a QFX file (their descriptions differ)
- OFX is a **cross-bank** standard, so it's worth most once a second bank is supported. The design is kept in the SDD, marked post-v1

Principles: YAGNI (don't build the second format before the first works) · scope v1 to the richest source · keep the design, defer the build.`,
              prompts: [
                { q: "Give two things Chase's CSV has that its QFX lacks.", a: "Full descriptions (QFX NAME stops at 32 characters), the detailed Type column, and a running Balance on every row." },
                { q: "What problem disappears from v1 when QFX is dropped?", a: "Matching the same transaction across a CSV file and a QFX file, whose descriptions differ." },
                { q: "When does a QFX/OFX adapter become worth building?", a: "When a second bank is supported, since OFX is a cross-bank standard." },
              ],
              lesson: "Build the richest source first; a second format is a second problem.",
            },
            {
              id: "ch-type-first", label: "Type column first", title: "Classify a row by the bank's own type field before reading its text",
              date: "2026-12-31", project: "ChAIron", commits: ["3ec1b24"],
              notes: `A real-data finding (SDD v0.5 §2.2, §4.3): each adapter maps the bank's structured type field to a **row kind** (\`card\`, \`p2p\`, \`transfer\`, \`ach\`, \`check\`, \`atm\`, \`fee\`, \`interest\`, \`other\`) **before** looking at the description. Text patterns are only the fallback.

| Chase \`Type\` | Row kind |
| --- | --- |
| \`DEBIT_CARD\` | card (a positive amount = a refund) |
| \`ACCT_XFER\` | transfer |
| \`QUICKPAY_*\`, \`CHASE_TO_PARTNERFI\`, \`PARTNERFI_TO_CHASE\` | p2p (Zelle) |
| \`ACH_DEBIT\` / \`ACH_CREDIT\` | ach (payroll, utilities) |
| \`CHECK_DEPOSIT\` | check |
| \`MISC_CREDIT\` | interest (savings) |

- It explained a mystery: Zelle had **two text formats** because Chase uses two Zelle types (with another bank, or not)
- \`Type\` is an **open set**: unknown values are stored as-is and never rejected
- **Transfers pair by a shared reference:** Chase prints the same \`TRANSACTION#\` on both sides (checking and savings), an exact key. Opposite amounts within ±3 days is the fallback
- Every future bank adapter follows the same rule

Principle: **structured data before text.** A column the bank fills in is more reliable than a pattern guessed from a description.`,
              prompts: [
                { q: "Why classify a row by Chase's Type column before its description?", a: "A field the bank fills in is reliable; text patterns are guesses. Text is only the fallback." },
                { q: "How are transfers between checking and savings paired first?", a: "By the TRANSACTION# that Chase prints on both sides; opposite amounts within ±3 days is the fallback." },
                { q: "What does ChAIron do with a Type value it has never seen?", a: "Stores it as-is and maps it to 'other'; it's never rejected (Type is an open set)." },
              ],
              lesson: "Read the structured columns before you parse the text.",
            },
          ],
        },
        {
          id: "money-import", label: "Dedup & import",
          blurb: "Importing the same file twice without duplicates, and noticing missing rows.",
          entries: [
            {
              id: "ch-dedup-occurrence", label: "Twin purchases", title: "The dedup bug: two identical purchases on one day",
              date: "2026-12-27", project: "ChAIron", commits: ["db34be9"],
              notes: `The original plan deduplicated by hashing \`(date, amount, merchant)\`.

Bug: two **real**, identical purchases on the same day (two \$3.50 coffees) hash the same, and one gets deleted.

Fix: add an **occurrence count per file**: the first such row is #1, the second #2. Re-importing the same file produces the same keys, so true duplicates still collapse, but twins survive. See SDD §4.2.`,
              misstep: {
                believed: "The plan's hash of (date, amount, merchant) identifies a transaction.",
                actually: "Two real identical purchases on one day collide. Adding an occurrence count per file keeps both while still catching re-imports.",
              },
              prompts: [
                { q: "Why does hashing (date, amount, merchant) lose real transactions?", a: "Two genuine identical purchases on the same day produce the same hash, so one is dropped as a 'duplicate'." },
                { q: "How does an occurrence count fix it without breaking re-import dedup?", a: "Twins get #1 and #2 within a file; re-importing the same file regenerates the same numbered keys, so only true repeats collapse." },
              ],
              lesson: "Test a dedup key against legitimate twins, not just repeats.",
            },
            {
              id: "ch-dedup-content-key", label: "Content key + FITID", title: "Dedup decision: a content key for every format",
              date: "2026-12-27", project: "ChAIron", commits: ["972e0bc"],
              notes: `**Decision:** dedup uses a **content key** for every format:

\`\`\`
dedup_key = date + amount + description + occurrence count
\`\`\`

- FITID (QFX only) is a **supporting signal**, not the key
- When the content key and FITID disagree, **flag the row for review** instead of guessing
- Stored as \`UNIQUE (account_id, dedup_key)\`

See SDD §4.2.

Update (2026-12-31, SDD v0.5): the description part is now \`dedup_desc\`, minimal and frozen (see "dedup_desc (decided)"), and FITID is post-v1 along with QFX, so in v1 the content key is the only rule.`,
              prompts: [
                { q: "What makes up ChAIron's dedup key?", a: "Date + amount + description + occurrence count, unique per account." },
                { q: "What happens when the content key and the FITID disagree?", a: "The row is flagged for review." },
              ],
              lesson: "When two signals disagree, ask the human instead of guessing.",
            },
            {
              id: "ch-import-checks", label: "Import checks", title: "Catching missing rows on import",
              date: "2026-12-27", project: "ChAIron", commits: ["972e0bc"],
              notes: `Decisions from the Chase research (SDD §4.5, FR-ING-13…16). The import preview:

- **warns near 1,000 rows** (Chase may have silently cut the file)
- shows **coverage gaps** per account (months with no data)
- checks the **running balance** to find missing rows: if the balance column jumps by more than the rows explain, something is missing

Update (2026-12-31, SDD v0.5 §4.5): the **near-cap warning was dropped**. A real checking export had 1,504 rows, so a warning at 950 would fire on normal files. Coverage gaps and the balance check still catch a cut file; FR-ING-13 needs revising in the SRS.`,
              prompts: [
                { q: "How can a running balance column reveal missing rows?", a: "Each row's balance should equal the previous balance plus its amount; a jump the rows don't explain means rows are missing." },
                { q: "Why was the near-1,000-rows warning dropped?", a: "A real checking export had 1,504 rows, so no cap exists as far as we know; the warning would fire on normal files." },
              ],
            },
            {
              id: "ch-pending-rows", label: "Pending rows", title: "Pending rows: why a re-import could duplicate even with a frozen key",
              date: "2026-12-31", project: "ChAIron", commits: ["3ec1b24"],
              notes: `A real-data finding (SDD v0.5 §4.2), still a **hypothesis**:

- The newest day's rows had a **blank \`Balance\`**
- The only rows in an odd form, \`POS DEBIT <name> … <card last 4>\` (\`Type = MISC_DEBIT\`, about 260 spaces of padding), were **exactly those rows**
- So Chase probably shows **not-yet-posted** transactions in a different text form that changes once they post
- Risk: import today, re-import next week, and the posted version has new text, so a new \`dedup_key\`. A duplicate, even though the key function never changed

**Rule until confirmed:**

- Rows with a blank \`Balance\` on the newest date of a file are **pending** (\`is_pending = 1\`, left out of every total)
- On a later import, a posted row with the same account + amount within 5 days of a pending row **replaces** it instead of being added
- To confirm: download the same dates again a few days later and compare (locally, never committed)

Principles: a hypothesis gets a test, not just a rule · the data's own signals (blank balance, an odd Type) beat guesses.`,
              prompts: [
                { q: "What two signals in the real export suggested pending rows?", a: "A blank Balance on the newest day, and those rows alone used the odd 'POS DEBIT … last 4' form with Type MISC_DEBIT." },
                { q: "Why can a pending row cause a duplicate even with a frozen dedup key?", a: "Its text changes when it posts, so the posted row gets a different key and looks new." },
                { q: "What happens to a pending row on a later import?", a: "A posted row with the same account and amount within 5 days replaces it." },
              ],
              lesson: "A frozen key only helps if the input text is frozen too.",
            },
          ],
        },
        // ── Spec decisions: journal entry 2026-12-31 (#7) + my Data handling notes in journal_2.
        {
          id: "money-spec", label: "Spec decisions (#7)",
          blurb: "The questions the synthetic fixtures raised, and how they were decided (SDD v0.4–v0.5): running balance, what one subscription is, refunds, card payments, anomalies, malformed rows, KPIs, the frozen dedup_desc.",
          entries: [
            {
              id: "ch-fixtures-exam", label: "Fixtures as an exam", title: "Fixtures + an answer key: an exam for the whole app",
              date: "2026-12-31", project: "ChAIron", commits: ["36539fa"],
              notes: `The fixture data is fake and generated, so **the right answer to each question is known before the app exists**. That's the answer key (\`expected_answers.json\`).

- Passing means import, categorization, recurring detection, analytics and the chat tools all agree, **to the exact cent**
- Writing the user's questions first exposed design gaps: cancelled subscriptions (Q9), who paid me back (Q17) and money moved to savings (Q18) couldn't be answered by the planned tools
- Added: \`get_reimbursements\`, \`get_transfers\`, \`get_income_summary\`, and \`include_ended\` on \`get_recurring_charges\`
- 9 of the 10 spec questions were decided in SDD v0.4; the 10th (\`normalize_desc\`) in v0.5, after a check against my real export (no decision reversed)
- Consequence: the answer key was built on the old rules, so it must be **regenerated** (savings rate, anomalies, discretionary spending, any total with a refund). That's now issue #22, with new edge fixtures for the real-data patterns (made-up names)

This also answers my own question, "can we check the math is right with the data given?": yes, because the data was generated, every total has a known answer to compare against.

Principles: tests first · the spec is checked before the code is written · a test oracle (known answers) · every derived number must be reproducible.`,
              asked: [
                { q: "Why are fixtures plus an answer key an 'exam' for the whole app?", a: "The data is generated, so every right answer is known in advance; passing means every layer agrees to the cent." },
                { q: "Can we ensure checks if the math is right with the data given?", a: "Yes: the synthetic data has an answer key, so every total is compared against a known value." },
                { q: "Which of the 24 user questions can't the planned chat tools answer yet?", a: "Cancelled subscriptions (Q9), who paid me back (Q17), money moved to savings (Q18). Fixed with get_reimbursements, get_transfers, get_income_summary and include_ended." },
              ],
              prompts: [
                { q: "What is a test oracle, and what is ChAIron's?", a: "A source of known-correct answers; ChAIron's is the answer key generated alongside the synthetic fixtures." },
                { q: "How did writing user questions first help the design?", a: "It showed questions the planned tools couldn't answer (cancelled subscriptions, reimbursements, transfers to savings), so tools were added before any code." },
              ],
              lesson: "Write the questions before the code: the gaps show up on paper.",
            },
            {
              id: "ch-running-balance", label: "Running balance check", title: "Checking the running balance: strict in a file, lenient across files",
              date: "2026-12-31", project: "ChAIron", commits: ["36539fa"],
              notes: `The \`Balance\` column in the Chase checking/savings CSV is what the account held after that row. It can reveal missing rows.

**Within one file (strict):**

- integer **cents**, never floats (floats drift and would report false breaks)
- sort rows **oldest-first** (Chase exports newest-first). The first row is the anchor: nothing earlier to check it against
- \`expected = previous balance + amount\`. A mismatch is a **break**, and \`actual − expected\` = the total of the missing rows
- blank \`Balance\`: carry the amount forward to the next row that has one
- same-day rows can come in any order: if breaks fall only inside one day, re-check the day as a whole (start balance + that day's amounts = end balance)

**Across files (lenient):** compare end-of-day balances only, never row by row.

Every break is a **warning**; the import is still allowed. QFX is skipped (it has one ending balance only).

My design idea (journal_2): after a CSV loads, show the warnings, what was processed and any findings in the chat box, so problems are explained, not just flagged.`,
              asked: [
                { q: "What is the running balance, and how do we check it?", a: "The Balance column after each row. Oldest-first in integer cents, expected = previous + amount; a mismatch is a break whose size is the missing total." },
                { q: "How should the running-balance and coverage-gap checks work?", a: "Strict row by row inside one file, lenient end-of-day across files; every break is a warning, not a block." },
              ],
              prompts: [
                { q: "Why integer cents for the balance check?", a: "Floats drift; tiny rounding errors would show up as false breaks." },
                { q: "A break shows actual − expected = −42.10. What does that mean?", a: "Rows totalling −42.10 are missing between those two rows." },
                { q: "Why re-check a whole day when breaks fall inside it?", a: "Same-day rows can be listed in any order; the day's start + amounts = end check is order-free." },
              ],
              lesson: "Strict where the data is reliable, lenient where it isn't.",
            },
            {
              id: "ch-subscription-identity", label: "What one subscription is", title: "What counts as one subscription: merchant + cadence, not amount",
              date: "2026-12-31", project: "ChAIron", commits: ["36539fa"],
              notes: `**Group by merchant + cadence (billing rhythm), not by amount.**

- Amounts charged side by side in the same cycles = **two services**
- An amount that stops when another starts = **the same subscription with a new price**
- **Amount is what we watch, not what defines it**, so a big price increase doesn't split one subscription in two (this replaces the ±10% price tolerance idea)
- Kindle vs Amazon Music: different merchants, so two subscriptions. \`parent_merchant_id\` still rolls both up under Amazon
- Known limit: two services with the same price and billing day look identical in bank data; the user splits them
- Real-data finding (SDD v0.5 §2.4): grouping runs on \`merchant_id\` **after** merchant recognition, never on raw text. One AI subscription appeared under two descriptions, and a music service's text carried a new receipt ID every month

From my own notes: **subscriptions vs recurring charges** are different things. A loan payment and a Netflix subscription both repeat monthly, but only one is a service you can cancel. Grouping by merchant and rhythm finds both; the category tells them apart.`,
              asked: [
                { q: "How do we decide what one subscription is?", a: "Group by merchant + cadence; the amount is watched (price changes), not used to define it." },
                { q: "Is ±10% the right price tolerance for matching a subscription charge?", a: "Replaced: amount doesn't define a subscription, so a price change of any size stays the same subscription." },
              ],
              prompts: [
                { q: "Two charges from the same merchant every month: $9.99 and $14.99. One subscription or two?", a: "If they run side by side in the same cycles, two. If $9.99 stops when $14.99 starts, one with a new price." },
                { q: "Why not define a subscription by its amount?", a: "A price increase would split one subscription into two." },
                { q: "Subscription vs recurring charge?", a: "Both repeat; a subscription is a cancellable service (Netflix), a recurring charge may not be (a loan payment)." },
              ],
              lesson: "Amount is what we watch, not what defines it.",
            },
            {
              id: "ch-refunds-transfers", label: "Refunds & card payments", title: "Why a refund isn't income and a card payment isn't spending",
              date: "2026-12-31", project: "ChAIron", commits: ["36539fa"],
              notes: `**Refunds**

- A refund is my own money coming back, so it goes in the **original purchase's category** and nets that spending down
- \`Income > Refund\` is only a fallback (flagged for review) when the original category is unknown
- Counting it as income would inflate both income and spending

**Credit card payments (issue #11)**

- Paying the card moves money **between my own accounts**; the spending is the card purchases themselves
- Counting the payment too would double count once card statements are imported
- Until then, payments are left out of spending and shown separately as "card payments"

**How a refund is detected** (real-data finding, SDD v0.5 §4.4): a **positive amount on a card row**, never the word "refund". In my export, a row containing "REFUND" was a charge for a refund-protection fee; the one real refund was a positive \`DEBIT_CARD\` row.`,
              asked: [
                { q: "Why is a refund not income?", a: "It's my money coming back: it nets down the original purchase's category. Income > Refund is only a flagged fallback." },
                { q: "How should payments to an external credit card be handled?", a: "As transfers: left out of spending, shown separately as card payments, so card statements don't double count later." },
                { q: "How are refunds matched and counted?", a: "Into the original purchase's category, netting it down; fallback Income > Refund, flagged for review." },
              ],
              prompts: [
                { q: "Where does a $30 refund from a store go?", a: "Into the original purchase's category, reducing that spending; Income > Refund only if the original is unknown." },
                { q: "Why are credit card payments transfers, not spending?", a: "Money moves between my own accounts; the spending is the card purchases, so counting both double counts." },
                { q: "How does ChAIron detect a refund?", a: "A positive amount on a card row; never the word 'refund' (a real row with REFUND in it was a fee charge)." },
              ],
              lesson: "Count money once, where it was actually spent.",
            },
            {
              id: "ch-anomaly-rule", label: "Anomaly rule", title: "The anomaly rule: a percentage and a dollar floor",
              date: "2026-12-31", project: "ChAIron", commits: ["36539fa"],
              notes: `Rule: a category is an anomaly when it's **more than 20% and at least $50 above its 3-month mean**. Show the **top 3** per period.

- Why a dollar floor: percentages exaggerate small numbers. $5 → $10 is +100% and means nothing
- Why top 3: my own notes guessed it would fire for 2–7 categories a month; a short list gets read, a long one gets ignored
- Why the 3-month mean: long enough to smooth one odd month, short enough to follow real changes`,
              asked: [
                { q: "Why does an anomaly need a minimum dollar amount?", a: "Percentages exaggerate small numbers: $5 to $10 is +100% and means nothing." },
                { q: "What rule decides that a transaction is an anomaly?", a: "Per category: more than 20% and at least $50 above the 3-month mean; top 3 per period." },
              ],
              prompts: [
                { q: "State ChAIron's anomaly rule.", a: "More than 20% AND at least $50 above the category's 3-month mean; show the top 3 per period." },
                { q: "Why both a percentage and a dollar threshold?", a: "Percent alone flags tiny categories ($5 → $10); dollars alone ignores relative size." },
              ],
              lesson: "Pair a relative threshold with an absolute floor.",
            },
            {
              id: "ch-malformed-rows", label: "Malformed rows", title: "A malformed row blocks the whole file",
              date: "2026-12-31", project: "ChAIron", commits: ["36539fa"],
              notes: `- One malformed row → **the whole file is blocked**
- The preview lists **every** bad line with its reason, so I can fix the file in one go
- Why not import the good rows? Half an import gives totals that are **silently wrong**. All or nothing (atomicity), and fail loudly

Contrast with the running-balance check: a balance break is a **warning** (the rows themselves are fine, something may be missing), while a malformed row means the file itself can't be trusted.`,
              asked: [
                { q: "What happens with a malformed row?", a: "The whole file is blocked; the preview lists every bad line with its reason." },
                { q: "What should the importer do with malformed CSV rows?", a: "Block the file and list every bad line (fail loudly; never half an import)." },
              ],
              prompts: [
                { q: "Why block the whole file instead of skipping a bad row?", a: "A partial import gives silently wrong totals; all-or-nothing keeps the data trustworthy." },
                { q: "Malformed row vs balance break: which blocks, which warns?", a: "Malformed row blocks the file; a balance break only warns." },
              ],
              lesson: "Fail loudly: silently wrong is worse than refused.",
            },
            {
              id: "ch-normalize-desc", label: "dedup_desc (decided)", title: "Question 4 decided: a minimal, frozen dedup_desc; merchant cleanup moves to M2",
              date: "2026-12-31", project: "ChAIron", commits: ["3ec1b24"], guess: null,
              notes: `The last of the 10 spec questions. **Decided** in SDD v0.5 §4.2 (it replaces \`normalize_desc\`).

**The duplicate check uses \`dedup_desc\` (\`dedup_v1\`, frozen):** Unicode NFKC, collapse whitespace, trim, uppercase. **Nothing else**: no stripping, no 32-character cut.

\`\`\`
dedup_key = sha256(posted_date | amount_cents | dedup_desc(description) | n)
\`\`\`

- **Why minimal:** every stored key depends on it. If merchant rules kept changing the key, re-importing a file would make old rows look new (duplicates)
- **Why no 32-character cut:** in my real export it made **23 different transactions** share a key with another row (14 checking, 9 savings), so they'd have been skipped as duplicates
- The \`n\` counter stays: the real export had **13 genuinely identical same-day rows**
- **Correction I learned:** the SDD already had two functions (§4.2 for dedup, §2.3 Tier 0 for merchants). The problem was that \`normalize_desc\` did merchant-style stripping inside a key that's stored forever
- **Merchant recognition** (all the aggressive cleanup: prefixes, store numbers, city/state) is a separate, evolving step, and whether it's rules or a local LLM is **deferred to M2** (see "Decide at the last responsible moment")
- Pending rows are handled by their own rule (see "Pending rows")

Backed by: separation of concerns (dedup vs recognition) · determinism and versioning of stored keys (see "Frozen, versioned keys") · test on real data.`,
              asked: [
                { q: "Exactly what does normalize_desc strip, and in what order?", a: "Answered by splitting it: the duplicate check's dedup_desc strips nothing (Unicode, whitespace, trim, uppercase only) and never truncates; all stripping belongs to merchant recognition, decided in M2." },
              ],
              prompts: [
                { q: "What does dedup_desc do, and what does it deliberately not do?", a: "Unicode NFKC, collapse whitespace, trim, uppercase. No stripping and no truncation." },
                { q: "Why was the 32-character cut dropped?", a: "On real data it made 23 different transactions share a key with another row, so they'd be skipped as duplicates." },
                { q: "Why split normalize_desc into a dedup key and a merchant key?", a: "Merchant rules keep improving; if they changed the dedup key, re-imports would make old rows look new. The dedup key stays frozen." },
                { q: "Why is token_set_ratio dangerous for merchant matching?", a: "It scores 'amazon' vs 'amazon music' as 100, merging a company with its services; merges are hard to undo." },
              ],
              lesson: "Keys used for identity must never change; keys used for display can evolve.",
            },
            {
              id: "ch-q-kpi", label: "KPI formulas", title: "The KPI formulas: savings rate and discretionary spending",
              date: "2026-12-31", project: "ChAIron", commits: ["36539fa"], guess: null,
              notes: `An open question since Dec 29, answered in SDD v0.4 §2.5 (spec question 10):

- **Savings rate** = (income − spending) ÷ income for the period, after the standard filters
  - transfers excluded from both sides; refunds and reimbursements already netted out of spending
  - income of 0 → shown as "—", never a divide-by-zero
- **Discretionary spending** = expenses whose category (the subcategory, if set) has \`is_fixed = 0\`
  - with the seeded taxonomy, Car payment and Health > Insurance are fixed even though their parents aren't
- Real-data twist: in my export, incoming Zelle over 12 months was more than payroll. So **what counts as income** decides the savings rate; incoming P2P now waits for review (see "Incoming P2P")

Example (made up): income $4,000, spending $3,000 → savings rate 25%.`,
              asked: [
                { q: "What are the exact formulas for the dashboard KPIs?", a: "Savings rate = (income − spending) ÷ income after the standard filters (— if income is 0); discretionary = expenses whose category has is_fixed = 0, at subcategory level." },
              ],
              prompts: [
                { q: "Income $5,000, spending $4,000. Savings rate?", a: "(5,000 − 4,000) ÷ 5,000 = 20%." },
                { q: "Why does the discretionary check use the subcategory's is_fixed?", a: "A parent can be partly fixed: Car payment and Health > Insurance are fixed though Transportation and Health aren't." },
                { q: "Why did incoming Zelle matter for the savings rate?", a: "It was bigger than payroll in the real export, so counting or not counting it as income swings the rate." },
              ],
              lesson: "A ratio is only as honest as the definition of its denominator.",
            },
          ],
        },
        {
          id: "money-enrich", label: "Enrichment",
          blurb: "Turning a raw bank line into a clean merchant, a company and a category, cheapest step first.",
          entries: [
            {
              id: "ch-enrich-cascade", label: "The enrichment cascade", title: "Transaction enrichment: the methods, cheapest first",
              date: "2026-12-29", project: "ChAIron", commits: ["e8d19d5"],
              notes: `**Enrichment** = turning a raw bank line into something meaningful: clean merchant name, company, category, recurring or not.

\`"SQ *BLUE BOTTLE 1234 SAN FRANCI CA 11/03", -4.50\` → Blue Bottle · Coffee · not recurring

- 1. **Normalization** (regex) (Tier 0)
  - good: Instant, same every time; weak: Can't tell where a name ends and a city starts
- 2. **Lookup tables** (aliases) (\`merchant_aliases\`)
  - good: Exact, instant; weak: Only knows what it has seen
- 3. **Rules engine** (Tier 1, \`rules\`)
  - good: Predictable, explainable; weak: Someone writes the rules
- 4. **Fuzzy matching** (RapidFuzz ≥ 92) (Tier 1.5, \`corrections\`)
  - good: Catches small variations; weak: Can join different businesses (the planned \`token_set_ratio\` scores amazon / amazon music at 100: see "token_set vs token_sort")
- 5. **ML / LLM classification** (Tier 2)
  - good: Handles new names; weak: Can be wrong, not repeatable
- 6. **Human in the loop** (Tier 3, Judgment queue)
  - good: Always right for me; weak: Costs my time
- 7. **Feedback loop** (\`corrections\` → \`rules\`)
  - good: Gets better over time; weak: Needs a few fixes first
- 8. **Grouping** (\`parent_merchant_id\`, \`parent_id\`)
  - good: Totals at every level; weak: Wrong group changes totals

The order is the point: each layer handles what the one before couldn't, and expensive or uncertain steps only see leftovers.

Philosophies: cheapest reliable step first (deterministic before probabilistic); layered defenses; rules as data, not code; human in the loop + feedback loop (active learning).`,
              prompts: [
                { q: "Put these in ChAIron's order: LLM, regex normalization, rules, human review, aliases, fuzzy matching.", a: "Regex normalization (Tier 0) → aliases → rules (Tier 1) → fuzzy matching (Tier 1.5) → LLM (Tier 2) → human review (Tier 3)." },
                { q: "Why does the LLM come so late in the cascade?", a: "It's the most expensive and least certain step; cheap deterministic steps handle most rows first, so the model only sees leftovers." },
                { q: "What does 'rules as data, not code' buy you?", a: "Rules live in a table, so they can be added or edited (e.g. from a correction) without a deploy." },
              ],
              lesson: "Cheapest reliable step first; the model only sees what's left.",
            },
            {
              id: "ch-merchant-cleaning", label: "Merchant cleaning", title: "How merchant cleaning works, and unknown merchants",
              date: "2026-12-29", project: "ChAIron", commits: ["e8d19d5"],
              notes: `- Regex strips the **predictable junk**: processor prefix (\`SQ *\`), dates, state, store numbers
- No internet lookup
- Regex doesn't "know" anything: each pattern is a person's observation of where the bank puts junk (\`^\` = start, \`$\` = end). Test it with input → expected output pairs
- An unknown name just becomes a **new merchant** and goes down the tiers; if nothing can tell, it reaches me in the Judgment queue

From the LLM research: most accuracy comes from cleaning merchant names and rules, not from the model. Categorize each **unique merchant** once.`,
              asked: [
                { q: "How does merchant cleaning work, and what if a company can't be found?", a: "Regex strips the predictable junk; there's no internet lookup. An unknown name becomes a new merchant and goes down the tiers to me if nothing can tell." },
              ],
              prompts: [
                { q: "How do you test a merchant-cleaning regex?", a: "With input → expected output pairs (raw bank line → clean name)." },
                { q: "What happens to a merchant nobody recognizes?", a: "It becomes a new merchant and falls through the tiers; if nothing is confident, it lands in the Judgment queue for me." },
              ],
            },
            {
              id: "ch-rules-tier1", label: "Rules (Tier 1)", title: "How rules come into play",
              date: "2026-12-29", project: "ChAIron", commits: ["e8d19d5"],
              notes: `Rules are **Tier 1** of categorization: "if it looks like X, label it Y", checked before the LLM.

- Priority order; first match wins
- Predictable and explainable, no model needed
- Clicking **"Always do this"** in review creates one: my correction becomes a rule (the feedback loop)
- Each categorized transaction keeps provenance (\`rule_id\`), so I can see why it got its label`,
              asked: [
                { q: "How do rules come into play?", a: "Tier 1 of categorization: 'if it looks like X, label it Y', checked before the LLM. Clicking 'Always do this' in review creates one." },
              ],
              prompts: [
                { q: "Where do most of ChAIron's rules come from?", a: "My corrections: clicking 'Always do this' in the review queue." },
                { q: "When two rules match, which wins?", a: "The highest-priority one: first match wins." },
              ],
            },
            {
              id: "ch-same-company", label: "Same company, twice", title: "Two different 'same company' problems",
              date: "2026-12-29", project: "ChAIron", commits: ["e8d19d5"],
              notes: `- **Same merchant, different spellings**: Example (made up): \`AMZN MKTP US*2K4L91\`, \`AMAZON.COM*7H3P22\` · Fix: Aliases → one merchant (pipeline, no model)
- **Different product lines of one company**: Example (made up): Amazon Marketplace (Shopping) vs Amazon Digital Services (Entertainment, recurring) · Fix: Separate merchants, grouped under a parent company

- Merging product lines would force one category on both and hide subscriptions among random orders
- **Who decides groups:** the pipeline or LLM suggests, I confirm. Merges and groups change many totals and are hard to undo

Principle: machine suggests, human confirms, for anything hard to undo (merges, groups, reimbursements).`,
              prompts: [
                { q: "Aliases vs parent grouping: which problem does each solve?", a: "Aliases merge different spellings of one merchant. Parent grouping links different merchants (product lines) under one company without merging them." },
                { q: "Why does a human confirm merchant groups?", a: "Groups change many totals at once and are hard to undo." },
              ],
              lesson: "Machine suggests, human confirms, for anything hard to undo.",
            },
            {
              id: "ch-plaid", label: "Plaid vs local", title: "Is this what Plaid solves?",
              date: "2026-12-29", project: "ChAIron", commits: ["e8d19d5"],
              notes: `Half of it. Plaid does **data access + enrichment**. ChAIron builds enrichment locally, from my own history instead of a shared database.

- **Getting the data**: Plaid: Connects to the bank automatically · ChAIron: I download CSV/QFX (SimpleFIN maybe later)
- **Merchant knowledge**: Plaid: Huge shared database from many customers · ChAIron: My own history + small shipped seed lists
- **Day-one accuracy**: Plaid: High for known merchants · ChAIron: Lower, improves as I correct
- **Personal categories**: Plaid: Standard for everyone · ChAIron: Mine: realms, fixed/discretionary, rules
- **Where data goes**: Plaid: Plaid's servers · ChAIron: Stays on my machine (NFR-SEC-01)

- Plaid also sells enrichment on its own (Enrich)
- Even apps that use Plaid (Monarch, Copilot) add rules, review queues and corrections on top: enrichment gets most of the way; the rest is personal
- Big companies go further with ML trained on millions of labeled transactions and merchant IDs from the card networks. A bank CSV has neither

Philosophies: build vs buy (Plaid is "buy"; ChAIron builds because local-first is the product); network effects vs personalization.`,
              asked: [
                { q: "Is this what Plaid solves?", a: "Half of it: Plaid does data access + enrichment. ChAIron builds enrichment locally, from my own history instead of a shared database." },
              ],
              prompts: [
                { q: "What two things does Plaid provide, and which one is ChAIron building?", a: "Bank data access and enrichment. ChAIron builds enrichment, locally." },
                { q: "Plaid learns from everyone; what does ChAIron learn from, and what's the trade-off?", a: "From my own corrections. Lower day-one accuracy, but personal categories and the data never leaves my machine." },
              ],
              lesson: "Build when the thing you'd buy breaks your core promise.",
            },
            {
              id: "ch-real-data-patterns", label: "Real data vs the regex", title: "What my real export did to the merchant regex: 297 keys for ~230 merchants",
              date: "2026-12-31", project: "ChAIron", commits: ["3ec1b24"],
              notes: `The research agent's regex prototype (\`merchant_key\`) looked great on the fake data: **56 keys for 55 merchants**. On my real anonymized Chase files (1,824 rows, checked locally, never committed) it gave **297 keys for about 230 merchants** (the 230 is an estimate by eye, not measured). 0 crashes.

Patterns the fake data didn't have:

- **Alphanumeric reference IDs** after the name: a music service got a new key every month (×11)
- A **6-digit authorization code after, or glued to, the state** (\`CA123456\`): city and state weren't stripped (a fuel chain ×10, a grocery chain ×7). The biggest single cause
- **Store numbers before the name**, digits glued to it
- Chase **cuts names at about 22 characters**, mid-word, at inconsistent points: no rule can fix that
- The \`POS DEBIT\` form: prefix, about 260 spaces of padding, card last 4 at the end (these turned out to be the pending rows)
- **Two Zelle formats**, depending on the reference style (explained by the \`Type\` column)

**Fails in the safe direction:** almost every error was a **split** (one merchant, many keys), not a **merge** (two merchants, one key). See "Fail in the safe direction".

What it changed: merchant recognition (rules vs a local LLM) is decided in M2 with an eval on labelled real descriptions; new synthetic edge fixtures copy these patterns with made-up names (#22).`,
              misstep: {
                believed: "A regex prototype that gets 56 keys for 55 merchants on the fake data is nearly done.",
                actually: "The fake data was written alongside the code, so it was grading its own homework. Real data had patterns nobody had imagined: 297 keys for ~230 merchants.",
              },
              prompts: [
                { q: "What was the biggest single cause of extra merchant keys in the real data?", a: "A 6-digit authorization code after or glued to the state, which stopped city/state from being stripped." },
                { q: "Why can't rules fix Chase cutting names at ~22 characters?", a: "The cut lands mid-word at inconsistent points, so the same merchant ends differently; it needs fuzzy matching or a model." },
                { q: "Were the real-data errors mostly splits or merges?", a: "Splits: one merchant got several keys. Visible and fixable with an alias, unlike merges." },
              ],
              lesson: "Fake data written with the code grades its own homework.",
            },
            {
              id: "ch-fuzzy-scorers", label: "token_set vs token_sort", title: "RapidFuzz scorers: why token_set_ratio says amazon = amazon music",
              date: "2026-12-31", project: "ChAIron", commits: ["3ec1b24"],
              notes: `Tier 1.5 (correction memory) planned \`token_set_ratio ≥ 92\` against merchants I've corrected. Reproduced with RapidFuzz 4.0.1:

| Pair | \`token_set_ratio\` | \`token_sort_ratio\` |
| --- | --- | --- |
| amazon / amazon music | 100 | 67 |
| uber / uber eats | 100 | 62 |
| apple / apple music | 100 | 62 |
| starbucks / starbucks coffee | 100 | 72 |

- \`token_set_ratio\` compares the shared words with the leftovers, so if one name's words are a **subset** of the other's, it scores 100. That merges a company with its services
- \`token_sort_ratio\` sorts the words and compares whole strings: subsets score low. But it also rejects Starbucks / Starbucks Coffee, which **is** the same merchant
- So the stricter scorer needs a "**generic extra words**" rule (coffee, store, inc…), and a match is **never** auto-merged into a parent merchant; unsure cases go to the model or to me
- Roadmap (M2): replace \`token_set_ratio ≥ 92\`

When to use which: \`token_set_ratio\` when extra words don't matter (searching, "does this contain that?"); \`token_sort_ratio\` when word order varies but every word counts (identity); plain \`ratio\` for near-identical strings (typos).`,
              prompts: [
                { q: "Why does token_set_ratio score amazon vs amazon music at 100?", a: "When one name's words are a subset of the other's, the shared part matches perfectly, so it scores 100." },
                { q: "What's the catch with switching to token_sort_ratio?", a: "It also rejects real matches like Starbucks / Starbucks Coffee (72), so a generic-extra-words rule is needed." },
                { q: "When is token_set_ratio the right scorer?", a: "When extra words don't matter, like search or 'does this contain that'; not for deciding identity." },
              ],
              lesson: "Know what your similarity score counts as 'the same'.",
            },
            {
              id: "ch-incoming-p2p", label: "Incoming P2P", title: "Incoming Zelle: review once, then remember per person",
              date: "2026-12-31", project: "ChAIron", commits: ["3ec1b24"],
              notes: `Decided 2026-12-31 (SDD v0.5 §2.3), from the real export: incoming Zelle over 12 months was **more than payroll**. Guessing silently whether it's income would swing the savings rate.

- The **first** payment from each counterparty goes to the Judgment queue with a pre-filled suggestion:
  - **reimbursement** if it's a fraction of an expense I paid shortly before
  - **income** if the same amount arrives from the same person on a schedule
  - otherwise no suggestion
- Choices: income, reimbursement (link it), gift, own-account transfer, ignore
- The answer is **remembered per counterparty**, like a merchant alias, so later payments are categorized automatically
- Until reviewed, incoming P2P is **excluded from income** and shown as "waiting for review"
- Outgoing P2P was already flagged for review

Principles: ask once, remember forever · don't let a guess move a headline number · machine suggests, human confirms.`,
              prompts: [
                { q: "Why does incoming Zelle go to review instead of counting as income?", a: "In the real export it was bigger than payroll, so a silent guess would swing the savings rate." },
                { q: "How does ChAIron avoid asking about the same person every time?", a: "The answer is remembered per counterparty, like a merchant alias." },
                { q: "What happens to an unreviewed incoming Zelle payment in the totals?", a: "It's excluded from income and shown as waiting for review." },
              ],
              lesson: "Ask once, remember forever; never let a guess move a headline number.",
            },
          ],
        },
        {
          id: "money-banks", label: "How banks store data",
          blurb: "Multi-tenancy, sharding and ledgers, and where ChAIron sits.",
          entries: [
            {
              id: "ch-bank-storage", label: "How banks store data", title: "How banks store my data",
              date: "2026-12-29", project: "ChAIron",
              notes: `All together, not one database per customer:

- Shared (**multi-tenant**) databases: my accounts are rows next to millions of others, separated by account ID and access control
- Old big banks: IBM mainframes (DB2, IMS, COBOL). Newer: Oracle, Postgres-style, cloud cores (Thought Machine, Mambu, Temenos). Chase's exact setup isn't public
- Too big for one database → **sharding** (split by account range)
- Many systems, many copies: core ledger, card processing, fraud, data warehouse, backups/DR

**Why shared:** transfers are one all-or-nothing transaction; fraud detection needs everyone's patterns; regulator reports; cost.

**Safety:** encryption at rest and in transit, tokenization of SSNs, least-privilege access, audit logs, regulation (GLBA, PCI DSS, SOX).`,
              asked: [
                { q: "How do banks store my data: all together in Postgres, or one container/SQLite each?", a: "All together: shared databases (mainframes at old big banks, Oracle/Postgres or cloud cores at newer ones), rows tagged by account ID, split by sharding when too big, with many copies across systems." },
              ],
              prompts: [
                { q: "Why do banks keep everyone's data in shared databases?", a: "Transfers must be one atomic transaction, fraud detection needs everyone's patterns, regulators need reports, and it's cheaper." },
                { q: "What is sharding?", a: "Splitting one huge database into several by a key, such as account ranges." },
              ],
              lesson: "Banks share for transfers, fraud and regulators; safety comes from layers, not separation.",
            },
            {
              id: "ch-tenancy", label: "Tenancy models", title: "Multi-tenancy models, and the ledger idea",
              date: "2026-12-29", project: "ChAIron",
              notes: `- **Shared tables + tenant ID**: Banks, Plaid, most SaaS
- **Schema per customer**: Some business software
- **Database per customer**: Enterprise software
- **Own copy of the whole app**: ChAIron

- ChAIron sits at the far "my own copy" end
- It borrows the bank **ledger** idea: a balance is calculated from entries, and corrections are new entries, never edits
- **Append-only ledger**: history is only added to (banks; ChAIron's \`undo_log\` and \`corrections\`)`,
              prompts: [
                { q: "Where does ChAIron sit among tenancy models?", a: "At the far end: each user runs their own copy of the whole app." },
                { q: "What idea does ChAIron borrow from bank ledgers?", a: "Balances are calculated from entries and corrections are new entries (append-only), never edits." },
              ],
            },
          ],
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "llm", label: "Local AI", icon: "spark", row: 15.6,
      blurb: "Running language models on my own hardware, and keeping them away from math and UI.",
      topics: [
        {
          id: "llm-models", label: "Model basics",
          blurb: "Sizes, memory, and what small models are and aren't good at.",
          entries: [
            {
              id: "ch-llm-sizes", label: "7B, VRAM, Q4", title: "Parameters, VRAM and quantization",
              date: "2026-12-27", project: "ChAIron",
              notes: `- **7B / 14B**: billions of parameters. Bigger is usually smarter but needs more memory
- **VRAM**: memory on the graphics card; the main limit on which model runs fast. Apple Silicon shares one pool (unified memory)
- **Quantization**: compressing a model (e.g. Q4) so it fits in less memory, with a small quality loss`,
              asked: [
                { q: "What does 7B or 14B mean?", a: "Billions of parameters. Bigger is usually smarter but needs more memory." },
                { q: "What is VRAM?", a: "Memory on the graphics card, the main limit on which model runs fast. Apple Silicon shares one pool (unified memory)." },
                { q: "What is quantization?", a: "Compressing a model (e.g. Q4) so it fits in less memory, with a small quality loss." },
              ],
              prompts: [
                { q: "What usually limits which model runs fast on a machine?", a: "VRAM (or unified memory on Apple Silicon)." },
                { q: "What does Q4 quantization trade?", a: "Less memory for a small loss in quality." },
              ],
            },
            {
              id: "ch-llm-structured", label: "Schemas & tool calls", title: "Structured output and tool calling",
              date: "2026-12-27", project: "ChAIron",
              notes: `- **Structured output**: forcing the model to answer in JSON that matches a schema. Used for Tier 2 categorization (Ollama: \`format=<schema>\`)
- **Tool calling**: the model asks the backend to run a named function (\`get_spending_summary\`) instead of guessing the answer

How it looks with the \`ollama\` library (pattern from Ollama's structured-outputs docs): define a Pydantic model, pass its JSON Schema as \`format\`, then validate the reply with the same model.

\`\`\`python
from typing import Literal
from ollama import chat
from pydantic import BaseModel

class Category(BaseModel):
    category: Literal["groceries", "dining", "transport", "other"]
    confidence: float

resp = chat(
    model=MODEL,                                   # whichever local model is configured
    messages=[{"role": "user", "content": "Categorize: SAMPLE MART #123"}],
    format=Category.model_json_schema(),           # the shape the answer must have
    options={"temperature": 0},                    # the docs use 0 for repeatable output
)
result = Category.model_validate_json(resp.message.content)
\`\`\`

- \`format\` takes \`"json"\` (any valid JSON) or a full JSON Schema (JSON of exactly this shape)
- \`Literal[...]\` puts the allowed categories into the schema, so the model can't invent a new one
- The schema fixes the **shape**, not the truth: \`confidence\` is still the model's guess. Validate the reply like any outside input (see "What Pydantic is for")`,
              asked: [
                { q: "What is structured output?", a: "Forcing the model to answer in JSON that matches a schema. Used for Tier 2 categorization." },
                { q: "What is tool calling?", a: "The model asks the backend to run a named function (get_spending_summary) instead of guessing the answer." },
              ],
              prompts: [
                { q: "How do you get Ollama to answer in a fixed JSON shape from Python?", a: "Pass a Pydantic model's model_json_schema() as format= to chat(), then parse the reply with Model.model_validate_json(). The schema constrains the shape, not the correctness." },
                { q: "Structured output vs tool calling?", a: "Structured output: the answer itself is JSON matching a schema. Tool calling: the model asks the backend to run a named function and uses its result." },
              ],
            },
            {
              id: "ch-llm-no-math", label: "SQL does the math", title: "Why the model never does math",
              date: "2026-12-27", project: "ChAIron",
              notes: `Small models make **silent arithmetic mistakes**. So:

- SQL computes; the model explains
- Totals, averages and comparisons come from tool calls that run SQL
- Numbers in answers are verifiable (A2UI charts are built from the query, not from the model's text)`,
              asked: [
                { q: "Why does the model never do math?", a: "Small models make silent arithmetic mistakes. SQL computes, the model explains." },
              ],
              prompts: [
                { q: "In ChAIron, who computes a monthly total, and who explains it?", a: "SQL computes it (via a tool call); the model explains it." },
              ],
              lesson: "SQL computes, the model explains.",
            },
            {
              id: "ch-llm-confidence", label: "Fake confidence", title: "Small models report confidence they don't have",
              date: "2026-12-27", project: "ChAIron",
              notes: `If you ask a small local model how sure it is, it'll give a number, but the number isn't calibrated.

So review routing (who goes to the Judgment queue) uses **combined signals** instead of the model's self-reported confidence: e.g. whether a rule or alias matched, fuzzy-match score, agreement with past corrections. See ADR-0008.`,
              prompts: [
                { q: "Why doesn't ChAIron route reviews by the model's own confidence score?", a: "Small models report confidence they don't have; the number isn't calibrated. Combined signals are used instead (ADR-0008)." },
              ],
              lesson: "Don't ask a model how sure it is; measure it another way.",
            },
          ],
        },
        {
          id: "llm-ollama", label: "Ollama & providers",
          blurb: "The local runtime, keeping it safe, and the Python libraries that talk to it.",
          entries: [
            {
              id: "ch-ollama-runtime", label: "Ollama & model tiers", title: "Runtime and models: Ollama and Qwen by hardware tier",
              date: "2026-12-27", project: "ChAIron",
              notes: `A research agent studied local models (\`docs/research/local-llm-research.md\`).

- **Runtime: Ollama.** Download API with progress, JSON schema output, tool calling, OpenAI-compatible. Minimum version 0.31.2
- **Models:** the Qwen3.5 family by hardware tier (2B/4B, 9B, 27B-class); \`gemma4:26b\` for a 32 GB Mac
- Estimate: a first import of ~3,000 transactions takes roughly 6–12 minutes on a mid-range GPU
- Most accuracy comes from cleaning merchant names and rules, not the model: categorize each **unique merchant** once, not each transaction`,
              prompts: [
                { q: "Why categorize each unique merchant once instead of each transaction?", a: "Many transactions share a merchant; it cuts model calls dramatically, and most accuracy comes from cleaning names and rules anyway." },
                { q: "Name three Ollama features ChAIron relies on.", a: "Model download API with progress, JSON schema output, tool calling (and an OpenAI-compatible API)." },
              ],
            },
            {
              id: "ch-ollama-safety", label: "Ollama safety", title: "Ollama has no password, and can run in the cloud",
              date: "2026-12-27", project: "ChAIron",
              notes: `- Set \`OLLAMA_NO_CLOUD=1\`: Ollama can now run some models in its cloud, and financial data must stay local
- Ollama has **no password**. Never expose port **11434** to the network; reach another machine's Ollama only over Tailscale

Checked in Ollama's FAQ and its \`envconfig\` source:

- Ollama listens on \`127.0.0.1:11434\` by default: loopback, this machine only. It's reachable from the network only if \`OLLAMA_HOST\` is changed, e.g. to \`0.0.0.0:11434\`. Leave it alone
- \`OLLAMA_NO_CLOUD\` turns off Ollama's cloud features (remote inference and web search)
- \`OLLAMA_MODELS\` sets where downloaded models are stored (default \`~/.ollama/models\`)
- Same rule as Docker's \`127.0.0.1:5432:5432\`: bind to loopback unless you mean to share`,
              prompts: [
                { q: "Which address does Ollama listen on by default, and what would expose it?", a: "127.0.0.1:11434 (this machine only). Setting OLLAMA_HOST to 0.0.0.0 would expose it to the network, with no password." },
                { q: "Why set OLLAMA_NO_CLOUD=1?", a: "Ollama can run some models in its cloud; this keeps everything local." },
                { q: "Why never expose port 11434?", a: "Ollama has no password: anyone who can reach the port can use it." },
              ],
              lesson: "Local-first means checking that your local tools stay local.",
            },
            {
              id: "ch-llm-libs", label: "ollama & openai libs", title: "The ollama and openai Python libraries",
              date: "2026-12-28", project: "ChAIron",
              notes: `SDD §2.6 plans two providers behind one interface:

- \`OllamaProvider\` (official \`ollama\` library): chat, structured JSON output (\`format=<schema>\`), list/pull models
- \`OpenAICompatProvider\` (\`openai\` library with a custom \`base_url\`): talks to any OpenAI-compatible server (LM Studio, llama.cpp server, vLLM), not just OpenAI

- \`ollama\`: Version: 0.6.5 · HTTP library it needs: \`httpx\`
- \`openai\`: Version: 3.76.1 · HTTP library it needs: \`httpx2\`

Install later, when building \`llm/\`: \`uv add ollama openai\` inside \`backend/\`.`,
              prompts: [
                { q: "How can the openai library talk to a local server instead of OpenAI?", a: "Pass a custom base_url pointing at any OpenAI-compatible server (LM Studio, llama.cpp, vLLM)." },
              ],
            },
          ],
        },
        // ── Agents: my own rough notes in journal_2 (2026-12-31). The open parts are in Open questions.
        {
          id: "llm-agents", label: "Agents",
          blurb: "How coding agents are put together: tools, skills, subagents and context.",
          entries: [
            {
              id: "ch-agent-parts", label: "Skills & subagents", title: "Agent parts: tool calling, skills and subagents",
              date: "2026-12-31", project: "ChAIron",
              notes: `My own notes (journal_2), tidied. Still learning this; the questions I couldn't answer yet are in Open questions.

- **Tool calling**: the model asks the program around it to run a named function and gets the result back (see "Structured output and tool calling")
- **Agent Skills**: packaged instructions an agent uses depending on the task
  - a skill holds files, scripts, reference docs and examples for the instructions to point to
  - described with YAML (a name and a description at the top)
  - at start-up only that short description is loaded, a few tokens per skill. When a task matches it, the agent loads the whole skill
- **Subagents**: a separate context window that does a piece of work and reports back
  - the main agent only sees the report, not all the files the subagent read
  - with \`isolation: "worktree"\` a subagent also gets its own folder (see Worktrees)
- **Context**: everything the model can see at once: instructions, the conversation, files it read, tool results. It's limited, which is why skills load lazily and subagents report back in summary`,
              prompts: [
                { q: "Why does a skill cost only a few tokens until it's used?", a: "At start-up only its short YAML description is loaded; the full instructions and files load when a task matches." },
                { q: "What does a subagent give the main agent?", a: "A report: it works in its own context window, so the main agent's context isn't filled with everything it read." },
              ],
              lesson: "Context is the scarce resource: load lazily, delegate, summarize.",
            },
          ],
        },
        {
          id: "llm-genui", label: "Generative UI",
          blurb: "Letting the model ask for charts without letting it draw them.",
          entries: [
            {
              id: "ch-a2ui", label: "A2UI", title: "A2UI: the model asks, the backend draws",
              date: "2026-12-27", project: "ChAIron",
              notes: `"A to UI" is **A2UI**, Google's Agent-to-UI protocol. The agent sends a JSON description of UI, and the app draws it with its own trusted components (a **catalog**).

**Decision (ADR-0005):** the local model never writes A2UI or chart data.

- It makes a small tool call: \`render_chart\` with a query spec
- The backend runs the SQL and builds the A2UI message
- So every number on the chart comes from the database, and is verifiable ("Show the ledger")`,
              prompts: [
                { q: "What is A2UI?", a: "Google's Agent-to-UI protocol: an agent sends a JSON description of UI, and the app renders it with its own trusted component catalog." },
                { q: "In ChAIron, who writes the A2UI message: the model or the backend? Why?", a: "The backend. The model only makes a small render_chart tool call; the backend runs SQL and builds the message, so the numbers are real." },
              ],
              lesson: "Let the model choose what to show; let code produce the numbers.",
            },
            {
              id: "ch-reduced-mode", label: "Reduced mode", title: "No model = reduced mode, not a blocked app",
              date: "2026-12-27", project: "ChAIron", commits: ["30c8746"],
              notes: `**Decision (ADR-0009):** if no model is available, ChAIron runs in **reduced mode** instead of refusing to start.

- Import, rules, dashboard and ledger still work; categorization falls back to rules and the review queue
- \`/api/health\` reports \`reduced_mode: true\` while Ollama is off
- The frontend's health badge shows it`,
              prompts: [
                { q: "What does ChAIron do when no model is available?", a: "Runs in reduced mode: everything that doesn't need the model still works (ADR-0009)." },
              ],
              lesson: "Degrade gracefully: the AI is a feature, not a dependency.",
            },
          ],
        },
        {
          id: "llm-eval", label: "Evaluating the AI",
          blurb: "How to score the categorizer honestly: train, validation and test splits, leakage, and metrics that mean something (SDD §9.2).",
          entries: [
            {
              id: "ch-eval-splits", label: "Train / val / test", title: "Train, validation, test: three splits, and how big each should be",
              date: "2026-12-31", project: "ChAIron", commits: ["c5da9bd"],
              notes: `A data science refresher for the M2 eval script (SDD §9.2, a **suggestion**, not adopted yet).

| Split | Used for | Share | Rule |
| --- | --- | --- | --- |
| **Train** | Build from it: rules, aliases, few-shot examples | ~70% | Look as much as I like |
| **Validation** (dev) | Compare versions (prompt A vs B, model X vs Y), tune \`REVIEW_THRESHOLD\`, read the mistakes | ~15% | Run often |
| **Test** (holdout) | The final score before calling M2 done | ~15% | Never read while building; **score once** |

- Common shares: **70/15/15** or **80/10/10**. With big data the test share can shrink: the **count** of test rows matters, not the percentage (aim for ≥ ~10 rows per category)
- **Small data** (the ~200-string eval set): **5-fold cross-validation** on train + validation (each fold takes a turn as validation), test stays separate
- **ChAIron doesn't train a model.** "Training" = anything built by **looking at data**: rules, aliases, prompt wording, few-shot examples, \`REVIEW_THRESHOLD\`, confidence weights. Rows that shaped those choices can't also grade them
- Score the test set **once**. Change the system after that and the old test set has become validation: a fresh holdout is needed for an honest number

Principles: generalization over memorization · grade on what you didn't tune on.`,
              asked: [
                { q: "If we have a whole true dataset, how should we split it up? How much should be training vs testing?", a: "Three splits: train (~70%), validation (~15%, tune as often as I like), test (~15%, scored once). With little data, 5-fold cross-validation on train + validation; with lots, the test count matters more than its share." },
              ],
              prompts: [
                { q: "What's the difference between the validation set and the test set?", a: "Validation is for tuning and comparing versions, used often; test is the final score, never looked at while building and scored once." },
                { q: "ChAIron trains no model. What counts as 'training' for it?", a: "Anything built by looking at data: rules, aliases, prompt wording, few-shot examples, REVIEW_THRESHOLD, confidence weights." },
                { q: "You scored the test set, then changed the prompt. What's the test set now?", a: "Validation: it influenced a decision. An honest score needs a fresh holdout." },
                { q: "When use k-fold cross-validation instead of one validation split?", a: "When labelled data is small (~200 rows): every row gets a turn in validation, so the estimate is less noisy." },
              ],
              lesson: "Grade on what you didn't tune on, and only once.",
            },
            {
              id: "ch-eval-leakage", label: "Leakage", title: "Leakage: split by merchant and by time, or the test measures memory",
              date: "2026-12-31", project: "ChAIron", commits: ["c5da9bd"],
              notes: `**Leakage** = information from the test set sneaks into building the system, so the score looks better than real use will be.

\`\`\`
labelled rows → drop exact duplicates → split by TIME (newest months = test)
                                      → older months: group by MERCHANT → train / validation
\`\`\`

- **Group by merchant, not by row.** 50 Starbucks rows are near-copies. If some land in train and some in test, the test measures memorization. Put all of a merchant's rows in one split (\`GroupShuffleSplit\`, \`GroupKFold\`, groups = \`merchant_key\`). Now the test measures what matters: **merchants never seen before**
- **Split by time.** ChAIron learns from past corrections and applies them to future imports, so train on older months and test on the newest. The future never leaks into the past
- **Stratify by category** where groups allow (\`StratifiedGroupKFold\`), so rare categories (Health, Gifts) appear in every split
- **Drop exact duplicates** before splitting
- **Freeze the split**: a fixed seed and saved split files (\`eval/splits/{train,val,test}.jsonl\`). Never reshuffle until the score looks good

| Mistake | Fix |
| --- | --- |
| Same merchant in train and test | Group by merchant |
| Future rows in train | Split by time |
| Rare categories missing from test | Stratify |
| Reshuffling for a better score | Fixed seed, saved split files |
| Tuning on test | Tune on validation; test once |

- **Use it when**: any data has near-copies (same user, same merchant, same patient) or a time order the real system follows
- **Cost**: grouped, time-ordered splits give a lower score than a random split. That lower number is the honest one

Philosophies behind it:

- **Test the way it will be used**: the split should copy deployment: new merchants, future months
- **Goodhart's law**: a test set you tune on becomes a target and stops measuring real performance; look at it once
- **Honest numbers over flattering ones**: a lower score on a proper split is worth more than a high score that won't hold up
- **Pre-registration**: decide the split before seeing results, so the split can't be chosen to flatter the model`,
              asked: [
                { q: "How should we split the data so the test is honest?", a: "Drop duplicates, put the newest months in test (split by time), then split older months by merchant so no merchant is in two splits; stratify by category; freeze the split." },
              ],
              prompts: [
            { q: "Why freeze the split and look at the test set only once?", a: "Tuning on the test set makes it a target (Goodhart's law), so its score stops predicting real use." },
                { q: "Why split ChAIron's eval data by merchant instead of by row?", a: "Rows from one merchant are near-copies; splitting them across train and test measures memorization, not new merchants." },
                { q: "Why split by time?", a: "ChAIron learns from past corrections and applies them to future imports; testing on the newest months matches real use." },
                { q: "What does 'freeze the split' mean, and why?", a: "A fixed seed and saved split files, so nobody reshuffles until the score looks good." },
              ],
              lesson: "Split the way the system will meet new data.",
            },
            {
              id: "ch-eval-metrics", label: "Confirming results", title: "How to confirm a result: baselines, macro-F1, coverage vs accuracy, confidence intervals",
              date: "2026-12-31", project: "ChAIron", commits: ["c5da9bd"],
              notes: `| Check | What | Why |
| --- | --- | --- |
| **Baselines** | "most common category", "rules only, no LLM" | A score only means something against a simple alternative |
| **Macro-F1** (headline) | the F1 of each category, averaged equally | Categories are imbalanced; accuracy hides failures on rare ones |
| Detail | per-category precision and recall, a confusion matrix | Shows which categories get mixed up (Dining vs Groceries) |
| **Coverage vs accuracy** | share auto-categorized above \`REVIEW_THRESHOLD\`, and accuracy on that share | ChAIron's real trade-off: fewer review items vs fewer wrong labels |
| Uncertainty | bootstrap 95% confidence interval; McNemar to compare two versions | 200 rows at 90% ≈ ±4%: a 2-point gain may be noise |

- **Precision** = of what I labelled Dining, how much was Dining. **Recall** = of all real Dining, how much I found. **F1** = their harmonic mean
- **Macro** = each category counts the same; **micro**/accuracy = each row counts the same, so big categories dominate
- Error analysis happens **only on validation**: reading test mistakes turns them into training
- Last check on **my own labelled real rows**, kept local, never committed (C-6)
- **Pre-register**: decide the split and the metrics **before** seeing results

Example (made up): 90% accuracy looks great until the baseline "always Groceries" gets 40% and Health has recall 0.2. Macro-F1 shows that; accuracy doesn't.

Philosophies behind it:

- **Compare against a null model**: a baseline is the "nothing clever" answer; a result only matters if it beats it, the same idea as a null hypothesis in statistics
- **Statistical vs practical significance**: a real but tiny gain may not be worth an extra LLM call; a large gain inside the noise isn't proven yet
- **Measure what the user feels**: coverage vs accuracy maps to "how many items do I review" vs "how many wrong labels slip through", which is ChAIron's actual trade-off`,
              asked: [
                { q: "How do we confirm final results?", a: "Beat a baseline; report macro-F1 plus per-category precision/recall and a confusion matrix; coverage vs accuracy at the review threshold; a confidence interval; score the test set once." },
              ],
              prompts: [
            { q: "How is a baseline like a null hypothesis?", a: "It's the 'nothing clever' answer; a result only counts if it clearly beats it." },
                { q: "Why macro-F1 instead of accuracy for ChAIron's categories?", a: "Categories are imbalanced; accuracy is dominated by big ones and hides failures on rare ones. Macro-F1 weighs each category equally." },
                { q: "What does 'coverage vs accuracy' measure?", a: "How much is auto-categorized above the review threshold, and how accurate that part is: the trade-off between review work and wrong labels." },
                { q: "200 test rows, 90% accuracy. How sure is that number?", a: "About ±4% (95% CI), so a 2-point gain between versions may be noise; use McNemar for a paired comparison." },
                { q: "Why compare against a baseline?", a: "A score means nothing alone; 'most common category' or 'rules only' shows what the model actually adds." },
              ],
              lesson: "A score means nothing without a baseline and an error bar.",
            },
          ],
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "git", label: "Git & GitHub", icon: "branch", row: 17.2,
      blurb: "Snapshots, branches and pull requests: the basics, and the workflow ChAIron uses.",
      topics: [
        {
          id: "git-basics", label: "Git basics",
          blurb: "What git is, where a change lives, and the everyday commands.",
          entries: [
            {
              id: "ch-git-what", label: "Git, GitHub, PRs", title: "Git, GitHub, commits, branches and PRs",
              date: "2026-12-27", project: "ChAIron",
              notes: `- **git**: a version control system. It saves snapshots (commits) of the project, so you can see what changed, when and why, and go back if something breaks
- **GitHub**: a website that hosts a copy of the repo (the "remote", named \`origin\`). Pull requests, issues and milestones live on GitHub, not in git
- **Commit**: one saved snapshot with a message, with an ID (hash) like \`78f96a4\`
- **Branch**: a separate line of work. You change things without touching \`develop\` or \`main\` until you merge
- **Pull request (PR)**: a request on GitHub to merge one branch into another; the place to review before it lands`,
              prompts: [
                { q: "Which of these live in git, and which only on GitHub: commits, branches, pull requests, issues?", a: "Commits and branches are git. Pull requests and issues live on GitHub." },
                { q: "What is `origin`?", a: "The default name for the remote copy of the repo (here, on GitHub)." },
              ],
            },
            {
              id: "ch-git-three-places", label: "Three places", title: "The three places a change lives",
              date: "2026-12-27", project: "ChAIron",
              notes: `1. **Working directory**: the files on disk that you edit
- 2. **Staging area**: the changes you picked for the next commit (\`git add\`)
- 3. **Repository**: saved commits (\`git commit\`). Local until you \`git push\`

Why staging? You can edit five files but commit only the two that belong together, so each commit tells one story.

Moving changes between the places (checked in the git-restore and git-reset manuals):

| Command | What moves |
| --- | --- |
| \`git add <file>\` | working directory → staging |
| \`git restore --staged <file>\` | unstage: staging gets the last commit's version back; your edits stay on disk (same as \`git reset <file>\`) |
| \`git restore <file>\` | **discard** your edits: the file goes back to the staged version. Can't be undone |
| \`git commit\` | staging → repository |
| \`git push\` | your repository → GitHub |

<<diagram:git-three-places>>

Seeing the differences:

- \`git diff\`: working directory vs staging (what you haven't added yet)
- \`git diff --staged\`: staging vs the last commit (what the next commit will hold)
- \`git status\`: a summary of both`,
              prompts: [
                { q: "How do you unstage a file without losing your edits, and how do you throw the edits away?", a: "git restore --staged <file> unstages (edits stay on disk). git restore <file> discards the working-directory edits, back to the staged version." },
                { q: "What do git diff and git diff --staged compare?", a: "git diff: working directory vs staging. git diff --staged: staging vs the last commit." },
                { q: "What are the three places a change can live in git?", a: "Working directory, staging area, repository." },
                { q: "Why does git have a staging area?", a: "So you can commit only the changes that belong together, and each commit tells one story." },
              ],
            },
            {
              id: "ch-git-commands", label: "Everyday commands", title: "Common git and gh commands",
              date: "2026-12-27", project: "ChAIron",
              cornell: {
                rows: [
                  { cue: "Look", notes: `- \`git status\`: what changed, what's staged, which branch
- \`git diff\`: unstaged changes line by line (\`--staged\` for staged)
- \`git log --oneline\`: short history
- \`git branch\`: local branches (\`-a\` includes GitHub's)` },
                  { cue: "Stage & commit", notes: `- \`git add <file>\`: stage a file (\`git add .\` stages everything; check \`git status\` first)
- \`git restore --staged <file>\`: unstage (keeps the edit)
- \`git commit -m "message"\`: save the staged changes` },
                  { cue: "Branches", notes: `- \`git checkout <branch>\` (newer: \`git switch\`)
- \`git checkout -b <branch>\`: create and switch
- \`git branch -d <branch>\`: delete a merged local branch` },
                  { cue: "Sync", notes: `- \`git pull\`: download new commits and merge them in
- \`git push\`: upload (\`-u origin <branch>\` the first time)` },
                  { cue: "GitHub (gh)", notes: `- \`gh pr create --base develop\`, \`gh pr merge <n> --merge\`
- \`gh pr view <n>\` / \`gh pr list\`
- \`gh issue list\` / \`gh issue close <n>\`` },
                ],
                summary: "status and diff to look, add and commit to save, checkout/switch for branches, pull and push to sync, gh for PRs and issues.",
              },
              prompts: [
                { q: "How do you unstage a file without losing the edit?", a: "git restore --staged <file>." },
                { q: "What's the newer command for switching branches?", a: "git switch <branch>." },
              ],
            },
            {
              id: "ch-git-process", label: "Edit → develop", title: "Process: from an edit to develop",
              date: "2026-12-27", project: "ChAIron",
              notes: `Never commit straight to \`develop\` or \`main\`. Work on a branch, then open a PR into \`develop\`.

\`\`\`
git checkout develop                        # 1. start from develop
git pull                                    # 2. get the latest
git checkout -b feature/m0-fastapi-health   # 3. new branch: <type>/m<N>-<name>
# ... edit files ...
git status                                  # 4. see what changed
git diff                                    # 5. read the changes
git add backend/app/main.py                 # 6. stage what belongs together
git status                                  # 7. check: staged files in green
git commit -m "feat: add /api/health (#2)"  # 8. commit (mention the issue)
git push -u origin feature/m0-fastapi-health  # 9. upload the branch
gh pr create --base develop                 # 10. open a PR into develop
gh pr merge <number> --merge                # 11. merge after review
git checkout develop                        # 12. back to develop
git pull                                    # 13. download the merge
git branch -d feature/m0-fastapi-health     # 14. delete the finished branch
\`\`\`

At the end of a milestone: one PR from \`develop\` into \`main\`.`,
              prompts: [
                { q: "Before creating a new feature branch, what two commands come first?", a: "git checkout develop, then git pull." },
                { q: "What do you check right before committing?", a: "git status (and git diff): exactly what's staged." },
              ],
              lesson: "Read git status before every commit.",
            },
            {
              id: "ch-gitignore-bank", label: "Gitignore bank files", title: "Blocking real bank files from ever being committed",
              date: "2026-12-27", project: "ChAIron", commits: ["db34be9"],
              notes: `\`.gitignore\` blocks \`*.csv\`, \`*.qfx\`, \`*.ofx\`, \`*.pdf\`, \`*.db\` and \`data/\`, so real bank files can never be committed.

- Never stage \`.env\`, real bank files or the database
- The ignore list is a safety net, not permission to skip looking: always read \`git status\` before committing
- Test data is synthetic and lives where the ignore rules allow it`,
              prompts: [
                { q: "Which file types does ChAIron's .gitignore block, and why?", a: "*.csv, *.qfx, *.ofx, *.pdf, *.db and data/, so real bank files and the database can never be committed." },
              ],
              lesson: "Make the dangerous commit impossible, then still check.",
            },
          ],
        },
        {
          id: "git-flow", label: "Branches & PRs",
          blurb: "ChAIron's branch model, merging PRs with gh, and cleaning up.",
          entries: [
            {
              id: "ch-git-branching", label: "Branch model", title: "Branch naming and the develop → main flow",
              date: "2026-12-27", project: "ChAIron", commits: ["972e0bc"],
              notes: `\`\`\`
<type>/m<N>-<short-name>  ──PR──►  develop  ──PR (end of milestone)──►  main
\`\`\`

- \`main\`: stable; only updated when a milestone is finished. Default branch on GitHub
- \`develop\`: integration branch; every finished branch merges here through a PR
- Branch types: \`feature/\`, \`fix/\`, \`docs/\`, \`chore/\`. Example: \`feature/m0-fastapi-health\`
- \`m<N>\` is the milestone (\`post\` for post-v1 work)`,
              prompts: [
                { q: "What does `chore/m0-ci` tell you?", a: "Tooling/config work (chore) for milestone M0, about CI." },
                { q: "When does develop merge into main?", a: "At the end of a milestone, through one PR." },
              ],
            },
            {
              id: "ch-closes-keyword", label: "\"Closes #N\"", title: "\"Closes #1\" only fires on the default branch",
              date: "2026-12-27", project: "ChAIron",
              notes: `\`Closes #N\` in a PR only closes the issue when the change reaches the **default branch** (\`main\`).

- Merging into \`develop\` doesn't close it
- So issues close at milestone end, when \`develop\` → \`main\`
- Or close by hand: \`gh issue close 1 --comment "Scaffold merged into develop via #12."\`

Checked in the GitHub docs ("Linking a pull request to an issue"): the rule is stricter than I wrote.

- Keywords in a **PR description** only count when that PR **targets the default branch**. On a PR into \`develop\` they're ignored: no link is made, and merging does nothing to the issue
- Keywords in a **commit message** do close the issue once that commit reaches the default branch
- So at the end of a milestone, put the \`Closes #N\` lines in the description of the **develop → main** PR: that's the one that targets \`main\`
- Keywords: \`close\`, \`closes\`, \`closed\`, \`fix\`, \`fixes\`, \`fixed\`, \`resolve\`, \`resolves\`, \`resolved\`. One per issue: \`Closes #2, closes #3\`. \`Refs #2\` closes nothing

**Update (2026-12-31):** \`develop\` is now ChAIron's **default branch** on GitHub, so a \`Closes #N\` in a PR into \`develop\` does link and close the issue when it merges. That's why the default was switched (ROADMAP, Branching).`,
              prompts: [
                { q: "A PR into develop says 'Closes #5'. What happens when it merges, and when develop later merges into main?", a: "It depends on the default branch: keywords in a PR description only count when the PR targets it. While main was the default, nothing happened until the develop → main PR said 'Closes #5'. Since develop became ChAIron's default branch (2026-12-31), the issue closes when the PR merges into develop." },
                { q: "A PR with 'Closes #2' merges into develop. Is issue #2 closed?", a: "No. It closes only when the change reaches the default branch (main)." },
              ],
            },
            {
              id: "ch-merge-strategies", label: "--merge vs squash", title: "--merge, --squash, --rebase",
              date: "2026-12-27", project: "ChAIron", commits: ["6f2f0c7", "78f96a4"],
              notes: `- \`--merge\`: keeps every commit and adds one merge commit, so you can see where each PR landed
- \`--squash\`: all the PR's commits become one
- \`--rebase\`: commits copied onto the target, with no merge commit

ChAIron merges PRs with \`gh pr merge <n> --merge\`.

More detail (checked in the git-merge manual; the picture is in "Squash merging: same content, new commit"):

| | History on \`develop\` | Commit hashes | Good for |
| --- | --- | --- | --- |
| \`--merge\` | every commit + one merge commit | originals kept | seeing how a feature was built; \`git branch -d\` knows it's merged |
| \`--squash\` | one commit per PR | one **new** hash | a tidy one-line-per-PR history; messy work-in-progress commits vanish |
| \`--rebase\` | every commit, in a straight line | **new** hashes (copies) | a linear history without merge commits |

- Locally, \`git merge\` **fast-forwards** when it can: it just moves the branch pointer, no merge commit. \`--no-ff\` forces a merge commit; \`--ff-only\` refuses anything else
- \`git merge --squash\` stages the combined change but doesn't commit it; you run \`git commit\` yourself
- After a squash or rebase merge, delete the branch (\`-D\`) rather than reusing it`,
              asked: [
                { q: "What does --merge do?", a: "Keeps every commit and adds one merge commit, so you can see where each PR landed. Others: --squash (all commits become one), --rebase (commits copied, no merge commit)." },
              ],
              prompts: [
                { q: "What is a fast-forward merge?", a: "When the target has no commits of its own since the branch started, git just moves the target's pointer to the branch tip. No merge commit. --no-ff forces one anyway." },
                { q: "Which merge option shows where each PR landed in the history?", a: "--merge (it adds a merge commit)." },
                { q: "--squash vs --rebase?", a: "--squash turns the PR into one commit; --rebase copies each commit onto the target with no merge commit." },
              ],
            },
            {
              id: "ch-merge-order", label: "Merge order", title: "Merging the first PRs: order and checks",
              date: "2026-12-27", project: "ChAIron", commits: ["6f2f0c7", "78f96a4"],
              notes: `Merged PR #12 (scaffold) and PR #13 (Chase findings) into \`develop\`. **#12 first**, because #13 links to a file that #12 adds. Claude Code ran the commands; I asked to see each one.

\`\`\`
git status --short                          # anything uncommitted?
gh pr diff 12 --name-only                   # which files the PR changes
gh pr checks 12                             # automated checks (none yet; CI is #8)
gh pr merge 12 --merge
gh pr view 13 --json mergeable,mergeStateStatus
gh pr merge 13 --merge
gh issue close 1 --comment "Scaffold merged into develop via #12."
git checkout develop && git pull
git log --oneline -6                        # check the history
\`\`\``,
              prompts: [
                { q: "Why merge #12 before #13?", a: "#13 links to a file that #12 adds; merging in dependency order keeps develop consistent at every step." },
                { q: "Which gh command lists the files a PR changes?", a: "gh pr diff <n> --name-only." },
              ],
              lesson: "Merge in dependency order.",
            },
            {
              id: "ch-mergeable-unknown", label: "mergeable: UNKNOWN", title: "Why a PR said mergeable: UNKNOWN",
              date: "2026-12-27", project: "ChAIron",
              notes: `Right after merging #12, \`gh pr view 13 --json mergeable,mergeStateStatus\` said \`UNKNOWN\`.

GitHub was still **re-checking #13 against the new \`develop\`**. Waited 5 seconds, ran it again, and it said \`CLEAN\`.

UNKNOWN means "still computing", not "conflict".`,
              asked: [
                { q: "Why did gh pr view 13 say mergeable: UNKNOWN right after merging #12?", a: "GitHub was still re-checking #13 against the new develop. Waited 5 seconds, then it said CLEAN." },
              ],
              prompts: [
                { q: "A PR shows mergeable: UNKNOWN right after another merge. What does it mean and what do you do?", a: "GitHub is still recomputing against the updated base. Wait a few seconds and check again." },
              ],
            },
            {
              id: "ch-gh-cli", label: "gh (GitHub CLI)", title: "gh: GitHub from the terminal",
              date: "2026-12-28", project: "ChAIron", commits: ["e1055c3", "20732b2"],
              notes: `GitHub's official command-line tool. It does GitHub things (PRs, issues, checks) that plain git can't, because those live on GitHub, not in git.

Install: \`brew install gh\`, then \`gh auth login\` once.

Merging PR #14 (health endpoint) and PR #15 (Pyright config):

\`\`\`
gh pr view 14 --json mergeable,mergeStateStatus   # UNKNOWN = still checking, wait and retry
gh pr checks 14                                   # automated checks (none until CI)
gh pr merge 14 --merge
gh pr list --state merged --limit 2               # confirm what got merged
\`\`\``,
              prompts: [
                { q: "Why does gh exist when we have git?", a: "PRs, issues and checks live on GitHub, not in git; gh handles them from the terminal." },
                { q: "How do you confirm which PRs just got merged?", a: "gh pr list --state merged --limit 2." },
              ],
            },
            {
              id: "ch-branch-cleanup", label: "Deleting branches", title: "Cleaning up merged branches, locally and on GitHub",
              date: "2026-12-28", project: "ChAIron",
              notes: `After PRs #14 and #15, deleted the 4 merged branches locally and on GitHub; only \`develop\` and \`main\` left.

\`\`\`
git branch -d <branch> ...             # delete local branches (refuses if not merged: safe)
git push origin --delete <branch> ...  # delete them on GitHub
git fetch --prune                      # forget remote branches that no longer exist
git branch -r                          # list remote branches to confirm
\`\`\`

\`-d\` vs \`-D\`: lowercase \`-d\` refuses to delete unmerged work; uppercase \`-D\` forces it. Use \`-d\`.`,
              prompts: [
                { q: "`git branch -d` vs `git branch -D`?", a: "-d refuses to delete a branch with unmerged work; -D forces it. Prefer -d." },
                { q: "What does `git fetch --prune` do?", a: "Removes local references to remote branches that were deleted on the remote." },
              ],
              lesson: "Use the delete that refuses to lose work.",
            },
            {
              id: "ch-zsh-split", label: "zsh doesn't split", title: "zsh doesn't split a variable into words",
              date: "2026-12-28", project: "ChAIron",
              notes: `I tried to delete branches with a variable:

\`\`\`
B="a b c"; git branch -d $B
\`\`\`

It failed. zsh doesn't split a variable into words like bash does, so git got **one** long branch name, \`"a b c"\`. Nothing was deleted (no harm done). Fix: type the names out.`,
              misstep: {
                believed: "$B would expand into three branch names, like in bash.",
                actually: "zsh passes an unquoted variable as one word. git saw a single name 'a b c'.",
              },
              prompts: [
                { q: "In zsh, `B=\"a b\"; cmd $B` passes how many arguments?", a: "One: \"a b\". zsh doesn't word-split variables like bash does." },
              ],
              lesson: "zsh isn't bash: don't rely on word splitting.",
            },
          ],
        },
        // ── Worktrees: journal Section 4 "Worktrees" + the 2026-12-31 entry, and my own notes
        //    in journal_2.md. The comparison and the gotchas past what I hit were expanded by Claude.
        {
          id: "git-worktrees", label: "Worktrees",
          blurb: "Several branches open at once, each in its own folder, all on one repo: what a worktree is, how it's laid out, the commands, and why agents use them.",
          entries: [
            {
              id: "ch-worktree", label: "What a worktree is", title: "Git worktrees: two branches open at once",
              date: "2026-12-29", project: "ChAIron", commits: ["2435236"],
              notes: `A **git worktree** is an extra working folder attached to the **same** repo, with a different branch checked out. Several branches can be open on disk at once.

**The problem it solves.** Normally a repo has one branch checked out at a time. That gets in the way when I'm halfway through a feature and a bug shows up on \`develop\`:

- Without worktrees: stage and commit half-done work (or \`git stash\` it), switch branches, fix the bug, switch back, unstash
- With a worktree: open a second folder on \`develop\`, fix the bug there. My feature folder is never touched

A worktree doesn't create branches (branches already exist side by side inside \`.git\`). It adds a **folder to check one out in**.

Where I've used it:

- 2026-12-29: the frontend shell (#5) was built in \`../chairon-frontend-shell\` on \`feature/m0-frontend-shell\`, while #3 continued in the main checkout
- Since 2026-12-31: \`chairon-journal/\` holds the \`docs/journal\` branch, so journal edits never mix with feature work`,
              asked: [
                { q: "Can you explain to me what a git worktree is?", a: "An extra working folder attached to the same repo with a different branch checked out, so several branches are open at once. It solves switching to fix develop mid-feature without stashing or committing half-done work." },
              ],
              prompts: [
                { q: "What is a git worktree for?", a: "Having a second branch checked out in another folder at the same time, without stashing or switching." },
                { q: "Does `git worktree add` create a branch?", a: "Not by itself: it adds a folder to check an existing branch out in. Only `-b <name>` also creates a new branch." },
                { q: "Mid-feature, a bug appears on develop. What are the two ways to handle it, and which leaves your work untouched?", a: "Commit or stash, switch, fix, switch back; or open a worktree on develop and fix it there. The worktree never touches the feature folder." },
              ],
              lesson: "Don't move your work out of the way; open another folder.",
            },
            {
              id: "ch-worktree-layout", label: "One .git, many folders", title: "How a worktree is laid out: one .git, many folders",
              date: "2026-12-31", project: "ChAIron",
              notes: `\`\`\`
chairon/                       ← main worktree (has the real .git/ folder)
  .git/
    worktrees/chairon-journal/ ← bookkeeping for the linked worktree
chairon-journal/               ← linked worktree: own files, own branch (docs/journal)
  .git                         ← a small FILE pointing back to chairon/.git
\`\`\`

**Shared by every worktree** (it lives once, in \`chairon/.git\`):

- commits, branches, tags, stashes, remotes and config
- so a commit made in one worktree shows up in the others **right away**: no push or pull between them

**Each worktree has its own:**

- working files on disk
- checked-out branch (its own \`HEAD\`)
- staging area (its own index)

How to tell from the outside: \`git branch\` marks the branch checked out **here** with \`*\` and a branch checked out in **another** worktree with \`+\`. In ChAIron: \`* docs/m0-fixture-decisions\` and \`+ docs/journal\`.`,
              prompts: [
                { q: "In a linked worktree, is `.git` a folder or a file?", a: "A small file that points back to the main repo's .git folder." },
                { q: "You commit in chairon-journal/. Do you need to push or pull to see that commit from chairon/?", a: "No. Both folders share one .git, so the commit is visible right away." },
                { q: "What does each worktree have of its own, and what is shared?", a: "Own: working files, checked-out branch (HEAD), staging area. Shared: commits, branches, stashes, remotes, config." },
                { q: "In `git branch` output, what do `*` and `+` mean?", a: "* = checked out in this folder; + = checked out in another worktree." },
              ],
              lesson: "One object database, many views.",
            },
            {
              id: "ch-worktree-commands", label: "Worktree commands", title: "The worktree commands",
              date: "2026-12-31", project: "ChAIron",
              cornell: {
                rows: [
                  { cue: "Open a folder on an existing branch", notes: `\`\`\`
git worktree add ../chairon-hotfix develop
\`\`\`
- Creates \`../chairon-hotfix\` with \`develop\` checked out. Put it **beside** the repo, not inside it` },
                  { cue: "Open a folder on a new branch", notes: `\`\`\`
git worktree add -b fix/health ../chairon-fix develop
\`\`\`
- \`-b\` makes the branch (here starting from \`develop\`) and checks it out in the new folder` },
                  { cue: "See them", notes: `\`\`\`
git worktree list
\`\`\`
- One line each: folder, commit, \`[branch]\`. The first line is the main worktree` },
                  { cue: "Finish with one", notes: `\`\`\`
git worktree remove ../chairon-hotfix
\`\`\`
- Deletes the folder and its bookkeeping. Refuses if there are uncommitted changes (\`--force\` overrides: think first)
- The **branch stays**. Delete it separately with \`git branch -d\` once merged` },
                  { cue: "Clean up after rm -rf", notes: `\`\`\`
git worktree prune
\`\`\`
- If the folder was deleted by hand, git still thinks the branch is checked out there. \`prune\` forgets worktrees whose folder is gone` },
                  { cue: "Keep one safe", notes: `\`\`\`
git worktree lock ../chairon-usb --reason "on external drive"
\`\`\`
- Stops \`prune\` from removing it while its folder is unplugged or moved. \`unlock\` undoes it` },
                ],
                summary: "add (with -b for a new branch) to open, list to see, remove to finish, prune after deleting a folder by hand. Removing a worktree never deletes its branch.",
              },
              prompts: [
                { q: "How do you open a worktree on a brand-new branch?", a: "git worktree add -b <branch> <folder> [start-point]." },
                { q: "Does `git worktree remove` delete the branch?", a: "No. Only the folder and its bookkeeping. Delete the branch with git branch -d." },
                { q: "You deleted a worktree folder with rm -rf and now git says the branch is already checked out. Fix?", a: "git worktree prune." },
                { q: "Where should a new worktree folder go?", a: "Beside the repo (../name), not inside it, so it isn't nested in the main working tree." },
              ],
            },
            {
              id: "ch-worktree-vs", label: "Worktree vs clone/stash", title: "Worktree vs branch vs clone vs stash: which, when",
              date: "2026-12-31", project: "ChAIron",
              notes: `| | What it is | Shares history? | Disk |
| --- | --- | --- | --- |
| **Branch** | A pointer to a commit | n/a | No extra files |
| **Worktree** | Extra folder on the same repo | Yes, the same \`.git\` | Only the working files |
| **Clone** | A whole separate copy | No, synced by push/pull | Full \`.git\` too |
| **Stash** | Half-done changes put on a shelf | Yes (stashes are shared) | None |

**Use a worktree when**

- you need two branches **open at the same time**: a long-running dev server on \`develop\` while coding a feature; reviewing a PR without touching your work
- a separate job keeps its own branch all the time (the \`docs/journal\` folder)
- several agents work in parallel and must never edit the same files

**Use a stash when** the interruption is quick (minutes): \`git stash\`, switch, fix, switch back, \`git stash pop\`. No new folder, no reinstall.

**Use a clone when** you want real isolation: a different remote, an experiment you might throw away along with all its history, or another machine.

**Costs of a worktree**

- each folder needs its own installs (\`uv sync\`, \`npm install\`): disk space and time
- ignored files (\`.env\`, \`data/\`) aren't there
- easy to forget which folder you're in`,
              prompts: [
                { q: "Worktree vs clone: what's the key difference?", a: "A worktree shares the same .git (commits appear instantly, only working files on disk); a clone is a whole separate copy that syncs by push/pull." },
                { q: "A two-minute interruption: worktree or stash?", a: "Stash: switch, fix, come back, pop. A worktree pays off when both branches need to stay open." },
                { q: "Name two situations where a worktree beats switching branches.", a: "Keeping a dev server running on develop while working on a feature; parallel agents each on their own branch; a docs branch that stays open all the time." },
              ],
              lesson: "Stash for minutes, worktree for hours, clone for isolation.",
            },
            {
              id: "ch-worktree-gotchas", label: "Worktree gotchas", title: "Worktree gotchas (and the one I hit)",
              date: "2026-12-31", project: "ChAIron",
              notes: `- **One branch, one worktree.** A branch can be checked out in only one worktree at a time. \`git checkout docs/journal\` in \`chairon/\` fails while \`chairon-journal/\` has it. That's on purpose: two folders writing to one branch would fight
- **Installs don't come along.** Each worktree needs its own \`uv sync\` (its own \`.venv\`) and \`npm install\` (\`node_modules\`)
- **Ignored files aren't copied.** \`.env\` and \`data/\` (where \`chairon.db\` lives) are missing in a new worktree. Copy \`.env\` by hand; let Alembic build a fresh database
- **Edit in the right folder.** The one I hit: journal edits made in \`chairon/\` land on whatever branch is checked out **there**, not on \`docs/journal\`. Check the folder (\`pwd\`) and branch (\`git branch --show-current\`) before editing
- **Deleting by hand leaves bookkeeping.** \`rm -rf\` on a worktree folder keeps the branch "checked out" until \`git worktree prune\`
- **Removing a worktree keeps the branch.** Merge or delete the branch separately`,
              misstep: {
                believed: "Editing journal.md in chairon/ would put it on the docs/journal branch.",
                actually: "Edits land on whatever branch the current folder has checked out. The journal branch lives in chairon-journal/.",
              },
              prompts: [
                { q: "Why can't the same branch be checked out in two worktrees?", a: "Two folders writing to one branch would fight; git enforces one branch per worktree." },
                { q: "You open a new worktree and the backend won't start. Two likely reasons?", a: "No .venv yet (run uv sync), and .env / data/ are missing because ignored files aren't copied." },
                { q: "Before editing in a multi-worktree setup, which two things do you check?", a: "Which folder you're in (pwd) and which branch it has (git branch --show-current)." },
              ],
              lesson: "Know which folder you're in; the folder decides the branch.",
            },
            {
              id: "ch-worktree-agents", label: "Worktrees for agents", title: "Why agents use worktrees",
              date: "2026-12-31", project: "ChAIron", commits: ["2435236"],
              notes: `Parallel agents editing one folder would overwrite each other's files and mix their changes into one staging area. A worktree each fixes that.

- Claude Code subagents can run with \`isolation: "worktree"\`: a temporary folder of their own, cleaned up automatically if they change nothing
- 2026-12-29: Sonnet built the frontend shell (#5) in its own worktree while Opus wrote the fixtures (#7) and I worked on #3 (see "Two agents, two branches")
- Each agent commits on its own branch; I review each as a normal PR
- Same rule applies to agents: one branch per worktree, own installs, no \`.env\`

**Isolation** is the principle: work that runs at the same time gets its own space, and only meets through a reviewed merge.`,
              prompts: [
                { q: "Why give each parallel agent its own worktree?", a: "So they never edit the same files or share a staging area; each commits on its own branch and meets the rest only through a reviewed PR." },
                { q: "Which Claude Code option gives a subagent its own worktree?", a: "isolation: \"worktree\"." },
              ],
              lesson: "Parallel work needs separate spaces and one reviewed meeting point.",
            },
          ],
        },
        // ── Under the hood: what git actually stores, and moving commits around. Expanded by
        //    Claude from what ChAIron's history already did (cherry-pick + --force-with-lease on #3).
        {
          id: "git-internals", label: "Under the hood",
          blurb: "What git really stores (blobs, trees, commits), what a branch and HEAD are, and how to move a commit to another branch safely.",
          entries: [
            {
              id: "ch-git-objects", label: "Blobs, trees, commits", title: "What git stores: blobs, trees and commits",
              date: "2026-12-31", project: "ChAIron",
              notes: `Everything in \`.git/objects\` is one of three kinds, each named by the hash of its contents:

- **Blob**: the contents of one file (no name, just bytes)
- **Tree**: one folder: a list of names, each pointing to a blob (file) or another tree (subfolder)
- **Commit**: a pointer to one top-level tree (the whole project at that moment) + the parent commit(s) + author, date and message

\`\`\`
commit 6bcba8b ──► tree (backend/) ──► tree (app/) ──► blob (models.py)
   │
   └─ parent: 64fe54d
\`\`\`

Why it matters:

- A commit is a **full snapshot**, not a diff. Unchanged files point at the same blob, so it costs almost nothing
- Same content = same hash, so git notices identical files for free
- Changing anything in history changes every hash after it. That's why rewriting pushed history is a big deal

Don't confuse: a **git tree** (an object, one folder) vs the **working tree** (the files on disk) vs a **worktree** (an extra working folder, see Worktrees).

Look for yourself: \`git cat-file -p HEAD\` (the commit), then \`git cat-file -p <tree hash>\`.`,
              prompts: [
                { q: "What are git's three object kinds?", a: "Blob (a file's contents), tree (a folder listing), commit (a top-level tree + parents + message)." },
                { q: "Does a commit store a diff or a snapshot?", a: "A snapshot: it points to a full tree. Unchanged files reuse the same blob." },
                { q: "Git tree vs working tree vs worktree?", a: "Tree: an object for one folder in a commit. Working tree: the files on disk. Worktree: an extra working folder on the same repo." },
              ],
              lesson: "History is a chain of snapshots named by their contents.",
            },
            {
              id: "ch-git-refs", label: "Branches & HEAD", title: "A branch is a pointer; HEAD is where you are",
              date: "2026-12-31", project: "ChAIron",
              notes: `- **Branch**: a tiny file holding one commit hash (\`.git/refs/heads/develop\`). Committing moves it forward. Creating a branch copies 40 characters, which is why branches are cheap
- **HEAD**: which branch (or commit) this folder has checked out. \`cat .git/HEAD\` → \`ref: refs/heads/develop\`. Each worktree has its own HEAD
- **Remote-tracking branch** (\`origin/develop\`): git's last-known position of GitHub's branch. Only \`git fetch\` / \`git pull\` update it
- **Detached HEAD**: HEAD points at a commit, not a branch (after \`git checkout <hash>\`). New commits there belong to no branch; make one with \`git switch -c <name>\` before leaving
- **Reflog**: \`git reflog\` lists every place HEAD has been. The safety net for "I lost a commit": find its hash, branch from it`,
              prompts: [
                { q: "What is a branch, physically?", a: "A small file holding one commit hash; committing moves it forward." },
                { q: "origin/develop vs develop?", a: "origin/develop is git's last-known copy of GitHub's branch (updated by fetch); develop is your local branch." },
                { q: "You made commits in detached HEAD. How do you keep them?", a: "git switch -c <new-branch> before checking anything else out (or find them later with git reflog)." },
              ],
              lesson: "Branches are cheap pointers; the reflog remembers where they were.",
            },
            {
              id: "ch-git-move-commit", label: "Moving a commit", title: "Moving a commit to its own branch: cherry-pick, rebase, --force-with-lease",
              date: "2026-12-30", project: "ChAIron", commits: ["da49258"],
              notes: `What happened on #3: the fixtures agent committed \`da49258\` (#7) on the \`feature/m0-sqlite-alembic\` branch. It belonged on its own branch. The steps, roughly:

\`\`\`
git switch -c feature/m0-chase-fixtures develop   # 1. new branch from develop
git cherry-pick da49258                           # 2. copy the commit onto it
git switch feature/m0-sqlite-alembic
git rebase -i develop                             # 3. drop da49258 from this branch
git push --force-with-lease                       # 4. replace the pushed branch, safely
\`\`\`

- **cherry-pick**: copies one commit's change onto the current branch as a **new** commit (new hash, same change)
- **rebase**: replays a branch's commits on top of another base; dropping one removes it from the branch. It rewrites history (new hashes)
- **--force-with-lease** vs \`--force\`: both overwrite the remote branch, but \`--force-with-lease\` refuses if someone pushed there since you last fetched. Use it whenever you rewrite a pushed branch
- Only rewrite branches that are yours. Never rewrite \`develop\` or \`main\`

Result: PR #18 (fixtures) and PR #17 (#3) each held only their own work.`,
              prompts: [
                { q: "What does git cherry-pick do?", a: "Copies one commit's change onto the current branch as a new commit (new hash)." },
                { q: "--force vs --force-with-lease?", a: "Both overwrite the remote branch; --force-with-lease refuses if the remote moved since your last fetch, so you can't wipe out someone else's push." },
                { q: "Which branches should you never rewrite?", a: "Shared ones: develop and main. Rewrite only your own feature branches." },
              ],
              lesson: "Copy with cherry-pick, remove with rebase, and push rewritten history only with a lease.",
            },
          ],
        },
      ],
    },
    // ═══════════════════════════════════════════════════════════════════════
    // SYSTEM DESIGN — Section 15 (Architecture vocabulary) of the ChAIron journal, 2026-12-30.
    // The map is mine; the examples, "use it when" and trade-offs were expanded by Claude.
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "sysdesign", label: "System design", icon: "blocks", row: 18.8,
      blurb: "Architecture vocabulary: how a system is split, how its parts talk, keep data straight, survive failure, grow, and where an AI model fits. Each note says what it is, an example, when to pick it over the others, and what it costs.",
      topics: [
        // ── Architecture styles ──────────────────────────────────────────────
        {
          id: "sd-styles", label: "Architecture styles",
          blurb: "How the whole system is split into things you deploy.",
          entries: [
            {
              id: "ch-sd-map", label: "The vocabulary map", title: "Architecture vocabulary: the eight groups",
              date: "2026-12-30", project: "ChAIron", commits: ["4c56d27"],
              notes: `Besides monolith, modular and microservices, the words fall into eight groups. Each answers one question:

- **1. Styles**: how is the whole system split? (monolith, microservices, serverless, local-first)
- **2. Code structure**: how is the code inside one app organized? (layered, hexagonal, vertical slices, MVC)
- **3. Communication**: how do the parts talk? (sync vs async, events, REST/gRPC, SSE)
- **4. Data**: how does data stay correct across parts? (ACID, CQRS, event sourcing, sagas, CAP)
- **5. Deployment**: how does it get onto machines? (containers, IaC, CI/CD, twelve-factor)
- **6. Resilience**: what happens when something breaks? (graceful degradation, retries, idempotency, observability)
- **7. Scaling**: what happens when load grows? (vertical vs horizontal, load balancing, caching)
- **8. Boundaries**: where do you draw the lines? (DDD, coupling and cohesion, Conway's Law, C4)

Most relevant now (⭐ in the journal): modular monolith, client-server, local-first, layered, hexagonal, sync vs async, SSE, ACID, multi-tenancy, containers, IaC, CI/CD, graceful degradation, idempotency, observability, vertical vs horizontal, DDD, coupling and cohesion, ADRs.

Added later in Codex (2026-12-31, from SDD v0.5): **AI in the system** (where a model fits: extract, verify, cache; deciding by experiment), plus frozen, versioned keys (data) and failing in the safe direction (resilience).
Philosophies behind it:

- **Everything is a trade-off**: "everything in software architecture is a trade-off" (the first law in Fundamentals of Software Architecture, Mark Richards and Neal Ford). No word on this map is "best"; each buys something and costs something
- **Name the question before the answer**: mixing groups ("should we use microservices or CQRS?") compares answers to different questions
- **Why over how**: the second law from the same book; knowing why a pattern exists matters more than knowing how to draw it`,
              asked: [
                { q: "Besides modular, monolith and microservices, what other terms should I look into or might I miss?", a: "Eight groups: styles, code structure, communication, data, deployment, resilience, scaling, boundaries. Section 15 of the journal marks the ones that matter for ChAIron and Hexmoire now." },
              ],
              prompts: [
            { q: "What is the first law of software architecture (Richards and Ford)?", a: "Everything in software architecture is a trade-off." },
                { q: "Name the eight groups of architecture vocabulary.", a: "Styles, code structure, communication, data, deployment, resilience, scaling, boundaries." },
                { q: "Which group does 'idempotency' belong to, and which does 'hexagonal'?", a: "Idempotency: resilience. Hexagonal: code structure (inside one app)." },
              ],
              lesson: "Each architecture word answers one of eight questions; know which question first.",
            },
            {
              id: "ch-sd-monolith", label: "Monolith → services", title: "Monolith, modular monolith, microservices (and the distributed monolith)",
              date: "2026-12-30", project: "ChAIron",
              cornell: {
                rows: [
                  { cue: "Monolith", notes: `- One codebase, one deployable, one database. Everything calls everything directly
- Example: a first Django or Rails app
- Benefits: simplest to build, test, run and debug; one deploy; function calls are fast and can't fail over the network
- Costs: without discipline it becomes a "big ball of mud"; the whole app scales and deploys as one` },
                  { cue: "⭐ Modular monolith", notes: `- Still one deployable, but split into modules with strict borders (each module has a public interface; others may not reach into its tables or internals)
- Examples: **ChAIron** (ingest, categorize, analytics, chat as modules in one FastAPI app); **Hexmoire** (ingest, retrieval, models, agent, cards); Shopify's main app
- Benefits: monolith simplicity plus clear ownership; a module can later be pulled out into a service along a border that already exists
- Costs: borders are kept by discipline and tooling (import rules, reviews), not by the network` },
                  { cue: "Microservices", notes: `- Many small services, each deployed on its own, each owning its data, talking over the network
- Examples: Netflix, Uber, Amazon
- Benefits: teams ship independently; each service scales on its own; one crash doesn't have to take down everything; pick a different tech per service
- Costs: network calls fail and are slow; data is spread out (no single transaction); you need service discovery, tracing, CI per service, Kubernetes… A large ops tax` },
                  { cue: "Distributed monolith (anti-pattern)", notes: `- Split into services but still tightly coupled: they share a database, must deploy together, or call each other in long chains
- You get the costs of both and the benefits of neither
- Sign: "we can't release service A without releasing B and C"` },
                  { cue: "Use which when", notes: `- **Monolith**: a prototype, one developer, unclear domain
- **Modular monolith**: the default for one person or one team, and for most products until real pain shows. Both of my projects
- **Microservices**: many teams stepping on each other, parts with very different scaling needs, or parts that must fail on their own. Split for organizational reasons, not for fashion
- Rule of thumb: start modular, split later along the module borders ("monolith first", Martin Fowler)` },
                  { cue: "Philosophies behind it", notes: `- **Monolith first** (Martin Fowler, 2015): almost every successful microservices system started as a monolith that got too big; systems built as microservices from day one often got the borders wrong
- **The microservice premium**: microservices cost extra in operations and complexity, worth paying only when the system is complex enough to need it
- **Big ball of mud** (Brian Foote and Joseph Yoder, 1997): the default shape of any codebase without enforced borders, which is why a modular monolith needs import rules
- **Borders are cheap to move inside one deploy, expensive across the network**: get them right while they're cheap` },
            ],
                summary: "Same app, different number of deployables. Start with a modular monolith: borders inside one deploy. Move to microservices only when teams or scaling force it, and never share a database between services (that's a distributed monolith).",
              },
              prompts: [
            { q: "What is the 'microservice premium'?", a: "The extra operational and complexity cost of microservices, worth paying only once the system is complex enough to need them." },
                { q: "What separates a modular monolith from a plain monolith?", a: "Strict module borders inside the one deployable: each module has a public interface and owns its data; others can't reach into its internals." },
                { q: "What is a distributed monolith, and how do you recognize one?", a: "Services that are still tightly coupled (shared database, deploy together, long call chains). Sign: you can't release one without releasing the others." },
                { q: "Give two good reasons to move to microservices, and one bad one.", a: "Good: many teams blocking each other; parts with very different scaling or failure needs. Bad: because it's fashionable / big companies do it." },
                { q: "Why are ChAIron and Hexmoire modular monoliths?", a: "One developer, one deploy is simplest; modules keep borders clear so a part can be split out later if needed." },
              ],
              lesson: "Start modular, split later along borders that already exist.",
            },
            {
              id: "ch-sd-soa", label: "SOA & macroservices", title: "SOA and macroservices: the ancestor and the middle ground",
              date: "2026-12-30", project: "ChAIron",
              notes: `**SOA (Service-Oriented Architecture)**: microservices' older, enterprise ancestor (2000s).

- Big shared services connected through a central **enterprise service bus** (ESB) that routes and transforms messages
- Example: a bank's "customer service" and "accounts service" wired together through IBM or Oracle middleware, talking SOAP/XML
- Why it faded: the bus became a bottleneck and a single team owned it; changes needed that team

**Macroservices / "right-sized" services**: a few larger services instead of hundreds of tiny ones.

- Example: split an app into 3–5 services along big domain lines (billing, catalog, users), each still a modular monolith inside
- Use it when: one part genuinely needs its own scaling or release cycle, but a full microservices setup would be overkill
- Benefits: most of the independence, a fraction of the network and ops cost. A common landing spot for teams that over-split and merged back

Spectrum: monolith → modular monolith → macroservices → microservices.
Philosophies behind it:

- **Smart endpoints, dumb pipes** (James Lewis and Martin Fowler, 2014): microservices' answer to SOA. Keep the logic in the services and the network simple; the ESB failed by putting logic in the pipe
- **Right-size, don't maximize**: the number of services should follow real needs (separate scaling, separate teams), not a belief that smaller is better`,
              prompts: [
            { q: "What does 'smart endpoints, dumb pipes' reject from SOA?", a: "Putting routing and transformation logic in a central bus; the logic belongs in the services." },
                { q: "What was the enterprise service bus in SOA, and why did it become a problem?", a: "A central piece of middleware that routed and transformed messages between services. It became a bottleneck owned by one team, so every change waited on them." },
                { q: "What are macroservices, and when are they a good choice?", a: "A few larger services split along big domain lines. Good when one part needs its own scaling or releases but full microservices would be overkill." },
              ],
              lesson: "Services don't have to be micro; split only as far as the pain requires.",
            },
            {
              id: "ch-sd-serverless", label: "Serverless / FaaS", title: "Serverless and Functions as a Service",
              date: "2026-12-30", project: "ChAIron",
              notes: `**What it is**: you upload functions; the cloud runs them when something triggers them (an HTTP request, a file upload, a timer) and bills per call. No servers to manage.

- Examples: AWS Lambda, Google Cloud Functions, Cloudflare Workers. Possible for **Hexmoire's sync job**: a timer triggers a function that fetches new data and exits
- **Use it when**: work is spiky or occasional (a nightly job, a webhook, an image resize on upload); short tasks; you want zero idle cost
- **Avoid it when**: long-running work (Lambda stops at 15 minutes), steady high traffic (a server gets cheaper), big models in memory, or local-first apps like ChAIron (there is no cloud)
- **Benefits**: scales to zero and to thousands automatically; no patching; pay only for use
- **Costs**: cold starts (the first call after idle is slow); vendor lock-in; harder to run and debug locally; state must live elsewhere (a database, S3), since each call starts fresh
Philosophies behind it:

- **Avoid undifferentiated heavy lifting** (an AWS phrase): patching servers doesn't make your product better, so hand it to the platform when you can
- **Pay for what you use**: cost follows usage, so idle time is free, and steady load is where servers win back
- **Statelessness by force**: each call starts fresh, which imposes the twelve-factor rule of keeping state outside the process`,
              prompts: [
            { q: "Why does serverless force stateless code?", a: "Each invocation may start in a fresh environment, so anything that must persist has to live in a database or storage." },
                { q: "When is serverless a good fit, and when is it a bad one?", a: "Good: spiky or occasional short work (nightly jobs, webhooks, on-upload processing). Bad: long-running jobs, steady heavy traffic, big in-memory models, local-first apps." },
                { q: "What is a cold start?", a: "The delay when a function runs after being idle, because the platform has to start a fresh environment for it." },
              ],
              lesson: "Serverless trades control for zero idle cost; great for occasional jobs, poor for steady or long work.",
            },
            {
              id: "ch-sd-client-local", label: "Client-server vs local", title: "Client-server, peer-to-peer and local-first",
              date: "2026-12-30", project: "ChAIron",
              cornell: {
                rows: [
                  { cue: "⭐ Client-server", notes: `- A client (browser, app) asks; a server answers and holds the truth
- Examples: **ChAIron**'s PWA → FastAPI; Gmail; almost every website
- Use it when: data is shared, needs one source of truth, or logic must stay private
- Benefits: one place to update, secure and back up. Costs: needs the server reachable; the server is a single point of failure` },
                  { cue: "Peer-to-peer (P2P)", notes: `- Devices talk to each other directly; no central server
- Examples: BitTorrent, Syncthing (came up in the sync discussion), early Skype
- Use it when: no one should own the middle, or devices must sync without the cloud
- Benefits: no server costs, no single point of failure. Costs: discovery through firewalls (NAT) is hard; conflicts; slow when peers are offline` },
                  { cue: "⭐ Local-first", notes: `- Your device holds the real data; the cloud is optional (sync or backup)
- Examples: **ChAIron**'s core idea (bank data stays on your Mac); Obsidian; Apple Notes offline
- Use it when: privacy matters, the app must work offline, or the data is personal
- Benefits: fast (no network), private, works offline, you own the data. Costs: sync between devices is hard (CRDTs, conflicts), backups are your job` },
                  { cue: "How they combine", notes: `- ChAIron is local-first **and** client-server: the server runs on your own machine (or over Tailscale), and the phone is a thin client
- Local-first is about **where the data lives**; client-server and P2P are about **who talks to whom**` },
                  { cue: "Philosophies behind it", notes: `- **Local-first software** (Martin Kleppmann and others at Ink & Switch, 2019) lists seven ideals: fast (no spinners), multi-device, works offline, collaboration, longevity (your data outlives the company), privacy, and user ownership and control
- **You own your data, in spite of the cloud**: the cloud is for sync and backup, never the only copy
- **Privacy by architecture**: data that never leaves the Mac can't leak from a server (ChAIron's constraint C-6)
- **Single source of truth**: client-server exists so there's one place that decides what's true` },
            ],
                summary: "Client-server puts the truth on a server; P2P has no center; local-first keeps the truth on your device. ChAIron is local-first with its server on your own machine.",
              },
              prompts: [
            { q: "Name four of the seven local-first ideals.", a: "Any four of: fast, multi-device, offline, collaboration, longevity, privacy, user ownership and control." },
                { q: "How can ChAIron be both local-first and client-server?", a: "Local-first is about where the data lives (your machine); client-server is about who talks to whom (the PWA talks to a FastAPI server that also runs on your machine)." },
                { q: "What's the hardest part of local-first?", a: "Syncing between devices: merging changes made offline without conflicts (CRDTs, conflict rules)." },
                { q: "When would you pick peer-to-peer?", a: "When no one should own a central server, or devices must sync directly without a cloud (Syncthing, BitTorrent)." },
              ],
              lesson: "Where the data lives and who talks to whom are separate choices.",
            },
          ],
        },

        // ── Inside the app (code structure) ───────────────────────────────────
        {
          id: "sd-code", label: "Inside the app",
          blurb: "How the code within one deployable is organized.",
          entries: [
            {
              id: "ch-sd-layered", label: "Layered (n-tier)", title: "Layered (n-tier) architecture",
              date: "2026-12-30", project: "ChAIron",
              notes: `**What it is**: code stacked in layers, each one only calling the layer below.

\`\`\`
API (routes)       →  receives the request, checks input
services           →  the business rules
data access        →  queries (SQLAlchemy sessions)
database           →  SQLite / Postgres
\`\`\`

- Example: **ChAIron's backend**: FastAPI routes → services (import, categorize) → \`core/db.py\` → SQLite. Classic Java/Spring and .NET apps
- **Use it when**: the default for a CRUD-ish backend; everyone recognizes it, so a new reader knows where to look
- **Benefits**: easy to learn; a clear place for each kind of code; you can test services without HTTP
- **Costs**: one feature is spread across every layer (a "categories" change touches 4 folders); tends to let the database shape everything (the service layer depends on the data layer)
- **Rule**: never skip down (a route running SQL directly) and never call up (data access knowing about HTTP)
- **Strict vs relaxed layering**: strict means each layer calls only the one right below; relaxed lets a layer skip down (e.g. a route using the data layer for a simple read). ChAIron stays strict so the rules live in one place
- **The sinkhole anti-pattern**: requests that pass through a layer doing nothing but forwarding. A few are normal; if most do, the layer may not be earning its keep

Philosophies behind it:

- **Separation of concerns**: HTTP, business rules and storage change for different reasons, so they live apart
- **Dependencies point one way**: upper layers know about lower ones, never the reverse, so the bottom can be tested alone
- **Familiarity is a feature**: the most common structure means the least explanation for the next reader`,
              prompts: [
            { q: "What is the architecture sinkhole anti-pattern?", a: "Requests passing through a layer that adds nothing but forwarding; if most do, the layer may be unnecessary." },
                { q: "What are the usual layers, top to bottom, and what's the one rule?", a: "API/routes → services (business rules) → data access → database. Each layer only calls the one below; never skip down or call up." },
                { q: "What's the main cost of a layered structure?", a: "One feature is spread across every layer, and the database layer tends to shape the business logic." },
              ],
              lesson: "Each layer talks only to the one below it.",
            },
            {
              id: "ch-sd-hexagonal", label: "Ports & adapters", title: "Hexagonal (ports and adapters), clean and onion",
              date: "2026-12-30", project: "ChAIron",
              notes: `**What it is**: the business logic sits in the middle and knows nothing about the outside world. It defines **ports** (interfaces: "something that gives me transactions", "something that answers prompts"). **Adapters** plug real things into those ports.

- Example in **ChAIron**: \`SourceAdapter\` is a port; the Chase CSV reader is an adapter (a QFX reader would be another, post-v1). \`LLMProvider\` is a port; Ollama (and maybe OpenAI later) are adapters. Swapping Ollama for another runtime touches one adapter, not the logic
- Tests use a fake adapter (a fake LLM that returns fixed answers), so the core is tested without Ollama running
- **Clean architecture / onion**: the same family with more rings (entities → use cases → interface adapters → frameworks). The one rule: **dependencies point inward**; the core never imports FastAPI, SQLAlchemy or Ollama
- **Use it when**: something outside is likely to change or has several versions (bank formats, LLM providers, storage); you want the core testable without infrastructure
- **Benefits**: swap technologies cheaply; fast tests with fakes; the rules are readable on their own
- **Costs**: more interfaces and indirection; overkill for a thin CRUD app where there's no real "core" to protect
- vs layered: layered says top-to-bottom; hexagonal says inside-out. The database is just another adapter, not the bottom everything rests on
<<diagram:hexagonal-chairon>>

- Named by Alistair Cockburn (2005), who wanted apps that could be driven by tests, scripts or a UI alike. **Onion** is Jeffrey Palermo's (2008), **Clean Architecture** Robert C. Martin's (2012)
- **Driving (primary) ports** are how the outside calls in (the API, a test); **driven (secondary) ports** are what the core calls out to (storage, the LLM, bank files)

Philosophies behind it:

- **Dependency inversion** (the D in SOLID): the core owns the interface; the adapter depends on the core, not the other way round
- **Keep the framework at arm's length**: FastAPI and SQLAlchemy are details; the rules of money and dedup should read without them
- **Testability as a design force**: if the core can run against fakes, it's decoupled by construction`,
              prompts: [
            { q: "What's the difference between driving and driven ports?", a: "Driving ports are how the outside calls in (API, tests); driven ports are what the core calls out to (storage, LLM, files)." },
                { q: "In ports and adapters, what is a port and what is an adapter? Give a ChAIron example.", a: "A port is an interface the core defines (SourceAdapter, LLMProvider); an adapter plugs a real thing into it (the Chase CSV reader, the Ollama client)." },
                { q: "What's the one rule clean/onion architecture adds?", a: "Dependencies point inward: the core never imports frameworks or infrastructure." },
                { q: "How does hexagonal differ from layered in how it treats the database?", a: "Layered puts the database at the bottom, under everything; hexagonal treats it as just another adapter plugged into a port." },
              ],
              lesson: "Keep the core ignorant of the outside world; plug the outside in through interfaces.",
            },
            {
              id: "ch-sd-slices", label: "Vertical slices", title: "Vertical slices: organize by feature, not by layer",
              date: "2026-12-30", project: "ChAIron",
              notes: `**What it is**: one folder per feature, holding everything that feature needs (route, logic, queries, tests).

\`\`\`
by layer:      routes/  services/  repositories/
by feature:    imports/  ledger/  subscriptions/  chat/
\`\`\`

- Example: \`imports/\` holds the upload route, the preview logic, the dedup queries and their tests
- **Use it when**: features are mostly independent and change one at a time; the app grows by adding features; several people work on different features
- **Benefits**: a change lives in one folder; easy to delete a feature; matches how you think about the product
- **Costs**: shared code (money helpers, the db session) needs a home of its own; risk of copy-paste between slices
- They combine: slices on the outside, a small layered or hexagonal structure inside each slice. A modular monolith's modules are often vertical slices
- Popularized by Jimmy Bogard ("Vertical Slice Architecture", 2018): minimize coupling between slices, maximize coupling within a slice

Philosophies behind it:

- **Screaming architecture** (Robert C. Martin): the folder names should scream what the app does (imports, ledger, subscriptions), not which framework it uses
- **High cohesion**: code that changes together lives together, so one change lives in one folder
- **Duplication over the wrong abstraction** (Sandi Metz): a little copying between slices is cheaper than a shared helper that ties them together`,
              prompts: [
            { q: "What is 'screaming architecture'?", a: "A folder structure that shows what the app does (its features), not which framework it's built on." },
                { q: "Vertical slices vs layers: how is the code grouped in each?", a: "Layers group by technical role (routes/, services/); vertical slices group by feature (imports/, ledger/), each with its own route, logic and queries." },
                { q: "When do vertical slices beat layers?", a: "When features are mostly independent and change one at a time, so a change stays in one folder." },
              ],
              lesson: "Put together what changes together.",
            },
            {
              id: "ch-sd-mvc", label: "MVC & MVVM", title: "MVC and MVVM: patterns for apps with screens",
              date: "2026-12-30", project: "ChAIron",
              notes: `**MVC (Model-View-Controller)**: the classic web app structure.

- **Model**: the data and its rules; **View**: what's shown (HTML template); **Controller**: takes the request, asks the model, picks the view
- Examples: Rails, Django (it calls them model-template-view), Laravel
- Use it when: a server renders the pages

**MVVM (Model-View-ViewModel)**: for apps where the screen updates itself.

- The **ViewModel** holds the screen's state; the view is bound to it and redraws when it changes
- Examples: SwiftUI, Android Jetpack, Vue; React with hooks is close (state + components)
- Use it when: a rich client (mobile app, single-page app) with lots of live state

In ChAIron: the backend is an API (no views), so it's layered/hexagonal rather than MVC. The React frontend is closer to MVVM: state in hooks, components redraw from it.

These organize **one app's code**. The database version of "patterns like MVC" is a different question: ways to model data (normalized, star schema, event sourcing; see Data model styles).
- MVC was invented by Trygve Reenskaug for Smalltalk at Xerox PARC (1979); MVVM by John Gossman at Microsoft (2005) for WPF's data binding

Philosophies behind it:

- **Separated presentation** (Martin Fowler): keep the rules out of the screen, so the same model can be shown in many ways and tested without a UI
- **UI = f(state)**: React's idea, close to MVVM. The screen is a function of the state; change the state, never the screen directly`,
              prompts: [
            { q: "What does 'UI = f(state)' mean?", a: "The screen is computed from the state; you change the state and the UI redraws, rather than editing the UI directly." },
                { q: "What does each part of MVC do?", a: "Model: data and rules. View: what's shown. Controller: takes the request, asks the model, picks the view." },
                { q: "MVC vs MVVM: when would you reach for each?", a: "MVC for server-rendered pages; MVVM for rich clients whose screens update from live state (SwiftUI, Vue, React-style)." },
              ],
              lesson: "MVC fits server-rendered pages; MVVM fits screens that redraw from state.",
            },
          ],
        },

        // ── Communication ────────────────────────────────────────────────────
        {
          id: "sd-comms", label: "Communication",
          blurb: "How the parts talk: wait for an answer, drop a message, or push updates.",
          entries: [
            {
              id: "ch-sd-sync-async", label: "Sync vs async", title: "Synchronous calls vs asynchronous messages (queues)",
              date: "2026-12-30", project: "ChAIron",
              notes: `**Synchronous (request/response)**: call and wait for the answer. HTTP, REST, gRPC.

- Example: **ChAIron → Ollama** for one categorization; the browser calling \`/api/health\`
- Use it when: the caller needs the answer to continue, and it comes back fast
- Benefits: simple to write and reason about; errors come straight back. Costs: the caller is stuck while it waits; if the other side is down, so are you

**Asynchronous (message queues)**: drop a message on a queue; a worker handles it later.

- Examples: AWS SQS, RabbitMQ, Redis queues, Celery. **ChAIron's background job queue (M2)**: categorizing 2,000 transactions becomes a job; the UI shows progress instead of hanging
- Use it when: work is slow (seconds to minutes), can be retried, or comes in bursts; the caller doesn't need the result right now
- Benefits: the caller returns at once; bursts are smoothed out; a crashed worker's job is retried; producers and consumers scale separately
- Costs: more moving parts; results arrive later (you need a way to report them: polling, SSE); messages can be delivered twice, so handlers must be **idempotent**

Rule of thumb: if a user is staring at a spinner for more than a couple of seconds, it probably belongs in a queue.
Philosophies behind it:

- **The fallacies of distributed computing** (Peter Deutsch and others at Sun, 1994): the network is not reliable, latency is not zero, bandwidth is not infinite… A synchronous call quietly assumes all three
- **Temporal coupling**: a synchronous call needs both sides up at the same moment; a queue removes that coupling
- **At-least-once delivery plus idempotent handlers**: exactly-once delivery can't be guaranteed in general, so queues deliver at least once and handlers make duplicates harmless`,
              prompts: [
            { q: "What is temporal coupling?", a: "Both sides must be available at the same time; synchronous calls have it, queues remove it." },
                { q: "When should work go on a queue instead of a direct call?", a: "When it's slow, can be retried, comes in bursts, and the caller doesn't need the answer right away (e.g. categorizing a whole import)." },
                { q: "Why must queue handlers be idempotent?", a: "Queues can deliver a message more than once, so running it twice must have the same effect as once." },
                { q: "What's the main risk of a synchronous call chain?", a: "The caller is blocked while it waits, and if the callee is down the caller fails too." },
              ],
              lesson: "Wait for answers you need now; queue work you can get back to.",
            },
            {
              id: "ch-sd-events", label: "Event-driven & pub/sub", title: "Event-driven architecture and pub/sub",
              date: "2026-12-30", project: "ChAIron",
              notes: `**What it is**: parts announce facts ("transaction imported", "motion detected") instead of telling others what to do. Anyone interested reacts.

- **Pub/sub**: publishers send to a topic; any number of subscribers get a copy. The publisher doesn't know who listens
- Examples: **Hexmoire**'s camera producing events that other parts react to; Kafka, AWS SNS/EventBridge, Redis pub/sub; inside one app, a simple event bus
- Command vs event: a command says "do this" (one receiver, can be refused); an event says "this happened" (many receivers, already true)
- **Use it when**: one thing happening should trigger several independent reactions (an import finishes → recategorize, refresh the dashboard, detect subscriptions); you want to add reactions later without touching the producer
- **Benefits**: loose coupling (add a subscriber without changing the publisher); natural audit trail; parts scale and fail separately
- **Costs**: the flow is invisible in the code ("who reacts to this?"); harder to debug and trace; ordering and duplicates need care; eventual consistency
- vs a queue: a queue gives each message to **one** worker (share the work); pub/sub gives each event to **every** subscriber (share the news)
- The patterns come from Enterprise Integration Patterns (Gregor Hohpe and Bobby Woolf, 2003). Martin Fowler (2017) separates **event notification** (just "it happened", go ask for details) from **event-carried state transfer** (the event includes the data)

Philosophies behind it:

- **Loose coupling**: the publisher doesn't know its subscribers, so new reactions don't touch old code
- **Facts, not commands**: an event describes the past and can't be refused, which makes it safe to share widely
- **Make the invisible visible**: because event flows don't show in the code, they need documentation or tracing to stay understandable`,
              prompts: [
            { q: "What's the difference between event notification and event-carried state transfer?", a: "Notification says only that something happened (consumers fetch details); state transfer includes the data in the event." },
                { q: "What's the difference between a command and an event?", a: "A command says 'do this' to one receiver and can be refused; an event says 'this happened', goes to many receivers, and is already true." },
                { q: "Queue vs pub/sub: who gets each message?", a: "Queue: one worker per message (share the work). Pub/sub: every subscriber gets a copy (share the news)." },
                { q: "What's the main downside of event-driven design?", a: "The flow is hidden: it's hard to see who reacts to what, which makes debugging and tracing harder." },
              ],
              lesson: "Events announce what happened; anyone may react, and the announcer doesn't need to know.",
            },
            {
              id: "ch-sd-api-styles", label: "REST vs GraphQL/gRPC", title: "REST vs GraphQL vs gRPC",
              date: "2026-12-30", project: "ChAIron",
              notes: `Three ways to design an API.

- **REST**: resources at URLs, HTTP verbs (\`GET /api/transactions/42\`, \`POST /api/imports\`), JSON
  - Use it when: public or browser-facing APIs, CRUD, the default. **Both of my projects**
  - Benefits: simple, cacheable, every tool understands it. Costs: over-fetching (too much data) or under-fetching (several calls for one screen)
- **GraphQL**: one endpoint; the client sends a query naming exactly the fields it wants
  - Examples: GitHub's v4 API, Shopify, Facebook (who made it)
  - Use it when: many different clients (web, iOS, Android) need different shapes of the same data
  - Benefits: one round-trip per screen, no over-fetching, typed schema. Costs: caching is harder, expensive queries need limits, more server complexity
- **gRPC**: call functions on another service, defined in a \`.proto\` file; binary (Protocol Buffers) over HTTP/2
  - Examples: service-to-service at Google, Netflix; Kubernetes internals
  - Use it when: internal calls between services where speed and strict contracts matter; streaming
  - Benefits: fast, small messages, generated client code, streaming. Costs: browsers can't call it directly; not human-readable

Rule of thumb: REST at the edge, gRPC between internal services, GraphQL when many clients want different slices.
- REST comes from Roy Fielding's dissertation (2000). Its constraints: client-server, stateless, cacheable, uniform interface, layered system (and optional code on demand). GraphQL was built at Facebook in 2012 and open-sourced in 2015; gRPC grew from Google's internal Stubby and was open-sourced in 2015

Philosophies behind it:

- **Contracts first**: each style is a different way to write down the agreement between client and server (URLs and JSON, a schema, a \`.proto\` file)
- **Uniform interface**: REST's bet that using HTTP the same way everywhere (verbs, status codes, caching) beats custom protocols
- **Fit the consumer**: choose by who calls the API and how, not by fashion`,
              prompts: [
            { q: "Name REST's architectural constraints.", a: "Client-server, stateless, cacheable, uniform interface, layered system, and optional code on demand." },
                { q: "When would you choose GraphQL over REST?", a: "When many clients need different shapes of the same data, so each can ask for exactly its fields in one round-trip." },
                { q: "Where does gRPC fit best, and why not in the browser?", a: "Internal service-to-service calls (fast, binary, strict contracts, streaming). Browsers can't speak it directly without a proxy." },
              ],
              lesson: "REST at the edge, gRPC inside, GraphQL when clients want different slices.",
            },
            {
              id: "ch-sd-push", label: "SSE vs WebSockets", title: "Pushing updates: polling, Server-Sent Events, WebSockets",
              date: "2026-12-30", project: "ChAIron",
              notes: `How the server tells the browser something changed.

- **Polling**: the browser asks every few seconds ("done yet?")
  - Use it when: updates are rare and a delay is fine. Simplest; wasteful when nothing changes
- **⭐ Server-Sent Events (SSE)**: one long HTTP response the server keeps writing to; **server → browser only**
  - Examples: **ChAIron's import/categorize progress and streamed chat answers**; ChatGPT-style token streaming
  - Use it when: the server pushes and the browser only listens (progress bars, live feeds, LLM token streams)
  - Benefits: plain HTTP (works through proxies), auto-reconnect built into the browser's \`EventSource\`, trivial in FastAPI. Costs: one direction only; text only
- **WebSockets**: a two-way connection that stays open
  - Examples: chat apps, multiplayer games, collaborative editors (Google Docs, Figma)
  - Use it when: both sides send often and fast
  - Benefits: two-way, low latency. Costs: its own protocol (proxies and load balancers need setup), you handle reconnects and state yourself

Rule of thumb: the browser sends rarely and the server streams → SSE. Both sides chat constantly → WebSockets.
- SSE is part of the HTML standard: messages are lines starting with \`data:\`; an \`id:\` lets the browser send \`Last-Event-ID\` on reconnect so the server can resume; \`retry:\` sets the reconnect delay. WebSockets are RFC 6455 (2011)
- Over HTTP/1.1, browsers allow about 6 connections per domain, and each open SSE stream uses one; HTTP/2 removes that limit

Philosophies behind it:

- **Least power**: pick the simplest channel that covers the need (polling → SSE → WebSockets)
- **Stay on plain HTTP when you can**: proxies, auth and logging already understand it`,
              prompts: [
            { q: "How does an SSE client resume after a dropped connection?", a: "The browser reconnects automatically and sends Last-Event-ID, so the server can continue from the last event it sent." },
                { q: "Why does ChAIron use SSE rather than WebSockets for progress and chat streaming?", a: "Data flows server → browser only; SSE is plain HTTP with built-in reconnect, so it's simpler. The user's messages go as normal POST requests." },
                { q: "When are WebSockets worth it?", a: "When both sides send often with low latency: chat apps, games, collaborative editing." },
              ],
              lesson: "One-way stream: SSE. Constant two-way chatter: WebSockets. Rare changes: just poll.",
            },
            {
              id: "ch-sd-gateway", label: "API gateway", title: "API gateway: one front door",
              date: "2026-12-30", project: "ChAIron",
              notes: `**What it is**: a single entry point in front of many services. It routes each request to the right one and handles the shared chores.

- Chores: authentication, rate limiting, TLS, logging, request shaping, sometimes combining several services' answers (the "backend for frontend" pattern)
- Examples: AWS API Gateway, Kong, NGINX, Envoy. **Hexmoire**'s load balancer does part of the job (routing, TLS) but isn't a full gateway
- **Use it when**: there are several services and clients shouldn't need to know each one's address; the same auth and limits apply to all
- **Skip it when**: one backend (ChAIron): FastAPI already is the front door
- **Benefits**: clients see one API; cross-cutting rules live in one place; services can move behind it
- **Costs**: another hop (latency); a single point of failure if not redundant; tempting to put business logic in it (don't)
- vs load balancer: a load balancer spreads traffic across copies of **one** service; a gateway routes to **different** services and adds policy
- **Backend for frontend (BFF)**: a separate gateway per client type (web, mobile), described by Sam Newman after its use at SoundCloud

Philosophies behind it:

- **Handle cross-cutting concerns once**: auth, TLS and rate limits in one place, not copied into every service
- **Smart endpoints, dumb pipes**: keep business logic out of the gateway, or it becomes the ESB again
- **Don't add a hop you don't need**: one backend means no gateway`,
              prompts: [
            { q: "What is the backend-for-frontend pattern?", a: "A separate gateway per client type (web, mobile) shaping the API for that client." },
                { q: "API gateway vs load balancer?", a: "A load balancer spreads requests across copies of one service; a gateway routes to different services and adds shared policy (auth, rate limits)." },
                { q: "Does ChAIron need an API gateway?", a: "No: it has one backend, so FastAPI is already the single front door." },
              ],
              lesson: "A gateway is worth it once there's more than one service behind the door.",
            },
          ],
        },

        // ── Data across systems ──────────────────────────────────────────────
        {
          id: "sd-data", label: "Data across systems",
          blurb: "Keeping data correct when reads, writes, services or devices split apart.",
          entries: [
            {
              id: "ch-sd-acid-cap", label: "ACID vs eventual", title: "ACID transactions, the CAP theorem and eventual consistency",
              date: "2026-12-30", project: "ChAIron",
              notes: `**⭐ ACID**: a database transaction is all-or-nothing and leaves the data valid.

- **A**tomic (all or nothing), **C**onsistent (rules hold), **I**solated (concurrent transactions don't see each other's half-work), **D**urable (committed means saved)
- Example: **ChAIron's import commit**: 300 rows, the dedup records and the import log land together or not at all. A bank transfer: debit and credit together
- Use it when: data lives in one database and correctness matters (money, always)

**CAP theorem**: when the network between copies of the data breaks (a **P**artition), a distributed system must choose:

- **C**onsistency: refuse to answer rather than give stale data (banks, inventory counts)
- **A**vailability: keep answering, maybe with stale data, and reconcile later (social feeds, shopping carts, DNS)
- With one database (ChAIron's single SQLite file) there is no partition, so you get both

**Eventual consistency**: copies may disagree for a moment but converge once updates stop.

- Examples: a like count that differs between two refreshes; DNS changes spreading; multi-device sync
- Use it when: availability and speed matter more than everyone seeing the same thing at the same instant
- Costs: users can see old data; the code must handle conflicts

Rule: keep money in one ACID database for as long as you can.
- ACID was named by Theo Härder and Andreas Reuter (1983). CAP was Eric Brewer's conjecture (2000), proven by Seth Gilbert and Nancy Lynch (2002)
- **PACELC** (Daniel Abadi, 2010) adds the everyday case: if there's a **P**artition choose **A** or **C**; **E**lse choose **L**atency or **C**onsistency. Even without failures, keeping copies in sync costs time
- **BASE** (basically available, soft state, eventually consistent) is the name for the availability side

Philosophies behind it:

- **No free lunch**: distributing data always costs consistency, availability or speed; choose which, on purpose
- **Keep it simple while you can**: one database gives guarantees that no distributed design matches cheaply`,
              prompts: [
            { q: "What does PACELC add to CAP?", a: "Else (no partition), you still trade latency against consistency." },
                { q: "What does each letter of ACID stand for?", a: "Atomic (all or nothing), Consistent (rules hold), Isolated (concurrent transactions don't see half-work), Durable (committed data survives)." },
                { q: "In the CAP theorem, what choice does a network partition force? Give an example of each side.", a: "Consistency (refuse rather than be stale: banks, inventory) or availability (answer with possibly stale data: social feeds, carts, DNS)." },
                { q: "Why doesn't CAP constrain ChAIron today?", a: "It has one SQLite database, so there's no network partition between copies." },
              ],
              lesson: "One database gives you ACID for free; distribute data and you must choose consistency or availability.",
            },
            {
              id: "ch-sd-event-sourcing", label: "Event sourcing", title: "Event sourcing: store every change, replay for the state",
              date: "2026-12-30", project: "ChAIron",
              notes: `**What it is**: instead of storing the current state (balance = 120), store every change that led to it (deposited 200, spent 80). The current state is the replay of the events.

- Examples: a bank ledger (the balance is the sum of the entries); git (commits, not snapshots of "now"); **Hexmoire**'s "the event log is the truth"; **ChAIron**'s \`undo_log\` and \`corrections\` (a light version: history is kept, so changes can be undone)
- **Use it when**: you need a full audit trail (money, compliance); "how did we get here?" matters; undo and time-travel ("what did it look like on March 1?")
- **Benefits**: nothing is ever lost; perfect audit; rebuild any view from the log; fix a bug and replay to repair the views
- **Costs**: querying "now" needs projections (precomputed views) kept in sync; changing an event's shape is hard (old events live forever); deleting personal data needs special handling; more complex than CRUD
- Often paired with **CQRS**: events are the write side; projections are the read side
- vs append-only ledger: a ledger is the simplest form (rows are only added, never edited); full event sourcing rebuilds all state from events
- Described by Martin Fowler (2005) and developed by Greg Young; Pat Helland's line sums it up: **"accountants don't use erasers"**: a mistake is fixed with a new entry, not by rubbing out the old one

Philosophies behind it:

- **Immutability**: facts that happened never change; only new facts are added
- **The log is the source of truth**: every view is derived and can be rebuilt
- **Keep the history you can't get back**: the current state can be computed from events, but events can't be recovered from the current state`,
              prompts: [
            { q: "What does 'accountants don't use erasers' mean for data design?", a: "Mistakes are corrected with new entries, never by editing history, so the full record survives." },
                { q: "In event sourcing, what is stored and how do you get the current state?", a: "Every change (event) is stored; the current state is computed by replaying them, usually into precomputed projections." },
                { q: "What's the hardest part of event sourcing?", a: "Old events live forever, so changing their shape is hard; and reading 'now' needs projections kept in sync." },
                { q: "Where does ChAIron borrow from event sourcing?", a: "undo_log and corrections keep a history of changes instead of overwriting, so they can be undone and audited." },
              ],
              lesson: "Store what happened, not just where you ended up.",
            },
            {
              id: "ch-cqrs", label: "CQRS", title: "CQRS: separating reads from writes",
              date: "2026-12-29", project: "ChAIron",
              notes: `CQRS = Command Query Responsibility Segregation. A method either changes something (a command) or returns something (a query), never both.

- ChAIron applies it in \`db.py\` with two ways in:
  - \`rw\` = read-write, for saves
  - \`ro\` = read-only, for lookups and reports
- The cost: it adds lag, and it can be overkill for plain CRUD.
- Worth it when:
  - reads and writes look very different (simple saves but heavy reports)
  - one side needs to scale more than the other
  - some callers must never write (ChAIron's AI tools)

At full scale (added from Section 15): separate **models** and often separate **databases** for each side. Writes go to a normalized store; reads come from copies shaped for each screen, updated by events (eventually consistent). Example: an e-commerce site whose orders go to Postgres while product search reads from Elasticsearch. ChAIron's \`rw\`/\`ro\` connections to one SQLite file are the light version: same data, two doors.
- **Careful with the names**: "a method changes something or returns something, never both" is **CQS** (command-query separation, Bertrand Meyer, 1988), a rule for single methods. **CQRS** (Greg Young, around 2010) applies the idea to whole models: separate ways to write and to read. ChAIron's \`rw\`/\`ro\` doors are closer to CQRS-lite; most of its functions also follow CQS

Philosophies behind it:

- **Separate concerns that change for different reasons**: writes care about rules and validity, reads about shape and speed
- **Least privilege**: a read-only door for the AI means it can't write, whatever it's asked to do
- **Use the light version first**: two doors to one file give most of the benefit without a second database`,
              lesson: "Reads and writes get separate doors.",
              prompts: [
            { q: "What's the difference between CQS and CQRS?", a: "CQS (Meyer) is a rule for methods: change or return, never both. CQRS (Young) separates whole write and read models." },
                { q: "What does CQRS stand for, and what is its one rule?", a: "Command Query Responsibility Segregation: a method either changes something (command) or returns something (query), never both." },
                { q: "Where does ChAIron use CQRS, and why is it worth it there?", a: "db.py has a rw session for saves and a ro connection for reads. Worth it because reads (reports) and writes look very different, and the AI tools must never write." },
                { q: "When is CQRS overkill?", a: "Plain CRUD, where reads and writes look alike; it adds lag and code for nothing." },
              ],
            },
            {
              id: "ch-sd-saga", label: "Sagas", title: "Sagas: multi-step work across services, with undo",
              date: "2026-12-30", project: "ChAIron",
              notes: `**The problem**: with microservices, one business action spans several databases, so there's no single ACID transaction. Booking a trip = reserve flight + reserve hotel + charge card. What if the card fails after the flight is booked?

**A saga**: a chain of local transactions, each with a **compensating action** (its undo). If a step fails, run the undos for the steps already done, in reverse.

- flight booked → hotel booked → card **fails** → cancel hotel → cancel flight
- **Choreography**: each service listens for events and does its step (no boss). Simple for 2–3 steps, hard to follow beyond
- **Orchestration**: one coordinator tells each service what to do next. Easier to follow and change. Tools: AWS Step Functions, Temporal
- **Use it when**: a workflow spans services or external systems that can't share a transaction (payments, orders, bookings)
- **Benefits**: consistency without distributed locks; each service stays independent
- **Costs**: compensations must be designed for every step (some can't be undone: an email sent); in-between states are visible to users
- ChAIron doesn't need one: one SQLite file, so the import is one real transaction. That's a reason to stay a monolith
<<diagram:saga-compensate>>

- The name comes from Hector Garcia-Molina and Kenneth Salem's 1987 paper "Sagas", written for long-running transactions inside one database, decades before microservices
- A compensation is a **semantic undo**, not a rollback: the flight booking still happened; cancelling is a new action (it may even charge a fee)

Philosophies behind it:

- **Design for failure**: assume a later step will fail, and plan each undo before building the step
- **Make every step and every undo idempotent**: retries happen, and running an undo twice must be safe`,
              prompts: [
            { q: "Why is a saga compensation not the same as a rollback?", a: "The step really happened; the compensation is a new action that semantically undoes it (e.g. a cancellation), and its effects can remain visible." },
                { q: "What is a saga, and what is a compensating action?", a: "A chain of local transactions across services; each step has a compensating action that undoes it if a later step fails." },
                { q: "Choreography vs orchestration?", a: "Choreography: services react to each other's events with no coordinator. Orchestration: a central coordinator tells each service what to do next." },
              ],
              lesson: "Without one transaction, every step needs its own undo.",
            },
            {
              id: "ch-sd-db-per-service", label: "Database per service", title: "Database per service (and schema per service)",
              date: "2026-12-30", project: "ChAIron",
              notes: `**What it is**: each service owns its data. Nobody else reads or writes its tables directly; they go through its API or events.

- **Database per service**: a separate database (or server) for each
- **Schema per service**: one database server, but each service gets its own schema and a role that can only touch that schema. Cheaper, nearly as clean
- Example: an orders service and a users service; orders asks users for a name through the API, never with a JOIN. **Hexmoire**, if split later, would give each service its own schema and role (see Least privilege)
- **Use it when**: you have separate services. It's what makes them independent: change your tables without breaking anyone
- **Benefits**: services deploy and evolve alone; a slow query in one doesn't lock another; each picks the right database type
- **Costs**: no JOINs across services; no single transaction (sagas); data is duplicated and kept in sync with events; reporting across everything needs a separate copy (OLAP)
- Sharing one database between services is the classic sign of a **distributed monolith**
- Catalogued by Chris Richardson (microservices.io) alongside the alternative, **shared database**, which he lists as an anti-pattern for microservices

Philosophies behind it:

- **Encapsulation applies to data too**: a table another service reads is a public interface, whether you meant it or not
- **Autonomy**: a team can change its schema without a meeting
- **Pay for independence knowingly**: no JOINs and no shared transactions is the price`,
              prompts: [
            { q: "Why is a table shared between services a hidden public interface?", a: "Anyone reading it depends on its shape, so changing the schema can break them, exactly like changing an API." },
                { q: "Why should each service own its database?", a: "So it can change its tables without breaking anyone; others go through its API or events. Shared tables couple the services (a distributed monolith)." },
                { q: "Schema per service vs database per service?", a: "Schema per service shares one server but gives each service its own schema and a role limited to it: cheaper, nearly as clean." },
              ],
              lesson: "A service that shares its tables isn't independent.",
            },
            {
              id: "ch-sd-crdt", label: "CRDTs & sync", title: "CRDTs: data that merges without conflicts",
              date: "2026-12-30", project: "ChAIron",
              notes: `**The problem**: two devices edit the same data offline. When they reconnect, whose change wins?

**CRDT (Conflict-free Replicated Data Type)**: a data structure designed so that merging any two copies always gives the same result, in any order.

- Simple examples: a counter where each device keeps its own tally and the total is the sum; a set where adds and removes are tagged so they merge cleanly
- Real use: Figma, Apple Notes, Linear, collaborative text editors; libraries Automerge and Yjs
- Simpler alternative: **last-write-wins** (newest timestamp wins). Easy, but silently loses one edit
- **Use it when**: several devices or people edit the same data offline or at the same time (local-first apps, collaborative editors)
- **Benefits**: no central server needed to decide; works offline; merges are automatic and predictable
- **Costs**: metadata grows; not every rule fits (a budget limit or a unique constraint can't be guaranteed by merging); a younger field
- For ChAIron: matters only if two devices edit offline. Today one machine holds the data and the phone is a thin client, so it's not needed
- Formalized by Marc Shapiro and colleagues (2011). A CRDT's merge is **commutative** (order doesn't matter), **associative** (grouping doesn't matter) and **idempotent** (merging twice = once), which is why copies always converge: **strong eventual consistency**

Philosophies behind it:

- **Make conflicts impossible instead of resolving them**: design the data so any two copies can always merge
- **Idempotency again**: the same property that makes retries safe makes merges safe
- **Local-first**: devices stay useful offline and agree once they reconnect`,
              prompts: [
            { q: "Which three properties of a CRDT's merge guarantee convergence?", a: "Commutative, associative and idempotent." },
                { q: "What property makes a data type a CRDT?", a: "Merging any two copies always gives the same result, in any order, so offline edits never conflict." },
                { q: "What does last-write-wins cost you?", a: "One of two concurrent edits is silently lost." },
              ],
              lesson: "Design the data so it can't conflict, instead of resolving conflicts after.",
            },
            {
              id: "ch-sd-shard-replica", label: "Sharding vs replicas", title: "Sharding vs replication",
              date: "2026-12-30", project: "ChAIron",
              notes: `Two ways to spread a database over several servers. They solve different problems and are often used together.

- **Replication**: full copies of the same data on several servers
  - Usually one **primary** takes writes; **replicas** copy it and serve reads
  - Use it when: reads far outnumber writes, or you need a standby if the primary dies (high availability)
  - Examples: Postgres read replicas, AWS RDS Multi-AZ
  - Costs: replicas lag a little (a user may not see their own write right away); writes still go to one place
- **Sharding (partitioning)**: split the rows across servers; each server holds a slice
  - By a **shard key**: users A–M on one, N–Z on another, or by a hash of user_id
  - Use it when: the data or the write load is too big for one machine
  - Examples: Instagram sharding Postgres by user; MongoDB, Cassandra, Vitess
  - Costs: queries across shards are slow; a bad key creates "hot" shards; re-sharding is painful; cross-shard transactions are hard
- Rule of thumb: bigger machine → read replicas → sharding, in that order. Shard last
- ChAIron: one file on one machine; years of personal transactions fit easily
- Both are forms of a **shared-nothing** design (Michael Stonebraker, 1986): each node has its own CPU, memory and disk, and nodes coordinate only over the network

Philosophies behind it:

- **Defer distribution**: every step toward many machines adds failure modes; take it only when measured need forces it
- **Choose the key with the access pattern**: a shard key is a bet on how data will be queried; a wrong bet is expensive to undo`,
              prompts: [
            { q: "Why is choosing a shard key a long-term bet?", a: "It fixes how data is split, so queries that cross shards get slow and changing the key means re-sharding everything." },
                { q: "Replication vs sharding: what does each split, and what problem does each solve?", a: "Replication copies all the data to several servers (more read capacity, failover). Sharding splits the rows across servers (data or writes too big for one)." },
                { q: "What's a hot shard?", a: "A shard that gets far more traffic than the others because the shard key spreads load unevenly." },
              ],
              lesson: "Replicate for reads and safety; shard only when one machine can't hold the writes.",
            },
            {
              id: "ch-sd-versioned-keys", label: "Frozen, versioned keys", title: "Frozen functions and versioned derived data",
              date: "2026-12-31", project: "ChAIron", commits: ["3ec1b24"],
              notes: `**What it is**: once a function's **outputs are stored and compared later**, its output for a given input must **never change**. It's frozen. To change it, add a **new version** and recompute; never edit the old one.

- Example in **ChAIron**: \`dedup_desc\` (\`dedup_v1\`). Every stored \`dedup_key\` depends on it. Edit it, and re-importing last month's file makes every old row look new. A change = \`dedup_v2\` **plus a migration that recomputes the stored keys**
- Locked by **golden tests**: saved input → expected output pairs that must never change (e.g. \`"  Café  shop "\` → \`"CAFÉ SHOP"\`). A failing golden test means "you changed history", not "update the test"
- Same idea as never editing an **applied Alembic migration**, and as the migration's **frozen snapshot** (it types its data out instead of importing app code)
- Other examples: password hashes stored with their algorithm (\`bcrypt$…\`, \`argon2$…\`) so old ones still verify; content-addressed storage (git's object ids); API versions (\`/v1\`, \`/v2\`); cache keys that include a version
- **Use it when**: an output is persisted and used for identity, matching, or as a key someone else stores
- **Not needed when**: the output is recomputed every time and only displayed (a merchant's cleaned display name can keep improving)
- **Benefits**: re-runs are reproducible; old data stays consistent; changes are explicit and reviewable
- **Costs**: you can't just fix a small bug in place; each version is a migration; old versions stay in the code while stored data uses them

Principles: determinism · immutability of what's been published · separate identity (frozen) from presentation (free to evolve).
- Also behind it: **Hyrum's law** ("with a sufficient number of users, every observable behaviour of your system will be depended on by somebody"). Stored keys are exactly that: someone depends on every detail of the output`,
              asked: [
                { q: "What does 'frozen' mean?", a: "Its outputs are stored and compared later, so the same input must always give the same output. Locked by golden tests; changed only by a new version (dedup_v2, recomputed in a migration), never an edit." },
              ],
              prompts: [
            { q: "How does Hyrum's law apply to stored dedup keys?", a: "Every detail of the function's output is depended on by the stored keys, so any change, even a 'fix', breaks matching." },
                { q: "Why must dedup_desc never be edited in place?", a: "Every stored dedup_key depends on it; a different output makes old rows look new on re-import, creating duplicates." },
                { q: "How do you change a frozen function correctly?", a: "Add a new version (dedup_v2) and a migration that recomputes the stored values; keep golden tests for each version." },
                { q: "What is a golden test?", a: "A saved input → expected output pair that must never change; a failure means the function's behaviour changed." },
                { q: "Name a non-ChAIron example of versioned derived data.", a: "Password hashes stored with their algorithm prefix, so old hashes still verify after switching algorithms." },
              ],
              lesson: "If someone stored your output, you can't change it; you can only add a version.",
            },
          ],
        },

        // ── Deploy & infrastructure ──────────────────────────────────────────
        {
          id: "sd-deploy", label: "Deploy & infra",
          blurb: "Getting the code onto machines the same way every time.",
          entries: [
            {
              id: "ch-sd-compose-k8s", label: "Compose vs Kubernetes", title: "Containers: Docker Compose vs Kubernetes",
              date: "2026-12-30", project: "ChAIron",
              notes: `**⭐ Containers**: package an app with everything it needs, so it runs the same everywhere. Both projects use Docker.

**Docker Compose**: runs a few containers on **one machine** from one YAML file.

- Examples: **ChAIron** (app + data volume), **Hexmoire** (API + Postgres) on a laptop or one EC2 box
- Use it when: one machine is enough; development; small self-hosted apps
- Benefits: one file, one command (\`docker compose up\`), easy to read. Costs: no automatic failover or scaling across machines

**Kubernetes (orchestration)**: runs and manages many containers across **many machines**.

- It restarts crashed containers, spreads them over machines, scales them with load, rolls out new versions gradually
- Examples: AWS EKS, Google GKE; managed lighter options: AWS ECS/Fargate, Fly.io, Cloud Run
- Use it when: many services, many machines, a team to run it
- Benefits: self-healing, scaling, a standard across clouds. Costs: steep learning curve; a lot to operate; overkill for one app

Rule: Compose until one machine isn't enough; then a managed service (ECS, Cloud Run); Kubernetes when there are many services and people to run it.
- Kubernetes came out of Google's internal Borg system (open-sourced in 2014). Its core idea is a **reconciliation loop**: you declare the desired state, and controllers keep nudging reality toward it

Philosophies behind it:

- **Declarative desired state**: describe what should be running, not the steps to get there (Compose does this on a small scale too)
- **Choose boring technology**: the simplest tool that works on one machine; every extra layer is something to learn and operate
- **Containers are disposable**: anything worth keeping lives in a volume or a database`,
              prompts: [
            { q: "What is Kubernetes' reconciliation loop?", a: "Controllers compare the declared desired state with what's running and keep acting to close the gap." },
                { q: "Docker Compose vs Kubernetes: what's the key difference in scope?", a: "Compose runs a few containers on one machine; Kubernetes manages many containers across many machines (restarts, scaling, rollouts)." },
                { q: "What's a sensible step between Compose and Kubernetes?", a: "A managed container service like AWS ECS/Fargate or Cloud Run." },
              ],
              lesson: "Compose for one machine; reach for orchestration only when one machine isn't enough.",
            },
            {
              id: "ch-sd-iac-cicd", label: "IaC & CI/CD", title: "Infrastructure as Code and CI/CD",
              date: "2026-12-30", project: "ChAIron",
              notes: `**⭐ Infrastructure as Code (IaC)**: servers, networks and databases defined in files, kept in git, applied by a tool.

- Examples: Terraform, AWS CloudFormation, Pulumi. **Hexmoire Phase 6**: the EC2 box, security groups and database in Terraform
- Use it when: anything in the cloud you'll ever need to rebuild, copy (staging vs production) or review
- Benefits: rebuild everything with one command; changes are reviewed in PRs; no "who clicked that in the console?". Costs: learning the tool; the state file must be kept safe

**⭐ CI/CD**: every push is tested and built automatically (CI = Continuous Integration); passing builds can be released automatically (CD = Continuous Delivery/Deployment).

- Examples: GitHub Actions, GitLab CI. **ChAIron #8**: run pytest and Pyright on every push
- Use it when: always, as soon as there are tests
- Benefits: broken code is caught minutes after it's written; releases become boring and repeatable. Costs: setup time; slow or flaky pipelines teach people to ignore them
- Delivery vs deployment: Delivery = always ready to release with one click; Deployment = released automatically with no click
- "Continuous integration" was named by Grady Booch (1991) and made a daily practice by Extreme Programming; Continuous Delivery (Jez Humble and David Farley, 2010) extended it to releases

Philosophies behind it:

- **Cattle, not pets**: servers are rebuilt from code, not nursed by hand; if one breaks, replace it
- **If it hurts, do it more often**: integrating and releasing constantly makes each step small and boring
- **Everything in version control**: infrastructure, config and pipelines get the same review and history as code
- **Fast feedback**: a broken build found in minutes is cheap; found in weeks, expensive`,
              prompts: [
            { q: "What does 'if it hurts, do it more often' mean for releases?", a: "Frequent releases are small, so each is low-risk and the process gets automated and boring." },
                { q: "What problem does Infrastructure as Code solve?", a: "Cloud setup becomes files in git: rebuildable with one command, reviewable in PRs, copyable between environments, no mystery console clicks." },
                { q: "Continuous delivery vs continuous deployment?", a: "Delivery: every passing build is ready to release with one click. Deployment: every passing build is released automatically." },
              ],
              lesson: "If you can't rebuild it from git, you don't really control it.",
            },
            {
              id: "ch-sd-twelve-factor", label: "12-factor & stateless", title: "The Twelve-Factor App, and stateless vs stateful",
              date: "2026-12-30", project: "ChAIron",
              notes: `**Twelve-Factor App**: twelve rules (from Heroku, 2011) for apps that deploy cleanly anywhere. The ones I use most:

- **Config in the environment**: same code everywhere, only environment variables differ (\`DATA_DIR\`, \`DATABASE_URL\`). Both projects' \`config.py\` do this
- **Explicit dependencies**: declared and locked (\`uv.lock\`), nothing assumed on the machine
- **Backing services as attached resources**: the database is a URL you can swap
- **Build, release, run** kept separate: one image, many deploys
- **Stateless processes**; **logs as event streams** (write to stdout, let the platform collect them)
- **Dev/prod parity**: the same Docker image on the Mac and on EC2

**Stateless vs stateful**: does the process remember anything between requests?

- **Stateless**: every request carries what it needs; state lives in a database or cache. **Hexmoire's API** is stateless
  - Benefits: any copy can answer any request, so you can add copies, restart or replace them freely
- **Stateful**: the process holds data in memory or on its own disk (a database, a game server, a WebSocket session)
  - Costs: copies aren't interchangeable; scaling and restarts need care (sticky sessions, volumes)
- Rule: keep app processes stateless; push state into things built to hold it (databases, volumes)
- The full twelve (Adam Wiggins, Heroku, 2011): codebase, dependencies, config, backing services, build/release/run, processes, port binding, concurrency, **disposability** (fast start, graceful shutdown), dev/prod parity, logs, and **admin processes** (one-off tasks like \`alembic upgrade head\` run with the same code and config as the app)

Philosophies behind it:

- **Portability**: the same build runs anywhere because the environment, not the code, carries what differs
- **Disposability**: processes can be started and killed at any time without losing anything
- **Strict separation of config from code**: a test: could the repo be made public right now without leaking a secret?`,
              prompts: [
            { q: "What are twelve-factor 'admin processes'?", a: "One-off tasks (like migrations) run with the same code and config as the app, not ad-hoc scripts on a server." },
                { q: "Name three Twelve-Factor rules and how ChAIron or Hexmoire follow them.", a: "Config in the environment (DATA_DIR / DATABASE_URL in config.py); explicit dependencies (uv.lock); dev/prod parity (same Docker image on Mac and EC2). Also: logs to stdout, stateless processes." },
                { q: "Why does a stateless API scale more easily?", a: "Any copy can answer any request, so copies can be added, restarted or replaced freely; the state lives in the database." },
              ],
              lesson: "Same code everywhere, config from the environment, state outside the process.",
            },
            {
              id: "ch-sd-release", label: "Blue-green vs canary", title: "Releasing safely: blue-green and canary deploys",
              date: "2026-12-30", project: "ChAIron",
              notes: `Ways to ship a new version with a way back.

- **Blue-green**: run two full environments. Blue serves users; deploy to green, test it, then switch all traffic to green. Problem? Switch back
  - Use it when: you want instant rollback and can afford two copies for a while
  - Costs: double the infrastructure during the switch; database changes must work with both versions
- **Canary**: send a small share of traffic (1%, then 10%, 50%, 100%) to the new version and watch errors and latency. Bad numbers → stop and roll back
  - Examples: Google, Netflix, Facebook releases; AWS CodeDeploy, Argo Rollouts
  - Use it when: lots of users, so a small slice gives a real signal; you have good metrics
  - Costs: two versions run at once; needs observability to judge the canary
- **Rolling**: replace copies one at a time (Kubernetes' default). Cheap, slower rollback
- **Feature flags**: deploy the code switched off, then turn it on for some users. Separates "deployed" from "released"
- Database rule for all of them: **expand, then contract** (add the new column, ship code that uses it, remove the old column later), so old and new code both work mid-release
- For ChAIron (one user, local): a tagged release plus an Alembic downgrade path is enough
- Expand/contract is also called **parallel change** (Martin Fowler's site, Danilo Sato). Blue-green was described by Dan North and Jez Humble; the canary is named after the canaries miners carried to detect gas

Philosophies behind it:

- **Decouple deploy from release**: putting code on servers and turning it on for users are separate decisions
- **Always have a way back**: every change ships with its rollback
- **Limit the blast radius**: expose a change to a few users before everyone`,
              prompts: [
            { q: "What does 'decouple deploy from release' mean?", a: "Code can be deployed but switched off (feature flags), so turning it on for users is a separate, reversible step." },
                { q: "Blue-green vs canary?", a: "Blue-green switches all traffic from the old full environment to the new one (instant rollback). Canary sends a small, growing share to the new version while watching metrics." },
                { q: "What is 'expand, then contract' for database changes?", a: "Add the new schema first, ship code that uses it, and remove the old parts later, so old and new code both work during the release." },
              ],
              lesson: "Every release needs a way back.",
            },
          ],
        },

        // ── Resilience & operations ──────────────────────────────────────────
        {
          id: "sd-resilience", label: "Resilience & ops",
          blurb: "What happens when something breaks, and how you find out.",
          entries: [
            {
              id: "ch-sd-degrade", label: "Graceful degradation", title: "Graceful degradation: work worse, not fail entirely",
              date: "2026-12-30", project: "ChAIron",
              notes: `**What it is**: when a part fails, the rest keeps working with fewer features instead of the whole app going down.

- Example: **ChAIron's reduced mode (ADR-0009)**: if Ollama isn't running or the model is missing, imports, rules, the dashboard and the ledger still work; only AI categorization and chat are off, and the health badge says so
- Other examples: Netflix shows generic recommendations when the personalized service is down; an online shop hides "customers also bought" instead of failing the product page; a site serves cached pages when the database is slow
- **Use it when**: some features are optional or depend on something flaky (an AI model, a third-party API, a recommendation engine)
- **How**: decide for each dependency what "worse" looks like; check it (health endpoint); show the user honestly what's off
- **Benefits**: users keep the core; failures are visible but not fatal
- **Costs**: every fallback path is code to write and test; it can hide problems if nobody watches the "degraded" signal
- Related: **progressive enhancement** (frontend): start with something that works everywhere, add extras where supported
Philosophies behind it:

- **Everything fails, all the time** (Werner Vogels, Amazon CTO): design assuming each dependency will be down at some point
- **Protect the core**: rank features by importance; the money data must always work, AI extras may switch off
- **Honesty with the user**: a visible "AI is off" badge keeps trust; silently worse results lose it`,
              prompts: [
            { q: "Why show the user that the app is in reduced mode?", a: "Honesty keeps trust: silently worse behaviour looks like a bug, a visible badge explains it." },
                { q: "What does ChAIron's reduced mode keep working when Ollama is down?", a: "Imports, rules, the dashboard and the ledger; only AI categorization and chat are turned off, and the health badge says so." },
                { q: "What's the risk of graceful degradation?", a: "Fallbacks can hide problems if nobody watches the degraded signal, and every fallback path needs testing." },
              ],
              lesson: "Decide in advance what 'worse but working' looks like for every dependency.",
            },
            {
              id: "ch-sd-breaker", label: "Timeouts & breakers", title: "Timeouts, retries, circuit breakers and bulkheads",
              date: "2026-12-30", project: "ChAIron",
              cornell: {
                rows: [
                  { cue: "Timeout", notes: `- Never wait forever: give every outside call a deadline
- Example: ChAIron's call to Ollama gives up after N seconds and marks the item for later
- Without one, a hung dependency hangs you, and threads pile up` },
                  { cue: "Retry (with backoff)", notes: `- Try again on errors that might pass (network blips, 503s), waiting longer each time (1s, 2s, 4s…) plus random **jitter**
- Only retry **idempotent** operations; cap the attempts
- Danger: everyone retrying at once makes an overloaded service worse (a "retry storm")` },
                  { cue: "Circuit breaker", notes: `- After too many failures, stop calling for a while and fail fast (the breaker is "open"); later let one test call through ("half-open"); success closes it
- Like a house breaker: cut the power instead of letting the wire burn
- Example: if Ollama fails 5 times in a row, skip AI for 30 seconds and use rules only (reduced mode)
- Tools: resilience4j (Java), \`pybreaker\`, service meshes (Istio)` },
                  { cue: "Bulkhead", notes: `- Split resources into compartments so one failing part can't sink the rest (from ship hulls)
- Example: a separate pool of connections or workers for the slow AI calls, so imports and the dashboard never wait behind them
- Netflix's Hystrix made this famous` },
                  { cue: "Use which when", notes: `- **Always**: timeouts on every network call
- **Retry**: transient errors, idempotent calls
- **Circuit breaker**: a dependency that fails for minutes at a time, where hammering it makes things worse
- **Bulkhead**: one slow dependency shares threads/connections with everything else` },
                  { cue: "Philosophies behind it", notes: `<<diagram:breaker-states>>

- Circuit breakers and bulkheads were popularized by Michael Nygard's Release It! (2007)
- **Backoff with jitter** (Marc Brooker, AWS Architecture Blog, 2015): random jitter spreads retries out so clients don't all retry at the same instant
- **Fail fast**: an immediate error is better than a slow one; it frees resources and tells the caller right away
- **Contain failures**: stop one bad dependency from taking everything down with it
- **Be kind to a struggling dependency**: retry storms turn a blip into an outage` },
            ],
                summary: "Timeouts stop you waiting forever, retries ride out blips, circuit breakers stop you hammering something that's down, bulkheads keep one failure from spreading.",
              },
              prompts: [
            { q: "What are a circuit breaker's three states?", a: "Closed (calls pass), open (fail fast without calling), half-open (one trial call decides whether to close or reopen)." },
                { q: "Why add jitter to retry backoff?", a: "So clients don't all retry at the same moment and swamp a recovering service (a retry storm)." },
                { q: "What are the three states of a circuit breaker?", a: "Closed (calls flow), open (fail fast, no calls), half-open (let one test call through to see if it recovered)." },
                { q: "What does a bulkhead protect against? Give an example.", a: "One slow dependency using up shared resources: e.g. a separate worker pool for AI calls so imports never wait behind them." },
              ],
              lesson: "Every call over a network needs a deadline, and a plan for when it keeps failing.",
            },
            {
              id: "ch-sd-idempotency", label: "Idempotency", title: "Idempotency: doing it twice = doing it once",
              date: "2026-12-30", project: "ChAIron",
              notes: `**What it is**: an operation is idempotent if running it again has no extra effect.

- Idempotent: "set the category to Food", \`DELETE /items/42\`, \`PUT\`. Not idempotent: "add $10", \`POST /payments\` without protection
- Example: **ChAIron dedup on re-import**: importing the same Chase CSV twice adds zero new rows, because each row's content key (or FITID) is unique
- Other examples: Stripe's **idempotency key** (send the same key with a retried payment request and you're charged once); Kafka "exactly once" via dedup
- **Use it when**: anything can be retried (network calls, queue messages, user double-clicks, re-running an import). That's almost everything
- **How**: a natural unique key and a \`UNIQUE\` constraint; or a client-sent idempotency key stored with the result; or "set to X" instead of "add X"
- **Benefits**: retries become safe, so the whole system can retry freely
- **Costs**: you must design the key carefully (ChAIron's twin-purchases bug: two real identical purchases on one day looked like a duplicate, fixed with an occurrence number)
- HTTP defines which methods are idempotent (RFC 9110): GET, HEAD, OPTIONS, PUT and DELETE are; POST isn't, which is why payment APIs add idempotency keys

Philosophies behind it:

- **At-least-once + idempotent = effectively once**: networks can't guarantee exactly-once delivery, so make repeats harmless instead
- **Prefer "set to" over "add"**: statements of the final state are naturally idempotent
- **Let the database enforce it**: a \`UNIQUE\` constraint is a guarantee; a check in Python is a hope (two requests can pass it at once)`,
              prompts: [
            { q: "Why is a UNIQUE constraint stronger than checking for duplicates in Python first?", a: "Two concurrent requests can both pass the Python check; the database constraint rejects the second one atomically." },
                { q: "Is 'set balance to 100' idempotent? Is 'add 10 to balance'?", a: "Setting is idempotent (twice = once); adding is not (twice adds 20)." },
                { q: "How does ChAIron make re-importing a file idempotent?", a: "Each transaction has a unique content key (or FITID) with a UNIQUE constraint, so the same rows are never inserted twice." },
                { q: "What's an idempotency key?", a: "A unique id the client sends with a request; the server stores the result under it, so a retry with the same key returns the same result instead of repeating the action." },
              ],
              lesson: "Make every retryable action safe to run twice.",
            },
            {
              id: "ch-sd-observability", label: "Observability & SLOs", title: "Observability, SLA/SLO/SLI, and chaos engineering",
              date: "2026-12-30", project: "ChAIron",
              notes: `**⭐ Observability**: being able to tell what the system is doing from the outside, especially for problems you didn't predict. Three pillars:

- **Logs**: what happened, event by event ("import 12 committed 300 rows")
- **Metrics**: numbers over time (requests per second, error rate, p95 latency)
- **Traces**: one request followed across every part it touched (where did the 4 seconds go?)
- Examples: **ChAIron's \`llm_runs\` audit table** (every prompt, model, latency, result); CloudWatch for **Hexmoire**; Prometheus + Grafana, OpenTelemetry, Datadog
- vs monitoring: monitoring checks known failures ("is CPU > 90%?"); observability lets you ask new questions

**SLI / SLO / SLA**: how reliability is measured and promised.

- **SLI** (indicator): what you measure. "Share of requests answered in under 300 ms"
- **SLO** (objective): your internal target. "99.9% of requests under 300 ms each month"
- **SLA** (agreement): the promise to customers, with a penalty. "99.5% or we refund 10%." SLA < SLO, to leave room
- **Error budget**: 100% − SLO. 99.9% allows ~43 minutes down a month; spend it on risky releases, freeze when it's used up
- Matters once someone else depends on it (a hosted Hexmoire)

**Chaos engineering**: break things on purpose, in a controlled way, to prove the system survives.

- Example: Netflix's Chaos Monkey randomly kills production servers
- Small version for me: stop Ollama and check reduced mode; break a read-only lock and check a test fails (I already did this with \`db.py\`)
- "Observability" comes from control theory (Rudolf Kálmán, 1960): how well you can infer a system's inner state from its outputs. The Google SRE book (2016) adds the **four golden signals**: latency, traffic, errors and saturation

Philosophies behind it:

- **Measure what users feel**: SLIs describe the user's experience (fast, correct answers), not server internals
- **100% is the wrong target**: an error budget turns reliability into a trade-off with shipping speed
- **Prove resilience, don't assume it**: chaos engineering tests the fallback paths nobody exercises`,
              prompts: [
            { q: "What are the SRE book's four golden signals?", a: "Latency, traffic, errors and saturation." },
                { q: "What are the three pillars of observability?", a: "Logs (events), metrics (numbers over time), traces (one request followed across parts)." },
                { q: "SLI vs SLO vs SLA?", a: "SLI: what you measure. SLO: your internal target for it. SLA: the promise to customers with a penalty, set looser than the SLO." },
                { q: "What's an error budget?", a: "100% minus the SLO: the downtime you're allowed. Spend it on risky changes; freeze releases when it's gone." },
              ],
              lesson: "You can't fix what you can't see; measure it, set a target, and break it on purpose.",
            },
            {
              id: "ch-sd-fail-visible", label: "Fail in the safe direction", title: "Fail in the safe direction: prefer the mistake you can see",
              date: "2026-12-31", project: "ChAIron", commits: ["3ec1b24"],
              notes: `**What it is**: every system makes mistakes. When you can't avoid errors, design so the ones you make are **visible and recoverable**, and the dangerous kind is rare.

- Example in **ChAIron**, merchant recognition on real data: almost every error was a **split** (one merchant, many keys), not a **merge** (two merchants, one key)
  - **Split**: visible (two Spotify rows in a list), totals still correct, fixed **once** with an alias
  - **Merge**: **silent**, hides information (Kindle + Amazon Music read as one subscription, so a second service looks like price creep), and hard to undo
  - So: when unsure, split; **never auto-merge** into a parent merchant; ambiguous matches go to a model or to me
- More ChAIron examples: a malformed row **blocks** the file instead of half-importing; unreviewed incoming Zelle is **excluded** from income; reduced mode keeps working without a model
- Elsewhere: **fail-safe** (a train's brakes engage when air pressure is lost; a firewall denies by default) vs **fail-secure**/**fail-open** choices; spam filters tuned so real mail is rarely lost (a false negative is cheaper than a false positive)
- **Use it when**: two kinds of error have very different costs (false positive vs false negative). Decide which one you'd rather make, then tilt the thresholds
- **Benefits**: errors get noticed and fixed; trust survives mistakes
- **Costs**: more visible errors means more review work (more splits to alias, more rows in the Judgment queue); someone has to watch the visible ones

Principles: fail loudly, not silently · asymmetric error costs · safe by default.
- Related ideas: **poka-yoke** (mistake-proofing, Shigeo Shingo at Toyota): design so the wrong action is impossible or obvious; and **fail fast** (Jim Shore, 2004): stop at the first sign of a problem rather than carry bad data forward`,
              prompts: [
            { q: "What is poka-yoke?", a: "Mistake-proofing (Toyota): design so errors are impossible or immediately obvious." },
                { q: "Split vs merge: which merchant error is safer, and why?", a: "A split: it's visible, totals stay correct, one alias fixes it. A merge is silent, hides information and is hard to undo." },
                { q: "What question do you ask to 'fail in the safe direction'?", a: "Which of the two error types is cheaper and more visible? Then tilt the rules toward making that one." },
                { q: "Give a non-ChAIron fail-safe example.", a: "Train brakes engage when air pressure is lost; a firewall denies by default." },
              ],
              lesson: "When unsure, prefer the mistake you can see.",
            },
          ],
        },

        // ── Scaling ──────────────────────────────────────────────────────────
        {
          id: "sd-scale", label: "Scaling",
          blurb: "What to do when the load grows.",
          entries: [
            {
              id: "ch-sd-vert-horiz", label: "Vertical vs horizontal", title: "Vertical vs horizontal scaling",
              date: "2026-12-30", project: "ChAIron",
              notes: `- **Vertical (scale up)**: a bigger machine (more CPU, RAM, a GPU)
  - Example: moving Hexmoire's EC2 box from t3.small to t3.large; a Mac with more memory for a bigger local model in ChAIron
  - Use it when: first, almost always. It needs no code changes
  - Benefits: simple, no distributed problems. Costs: there's a ceiling; cost grows faster than size; one machine is still a single point of failure
- **Horizontal (scale out)**: more machines running copies, with a load balancer in front
  - Example: 4 copies of a stateless API behind an AWS load balancer, autoscaled by CPU
  - Use it when: one machine can't keep up, or you need to survive a machine dying
  - Benefits: almost no ceiling; redundancy; add and remove copies with demand. Costs: the app must be **stateless**; the database becomes the bottleneck; more moving parts
- Usual order: optimize the slow query → scale up → cache → scale out the stateless parts → replicate/shard the database
- Databases scale up much longer than you'd think; app servers scale out easily once they're stateless
Philosophies behind it:

- **Measure before you scale**: "premature optimization is the root of all evil" (Donald Knuth, 1974). Find the actual bottleneck first
- **Simplest thing first**: a bigger machine changes no code; distribution changes everything
- **Statelessness enables scale-out**: copies are only interchangeable if none of them remembers anything`,
              prompts: [
            { q: "Why scale vertically before horizontally?", a: "It needs no code changes and adds no distributed-system problems; scale out only when one machine truly isn't enough." },
                { q: "Vertical vs horizontal scaling: what's each, and what does horizontal require of the app?", a: "Vertical: a bigger machine. Horizontal: more machines with copies behind a load balancer; the app must be stateless." },
                { q: "Why scale vertically first?", a: "It needs no code changes and avoids distributed-system problems; only move out when you hit the ceiling or need redundancy." },
              ],
              lesson: "Scale up first; scale out once the app is stateless and one machine isn't enough.",
            },
            {
              id: "ch-sd-lb-cache", label: "Load balancing & cache", title: "Load balancing and caching (CDN, Redis)",
              date: "2026-12-30", project: "ChAIron",
              notes: `**Load balancing**: spread requests across copies of a service.

- Strategies: round robin; least connections; hash by user (sticky); health checks remove dead copies
- Examples: AWS ALB (Hexmoire Phase 6), NGINX, HAProxy
- Use it when: more than one copy (horizontal scaling) or you need zero-downtime deploys

**Caching**: keep hot data close so you don't recompute or refetch it.

- **CDN** (CloudFront, Cloudflare): copies of static files (JS, images) at servers near users. Use it for anything public and static
- **App cache (Redis, Memcached)**: results of expensive queries or API calls in memory. Use it when the same expensive read happens often
- **In-process cache**: \`@lru_cache\` in Python (ChAIron's \`get_settings\`, \`get_rw_engine\`)
- Patterns: **cache-aside** (check cache → miss → read DB → store); **TTL** (expire after N seconds); **invalidate on write**
- Benefits: big speed-ups, less load on the database
- Costs: stale data; invalidation is famously hard ("two hard things in computer science: cache invalidation and naming things"); caches must be cleared in tests (\`.cache_clear()\`, learned the hard way)
- Rule: cache only what you've measured to be slow, and decide how stale it may be
- The quote is Phil Karlton's. A classic cache failure is the **stampede** (thundering herd): a popular key expires and hundreds of requests hit the database at once; fixes are locking, early refresh or jittered TTLs

Philosophies behind it:

- **Locality**: recently and frequently used data is likely to be used again, the idea behind every cache from CPU to CDN
- **A cache is a copy with a staleness contract**: decide how old an answer may be before adding one
- **Measure first**: caching code that isn't slow adds bugs without adding speed`,
              prompts: [
            { q: "What is a cache stampede?", a: "A popular entry expires and many requests rebuild it at once, overwhelming the backend." },
                { q: "What's cache-aside?", a: "Check the cache; on a miss, read the database and store the result in the cache for next time." },
                { q: "CDN vs Redis: what does each cache?", a: "CDN: static public files near users. Redis: results of expensive queries or calls, in memory near the app." },
                { q: "Why did ChAIron's tests need .cache_clear()?", a: "get_settings and the engine getters use @lru_cache; a stale cached value could point a test at the real database." },
              ],
              lesson: "A cache is a copy; decide how stale it may be before you add it.",
            },
            {
              id: "ch-sd-backpressure", label: "Backpressure & limits", title: "Backpressure and rate limiting",
              date: "2026-12-30", project: "ChAIron",
              notes: `What to do when work arrives faster than you can handle it.

- **Rate limiting**: cap how many requests a client may make (e.g. 100 per minute), answer \`429 Too Many Requests\` beyond that
  - Examples: GitHub's API limits; **Hexmoire per-user quotas** on expensive LLM calls
  - Use it when: protecting expensive endpoints, preventing abuse, sharing fairly between users
  - Algorithms: token bucket (refills at a steady rate, allows short bursts), fixed or sliding window
- **Backpressure**: a slow consumer tells the producer to slow down, instead of letting work pile up until memory runs out
  - Examples: a bounded queue that blocks or rejects when full; TCP slowing the sender; streaming libraries pausing reads
  - In ChAIron: a bounded job queue for categorization, so dropping in 10 years of statements doesn't fill memory; the UI shows "queued"
- **Load shedding**: when overloaded, drop the least important work first (skip recommendations, keep checkout)
- Benefits: the system stays up under overload instead of collapsing for everyone
- Costs: some requests are refused or delayed; clients must handle 429s and retry with backoff
- **Little's law**: items in the system = arrival rate × time each spends there. If work arrives faster than it leaves, the queue grows without limit, so queues must be bounded
- Backpressure is one of the ideas in the Reactive Manifesto (2014)

Philosophies behind it:

- **Bounded everything**: queues, pools and buffers need limits, or overload turns into running out of memory
- **Refuse early, explicitly**: a clear 429 beats a timeout after 30 seconds
- **Protect what matters most**: shed optional work before essential work`,
              prompts: [
            { q: "What does Little's law say?", a: "Average items in a system = arrival rate × average time in the system; if arrivals outpace departures, the queue grows." },
                { q: "Rate limiting vs backpressure?", a: "Rate limiting caps how much a client may send (429 beyond it). Backpressure is a slow consumer signalling the producer to slow down, e.g. a bounded queue that blocks or rejects when full." },
                { q: "How does a token bucket allow bursts?", a: "Tokens refill at a steady rate up to a maximum; a client can spend saved-up tokens in a burst, then is limited to the refill rate." },
              ],
              lesson: "Say no early and on purpose, rather than collapse late for everyone.",
            },
          ],
        },

        // ── Drawing boundaries ───────────────────────────────────────────────
        {
          id: "sd-bounds", label: "Drawing boundaries",
          blurb: "Deciding where one part ends and the next begins, and writing it down.",
          entries: [
            {
              id: "ch-sd-ddd", label: "DDD & bounded context", title: "Domain-Driven Design and bounded contexts",
              date: "2026-12-30", project: "ChAIron",
              notes: `**Domain-Driven Design (DDD)**: shape the software around the business (the domain), in the words the domain uses.

- **Ubiquitous language**: code, docs and conversation use the same words. In ChAIron: "realm", "judgment queue", "ledger", "import", not "table3" or "processThing"
- **Bounded context**: a border inside which each word has one meaning. "Account" in **Ingestion** = a bank account a file came from; in a future **Auth** context = a login. Each context owns its own model
- Split by **business concept** (imports, categorization, subscriptions, chat), not by technical step (parsers, validators, savers)
- Examples: **ChAIron's modules** (ingest, categorize, analytics, chat); **Hexmoire** (rules, cards, retrieval); Amazon's ordering vs shipping vs billing
- **Use it when**: the domain is rich (rules, states, exceptions), and you're deciding module or service borders
- **Benefits**: borders that change rarely, because business concepts change slower than code; code reads like the problem
- **Costs**: the full toolkit (aggregates, repositories, domain events) is heavy for simple CRUD; take the strategic ideas (language, contexts) and leave the rest
- A bounded context is the natural candidate for a module now and a service later
- From Eric Evans' Domain-Driven Design (2003). **Strategic design** (language, bounded contexts, context maps) is the part worth taking; **tactical design** (aggregates, repositories) is optional
- **Anti-corruption layer**: a translator at a context's border so a foreign model doesn't leak in. ChAIron's CSV engine turning Chase's columns into \`RawTxn\` is one

Philosophies behind it:

- **Model the problem, not the database**: the code should use the words the problem uses
- **Borders follow meaning**: where a word changes meaning, there's a border
- **Protect the core from foreign models**: translate at the edge`,
              prompts: [
            { q: "What is an anti-corruption layer?", a: "A translator at a bounded context's border that converts a foreign model (e.g. a bank's CSV) into your own before it reaches the core." },
                { q: "What is a bounded context? Give an example of a word meaning two things.", a: "A border inside which each term has one meaning and one model. 'Account' = a bank account in Ingestion, but a login in an Auth context." },
                { q: "Why split by business concept rather than technical step?", a: "Business concepts change more slowly, so the borders stay stable, and each part owns a whole capability." },
                { q: "What's ubiquitous language?", a: "Code, docs and conversations all use the same domain words (realm, ledger, judgment queue)." },
              ],
              lesson: "Draw borders around business concepts, in the business's words.",
            },
            {
              id: "ch-sd-coupling", label: "Coupling & cohesion", title: "Coupling and cohesion",
              date: "2026-12-30", project: "ChAIron",
              notes: `The two measures behind almost every boundary decision.

- **Coupling**: how much one part depends on another. **Keep it loose**
  - Tight: module A reads module B's tables, or must change whenever B changes
  - Loose: A calls B's small public interface, or reacts to B's events
- **Cohesion**: how closely the things inside one part belong together. **Keep it high**
  - High: everything in \`imports/\` is about importing
  - Low: a \`utils.py\` with date helpers, email sending and money rounding
- Goal: **loose between parts, tight within a part**
- Example in ChAIron: the AI tools depend only on the read-only query layer (loose), and all dedup logic lives together in ingestion (cohesive). If categorization needed to know CSV column names, that would be tight coupling
- Test: "If I change X, how many other places must change?" Many → too coupled. "Does everything in this folder change for the same reason?" No → low cohesion
- Related: **single responsibility** (one reason to change), **information hiding** (expose what, hide how), **Law of Demeter** (talk to your neighbors, not their neighbors)
- The terms come from Larry Constantine's structured design (with Ed Yourdon, Structured Design, 1979). Robert C. Martin later phrased single responsibility as "a module should be responsible to one, and only one, actor"

Philosophies behind it:

- **Information hiding** (David Parnas, 1972): split modules by the decisions they hide, so a change stays inside one
- **Design for change**: the real cost of software is changing it; coupling decides how far a change spreads
- **Local reasoning**: high cohesion and loose coupling let you understand one part without reading the rest`,
              prompts: [
            { q: "According to Parnas, how should a system be split into modules?", a: "By the design decisions each module hides, especially ones likely to change." },
                { q: "What's the goal for coupling and cohesion?", a: "Loose coupling between parts, high cohesion within each part." },
                { q: "What quick question tests for tight coupling? For low cohesion?", a: "Coupling: 'If I change X, how many other places must change?' Cohesion: 'Does everything in this part change for the same reason?'" },
              ],
              lesson: "Loose between parts, tight within a part.",
            },
            {
              id: "ch-sd-conway", label: "Conway's Law", title: "Conway's Law: systems mirror the teams that build them",
              date: "2026-12-30", project: "ChAIron",
              notes: `**What it says** (Melvin Conway, written 1967, published 1968): an organization designs systems that copy its communication structure.

- Three teams building a compiler get a three-pass compiler. A frontend team, a backend team and a DBA team get a three-layer system with hand-offs between them
- Amazon's "two-pizza teams" each owning a service is Conway's Law used on purpose
- **Inverse Conway maneuver**: shape the teams to match the architecture you want
- Why it matters for microservices: services work when each team owns one end to end. Services without matching teams tend to become a distributed monolith
- For me: one person = one team, which is exactly why a **modular monolith** fits. There's no team border to mirror
- Use it when: deciding whether to split a system (look at the teams first), or diagnosing why borders keep leaking
- Conway's paper "How Do Committees Invent?" was written in 1967 and published in Datamation in 1968. Team Topologies (Matthew Skelton and Manuel Pais, 2019) builds on it: size each team's area to its **cognitive load**

Philosophies behind it:

- **Socio-technical design**: architecture and organization are one system; change one and the other pushes back
- **Design the communication you want**: borders in code need matching borders between people`,
              prompts: [
            { q: "What does Team Topologies add to Conway's Law?", a: "Size each team's responsibilities to its cognitive load, and shape teams to match the architecture you want." },
                { q: "State Conway's Law.", a: "Organizations design systems that mirror their own communication structure." },
                { q: "What is the inverse Conway maneuver?", a: "Organizing teams to match the architecture you want, so the system grows into that shape." },
                { q: "What does Conway's Law suggest for a solo developer?", a: "One team, so a single deployable (a modular monolith) fits; there's no team border to split along." },
              ],
              lesson: "Look at the teams before you split the system.",
            },
            {
              id: "ch-sd-c4", label: "C4 model", title: "The C4 model: architecture at four zoom levels",
              date: "2026-12-30", project: "ChAIron",
              notes: `**What it is** (Simon Brown): draw architecture like a map, at four zoom levels, each for a different reader.

- **1. Context**: the system as one box, with its users and the outside systems it talks to. ChAIron: Josh, the bank files, Ollama. For anyone
- **2. Containers**: the separately running things (not Docker containers specifically): PWA, FastAPI app, SQLite file, Ollama. For developers and ops
- **3. Components**: the main parts inside one container: ingestion, categorization, analytics, chat, db layer. For developers
- **4. Code**: classes and functions. Usually skipped; the code is the diagram
- **Use it when**: explaining a system to someone new, writing the SDD, reviewing a design. Levels 1 and 2 give most of the value
- **Benefits**: a shared vocabulary for diagrams; no more one huge chart that tries to show everything
- Tools: draw.io, Structurizr, Mermaid (has C4 diagrams)
- Pairs with **ADRs** (see Practices → What an ADR is): C4 shows **what** the architecture is; ADRs record **why** it's that way. And with the 4+1 views already in ChAIron's SDD
- C4 adds optional supporting diagrams: **dynamic** (how parts collaborate for one scenario) and **deployment** (what runs where)

Philosophies behind it:

- **Abstractions first, notation second**: agree on what the boxes mean (system, container, component) before choosing shapes and colors
- **Know your audience**: each zoom level is for a different reader
- **Diagrams as code**: text-based diagrams (Mermaid, Structurizr) live in the repo and change with it, so they don't go stale in a drawing tool`,
              prompts: [
            { q: "What does 'abstractions first, notation second' mean in C4?", a: "Agree on what each box represents before worrying about shapes and colors." },
                { q: "Name the four C4 levels and who each is for.", a: "Context (anyone), Containers (developers and ops), Components (developers), Code (usually skipped)." },
                { q: "How do C4 diagrams and ADRs complement each other?", a: "C4 shows what the architecture is; ADRs record why each decision was made." },
              ],
              lesson: "Draw one zoom level per diagram; C4 shows what, ADRs say why.",
            },
          ],
        },
        // ── AI in the system ──────────────────────────────────────────────────
        {
          id: "sd-ai", label: "AI in the system",
          blurb: "Where a model fits in an architecture: what it does, what checks it, and how to decide whether it earns its place.",
          entries: [
            {
              id: "ch-sd-hybrid-ai", label: "Extract, verify, cache", title: "The LLM extracts, the rules verify, the cache remembers",
              date: "2026-12-31", project: "ChAIron", commits: ["3ec1b24"],
              notes: `**What it is**: a hybrid pipeline. A model does the one fuzzy job it's good at; deterministic code checks the output; a cache makes each answer a one-time cost. A candidate design for merchant recognition (SDD §2.3, decided in M2, ADR-0011 if adopted).

\`\`\`
raw description
 ├─ dedup_desc (frozen, no model)          → duplicate check
 ├─ alias lookup (exact)                    → hit: done
 ├─ new text → local LLM, JSON schema:
 │     {merchant, location, processor, reference_ids[], kind, counterparty}
 │     + top candidate existing merchants ("pick one or say new")
 ├─ verify: the name's words appear in the raw text → else review queue
 └─ save alias (cache)                      → the model runs once per new description
\`\`\`

- Each part does what it's good at: frozen key (reproducible), light rules (fast, and the **reduced-mode fallback**), the model (messy, multi-bank text), the text check + review (catch **invented names**), the alias cache (fix once)
- **Multi-bank**: a \`SourceAdapter\` per bank handles the **layout**; one shared approach handles the **description text**
- The duplicate check **never** uses the model (it must be deterministic)

**vs the alternatives**

| | Rules only | LLM only | Hybrid |
| --- | --- | --- | --- |
| New banks, messy text | weak (overfits: 297 keys for ~230 merchants) | good | good |
| Repeatable | yes | no | yes, after caching |
| Invented names | never | possible | caught by the text check |
| Works without a model | yes | no | yes (rules fallback) |
| Cost per row | ~0 | every row | first time only |

- **Use it when**: the input is messy natural text, outputs can be checked against the input, and the same inputs repeat (so caching pays)
- **Costs**: more moving parts; the first import is slow (a guess: 0.5–2 s per description, ~1,600 descriptions ≈ 15–50 min in the background queue); needs an eval to trust
- Same family as ChAIron's other rule: **the LLM never does math**. Models choose and extract; code computes and checks

Principles: deterministic core, model at the edge · verify model output · cache expensive answers (memoization) · graceful degradation.
- Also behind it: **trust but verify**: treat model output like input from an unknown user, checked before it's stored; and the **principle of least power**: use a model only for the part no simpler tool can do`,
              prompts: [
            { q: "Why treat model output like untrusted user input?", a: "It can be wrong or invented, so it must be checked (e.g. the name appears in the raw text) before it's stored." },
                { q: "In 'the LLM extracts, the rules verify, the cache remembers', what does each part guard against?", a: "The LLM handles messy text rules can't; the verify step catches invented names; the cache makes it a one-time cost and keeps answers repeatable." },
                { q: "How is a model's merchant name verified cheaply?", a: "Check that the name's words actually appear in the raw description; if not, send it to review." },
                { q: "Why does the duplicate check never use the model?", a: "It must give the same output forever (frozen); a model isn't deterministic." },
                { q: "When is a hybrid better than LLM-only?", a: "When outputs can be checked against the input and inputs repeat, so caching makes it fast, repeatable and safe without a model." },
              ],
              lesson: "Let the model do the fuzzy part; let code check it and remember it.",
            },
            {
              id: "ch-sd-decide-by-eval", label: "Decide by experiment", title: "Decide by experiment: set the kill criteria before you measure",
              date: "2026-12-31", project: "ChAIron",
              notes: `**What it is**: when a design choice depends on facts nobody has measured (speed, accuracy), run a small, cheap experiment, and write down **in advance** what result would change the decision.

- Example in **ChAIron**: rules-first or LLM-first merchant recognition? The plan: an **LM Studio experiment** on ~100 distinct real descriptions, including the hard cases, fully local
  - Measure: accuracy, **invented names**, consistency, seconds per description
  - **Kill criteria** written first: more than ~2 s per description, or under ~90% correct merchants on the hard cases (or frequent invented names) → **rules-first**, with the LLM only for leftovers
  - The outcome becomes **ADR-0011**
- Also called a **spike** (agile: a time-boxed experiment to answer a question) or a **fitness function** (evolutionary architecture: an automated check that a design still meets a goal)
- **Use it when**: the options are close, the deciding fact is measurable, and being wrong is expensive
- **vs deciding on opinion**: faster today, but you argue from guesses; **vs building it fully**: you'd learn the same thing at ten times the cost
- **Benefits**: the decision is backed by evidence; criteria written first stop you from moving the goalposts after seeing the result (pre-registration)
- **Costs**: time; a small sample can mislead (100 descriptions is a sanity check, not a verdict); the experiment must match real conditions (the same model, the same hardware)

Principles: measure, don't guess · pre-register the success criteria · time-box it.
- Also behind it: **one-way vs two-way doors** (Jeff Bezos): spend the experiment on decisions that are expensive to reverse; and **fitness functions** (Building Evolutionary Architectures, Neal Ford, Rebecca Parsons and Patrick Kua, 2017): once chosen, keep an automated check that the design still meets its goal`,
              prompts: [
            { q: "What is an architectural fitness function?", a: "An automated check that a design still meets a goal (speed, accuracy), run over time as the system changes." },
                { q: "What are kill criteria, and why write them before the experiment?", a: "The results that would change the decision (e.g. > 2 s per description, < 90% correct). Written first so you can't move the goalposts after seeing the numbers." },
                { q: "What would make ChAIron go rules-first instead of LLM-first?", a: "More than ~2 s per description, under ~90% correct merchants on hard cases, or frequent invented names." },
                { q: "What's a spike?", a: "A time-boxed experiment that answers one design question before committing to an approach." },
              ],
              lesson: "Write down what would change your mind before you look.",
            },
          ],
        },
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // THE CHAIRON JOURNEY — its own Journey tab. Same fields as JOURNAL.journey.
  // ═══════════════════════════════════════════════════════════════════════
  journey: [
    // ── Planning (pre-M0), Dec 27 ──────────────────────────────────────────
    {
      id: "cj-name", label: "Name & theme", after: [], kind: "stop", date: "2026-12-27", title: "Planning: naming the app and its theme",
      built: "Named the app ChAIron (Charon + AI), turned the Underworld into a theme with meaning (realms = spending tiers), and added a plain mode.",
      lesson: "A name should connect to the product, not just to a fandom.",
      entries: ["ch-naming-theme"],
    },
    {
      id: "cj-plan-review", label: "Review the plan", after: ["cj-name"], kind: "stop", date: "2026-12-27", title: "Planning: reviewing the project plan",
      built: "Read the original handoff plan and turned it into decisions: web app + PWA, SQLite, FastAPI serving Vite, reduced mode, tool calls instead of model-written UI. Found the dedup bug for identical purchases.",
      lesson: "Turn a plan into named decisions, and test its ideas against real cases.",
      entries: ["ch-arch-decisions", "ch-a2ui", "ch-reduced-mode", "ch-dedup-occurrence", "ch-llm-confidence"],
    },
    {
      id: "cj-llm-research", label: "Local LLM research", after: ["cj-plan-review"], kind: "stop", date: "2026-12-27", title: "Planning: local LLM research",
      built: "A research agent studied local models: Ollama as the runtime, Qwen3.5 by hardware tier, safety settings, and a time estimate for the first import.",
      lesson: "Most accuracy comes from cleaning merchant names, not from the model.",
      entries: ["ch-ollama-runtime", "ch-ollama-safety", "ch-llm-sizes", "ch-llm-structured", "ch-llm-no-math"],
    },
    {
      id: "cj-competitors", label: "Similar apps", after: ["cj-plan-review"], kind: "stop", date: "2026-12-27", title: "Planning: similar apps and sAIve",
      built: "A research agent mapped similar apps. Local AI chat isn't unique; the subscription audit, verifiable A2UI numbers and hardware-aware setup are.",
      lesson: "Ideas only: no code copied from GPL projects or anyone else.",
      entries: ["ch-competitors"],
    },
    {
      id: "cj-docs", label: "Planning docs", after: ["cj-llm-research", "cj-competitors"], kind: "stop", date: "2026-12-27", title: "Planning: writing the planning docs",
      built: "Wrote the architecture views, tech-stack guide, SRS, SDD, 9 ADRs, ideas backlog, ROADMAP and HANDOFF. Created the private repo with milestones M0–M5 and issues #1–11, and a .gitignore that blocks bank files.",
      lesson: "SRS says what, SDD says how, ADRs say why.",
      entries: ["ch-srs-sdd", "ch-adr", "ch-gitignore-bank"], commits: ["db34be9", "1ca753e"],
    },
    {
      id: "cj-qfx", label: "What QFX is", after: ["cj-docs"], kind: "stop", date: "2026-12-27", title: "Planning: what QFX is",
      built: "Learned the bank file formats and the FITID, and why it can't be trusted on its own yet.",
      lesson: "A spec's 'should be stable' isn't proof.",
      entries: ["ch-qfx", "ch-fitid-trust"],
    },
    {
      id: "cj-chase", label: "Chase export limits", after: ["cj-qfx"], kind: "stop", date: "2026-12-27", title: "Planning: Chase export formats and limits",
      built: "A research agent studied Chase's downloads: 2 years of CSV/QFX, a possible 1,000-row cap. Applied it to the design: a content dedup key, FITID as a signal, and import checks for missing rows.",
      lesson: "24 months of CSV means no PDF parser for v1.",
      entries: ["ch-chase-limits", "ch-chase-csv", "ch-dedup-content-key", "ch-import-checks"], commits: ["501981e", "972e0bc"],
    },
    {
      id: "cj-git-flow", label: "Git flow & scaffold", after: ["cj-docs"], kind: "stop", date: "2026-12-27", title: "Planning: git workflow and the scaffold",
      built: "Chose the branch model (<type>/m<N>-name → develop → main), scaffolded the monorepo (issue #1, PR #12, structure only) and added a revision table to the SDD.",
      lesson: "'Closes #N' only fires on the default branch.",
      entries: ["ch-git-branching", "ch-closes-keyword"], commits: ["783895e", "972e0bc"],
    },

    // ── M0 Foundation, Dec 27–29 ───────────────────────────────────────────
    {
      id: "cj-first-prs", label: "First PRs merged", after: ["cj-chase", "cj-git-flow"], kind: "stop", date: "2026-12-27", title: "M0: merging the first PRs and git basics",
      built: "Merged PR #12 (scaffold) and PR #13 (Chase findings) into develop, in dependency order, and closed issue #1 by hand. Wrote down git basics.",
      lesson: "Merge in dependency order; read git status before every commit.",
      entries: ["ch-merge-order", "ch-merge-strategies", "ch-mergeable-unknown", "ch-git-what", "ch-git-three-places", "ch-git-commands", "ch-git-process"], commits: ["6f2f0c7", "78f96a4"],
    },
    {
      id: "cj-uv", label: "Backend deps (uv)", after: ["cj-first-prs"], kind: "stop", date: "2026-12-28", title: "M0: backend dependencies and uv (issue #2, step 1)",
      built: "Added FastAPI, uvicorn[standard], pydantic-settings, httpx and pytest with uv init --bare and uv add. Learned httpx vs requests and why the editor showed red lines.",
      lesson: "Scripts can block; servers shouldn't.",
      entries: ["ch-uv-backend-deps", "ch-uv-extras", "ch-httpx-vs-requests", "ch-httpx-when", "ch-build-system"], commits: ["633939c", "c6d838c"],
    },
    {
      id: "cj-requests", label: "requests by habit", after: ["cj-uv"], kind: "misstep", date: "2026-12-28", title: "M0: requests carried over from Hexmoire",
      built: "Found requests in pyproject.toml next to httpx, carried over by habit. Traced it with uv tree --invert and removed it with uv remove.",
      lesson: "Check where a dependency came from before keeping it.",
      entries: ["ch-uv-remove-requests"], commits: ["633939c"],
    },
    {
      id: "cj-health", label: "/api/health + Pyright", after: ["cj-requests"], kind: "stop", date: "2026-12-28", title: "M0: health endpoint merged, Pyright config, httpx2 warning (issue #2)",
      built: "Built /api/health with Claude Code (200 with reduced_mode while Ollama is off, 7 tests), added pyrightconfig.json (10 import errors → 0), merged PRs #14 and #15, and cleaned up the merged branches. Decided to leave the httpx2 warning.",
      lesson: "Fake errors hide real ones; a missing model is a mode, not an error.",
      entries: ["ch-fastapi-stack", "ch-health-endpoint", "ch-pyright-fix", "ch-uvx", "ch-httpx2", "ch-llm-libs", "ch-verify-claims", "ch-gh-cli", "ch-branch-cleanup", "ch-zsh-split"],
      commits: ["30c8746", "b34b93c", "d6ebdba", "e1055c3", "20732b2", "2034676", "981e74a"],
    },
    {
      id: "cj-db-plan", label: "Plan the database", after: ["cj-health"], kind: "stop", date: "2026-12-28", title: "M0: planning issue #3 (SQLite + SQLAlchemy + Alembic)",
      built: "Wrote the database layers plan (layers, two connections, migrations, 8 steps). My guess was close; the correction was that sqlite3 is the driver and SQLAlchemy sits on top. Chose Option A: models in Python, migration autogenerated. Added SQLAlchemy and Alembic.",
      lesson: "A toolkit runs on a driver; define the schema once.",
      entries: ["ch-driver-vs-toolkit", "ch-orm-cost", "ch-driver-or-toolkit", "ch-alembic-models", "ch-ph-layers", "ch-ph-db-patterns", "ch-ph-optimization", "ch-ph-simplicity", "ch-ph-schema-code", "ch-ph-safety"],
      commits: ["83905e2", "3309cdb", "8bacf80"],
    },
    {
      id: "cj-learn", label: "How I learn", after: ["cj-db-plan"], kind: "stop", date: "2026-12-28", title: "M0: is this a good way to learn?",
      built: "Asked for the philosophy behind every answer, and whether my way of learning works. Good questions, but Claude Code does most of the doing. Decided on a mix, chosen per step.",
      lesson: "Clear to read is not the same as able to do.",
      entries: ["ch-learn-working", "ch-learn-gap", "ch-learn-close"], commits: ["83905e2"],
    },
    {
      id: "cj-er", label: "ER, CSV shapes, PRAGMA", after: ["cj-db-plan"], kind: "stop", date: "2026-12-29", title: "M0: ER diagram, CSV shapes, table order, PRAGMA (issue #3)",
      built: "Added an ER diagram of all 15 tables, table purposes and CSV shapes to the architecture views. Learned how the CSV shapes the tables, creation order, PRAGMA, rules and merchant cleaning, and added parent_merchant_id (ADR 0010) for company totals.",
      lesson: "Validate a model by writing its queries: 'total at Amazon' found a missing column.",
      entries: ["ch-er-reverse", "ch-csv-shapes-tables", "ch-table-order", "ch-pragma-what", "ch-pragma-fk", "ch-rules-tier1", "ch-merchant-cleaning", "ch-merchant-parent", "ch-same-company", "ch-enrich-cascade", "ch-plaid", "ch-data-model-steps"],
      commits: ["e8d19d5"],
      loop: { to: "cj-chase", label: "CSV shape → tables" },
    },
    {
      id: "cj-config-layout", label: "Config & layouts", after: ["cj-db-plan"], kind: "stop", date: "2026-12-29", title: "M0: config styles and folder layouts (ChAIron vs Hexmoire)",
      built: "Compared ChAIron's Settings class and flat app/ layout with Hexmoire's module constants and src/ layout. Scaffolded db_path, the DATA_DIR resolver and db.py with TODOs.",
      lesson: "Flat for apps you run, src for packages you ship.",
      entries: ["ch-settings-class", "ch-flat-vs-src"], commits: ["b7ce3ac"],
    },
    {
      id: "cj-resolver", label: "resolve_data_dir", after: ["cj-config-layout"], kind: "stop", date: "2026-12-29", title: "M0: resolve_data_dir, where the database lives, Hexmoire check",
      built: "Learned why a configurable, relative DATA_DIR needs a resolver, and why Hexmoire doesn't. Found a path bug in Hexmoire's fetch.py (not fixed).",
      lesson: "Configurable is what creates the relative-path problem.",
      entries: ["ch-resolve-data-dir", "ch-where-data-lives", "ch-hexmoire-fetch-bug"],
    },
    {
      id: "cj-hosting", label: "Hosting & banks", after: ["cj-resolver"], kind: "stop", date: "2026-12-29", title: "M0: hosting, phone access, AWS, how banks store data",
      built: "Worked out what cloud hosting would change (barely anything for my own copy; the data model for many users), how the phone and model fit over Tailscale, AWS self-hosting, and how banks store data.",
      lesson: "The real cost of going multi-user is in the data model.",
      entries: ["ch-phone-thin-client", "ch-remote-model", "ch-cloud-ab", "ch-aws-selfhost", "ch-bank-storage", "ch-tenancy"],
    },
    {
      id: "cj-roadmap", label: "Roadmap + agents", after: ["cj-er"], kind: "stop", date: "2026-12-29", title: "M0: roadmap as home base, agents for #5 and #7",
      built: "Made ROADMAP.md the home base. Two agents worked in parallel: synthetic CSV fixtures with an answer key (#7), and the frontend shell in a git worktree (#5). Both committed, not pushed.",
      lesson: "When lost, one file should say where you are.",
      entries: ["ch-roadmap-home", "ch-agents-parallel", "ch-synthetic-fixtures", "ch-frontend-shell", "ch-worktree"],
      commits: ["e8d19d5", "da49258", "2435236"],
    },
    {
      id: "cj-decorators", label: "Decorators", after: ["cj-resolver"], kind: "stop", date: "2026-12-29", title: "M0: Python decorators (@field_validator, @classmethod)",
      built: "Learned what a decorator is, why they stack bottom-up, and that @field_validator is a registration decorator.",
      lesson: "Many decorators don't change anything: they register a function for later.",
      entries: ["ch-decorators", "ch-decorator-kinds"],
    },
    {
      id: "cj-data-root", label: "Why data/ at root", after: ["cj-decorators"], kind: "revisit", date: "2026-12-29", title: "M0: resolve_data_dir walkthrough, why data/ sits at the root",
      built: "Came back to resolve_data_dir for a step-by-step walkthrough, and to why data/ lives at the repo root and Hexmoire's doesn't.",
      lesson: "Code is disposable, data is precious: keep them apart.",
      entries: ["ch-data-dir-root"],
      loop: { to: "cj-resolver", label: "walked through it again" },
    },
    {
      id: "cj-pragma2", label: "PRAGMA refresher", after: ["cj-data-root"], kind: "revisit", date: "2026-12-29", title: "M0: PRAGMA refresher and what a finished db.py looks like",
      built: "Came back to PRAGMA: query_only and busy_timeout, which settings reset per connection, and the two ways to hook the connect listener.",
      lesson: "Automate what must never be forgotten.",
      entries: ["ch-pragma-wal", "ch-pragma-ro", "ch-pragma-listener"],
      loop: { to: "cj-er", label: "refresher" },
    },
    {
      id: "cj-db-done", label: "config.py + db.py", after: ["cj-pragma2"], kind: "misstep", date: "2026-12-29", title: "M0: config.py and db.py finished, when to test",
      built: "config.py and db.py are done and checked by script (read-only writes refused, Pyright clean), but Claude Code wrote them instead of me. Decided to test them now rather than at step 7. Not committed.",
      lesson: "Test a piece as soon as it stands alone, and keep the decision about who types.",
      entries: ["ch-db-py-engines", "ch-pydantic-defaults", "ch-test-when", "ch-claude-wrote-it"],
    },
    {
      id: "cj-cqrs", label: "CQRS & OLTP/OLAP", after: ["cj-pragma2"], kind: "stop", date: "2026-12-29", title: "M0: CQRS, data-model styles, OLTP vs OLAP (my own notes)",
      built: "Notes in my own words (journal_2.md) on why db.py has a rw session and a ro connection: CQRS in the code, OLTP vs OLAP in the database. Notes only; the rw/ro split is part of issue #3.",
      lesson: "Design each side for its own job.",
      entries: ["ch-cqrs", "ch-model-styles", "ch-oltp-olap"],
    },
    // ── M0, Dec 30 ─────────────────────────────────────────────────────────
    {
      id: "cj-test-plan", label: "Testing plan", after: ["cj-db-done"], kind: "stop", date: "2026-12-30", title: "M0: testing plan for config.py and db.py, monkeypatch, reading pytest output (issue #3)",
      built: "Planned the tests step by step: everything in tmp_path, no .env leaking in, caches cleared, raw SQL, each lock alone. Learned monkeypatch and how to read pytest's output. test_config.py and test_db.py were written and committed later the same day (f07db9e), with config.py and db.py (2e9e7a5).",
      lesson: "Green isn't proof: check the count, and watch each test fail once.",
      entries: ["ch-test-kinds", "ch-monkeypatch", "ch-pytest-passed", "ch-db-test-checklist"],
    },
    {
      id: "cj-trust", label: "Trusting agent code", after: ["cj-test-plan"], kind: "stop", date: "2026-12-30", title: "M0: testing principles and how to trust agent-written code",
      built: "Unit vs integration, the pyramid, FIRST, and an interview question: can tests alone make agent-written code trustworthy? Half right; layer the defenses. Concept only.",
      lesson: "Tests prove the cases you thought of; layer defenses for the ones you didn't.",
      entries: ["ch-test-principles", "ch-trust-agent-code"],
    },
    {
      id: "cj-generator", label: "Generator vs Iterator", after: ["cj-test-plan"], kind: "stop", date: "2026-12-30", title: "M0: Generator vs Iterator, and why each lock gets its own test",
      built: "Pyright rejected gen.close() on an Iterator; the fix was the more precise Generator type. Removing one read-only lock left the 'writes refused' test green; only the per-lock tests failed, proving why each lock gets its own test.",
      lesson: "A test that covers two locks can't tell you one is missing.",
      entries: ["ch-generator-iterator", "ch-test-when"],
    },
    {
      id: "cj-models", label: "models.py, code-first", after: ["cj-generator", "cj-trust"], kind: "stop", date: "2026-12-30", title: "M0: what models.py does, code-first vs SQL-first, SQLite vs Postgres (issue #3)",
      built: "Before writing the 15 models: models.py only describes tables, Alembic builds them; ChAIron is code-first, Hexmoire SQL-first, and ownership decides which. Design still comes first. Concept only.",
      lesson: "Design (what) and implementation approach (how) are separate decisions.",
      entries: ["ch-models-code-first", "ch-alembic-models"],
    },
    {
      id: "cj-arch-vocab", label: "Architecture vocabulary", after: ["cj-models", "cj-cqrs"], kind: "stop", date: "2026-12-30", title: "M0: architecture vocabulary map (System design)",
      built: "Asked what comes besides monolith, modular and microservices. Got an eight-group map (Section 15), now the System design cluster: styles, code structure, communication, data, deployment, resilience, scaling, boundaries. Concept only.",
      lesson: "Each architecture word answers one of eight questions; know which question first.",
      entries: ["ch-sd-map", "ch-sd-monolith", "ch-sd-client-local", "ch-sd-hexagonal", "ch-sd-sync-async", "ch-sd-idempotency", "ch-sd-degrade"],
    },
    {
      id: "cj-alembic", label: "Models, Alembic, health", after: ["cj-models"], kind: "stop", date: "2026-12-30", title: "M0: the 15 models, Alembic and env.py, a real /api/health (issue #3, PR #17)",
      built: "Claude wrote the 15 models from SDD §4.1; I set up Alembic (after running init in the wrong folder), pointed env.py at the app's settings, models and engine, and got the first migration 6a2e22155cc4. /api/health now checks the real database. 46 tests passing; the fixtures commit moved to its own branch with cherry-pick and --force-with-lease. PRs #17, #18, #19 merged.",
      lesson: "The app defines healthy; Alembic only knows the project through env.py.",
      entries: ["ch-alembic-setup", "ch-alembic-envpy", "ch-alembic-gotchas", "ch-health-vs-compose", "ch-sqlite-vs-pg", "ch-git-move-commit"],
      commits: ["6bcba8b", "7dba6b3", "5a7d039", "8490f0b"],
    },
    {
      id: "cj-drivers", label: "Drivers vs ORMs", after: ["cj-alembic"], kind: "misstep", date: "2026-12-31", title: "M0: drivers vs ORMs, and what Hexmoire really uses",
      built: "Thought Hexmoire used asyncpg, and Claude agreed until it checked the repo: it's psycopg 3 with raw SQL. Mapped every layer (driver required, Core and ORM optional) and the drivers and ORMs per database (SDD §4.8).",
      lesson: "Check the repo before agreeing, even when the AI agrees with you.",
      entries: ["ch-drivers-each", "ch-orm-catalogue"],
      commits: ["2af478d"],
    },
    {
      id: "cj-seed", label: "Seed categories (#4)", after: ["cj-alembic"], kind: "stop", date: "2026-12-31", title: "M0: seeding the default categories with a data migration (issue #4, PR #20)",
      built: "A hand-written data migration (c0dcf0c60680) seeds 60 categories from a frozen, typed-out taxonomy: parents first, children deleted first on downgrade. 13 tests written from SDD §3, 59 passing. Found the NULL gap in UNIQUE(parent_id, name).",
      lesson: "Migrations are frozen in time; test them against the spec, not against themselves.",
      entries: ["ch-migration-what", "ch-schema-vs-data-mig", "ch-seed-migration"],
      commits: ["80976e3"],
    },
    {
      id: "cj-worktrees", label: "Git worktrees", after: ["cj-drivers"], kind: "revisit", date: "2026-12-31", title: "M0: git worktrees, properly this time",
      built: "Came back to worktrees (first used for #5 on Dec 29): one .git, many folders, one branch per worktree. Moved the journal into its own worktree, chairon-journal/ on docs/journal, after editing it in the wrong folder.",
      lesson: "Know which folder you're in; the folder decides the branch.",
      entries: ["ch-worktree", "ch-worktree-layout", "ch-worktree-commands", "ch-worktree-vs", "ch-worktree-gotchas", "ch-worktree-agents"],
      loop: { to: "cj-roadmap", label: "first worktree (#5)" },
    },
    {
      id: "cj-agents", label: "Agents (my notes)", after: ["cj-worktrees"], kind: "stop", date: "2026-12-31", title: "M0: agent harness, tools, skills, subagents, context (my own notes)",
      built: "Wrote down what I know about skills and subagents, and the questions I can't answer yet: why a harness, how agents talk to each other, what fills the context.",
      lesson: "Context is the scarce resource: load lazily, delegate, summarize.",
      entries: ["ch-agent-parts", "ch-worktree-agents"],
    },
    {
      id: "cj-spec", label: "Spec decisions (#7)", after: ["cj-seed", "cj-roadmap"], kind: "stop", date: "2026-12-31", title: "M0: deciding the 10 spec questions the synthetic fixtures raised (issue #7, SDD v0.4)",
      built: "9 of 10 decided: running balance (strict in a file, lenient across), a subscription = merchant + cadence, refunds net their category, card payments are transfers, anomalies need >20% and $50, a malformed row blocks the file. Added three chat tools for gaps the user questions exposed. normalize_desc still pending.",
      lesson: "Write the questions before the code: the gaps show up on paper.",
      entries: ["ch-fixtures-exam", "ch-running-balance", "ch-subscription-identity", "ch-refunds-transfers", "ch-anomaly-rule", "ch-malformed-rows", "ch-normalize-desc"],
      commits: ["36539fa"],
    },
    {
      id: "cj-real-data", label: "Real data vs the regex", after: ["cj-spec"], kind: "misstep", date: "2026-12-31", title: "M0: the merchant regex meets my real export (question 4)",
      built: "The research prototype gave 56 keys for 55 merchants on the fake data, and 297 keys for ~230 merchants on my real anonymized Chase files (checked locally, never committed). Found glued authorization codes, monthly receipt IDs, ~22-character cuts, two Zelle formats, and token_set_ratio scoring amazon = amazon music. Almost every error was a split, not a merge.",
      lesson: "Fake data tests the code; real data tests the rules.",
      entries: ["ch-real-data-patterns", "ch-fuzzy-scorers", "ch-fake-vs-real-data", "ch-sd-fail-visible", "ch-sd-hybrid-ai", "ch-sd-decide-by-eval"],
    },
    {
      id: "cj-eval", label: "Eval data splits", after: ["cj-spec"], kind: "stop", date: "2026-12-31", title: "M0: a data science refresher, train / validation / test (SDD §9.2, a suggestion)",
      built: "Asked how to split a labelled dataset and how to confirm results. Three splits (score the test once), grouped by merchant and split by time to avoid leakage, frozen splits, baselines, macro-F1, coverage vs accuracy, confidence intervals. Written into SDD §9.2 as a suggestion for the M2 eval script.",
      lesson: "Grade on what you didn't tune on, and only once.",
      entries: ["ch-eval-splits", "ch-eval-leakage", "ch-eval-metrics"],
      commits: ["c5da9bd"],
    },
    {
      id: "cj-v05", label: "Decide for ingestion (v0.5)", after: ["cj-real-data"], kind: "stop", date: "2026-12-31", title: "M0: question 4 closed for ingestion, all 10 decisions re-checked on real data (SDD v0.5, v0.5.1; PR #23)",
      built: "Asked \"isn't this ingestion?\": the duplicate check is M1, merchant recognition is M2. So question 4 closed with a minimal, frozen dedup_desc (the 32-character cut caused 23 false collisions) and the LLM question moved to M2. No decision reversed on real data; new rules: Type column first, transfers paired by TRANSACTION#, pending rows, incoming Zelle reviewed once per person, refunds by sign. QFX moved to post-v1. #7 closes with PR #23; the fixture updates moved to #22.",
      lesson: "If a clean border separates two decisions, make only the one that's due.",
      entries: ["ch-normalize-desc", "ch-sd-versioned-keys", "ch-last-responsible", "ch-type-first", "ch-pending-rows", "ch-incoming-p2p", "ch-csv-only-v1", "ch-chase-limits", "ch-q-kpi"],
      commits: ["3ec1b24", "4fb8328", "7c31d4a"],
    },
    {
      id: "cj-license", label: "License: AGPL", after: ["cj-spec"], kind: "stop", date: "2026-12-31", title: "M0: license chosen, AGPL-3.0-or-later (issue #9, PR #21)",
      built: "Closed SRS OI-4: AGPL-3.0-or-later, so modified versions stay open even when run as a hosted service. LICENSE, a README section and the SPDX id in pyproject.toml and package.json, in one commit on chore/m0-license.",
      lesson: "For a self-hosted app, the network clause is what keeps it open.",
      entries: ["ch-q-license"],
      commits: ["b3b9d88"],
    },
    {
      id: "cj-research", label: "⭐ Ingestion research", after: ["cj-v05", "cj-eval"], kind: "stop", date: "2026-12-31", title: "M0: ⭐ the ingestion and enrichment research, and what \"Plaid switched to neural models\" means",
      built: "Read the research report against our design. The architecture is standard (Actual, Firefly III, hledger, beancount); only Tier 0's regex merchant key is weak. Seven findings: bank profiles + one engine, keep raw rows, pending → posted as its own step, candidate-based merchant recognition, optional brand lists, and an eval on my own labels. Started journal_m1.md for M1 notes.",
      lesson: "The recipe was fine; fix the one ingredient measured by hand.",
      entries: ["ch-research-findings", "ch-merchant-candidates", "ch-plaid-neural", "ch-eval-ingest"],
      commits: ["8e8381a"],
    },
    {
      id: "cj-v06", label: "SDD v0.6: profiles", after: ["cj-research"], kind: "stop", date: "2026-12-31", title: "M0: SDD v0.6–0.6.2 adopts the research: bank profiles, raw rows, pending reconciliation, mark now pair later (PR #24)",
      built: "CSV ingestion became one generic engine + a TOML profile per bank layout, found by header fingerprint, with named hooks and a mapping form for unknown layouts. Raw cells kept; pending → posted replaces, asks or expires; transfers marked at import and paired when the other account arrives (154/154 by TRANSACTION#). The M1 file map and its diagram went into §2.2; the eval plan became §9.3.",
      lesson: "Adding a bank should mean filling a form, not writing code.",
      entries: ["ch-m1-file-map", "ch-sd-declarative", "ch-raw-rows", "ch-pending-reconcile", "ch-transfers-mark-pair", "ch-sd-llm-where"],
      commits: ["48545a5"],
    },
    {
      id: "cj-fixtures", label: "Fixtures rebuilt (#22)", after: ["cj-v06"], kind: "stop", date: "2026-12-31", title: "M0: fixtures rebuilt for the v0.5 rules, and the decisions that forced (#22, PR #25, SDD v0.6.3)",
      built: "Regenerated the answer key under the new rules and added edge fixtures 35–42 for the real-data patterns, with made-up names. Five more rules written down first: variable bills vs price creep, $0-baseline anomalies, 'ended' = 7 days past the expected date, fee reversals net inside Fees, merchant totals before reimbursements.",
      lesson: "The answer key is the spec written as numbers.",
      entries: ["ch-fixture-rebuild", "ch-fixtures-exam"],
      commits: ["85c2668"],
    },
    {
      id: "cj-step2", label: "Ingestion step by step", after: ["cj-v06"], kind: "stop", date: "2026-12-31", title: "M1: the ingestion pipeline step by step: profiles, RawTxn, hooks, enrichment",
      built: "Followed one made-up row through the M1 design and asked what each piece is called: data-driven configuration (mechanism vs policy), dependency injection for the profile, RawTxn as a canonical data model, hooks, and why enrichment isn't ingestion.",
      lesson: "Facts in M1, interpretations later.",
      entries: ["ch-ingest-walkthrough", "ch-sd-declarative", "ch-sd-di", "ch-sd-canonical", "ch-sd-hooks", "ch-enrich-vs-ingest"],
      commits: ["9be2ba4"],
    },
    {
      id: "cj-money", label: "money.py (#26)", after: ["cj-step2"], kind: "stop", date: "2026-12-31", title: "M1: money.py, text ⇄ integer cents, and how SQLite stores numbers (PR #26, SDD v0.6.1)",
      built: "The first M1 code: to_cents, to_cents_or_none and format_cents, strict parsing that refuses fractions of a cent, type guards so nothing converts twice, and table tests. Checked SQLite's docs: REAL is approximate, NUMERIC isn't a decimal, so INTEGER cents.",
      lesson: "Convert once at the door, once at the exit; integers in between.",
      entries: ["ch-money-py", "ch-float-cents", "ch-cents-unit", "ch-sqlite-numbers"],
      commits: ["b4a9707"],
    },
    {
      id: "cj-m0-wrapup", label: "M0 wrap-up", after: ["cj-money", "cj-fixtures"], kind: "revisit", date: "2027-01-01", title: "M0: wrap-up: Docker moved to M5, research notes committed, where notes go (PR #28)",
      built: "Moved Docker (#6) to M5: low value while developing with uv run and npm run dev, so M0's exit is now 'runs locally'. Committed research_notes/ after a leak check against the real CSVs. Decided where notes go: concepts and questions in journal.md, design facts in the SDD. M0 has only CI (#8) left.",
      lesson: "Move work to the milestone where it pays off.",
      entries: ["ch-last-responsible"],
      commits: ["e72f219"],
    },
    {
      id: "cj-v07", label: "SDD v0.7: responsibilities", after: ["cj-step2", "cj-m0-wrapup"], kind: "stop", date: "2027-01-01", title: "M1: SDD v0.7: each M1 file's purpose, functions and must-nots (PR #29)",
      built: "Wrote what every M1 file is for and what it must never do, with five ground rules. A first draft gave full signatures; cut back to responsibilities, leaving fields to the builder. Step 2 (schemas.py) is described by purpose, with four mentor questions to answer before coding.",
      lesson: "Say what each file must never do; leave the fields to the builder.",
      entries: ["ch-m1-responsibilities", "ch-pydantic-fail-fast", "ch-q-step2-settle"],
      commits: ["f2b6c60"],
    },
    {
      id: "cj-theme", label: "Obol & Ink + Charon", after: ["cj-m0-wrapup"], kind: "stop", date: "2027-01-01", title: "Side quest: the Obol & Ink theme, the underworld scene and Charon v1–v5 (PR #30)",
      built: "Theme tokens, Fraunces + Inter, a fog-and-ferry background scene, a Chi-of-oars logo, and the Charon mascot in five frozen versions: from a flat skull with an obol eye to a petasos, a monocle and a cracked emerald eye.",
      lesson: "Version visual work like code.",
      entries: ["ch-obol-ink", "ch-frontend-shell"],
      commits: ["9e4b523"],
    },
    {
      id: "cj-worktrees2", label: "Worktrees, in sync", after: ["cj-m0-wrapup"], kind: "revisit", date: "2027-01-01", title: "M0: how worktrees stay in sync, their life cycle, and where to keep them",
      built: "Came back to worktrees after the Dec 31 mix-up: one archive, many desks, so commits are shared instantly and only uncommitted work is private. Drew the life cycle, and weighed moving the journal desk into chairon/.worktrees/ (not done yet: every tool would need to exclude it).",
      lesson: "One archive, so nothing to sync; uncommitted work stays at its desk.",
      entries: ["ch-worktree-sync", "ch-worktree-lifecycle", "ch-worktree-location", "ch-q-worktree-move"],
      loop: { to: "cj-worktrees", label: "came back" },
    },
    {
      id: "cj-squash", label: "Squash & save files", after: ["cj-worktrees2"], kind: "misstep", date: "2027-01-01", title: "M0: squash merging, committing often, and commits as save files",
      built: "Thought I should avoid squash and commit only when a feature is done. Corrected: commit often (save points), 'done' means opening the PR, and squash is fine for short-lived branches but not for docs/journal, because git checks commit hashes, not content.",
      lesson: "Same content isn't the same commit.",
      entries: ["ch-squash-identity", "ch-commit-often", "ch-commit-save-files", "ch-merge-strategies"],
    },
    {
      id: "cj-v08", label: "SDD v0.8: editorial", after: ["cj-v07"], kind: "stop", date: "2027-01-01", title: "M1: SDD v0.8: an editorial pass and a summary of all nine research notes (PR #33)",
      built: "No design change: §2.2 split into subsections with a reading guide, step 2 got an ELI5 (the factory line and its boxes), a data-flow sketch, RawTxn vs Transaction and its dependency direction. A new §11 summarizes each research note and how much of it is adopted.",
      lesson: "Tidy the map before the next leg.",
      entries: ["ch-schemas-py"],
      commits: ["07bf455"],
    },
    {
      id: "cj-steps23", label: "Steps 2–3 built", after: ["cj-v08"], kind: "stop", date: "2027-01-01", title: "M1: steps 2–3 built: schemas, migration, bank profiles, CSV engine (PR #35)",
      built: "Claude Code wrote schemas.py (RawTxn, ParsedFile, ImportPreview, Problem, PreviewWarning), the migration for raw cells, row kind and pending status, the Chase checking profile (and a card profile that says 'not supported yet'), header fingerprinting, the hook registry and the CSV engine. Mentoring was paused at my request. 248 tests pass (121 new), checked row by row against the fixture answer key; SDD v0.8.1 records the decisions.",
      lesson: "A test suite and an answer key let you accept code you didn't write line by line.",
      entries: ["ch-schemas-py", "ch-pydantic-howto", "ch-q-step2-settle"],
      commits: ["83478cd"],
    },
    {
      id: "cj-validate", label: "Step 4: validate.py", after: ["cj-steps23"], kind: "stop", date: "2027-01-01", title: "M1: step 4 built: balance continuity, hand-off and coverage checks (PR #40)",
      built: "validate.py checks the running balance within a file, against the end-of-day balance of earlier imports, and for gaps between batches. Pending rows are skipped, a day with a break is re-checked as a whole, and gaps are reported only at the new batch's own edges (a test caught the first version re-reporting old gaps). 0 false breaks on every fixture.",
      lesson: "A warning must be worth reading.",
      entries: ["ch-validate-py"],
      commits: ["c477e49"],
    },
    {
      id: "cj-dedup", label: "Step 5: dedup.py", after: ["cj-validate"], kind: "stop", date: "2027-01-01", title: "M1: step 5 built: dedup with the frozen content key (PR #41)",
      built: "dedup.py: dedup_v1 (NFKC, collapse whitespace, trim, uppercase, nothing else), key = sha256(date|cents|desc|n), golden tests on ten tricky inputs, the database's UNIQUE guard tested, and the 'overlap with 0 duplicates' warning. Re-imports and overlapping files give exactly the answer key's counts.",
      lesson: "Freeze the key, and pin it with golden tests.",
      entries: ["ch-sd-versioned-keys", "ch-ingestion-file-by-file"],
      commits: ["5a798bb"],
    },
    {
      id: "cj-pending", label: "Step 6: match pending", after: ["cj-dedup"], kind: "stop", date: "2027-01-02", title: "M1: step 6 first built: pending → posted matching, card tolerance, the file's clock",
      built: "The first pending.py matched each pending row to a posted one: candidates from this file's new rows, card tolerance (≤ +25 % and ≤ +$20, review only), a posted row wanted twice → review, and a 10-day expiry counted to the file's newest date, plus a 'keep' action. Tested and committed locally, never merged.",
      lesson: "Count time from the evidence, not the wall clock.",
      entries: ["ch-pending-posted"],
    },
    {
      id: "cj-pending-skip", label: "Skip pending instead", after: ["cj-pending"], kind: "misstep", date: "2027-01-02", title: "M1: research, then step 6 redesigned: skip pending rows and note them (SDD v0.9, PR #48)",
      built: "Four research agents found a gap in every matching threshold, and Chase's CSV has no linking ID. So pending rows are now skipped at import and kept as notes (pending_notes); the posted version arrives in a later download. pending.py shrank to split_pending; a migration dropped the matching columns. Also: CLAUDE.md now puts every doc change on docs/journal.",
      lesson: "The best matcher is the one you don't need.",
      entries: ["ch-pending-skip", "ch-docs-branch-rule"],
      commits: ["9e58450", "07cc25d", "0a44b6e"],
    },
    {
      id: "cj-improve", label: "Bugs past the tests", after: ["cj-pending-skip"], kind: "misstep", date: "2027-01-02", title: "M1: improvement research, the migration that deleted rows, and ⭐ Core lessons",
      built: "Six research agents reviewed the whole app: 14 bugs and gaps, 10 decisions, ideas by milestone. The worst: migrations that rebuild transactions cascade-deleted corrections (no real data yet). Fixed with foreign keys off, foreign_key_check, on again; then the fix broke the real CLI, found by running it. The lessons went to the top of journal.md.",
      lesson: "Tests prove what you expected, not that nothing is wrong.",
      entries: ["ch-sqlite-fk-rebuild", "ch-bugs-past-tests", "ch-core-lessons"],
      commits: ["9f5d14a", "0509e0f"],
    },
    {
      id: "cj-register", label: "SDD §12 register", after: ["cj-improve"], kind: "stop", date: "2027-01-02", title: "M1: SDD v0.9.4: research summaries §11.15–11.16 and the §12 adoption register",
      built: "Every research finding got an ID and a home: take from other apps (T), improve (G), practices (P), decisions for Josh (D), each with source, section, milestone and status, and every affected SDD section names its items.",
      lesson: "Research is useful once it has an ID, a home and a status.",
      entries: ["ch-adoption-register"],
      commits: ["144c99c"],
    },
    {
      id: "cj-transfers", label: "Step 7: transfers", after: ["cj-pending-skip"], kind: "stop", date: "2027-01-02", title: "M1: step 7 built: transfers, mark now and pair later (PR #50)",
      built: "transfers.py marks own-account transfers and card payments (ACH wording only) and pairs by TRANSACTION# first; amount ±3 days only when a side lacks a reference; different references never pair; contested → review. Learned: a transfer can be pending too.",
      lesson: "Exact key first, fuzzy second.",
      entries: ["ch-transfers-py"],
      commits: ["ab275b1"],
    },
    {
      id: "cj-service", label: "Step 8a: service + API", after: ["cj-transfers", "cj-register"], kind: "stop", date: "2027-01-02", title: "M1: step 8a built: import preview, commit and rollback, the API, and the localhost lock (PR #52)",
      built: "service.py previews a file (keeping its bytes), commits by re-running the pipeline on them in one transaction, and rolls back newest first while keeping corrections. The API takes a raw text/csv body; core/security.py refuses foreign Hosts (DNS rebinding) and cross-site writes (CSRF). Driven end to end with curl on a real server.",
      lesson: "Keep the inputs and recompute.",
      entries: ["ch-service-py", "ch-localhost-guard", "ch-q-step2-settle"],
      commits: ["370b4cc"],
    },
    {
      id: "cj-charts", label: "Chart catalog (M3)", after: ["cj-theme"], kind: "stop", date: "2027-01-02", title: "M3 (frontend first): the chart catalog and A2UI renderer, reviewed and merged (PR #46)",
      built: "Six ECharts components behind Zod contracts, one money formatter, an A2UI catalog with a preflight, and a Chart lab; the Dashboard tab shows the draft on demo data. A code review found 8 bugs that 84 passing tests didn't, all fixed with tests before merging.",
      lesson: "The model chooses what to show; code decides what is true.",
      entries: ["ch-a2ui-catalog", "ch-echarts-notes", "ch-bugs-past-tests"],
      commits: ["38c57cc"],
    },
    {
      id: "cj-drawer", label: "Drawer fix (portal)", after: ["cj-charts"], kind: "stop", date: "2027-01-02", title: "M0/M3: the Ask drawer fixed with a portal, plus a focus trap (PR #45)",
      built: "The drawer was header-tall because the blurred header became its containing block. Rendered into document.body with a portal, made modal with a focus trap, tested by structure. Also: reported 'fixed' after checking the wrong dev server.",
      lesson: "It isn't fixed until it's fixed where the user is looking.",
      entries: ["ch-fixed-containing-block", "ch-check-where-looking"],
      commits: ["c705d46"],
    },
    {
      id: "cj-groups", label: "Needs / Wants / Savings", after: ["cj-charts"], kind: "stop", date: "2027-01-02", title: "M3: research on realms and categories, then realms replaced by Needs / Wants / Savings (ADR-0012)",
      built: "Two research reports compared realms with 50/30/20, Sethi, YNAB and Monarch, and the category list with Plaid, Mint, Monarch and Sure. The third realm was nearly empty and saving had no place, so realms became Needs / Wants / Savings (Savings derived). The frontend switched; backend renames wait for the M2 taxonomy migration.",
      lesson: "Describe, don't judge; derive what you can.",
      entries: ["ch-realms-to-groups", "ch-spending-methods", "ch-taxonomy"],
      commits: ["8f74190"],
    },
    {
      id: "cj-ask", label: "Ask: tool coverage", after: ["cj-groups"], kind: "stop", date: "2027-01-02", title: "M4 (design): search_transactions, merchant filters, the 'can't answer' path and a full-page Ask view",
      built: "Found that the closed tool catalog couldn't find specific transactions. Designed search_transactions (capped rows + backend count and total), merchant filters, an honest 'no tool fits' answer, and an Ask page with a chart canvas. No model-written SQL.",
      lesson: "Coverage is the real flexibility.",
      entries: ["ch-tool-coverage"],
      commits: ["8f74190"],
    },
    {
      id: "cj-big-four", label: "The big four", after: ["cj-groups"], kind: "revisit", date: "2027-01-02", title: "M3: competitors again: the big four and apps like ChAIron in tiers",
      built: "Compared Firefly III, GnuCash, YNAB and Monarch, and regrouped similar apps into three tiers. Corrected my first answer: realms were no longer a differentiator, and Securo, Sure and shmoney already pair local AI with self-hosting.",
      lesson: "Compete against your nearest neighbour, not the famous name.",
      entries: ["ch-big-four", "ch-similar-apps"],
      commits: ["50d8168"],
      loop: { to: "cj-competitors", label: "came back" },
    },
    {
      id: "cj-treasury", label: "Greek treasury ideas", after: ["cj-charts"], kind: "stop", date: "2027-01-02", title: "Side quest: Greek treasury UI ideas, their review, and the Sankey motion lab",
      built: "Wrote up a treasury layout and an Obol wheel, had them reviewed against the dataviz research, and prototyped Sankey motion and a design-ideas gallery in the Chart lab. Light theme dropped; chart cards get an opaque panel.",
      lesson: "Theme the chrome, never the numbers.",
      entries: ["ch-greek-treasury", "ch-echarts-notes"],
      commits: ["e72d63a", "5c494c2"],
    },
    {
      id: "cj-cadence", label: "Weekly-to-daily use", after: ["cj-service"], kind: "stop", date: "2027-01-02", title: "Design: usage cadence decided (weekly to daily, imports every few days), SDD v0.9.7 §12.5",
      built: "Decided how ChAIron is used and walked the design through it: heavy overlap, pending rows at every file's edge, a partial current month, a small frequent review queue. Two open questions came from the cadence, not the code: the newest day's balance (D12) and the rollback chain (D16).",
      lesson: "How often something is used is a design input.",
      entries: ["ch-usage-cadence", "ch-q-newest-day", "ch-q-rollback-chain"],
      commits: ["15aa2c9"],
    },
    {
      id: "cj-guide", label: "SDD v0.9.8: file by file", after: ["cj-cadence"], kind: "stop", date: "2027-01-02", title: "M1: SDD v0.9.8, a learning guide to the ingestion pipeline, file by file",
      built: "Every ingestion file explained like the schemas.py explainer: ELI5, functions, a worked example checked against the real code, principles, must-nots and tests, plus build order vs run order and a principles index.",
      lesson: "Build order is how you learn it; run order is how data flows.",
      entries: ["ch-ingestion-file-by-file"],
      commits: ["d1fcc66"],
    },
    {
      id: "cj-next", label: "Step 8b, then the Hub", after: ["cj-guide", "cj-ask", "cj-big-four", "cj-drawer", "cj-treasury", "cj-squash", "cj-license", "cj-agents"], kind: "next", date: null, title: "Next: M1 step 8b (balance assertion, backups), decisions D11–D16, then the Ingestion Hub UI; CI (#8) still open",
      built: "Step 8b: the balance assertion, any blank balance = pending, csv.Error → problem, SQLite version and backups. Decide D11–D16 from the usage cadence. Then UI steps 9–11 (Ingestion Hub with pending notes). Frontend: Sankey motion defaults, the opaque chart panel merge, the M2 taxonomy migration (realm → group renames). CI (#8) is still the last M0 item.",
      entries: ["ch-q-newest-day", "ch-q-rollback-chain", "ch-taxonomy", "ch-q-worktree-move"],
    },
  ],
};
