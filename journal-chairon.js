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
  asOf: "2026-12-29",
  source: { project: "ChAIron", path: "chairon/docs/journal/journal.md", lastSynced: "2026-12-29" },

  // ═══════════════════════════════════════════════════════════════════════
  // ADD — entries that go into clusters and topics journal.js already has
  // ═══════════════════════════════════════════════════════════════════════
  add: [
    // ── SQL tables → Design first ──────────────────────────────────────────
    {
      cluster: "sql", topic: "sql-design",
      entries: [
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
  - some callers must never write (ChAIron's AI tools)`,
          lesson: "A method changes something or returns something, never both.",
          prompts: [
            { q: "What does CQRS stand for, and what is its one rule?", a: "Command Query Responsibility Segregation: a method either changes something (command) or returns something (query), never both." },
            { q: "Where does ChAIron use CQRS, and why is it worth it there?", a: "db.py has a rw session for saves and a ro connection for reads. Worth it because reads (reports) and writes look very different, and the AI tools must never write." },
            { q: "When is CQRS overkill?", a: "Plain CRUD, where reads and writes look alike; it adds lag and code for nothing." },
          ],
        },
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

Checked with a one-off script: paths right from \`backend/\`; the read-only write refused with "attempt to write a readonly database"; the 7 existing tests pass; Pyright clean. No saved tests yet, not committed.`,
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
- **Same version for everyone?**: \`uvx pyright\`: No, whatever is latest · \`uv add --dev pyright\`: Yes, pinned in \`uv.lock\`
- **Good for**: \`uvx pyright\`: Trying a tool, one-off checks · \`uv add --dev pyright\`: Tools the project relies on (tests, CI)

Pyright as a project tool makes sense once CI exists (issue #8).`,
          prompts: [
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

Next: \`tests/test_config.py\` and \`tests/test_db.py\`.`,
          asked: [
            { q: "When do we test db.py and config.py?", a: "Now, not at step 7: neither needs the models. Use a temp database per test; keep the post-migration tests for step 7." },
          ],
          prompts: [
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

The agent also found **10 unclear spots in the spec** while building them (malformed rows, ±10% price tolerance, refunds, \`normalize_desc\`, anomaly rule, tool gaps…). They're listed in SDD §9.1 and as open questions.`,
          prompts: [
            { q: "Why ship an answer key with test fixtures?", a: "So tests (and evals) can check results against known correct answers instead of eyeballing them." },
            { q: "What useful side effect did building the fixtures have?", a: "It exposed 10 unclear spots in the spec, because writing concrete cases forces every rule to be decided." },
          ],
          lesson: "Writing concrete test data is a spec review.",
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
- Data scope: Chase checking + savings, up to 24 months`,
          prompts: [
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
            ],
            summary: "The SRS says what, the SDD says how, ADRs say why this how. Milestones and tasks live elsewhere (ROADMAP and Issues).",
          },
          asked: [
            { q: "What is the difference between an SRS and an SDD?", a: "The SRS is what the app must do (the contract, 'the system shall…'); the SDD is how it does it (the blueprint: modules, schema, API)." },
          ],
          prompts: [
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

ChAIron started with 9 (0001 web app + PWA, 0002 SQLite, 0003 FastAPI serves Vite, 0005 tool calls not UI, 0008 review routing, 0009 reduced mode…) and gained ADR-0010 (merchant grouping) on Dec 29.`,
          asked: [
            { q: "What is an ADR?", a: "Architecture Decision Record: one page per important decision with context, decision, alternatives and consequences. Never edit an accepted one; supersede it." },
          ],
          prompts: [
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
        { id: "ch-q-fitid", label: "Stable Chase FITID?", title: "Does Chase keep the same FITID when you download the same transactions again?", date: "2026-12-27", project: "ChAIron", guess: null, from: "chairon journal.md, What QFX is" },
        { id: "ch-q-chase-check", label: "Check my own export", title: "With my own export (never shared): what's the earliest selectable date, what's the savings CSV header, and do FITIDs match across two downloads?", date: "2026-12-27", project: "ChAIron", guess: null, from: "chairon journal.md, Chase export formats and limits" },
        { id: "ch-q-license", label: "Which license?", title: "Which license should ChAIron use? (issue #9)", date: "2026-12-27", project: "ChAIron", guess: null, from: "chairon journal.md, Writing the planning docs" },
        { id: "ch-q-card-payments", label: "External card payments", title: "How should payments to an external credit card be handled? (issue #11, also a fixture spec gap)", date: "2026-12-27", project: "ChAIron", guess: null, from: "chairon journal.md, Questions log" },
        { id: "ch-q-malformed", label: "Malformed rows", title: "What should the importer do with malformed CSV rows?", date: "2026-12-29", project: "ChAIron", guess: null, from: "chairon journal.md, Questions log" },
        { id: "ch-q-price-tol", label: "±10% price tolerance", title: "Is ±10% the right price tolerance for matching a subscription charge?", date: "2026-12-29", project: "ChAIron", guess: null, from: "chairon journal.md, Questions log" },
        { id: "ch-q-refunds", label: "Refunds", title: "How are refunds matched and counted?", date: "2026-12-29", project: "ChAIron", guess: null, from: "chairon journal.md, Questions log" },
        { id: "ch-q-normalize-desc", label: "normalize_desc rules", title: "Exactly what does normalize_desc strip, and in what order?", date: "2026-12-29", project: "ChAIron", guess: null, from: "chairon journal.md, Questions log" },
        { id: "ch-q-coverage", label: "Coverage checks", title: "How should the running-balance and coverage-gap checks work?", date: "2026-12-29", project: "ChAIron", guess: null, from: "chairon journal.md, Questions log" },
        { id: "ch-q-anomaly", label: "Anomaly rule", title: "What rule decides that a transaction is an anomaly?", date: "2026-12-29", project: "ChAIron", guess: null, from: "chairon journal.md, Questions log" },
        { id: "ch-q-tool-gaps", label: "Tool gaps", title: "Which of the 24 user questions can't the planned chat tools answer yet?", date: "2026-12-29", project: "ChAIron", guess: null, from: "chairon journal.md, Questions log" },
        { id: "ch-q-kpi", label: "KPI formulas", title: "What are the exact formulas for the dashboard KPIs?", date: "2026-12-29", project: "ChAIron", guess: null, from: "chairon journal.md, Questions log" },
        { id: "ch-q-cloud-backlog", label: "Cloud hosting idea?", title: "Should cloud hosting (my own copy, or a hosted service) go in the ideas backlog?", date: "2026-12-29", project: "ChAIron", guess: null, from: "chairon journal.md, Hosting, phone access, AWS" },
        { id: "ch-q-httpx2", label: "When to move to httpx2", title: "When should the backend switch from httpx to httpx2? (revisit when adding the LLM libraries)", date: "2026-12-28", project: "ChAIron", guess: null, from: "chairon journal.md, Section 6" },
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
            notes: `- Default mode: a write locks the whole file, so readers wait
- **WAL** (write-ahead log): new writes go to a side file (\`chairon.db-wal\`) first, and readers keep reading the main file. Readers and one writer run at the same time
- Matters for ChAIron: background categorization writes while the dashboard reads
- **Saved in the database file**: set once, stays on. Unlike \`foreign_keys\`
- Creates two extra files next to the database: \`chairon.db-wal\` and \`chairon.db-shm\`. Back up all three (or close the app first)`,
            prompts: [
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

A write through it fails with "attempt to write a readonly database".`,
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

Principle: automate settings that must never be forgotten. No code path can skip a listener.`,
            prompts: [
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
\`\`\``,
            asked: [
              { q: "Why did Hexmoire use requests then?", a: "Its fetch.py is a script that runs top to bottom and exits: nothing else is waiting, so a blocking call is fine. ChAIron is an async FastAPI server, so it uses httpx." },
            ],
            prompts: [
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

Issue #2's files: \`core/config.py\`, \`llm/health.py\`, \`api/health.py\`, \`main.py\`.`,
            prompts: [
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
- Issue #2 stays open until \`develop\` → \`main\` at the end of M0 ("Closes #2" fires then)`,
            prompts: [
              { q: "What does ChAIron's /api/health return while Ollama is off?", a: "200 OK with reduced_mode: true. The app still works without a model." },
              { q: "Why doesn't merging PR #14 into develop close issue #2?", a: "'Closes #2' only fires when the change reaches the default branch, main." },
            ],
            lesson: "Report degraded, don't fail: a missing model is a mode, not an error.",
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
- **Ports and adapters**: \`core/db.py\` and \`llm/\` hide SQLite and Ollama, so swapping them doesn't move folders`,
            prompts: [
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

QFX gives every transaction a \`FITID\`, which can make duplicate detection exact, unlike CSV.`,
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

So FITID is a **supporting signal**, not the dedup key (see the dedup entries). Checking two of my own downloads locally (never shared) is still on the list.`,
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

So the import preview warns near 1,000 rows (see "Import checks").`,
              prompts: [
                { q: "How far back do Chase's CSV/QFX activity downloads go, and PDF statements?", a: "About 2 years for activity downloads; up to 7 years for PDF statements." },
                { q: "Why download in 6–12 month chunks with overlap?", a: "Chase may silently cap a download at about 1,000 rows; overlap means dedup can stitch the chunks without gaps." },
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
- The savings account's header still needs checking against a real export (locally, never shared)`,
              prompts: [
                { q: "Name two quirks of the Chase CSV a parser must handle.", a: "Rows may end with an extra empty field, and the Type column can contain values you haven't seen." },
              ],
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

See SDD §4.2.`,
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
- checks the **running balance** to find missing rows: if the balance column jumps by more than the rows explain, something is missing`,
              prompts: [
                { q: "How can a running balance column reveal missing rows?", a: "Each row's balance should equal the previous balance plus its amount; a jump the rows don't explain means rows are missing." },
                { q: "Why warn when a file has close to 1,000 rows?", a: "Chase may silently cap downloads around 1,000 rows, so the file could be cut short." },
              ],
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
  - good: Catches small variations; weak: Can join different businesses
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
- **Tool calling**: the model asks the backend to run a named function (\`get_spending_summary\`) instead of guessing the answer`,
              asked: [
                { q: "What is structured output?", a: "Forcing the model to answer in JSON that matches a schema. Used for Tier 2 categorization." },
                { q: "What is tool calling?", a: "The model asks the backend to run a named function (get_spending_summary) instead of guessing the answer." },
              ],
              prompts: [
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
- Ollama has **no password**. Never expose port **11434** to the network; reach another machine's Ollama only over Tailscale`,
              prompts: [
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

Why staging? You can edit five files but commit only the two that belong together, so each commit tells one story.`,
              prompts: [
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
- Or close by hand: \`gh issue close 1 --comment "Scaffold merged into develop via #12."\``,
              prompts: [
                { q: "A PR with 'Closes #2' merges into develop. Is issue #2 closed?", a: "No. It closes only when the change reaches the default branch (main)." },
              ],
            },
            {
              id: "ch-merge-strategies", label: "--merge vs squash", title: "--merge, --squash, --rebase",
              date: "2026-12-27", project: "ChAIron", commits: ["6f2f0c7", "78f96a4"],
              notes: `- \`--merge\`: keeps every commit and adds one merge commit, so you can see where each PR landed
- \`--squash\`: all the PR's commits become one
- \`--rebase\`: commits copied onto the target, with no merge commit

ChAIron merges PRs with \`gh pr merge <n> --merge\`.`,
              asked: [
                { q: "What does --merge do?", a: "Keeps every commit and adds one merge commit, so you can see where each PR landed. Others: --squash (all commits become one), --rebase (commits copied, no merge commit)." },
              ],
              prompts: [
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
            {
              id: "ch-worktree", label: "git worktree", title: "Git worktrees: two branches open at once",
              date: "2026-12-29", project: "ChAIron", commits: ["2435236"],
              notes: `A **git worktree** is a second checkout of the same repo on another branch, in another folder. Two branches can be open at once without stashing.

ChAIron's frontend shell (#5) was built in \`../chairon-frontend-shell\` on \`feature/m0-frontend-shell\`, while #3 continued in the main checkout.`,
              prompts: [
                { q: "What is a git worktree for?", a: "Having a second branch checked out in another folder at the same time, without stashing or switching." },
              ],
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
    {
      id: "cj-next", label: "Tests, then models", after: ["cj-db-done", "cj-cqrs", "cj-roadmap"], kind: "next", date: null, title: "Next: test config.py and db.py, then the 15 models",
      built: "Write tests/test_config.py and tests/test_db.py against a temp database, then step 3 of issue #3: the 15 table models in domain/. Loose ends: look at the frontend shell in the browser and open its PR; move the #7 fixtures to their own branch.",
      entries: ["ch-test-when", "ch-data-model-steps"],
    },
  ],
};
