// ─────────────────────────────────────────────────────────────────────────────
// THE JOURNAL — every star on the page comes from this file.
//
// To add something you learned: find its cluster (and topic), copy an entry, change it.
// Ids must be unique and must never change once you have reviewed them (your review
// progress is saved against the id).
//
//   cluster   → a big medallion (SQL tables, Docker, …)
//               icon: the emblem drawn inside it. One of: database, containers, terminal,
//               network, compass, signpost, lamp, keyhole, coin, spark, branch, blocks, question, book (missing or unknown → book;
//               a sealed cluster with no icon shows question)
//   topic     → a small sigil inside a cluster (optional: a cluster can hold entries directly)
//   entry     → a four-pointed star: one thing you learned
//
// Entry fields (only id, label, title are required):
//   label     short name on the chart (keep it under ~22 characters)
//   title     full title in the note
//   date      "YYYY-MM-DD", when you learned it (null if unknown; week: true if only the week is known)
//   project   which project taught it
//   commits   short hashes (shown as text; the Hexmoire repo is private)
//   notes     the note itself. Markdown-ish: paragraphs, "- " bullets (indent 2 spaces to nest), | tables |,
//             ```code blocks```, `inline code`, **bold**
//   asked     the questions you asked at the time, with the answers you found
//   prompts   review questions for the Study tab. `mine: true` once you've rewritten one in
//             your own words; until then it shows as a draft. If an entry has no prompts,
//             the Study tab uses `asked` instead.
//   misstep   { believed, actually }: something you got wrong, and what was true
//   lesson    one line to remember
//   cornell   Cornell notes, shown instead of `notes`: { rows: [{ cue, notes }], summary }.
//             cue is the left column (a question or keyword); notes is the right column, in the
//             same Markdown-ish format as `notes`; summary is the line at the bottom.
//
// Open questions: entries in the "open" cluster. Write your `guess` before you look it up.
// When you have the answer, move the entry to the cluster it belongs to.
// ─────────────────────────────────────────────────────────────────────────────

window.JOURNAL = {
  title: "Codex",
  asOf: "2026-12-27",

  // how the clusters connect, top to bottom. merge.js replaces this (and every cluster's row)
  // with its ORDER list, so change the order there.
  links: [["sql", "docker"], ["docker", "python"], ["python", "net"], ["net", "practices"], ["practices", "philosophy"], ["philosophy", "side"], ["side", "open"]],

  // ═══════════════════════════════════════════════════════════════════════
  // THE JOURNEY — the Journey tab: what happened, in order, as a top-down tree. Add a stop when you finish a step.
  //   label     short name on the tree's card (title is the full name)
  //   after     ids of the stops this one grew out of: the tree's lines (leave out to follow the stop above)
  //   kind      "stop" | "misstep" (a turning point) | "revisit" (came back to something) | "next"
  //   entries   ids of the Journal entries this stop taught; they branch off it
  //   loop      { to, label }: draws an arrow back to an earlier stop
  // ═══════════════════════════════════════════════════════════════════════
  journey: [
    {
      id: "j-idea", label: "The idea", after: [], kind: "stop", date: "2026-11-28", title: "The idea",
      built: "A product vision: a camera-assisted companion for Riftbound that answers rules questions, looks up cards and mirrors the table.",
      lesson: "Networks perceive and advise; deterministic code decides what is true.",
      entries: ["perceive-decide"],
    },
    {
      id: "j-scaffold", label: "Plan & scaffold", after: ["j-idea"], kind: "stop", date: "2026-12-03", endDate: "2026-12-08", title: "Plan and scaffold",
      built: "Created the repo, wrote architecture notes and the first handoff, and committed the folder structure with empty files.",
      lesson: "Structure first. Ship the smallest useful slice: a rules chatbot on the command line.",
      entries: ["smallest-slice"], commits: ["74b735d", "5f79a3b"],
    },
    {
      id: "j-fetch", label: "Code first: fetch.py", after: ["j-scaffold"], kind: "misstep", date: "2026-12-08", endDate: "2026-12-12", title: "Code first: fetch.py",
      built: "Wrote the scraper that finds the Core Rules PDFs, downloads them and hashes them. Merged in PR #1.",
      lesson: "I wrote code before designing the tables. I should have mapped the user experience to the data first.",
      entries: ["code-first", "git-pull"], commits: ["2b48300", "9b48f3e"],
    },
    {
      id: "j-design", label: "Step back: design", after: ["j-fetch"], kind: "stop", date: "2026-12-14", week: true, title: "Step back: system design",
      built: "Stopped coding and learned how to design an application from its data. Settled the tables (three at first, four in the end).",
      lesson: "Tables and user experience come first.",
      entries: ["design-stages", "design-tips", "fundamentals"],
      loop: { to: "j-fetch", label: "stepped back" },
    },
    {
      id: "j-compose", label: "Docker Compose", after: ["j-design"], kind: "stop", date: "2026-12-18", title: "First container: Docker Compose",
      built: "Wrote docker-compose.yml for Postgres 18, fixed its typos and syntax errors, and got `docker compose config` to pass. Password in .env.",
      lesson: "Compose pulls an image; a Dockerfile builds one. My commit called it a Dockerfile.",
      entries: ["image-vs-container", "compose-anatomy", "volumes", "ports", "naming", "networking"], commits: ["046f3b5", "8dd1fb0"],
    },
    {
      id: "j-db-docs", label: "DB design docs", after: ["j-design"], kind: "stop", date: "2026-12-19", title: "Database design docs",
      built: "Wrote the ER diagram, schema and data-flow docs, including the status lifecycle of a rules version.",
      lesson: "Draw the data and how it moves before writing SQL.",
      entries: ["er-schema-flow", "pk-fk-uk"], commits: ["fbb4fea"],
    },
    {
      id: "j-schema", label: "Writing schema.sql", after: ["j-compose", "j-db-docs"], kind: "stop", date: "2026-12-21", endDate: "2026-12-24", title: "Writing schema.sql",
      built: "Wrote the four tables myself: documents, document_versions, discovered_links, sync_runs. The Postgres image runs the file on first start.",
      lesson: "Let the database enforce the rules. Init scripts run only on an empty data directory.",
      entries: ["schema-sql", "constraint-types", "restrict-cascade", "schema-techniques", "init-scripts", "sql-cmds", "acid", "migrations"], commits: ["e52f384"],
    },
    {
      id: "j-testing", label: "Testing the tables", after: ["j-schema"], kind: "stop", date: "2026-12-21", title: "Testing the tables",
      built: "Tested the schema in a throwaway container: inserts, constraint tests that should fail, and the persistence test.",
      lesson: "Every constraint gets one test that should fail.",
      entries: ["break-it", "persistence", "db-test-checklist", "run-rm", "exec-psql", "compose-lifecycle", "inspect-cmds"],
    },
    {
      id: "j-revisit", label: "Back to Docker", after: ["j-schema"], kind: "revisit", date: "2026-12-21", endDate: "2026-12-24", title: "Back to Docker: Dockerfile vs Compose",
      built: "Mounting the tables into the container sent me back to Docker, this time to understand what each file actually does.",
      lesson: "Build time vs run time: a Dockerfile builds one image; Compose runs and wires containers.",
      entries: ["dockerfile-vs-compose"],
      loop: { to: "j-compose", label: "came back to it" },
    },
    {
      id: "j-health", label: "Healthchecks", after: ["j-revisit"], kind: "stop", date: "2026-12-22", endDate: "2026-12-24", title: "Healthchecks: running is not ready",
      built: "Added a pg_isready healthcheck. A fresh volume went healthy in about 5 seconds with all four tables present.",
      lesson: "A container that is up may not be ready. Check readiness the way the app will connect.",
      entries: ["healthcheck", "healthcheck-keys", "aws-health", "redis"], commits: ["427fdaf"],
    },
    {
      id: "j-wrap", label: "Hygiene & planning", after: ["j-testing", "j-health"], kind: "stop", date: "2026-12-24", title: "Hygiene and planning",
      built: "Added .env.example, merged three handoffs into one, wrote the master plan and per-phase docs, and merged develop into main (PR #2).",
      lesson: "Docs and decisions are engineering work too.",
      entries: ["env-files", "defer", "living-docs"], commits: ["04d6a9a", "8c2f56f", "158ff4c", "4fca7c9", "e13f33c", "63224ab"],
    },
    {
      id: "j-plan", label: "Plan Phase 0's end", after: ["j-wrap"], kind: "stop", date: "2026-12-25", title: "Planning the end of Phase 0",
      built: "Wrote out the eight steps left in Phase 0 (driver, settings, config.py, db.py, prove it by hand, tests, commit, docs), each with its open questions. Learned what Alembic does with migrations.",
      lesson: "Define done first: Python connects to the database and the test suite runs.",
      entries: ["phase-plan", "alembic"],
    },
    {
      id: "j-net", label: "Networks & ports", after: ["j-plan"], kind: "stop", date: "2026-12-21", week: true, title: "Networks, ports and kinds of databases",
      built: "Learned how ports, private and public IPs, NAT and the RFC 1918 ranges fit together, and how a VPC, ALB and security groups map onto them on AWS. Listed the families of databases.",
      lesson: "IP = which machine, port = which program on it.",
      entries: ["ports-conn", "private-public", "rfc1918", "aws-network", "db-families"],
    },
    {
      id: "j-uv", label: "Learning uv", after: ["j-plan"], kind: "stop", date: "2026-12-27", title: "Learning uv",
      built: "Learned how uv creates a project, adds packages and runs commands, and what every file in backend/ does.",
      lesson: "Use uv add, not hand edits, so pyproject.toml, uv.lock and .venv stay in step.",
      entries: ["uv-what", "uv-steps", "uv-commands", "uv-files"],
    },
    {
      id: "j-driver", label: "Picking a driver", after: ["j-plan"], kind: "stop", date: "2026-12-27", title: "Picking a Postgres driver",
      built: "Learned what a driver and libpq are, compared psycopg 3 with asyncpg, and added psycopg[binary] and python-dotenv with uv.",
      lesson: "psycopg 3 covers both the sync CLI now and the async API later.",
      entries: ["what-postgres", "db-driver", "psycopg-vs-asyncpg", "libpq", "psycopg-installs"], commits: ["cc09f62"],
    },
    {
      id: "j-config", label: "config.py & .env", after: ["j-driver", "j-uv"], kind: "stop", date: "2026-12-27", title: "config.py and the environment flow",
      built: "Wrote config.py (drafted with Claude Code): paths, constants, and database_url() reading the POSTGRES_* variables. Compose now reads the user and database name from .env too.",
      lesson: "Values are plugged in at launch and read once at startup. The password lives only in the environment.",
      entries: ["config-db-files", "env-flow", "which-values", "parents-n", "pyc", "ecs-taskdef"], commits: ["c16712a", "3a62575"],
    },
    {
      id: "j-tests", label: "Testing config.py", after: ["j-config"], kind: "stop", date: "2026-12-27", title: "Testing config.py with pytest",
      built: "Wrote test_config.py (drafted with Claude Code): paths, URL parts, the default port, missing variables, and escaping. An autouse fixture clears the POSTGRES_* variables so the real .env can't leak in.",
      lesson: "Test behavior, not code. A test never depends on the real .env.",
      entries: ["pytest-basics", "test-config-why", "test-practices", "monkeypatch", "dotenv-trap"], commits: ["c16712a"],
    },
    {
      id: "j-conn", label: "conn & with", after: ["j-config"], kind: "stop", date: "2026-12-27", title: "Connections and the with block",
      built: "Learned what a connection object is and how a with block commits or rolls back and then closes it. Concept only: db.py is still empty.",
      lesson: "The caller writes the with.",
      entries: ["conn", "with-block"],
    },
    {
      id: "j-roles", label: "Roles & privileges", after: ["j-config"], kind: "stop", date: "2026-12-27", title: "Roles and privileges (for later)",
      built: "Learned why POSTGRES_USER is a superuser and how roles and grants limit what a login can do. Not needed for Phase 0; needed before RDS in Phase 6.",
      lesson: "The app should connect as a limited role, never as the superuser.",
      entries: ["role-vs-db", "bootstrap-superuser", "why-roles", "grant-levels", "roles-proposal"],
    },
    {
      id: "j-next", label: "db.py & first DB test", after: ["j-tests", "j-conn"], kind: "next", date: null, title: "Next: db.py and the first database test",
      built: "Write get_connection() in db.py, prove it by hand with SELECT 1, then write test_db.py as an integration test that skips when the database is down. Fix fetch.py's three bugs (the import on line 2, hashed_code, undefined BASE).",
      entries: ["q-pytest-pg", "q-testpaths"],
    },
  ],

  clusters: [
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "sql", label: "SQL tables", icon: "database", row: 0,
      blurb: "Where Hexmoire's real work started: designing the tables, writing schema.sql, and testing it.",
      topics: [
        {
          id: "sql-design", label: "Design first",
          blurb: "How to design an application from its data, before writing any SQL.",
          entries: [
            {
              id: "design-stages", label: "Three design stages", title: "Conceptual → logical → physical",
              date: "2026-12-14", week: true, project: "Hexmoire",
              notes: `Database design happens in three stages:

- **Conceptual**: the ER diagram. Entities and how they relate.
- **Logical**: the schema. Tables, columns, keys.
- **Physical**: how it's built in a specific database. Data types, indexes.

Sequence diagrams and data-flow diagrams are separate from these stages. A sequence diagram shows the order of interactions; a data-flow diagram shows how data moves through the system.

The full process I wrote down, in order:

- Requirements → entities → relationships → ER diagram → logical schema → physical details → lifecycle → validate → migration → operations`,
              prompts: [
                { q: "What are the three stages of database design, and what does each one produce?", a: "Conceptual (ER diagram: entities and relationships) → logical (schema: tables, columns, keys) → physical (a real database: data types, indexes)." },
                { q: "Which stage decides data types and indexes?", a: "The physical stage." },
                { q: "Is a data-flow diagram one of the three design stages?", a: "No. Sequence and data-flow diagrams sit beside the stages: one shows the order of interactions, the other how data moves." },
              ],
              lesson: "Draw the entities, then the tables, then the real database. In that order.",
            },
            {
              id: "er-schema-flow", label: "ER, schema, data flow", title: "ER diagram, schema doc and data flow",
              date: "2026-12-19", project: "Hexmoire", commits: ["fbb4fea"],
              notes: `Wrote the database design as docs in \`docs/database/\` before writing SQL: an ER diagram, the schema, and data-flow diagrams.

Status lifecycles are part of the design. A downloaded rules version moves:

- \`pending → approved → active → superseded\`
- or ends at \`rejected\` / \`failed\`

History is kept as rows: a new rulebook version is a new row, and the old one becomes \`superseded\` instead of being overwritten.`,
              prompts: [
                { q: "What order do the three Hexmoire design docs go in?", a: "ER diagram → schema → data flow." },
                { q: "What are the states of a rules version in Hexmoire, and how does it usually move through them?", a: "pending → approved → active → superseded; or it ends at rejected or failed." },
                { q: "When a new rulebook version arrives, why mark the old row superseded instead of updating it?", a: "History is modelled as rows: you keep a record of every version and when it changed." },
              ],
              lesson: "Draw the data and how it moves before writing SQL.",
            },
            {
              id: "design-tips", label: "Design tips", title: "Tips for designing tables",
              date: "2026-12-14", week: true, project: "Hexmoire",
              notes: `- Start from the questions the app asks, not from the data you already have.
- Let the database enforce the rules (constraints), not just the application code.
- Give every row a stable surrogate id.
- Model history as rows.
- Use snake_case for names.`,
              prompts: [
                { q: "Where should table design start: the data you have, or something else?", a: "From the questions the app needs to answer." },
                { q: "Why let the database enforce rules instead of only the app?", a: "Every writer goes through the database, so bad data is refused no matter which code inserts it." },
                { q: "What is a surrogate id?", a: "A generated id with no business meaning (e.g. an identity column), so a row keeps the same identity even if its real-world values change." },
              ],
            },
          ],
        },
        {
          id: "sql-keys", label: "Keys & constraints",
          blurb: "The rules a table enforces, and how to choose them.",
          entries: [
            {
              id: "pk-fk-uk", label: "PK vs FK vs UK", title: "Primary, foreign and unique keys",
              date: "2026-12-21", project: "Hexmoire",
              notes: `- **PK (primary key)**: identifies the row. \`UNIQUE\` plus \`NOT NULL\`, one per table.
- **UK (unique key)**: values can't repeat across rows. Example: a link is stored only once.
- **FK (foreign key)**: points to a key in another table, and that value must exist there.
  - The parent (referenced) table has to exist before the child table can point at it.

Two gotchas (checked in the Postgres docs, "Constraints"):

- **UNIQUE allows many NULLs.** Two NULLs don't count as equal, so a \`UNIQUE\` column can hold several rows with NULL. Add \`NULLS NOT DISTINCT\` to allow only one. Other databases treat NULLs differently here (the SQL standard leaves it open), so check before relying on it
- **A foreign key doesn't index the child column.** The parent's column always has an index (it must be a PK or UNIQUE). The child's column doesn't get one automatically. Deleting a parent row makes Postgres look through the child table for rows pointing at it, so index FK columns you delete through or join on

\`\`\`sql
CREATE TABLE products (sku text UNIQUE NULLS NOT DISTINCT);   -- one NULL at most
CREATE INDEX ON child_table (parent_id);                      -- index the FK column yourself
\`\`\``,
              prompts: [
                { q: "Does declaring a foreign key create an index on the child column in Postgres?", a: "No. The referenced (parent) column is indexed because it must be a PK or UNIQUE, but the referencing column isn't. Add an index if you delete parents or join through it." },
                { q: "Can a UNIQUE column hold two NULLs in Postgres?", a: "Yes, by default NULLs aren't equal to each other. UNIQUE NULLS NOT DISTINCT allows only one." },
                { q: "What two constraints does a PRIMARY KEY combine?", a: "UNIQUE and NOT NULL." },
                { q: "How is a UNIQUE key different from a primary key?", a: "A table has one primary key, which identifies the row; it can have many UNIQUE keys, which only stop values repeating (and can allow NULL)." },
                { q: "Why must the parent table be created before a table with a foreign key to it?", a: "The foreign key references the parent's key; it can't point at a table that doesn't exist yet." },
              ],
            },
            {
              id: "constraint-types", label: "Choosing constraints", title: "How to choose constraints",
              date: "2026-12-21", project: "Hexmoire",
              notes: `A constraint is a rule the database enforces. When an INSERT or UPDATE breaks one, Postgres rejects the statement and changes nothing.

- \`NOT NULL\`: the value can't be missing.
- \`UNIQUE\`: it identifies a row; no two rows share it.
- \`PRIMARY KEY\`: \`UNIQUE\` + \`NOT NULL\`, one per table.
- \`FOREIGN KEY\`: it points to another table.
- \`CHECK\`: it takes a fixed set of values or a numeric range.
- \`EXCLUDE\`: no two rows conflict under an operator (advanced, Postgres only).

\`DEFAULT\` and \`GENERATED … AS IDENTITY\` are written in the same place but are not constraints.

Docs: postgresql.org/docs/current/ddl-constraints.html`,
              asked: [
                { q: "How do I determine constraints?", a: "Ask of each column: can it be missing (NOT NULL)? Does it identify a row (UNIQUE)? Does it point to another table (FK)? Is it a fixed set of values or a range (CHECK)?" },
              ],
              prompts: [
                { q: "Which four questions decide a column's constraints?", a: "Can it be missing? (NOT NULL) Does it identify a row? (UNIQUE) Does it point to another table? (FK) Is it a fixed set or range? (CHECK)" },
                { q: "What happens to the table when an INSERT breaks a constraint?", a: "Postgres rejects the whole statement and changes nothing." },
                { q: "Are DEFAULT and GENERATED AS IDENTITY constraints?", a: "No. They're written in the same place, but they fill in values; they don't refuse anything." },
              ],
            },
            {
              id: "restrict-cascade", label: "RESTRICT vs CASCADE", title: "ON DELETE RESTRICT vs CASCADE",
              date: "2026-12-21", project: "Hexmoire",
              notes: `What happens when you delete a row that other rows point to:

- **RESTRICT**: refused. In Hexmoire, \`documents\` holds the id the other tables reference; you can't delete a document until the rows linked to it are deleted first.
- **CASCADE**: the delete goes through, and every row that points to it is deleted too.

Hexmoire uses **RESTRICT**: deleting rules history by accident would be worse than an error.

The full list (checked in the Postgres docs, CREATE TABLE and "Constraints"):

| Action | Delete the parent row and… |
| --- | --- |
| \`NO ACTION\` (the default) | error if child rows still point at it. The check can be **deferred** to the end of the transaction, so a later statement can fix things first |
| \`RESTRICT\` | error, straight away. Can't be deferred: stricter than NO ACTION |
| \`CASCADE\` | the child rows are deleted too |
| \`SET NULL\` | the children's FK column becomes NULL (it must allow NULL) |
| \`SET DEFAULT\` | the children's FK column gets its default. That default must exist in the parent table, or the delete fails |

<<diagram:fk-on-delete>>

- Leaving out \`ON DELETE\` gives NO ACTION. Unless the constraint is deferred, it behaves like RESTRICT in practice
- The same options exist for \`ON UPDATE\` (when the parent's key value changes)`,
              asked: [
                { q: "What is RESTRICT vs CASCADE?", a: "RESTRICT refuses to delete a row others point to. CASCADE deletes the dependents too." },
              ],
              prompts: [
                { q: "What's the difference between ON DELETE NO ACTION and RESTRICT?", a: "Both refuse the delete while children exist. NO ACTION (the default) can be deferred to the end of the transaction; RESTRICT is checked immediately and can't be deferred." },
                { q: "You delete a document that has versions. What happens under RESTRICT? Under CASCADE?", a: "RESTRICT: the delete is refused. CASCADE: the document and all its versions are deleted." },
                { q: "Which one does Hexmoire use, and why?", a: "RESTRICT, so history can't be wiped out by one accidental delete." },
              ],
            },
            {
              id: "schema-techniques", label: "Schema techniques", title: "Techniques used in the real schema",
              date: "2026-12-24", project: "Hexmoire", commits: ["e52f384"],
              notes: `From \`backend/db/schema.sql\` (four tables: \`documents\`, \`document_versions\`, \`discovered_links\`, \`sync_runs\`):

- \`bigint GENERATED ALWAYS AS IDENTITY\` primary keys; \`timestamptz\` for moments in time.
- Status columns as \`text\` with \`CHECK (status IN (...))\`.
- A regex \`CHECK\` that a SHA-256 is 64 lowercase hex characters; \`CHECK (size_bytes > 0)\`.
- A **partial unique index**: at most one \`active\` version per document.
- A **conditional CHECK**: a link has a document exactly when its status is \`tracked\`.
- Column constraints vs table constraints: \`UNIQUE (document_id, sha256)\` spans two columns, so it's written as a table constraint.`,
              prompts: [
                { q: "How do you allow at most one 'active' version per document?", a: "A partial unique index: UNIQUE on document_id WHERE status = 'active'." },
                { q: "When must a constraint be written as a table constraint instead of on the column?", a: "When it spans more than one column, e.g. UNIQUE (document_id, sha256)." },
                { q: "Why timestamptz instead of timestamp?", a: "It records a moment in time with its time zone, so the value means the same instant everywhere." },
              ],
            },
          ],
        },
        {
          id: "sql-file", label: "schema.sql & init",
          blurb: "The file that builds the database, and how the container runs it.",
          entries: [
            {
              id: "schema-sql", label: "What schema.sql is", title: "What a schema.sql file is",
              date: "2026-12-21", project: "Hexmoire", commits: ["e52f384"],
              notes: `A plain text file of SQL statements that build the database's structure: it holds the \`CREATE TABLE\` statements. I wrote Hexmoire's myself.`,
              asked: [
                { q: "What is this schema.sql file?", a: "A plain text file with the statements that build the database structure (the CREATE TABLE statements)." },
                { q: "What if we ran schema.sql when the tables already exist?", a: "It fails: CREATE TABLE errors on a table that's already there." },
              ],
            },
            {
              id: "init-scripts", label: "Init scripts", title: "How the Postgres container runs schema.sql",
              date: "2026-12-21", project: "Hexmoire",
              notes: `The official Postgres image runs every \`.sql\` file in \`/docker-entrypoint-initdb.d/\` on first start. You mount schema.sql into that folder.

- Init scripts run **only when the data directory is empty**. With an existing volume they're skipped, so editing schema.sql changes nothing until you start from a fresh volume (\`down -v\`).
- Files run in alphabetical order, so the \`01-\` prefix sets the order.
- Mount it read-only with \`:ro\`.

\`\`\`yml
volumes:
  - ./backend/db/schema.sql:/docker-entrypoint-initdb.d/01-schema.sql:ro
\`\`\``,
              asked: [
                { q: "How does schema.sql get used?", a: "The Postgres Docker image runs .sql files from /docker-entrypoint-initdb.d/; we mount the file into that folder." },
              ],
              prompts: [
                { q: "Which folder does the Postgres image run .sql files from on first start?", a: "/docker-entrypoint-initdb.d/" },
                { q: "You edit schema.sql and run `docker compose up` again. Why don't the tables change?", a: "Init scripts run only on an empty data directory. The volume already has data, so they're skipped; start from a fresh volume (down -v)." },
                { q: "What does the 01- prefix on 01-schema.sql do?", a: "Init files run in alphabetical order, so the prefix sets which runs first." },
              ],
              lesson: "Init scripts run only on an empty data directory.",
            },
          ],
        },
        {
          id: "sql-testing", label: "Testing tables",
          blurb: "Proving the schema works: break it on purpose, and check data survives.",
          entries: [
            {
              id: "break-it", label: "Test by breaking it", title: "Test a table by trying to break it",
              date: "2026-12-21", project: "Hexmoire",
              notes: `Each constraint gets one test that **should fail**. If the insert succeeds, the constraint is missing.

- Insert the same \`key\` twice (UNIQUE).
- Supply a value for \`id\` (GENERATED ALWAYS refuses it).
- Leave out \`name\` (NOT NULL).

Run the tests in a throwaway container, inside \`BEGIN … ROLLBACK\` so they leave no data behind.

A happy-path insert, with Postgres filling in \`id\` and \`created_at\`:

\`\`\`bash
docker compose exec db psql -U hexmoire -d hexmoire -c "INSERT INTO documents (key, name) VALUES ('core-rules', 'Core Rules');"
\`\`\`

\`INSERT 0 1\` means one row was inserted.

**Why a failing test proves more than a passing one:** a happy-path insert passes whether or not the constraint exists. Only the insert that **should** be refused tells you the rule is really there.

- Check the **exact error**, not just "it failed": \`duplicate key value violates unique constraint\` for UNIQUE, \`null value in column "name" violates not-null constraint\` for NOT NULL. A test that accepts any error passes for the wrong reason (a typo in the SQL fails too)
- Pair each refused insert with one that **should work**, so you know the table isn't just rejecting everything (a control)

Philosophies behind it:

- **Falsifiability** (Karl Popper): a claim is only meaningful if you can say what would prove it wrong. "The table enforces UNIQUE" is proven by trying to break it
- **Negative testing**: test what must **not** happen, not only what should
- **Constraints as an executable spec**: the schema doc says what's allowed; the tests make the database prove it
- **Leave no trace**: BEGIN … ROLLBACK keeps every test independent of the others`,
              asked: [
                { q: "How do I test a table works after it's created?", a: "Test it by trying to break it: every constraint gets an insert that should fail." },
              ],
              prompts: [
            { q: "Why check the exact error message when a constraint test fails?", a: "Any error makes 'it failed' true, including a typo in the SQL. Matching the constraint's message proves the right rule refused it." },
            { q: "What is a control test, in database testing?", a: "A valid insert next to the invalid ones, proving the table accepts good rows and isn't rejecting everything." },
                { q: "How many failing tests should each constraint get?", a: "At least one: an insert that breaks it and must be refused." },
                { q: "Why wrap database tests in BEGIN … ROLLBACK?", a: "So they leave no data behind and don't affect the next test." },
                { q: "What does `INSERT 0 1` mean?", a: "One row was inserted." },
              ],
              lesson: "Every constraint gets one test that should fail.",
            },
            {
              id: "persistence", label: "Persistence test", title: "Does the data survive a restart?",
              date: "2026-12-21", project: "Hexmoire",
              notes: `- Insert a row, run \`docker compose down\`, then \`docker compose up -d --wait\`, then SELECT again.
- \`down\` removes the containers but **keeps the volume**, so the row survives.
- \`down -v\` also deletes the volume, so the tables and the row are gone.

- This is the **D in ACID** (durability): once committed, data survives a crash or restart. The test checks the Docker side of it: the data lives in a **volume**, outside the container's writable layer
- The container is disposable; the volume is the state. Anything written inside the container but not in a volume is gone after \`down\`

Philosophies behind it:

- **Test the failure path, not just the happy path**: restarts happen; prove the data survives one before you rely on it
- **Separate compute from state** ("cattle, not pets"): containers are replaceable; data lives somewhere that outlasts them
- **Know your destructive commands**: \`down -v\` is the one that deletes data, so it's the one to test on purpose`,
              prompts: [
            { q: "Which letter of ACID does the restart test check, and where must the data live for it to pass?", a: "D, durability. In a volume, not the container's writable layer." },
                { q: "`docker compose down` vs `docker compose down -v`: what happens to the data?", a: "down keeps the named volume, so data survives. down -v deletes the volume and the data with it." },
                { q: "Describe the persistence test in three commands.", a: "docker compose down → docker compose up -d --wait → SELECT the row again." },
              ],
            },
            {
              id: "db-test-checklist", label: "Industry test checklist", title: "How the industry tests databases",
              date: "2026-12-21", project: "Hexmoire",
              notes: `A four-part checklist, in the order I'll need it:

- **A. Schema correctness (now)**: init runs clean from an empty data dir; every table matches the schema doc; a happy-path insert per table; one failing test per constraint; RESTRICT checked; tests inside BEGIN … ROLLBACK; tests live in the repo and run with one command.
- **B. Automation (once Python uses the database)**: pytest against a throwaway Postgres container (same version as production, not SQLite or a mock); tests don't depend on order; CI runs them on every push.
- **C. Schema changes**: a migration tool (Alembic); one numbered migration per change in git; migrations from zero equal schema.sql; a rollback plan; migration SQL reviewed in a PR.
- **D. Before AWS**: staging rehearses migrations; backups run and a restore was tested; main queries checked with EXPLAIN ANALYZE; the app connects as a limited user.

Philosophies behind it:

- **Production parity** (the Twelve-Factor app's dev/prod parity): test against the same database engine and version you run, because SQLite or a mock behaves differently from Postgres (types, locking, constraints)
- **Shift left**: catch schema mistakes with cheap tests now, not in production
- **Automate what you repeat**: if a check is worth doing twice, it belongs in the test suite and CI
- **Independent tests**: no test may rely on another's leftovers; each one sets up and cleans up its own data
- **Reversibility**: every migration needs a way back (or a tested restore) before it touches real data`,
              asked: [
                { q: "How does the industry test whether their tables work?", a: "In layers: schema correctness, then automated tests against real Postgres, then migration testing, then staging and backups before production." },
              ],
              prompts: [
            { q: "Why test against the same Postgres version as production instead of SQLite or a mock?", a: "Production parity: engines differ in types, locking and constraints, so a test on a different engine can pass while production fails." },
                { q: "Why test against a real Postgres container instead of SQLite or a mock?", a: "Constraints, types and SQL behaviour differ between databases; only the real one proves the schema works." },
                { q: "Name the four stages of the database test checklist.", a: "Schema correctness → automation → schema changes (migrations) → before shipping (staging, backups, limited users)." },
              ],
            },
          ],
        },
        {
          id: "sql-commands", label: "SQL commands",
          blurb: "Statements worth knowing beyond CREATE TABLE.",
          entries: [
            {
              id: "sql-cmds", label: "Useful statements", title: "Other important SQL commands",
              date: "2026-12-21", project: "Hexmoire",
              notes: `- \`ALTER TABLE\`: change a table after creation (ADD COLUMN, ADD CONSTRAINT, DROP COLUMN). Migrations use it constantly.
- \`INSERT … RETURNING id\`: gives back the generated id right away, no second query.
- \`INSERT … ON CONFLICT DO NOTHING\`: skips a row that would break a unique rule. \`DO UPDATE\` is the "upsert". Fits fetch, where the same sha256 shouldn't make a second row.
- \`CREATE INDEX\`: speeds up lookups. A partial index adds a WHERE clause.
- \`EXPLAIN\` / \`EXPLAIN ANALYZE\`: show how Postgres runs a query, for when something is slow.
- \`WITH\` (common table expressions): name a subquery so a long query reads in steps.
- \`CREATE EXTENSION\`: turns on add-ons such as pgvector.`,
              prompts: [
                { q: "How do you get the generated id back from an INSERT without a second query?", a: "INSERT … RETURNING id" },
                { q: "What's an upsert, and how is it written in Postgres?", a: "Insert, or update if the row already exists: INSERT … ON CONFLICT (…) DO UPDATE SET …" },
                { q: "A query is slow. Which command shows how Postgres runs it?", a: "EXPLAIN ANALYZE" },
              ],
            },
            {
              id: "acid", label: "Transactions & ACID", title: "Transactions and ACID",
              date: "2026-12-21", project: "Hexmoire",
              notes: `ACID is how a database handles transactions: **A**tomic, **C**onsistent, **I**solated, **D**urable.

\`BEGIN\` / \`COMMIT\` / \`ROLLBACK\` group statements so they all succeed or all undo. That's the A.

The other three letters:

- **C**onsistent: a transaction moves the database from one valid state to another. Every constraint (NOT NULL, UNIQUE, FK, CHECK) holds at the end, or the whole transaction is rejected
- **I**solated: transactions running at the same time don't see each other's half-finished work. How strictly is set by the **isolation level**
- **D**urable: once \`COMMIT\` returns, the change survives a crash or a power cut

Example: moving a rule from one document version to another is two statements (delete the old link, insert the new one). Inside one transaction, nobody ever sees the rule linked to neither or both.

\`\`\`sql
BEGIN;
DELETE FROM links WHERE id = 1;
INSERT INTO links (rule_id, version_id) VALUES (7, 2);
COMMIT;      -- or ROLLBACK; and neither change happened
\`\`\`

How Postgres delivers each letter is still in Open questions ("ACID in Postgres").`,
              prompts: [
                { q: "What do the C, I and D in ACID mean?", a: "Consistent: constraints hold after every transaction. Isolated: concurrent transactions don't see each other's unfinished work. Durable: once COMMIT returns, the change survives a crash." },
                { q: "What does ACID stand for?", a: "Atomic, Consistent, Isolated, Durable." },
                { q: "Which statements make a group of changes atomic?", a: "BEGIN … COMMIT, or ROLLBACK to undo all of them." },
              ],
            },
            {
              id: "migrations", label: "Migration files", title: "What a migration file is",
              date: "2026-12-21", project: "Hexmoire",
              notes: `A migration file is a script that changes the database structure by one step. Keep them in git, one per change; a migration tool runs them in order.

schema.sql builds a database from nothing; migrations change one that already holds data.`,
              prompts: [
                { q: "What is a migration file?", a: "A script that changes the database structure by one step, kept in git and run in order by a migration tool." },
                { q: "Why can't you just edit schema.sql once a database has real data?", a: "schema.sql only runs on an empty database; changing a live one needs a migration (e.g. ALTER TABLE) that keeps the data." },
              ],
            },
            {
              id: "alembic", label: "Alembic", title: "Alembic and the migrations folder",
              date: "2026-12-25", project: "Hexmoire",
              notes: `Migration files are version-controlled scripts that change the database schema, for example adding a table or a column. The change has to reach every copy of the database: my laptop, CI, dev and production.

**Alembic** is the usual Python tool: a library and command-line tool that creates migration files and applies or rolls them back.

\`\`\`
backend/
    alembic.ini            # config: where migrations live, DB connection
    migrations/
        env.py             # how Alembic connects to the DB / finds models
        script.py.mako     # template for new migration files
        versions/          # the migration files, one per change
\`\`\`

Practice: never change a migration that has already run in a shared environment (production, staging, CI). Write a new one instead.`,
              prompts: [
                { q: "What does Alembic do?", a: "Creates migration files and applies or rolls them back, in order." },
                { q: "Where do the migration files go in an Alembic setup?", a: "migrations/versions/, one file per change." },
                { q: "A migration already ran on staging and has a mistake. Do you edit it?", a: "No. Never change a migration that ran in a shared environment; write a new migration that fixes it." },
              ],
              lesson: "Once a migration has run anywhere shared, it's frozen.",
            },
          ],
        },
        {
          id: "sql-roles", label: "Roles & privileges",
          blurb: "Who can log in and what they may do. Not needed for Phase 0; needed before RDS.",
          entries: [
            {
              id: "role-vs-db", label: "POSTGRES_USER vs _DB", title: "POSTGRES_USER vs POSTGRES_DB",
              date: "2026-12-27", project: "Hexmoire",
              notes: `- **POSTGRES_USER** creates a **role** (Postgres's word for a user account) that can log in.
- **POSTGRES_DB** creates a **database** (a separate set of tables).
- One server holds many databases (hexmoire, postgres, template0, template1).
- A role isn't tied to one database: it can use any database it has been granted access to.
- Both are created once, on the first start of an empty volume.`,
              prompts: [
                { q: "What does POSTGRES_USER create, and what does POSTGRES_DB create?", a: "POSTGRES_USER: a role that can log in. POSTGRES_DB: a database." },
                { q: "Is a role tied to one database?", a: "No: it can use any database it has been granted access to." },
              ],
            },
            {
              id: "bootstrap-superuser", label: "Why it's a superuser", title: "Why POSTGRES_USER is a superuser",
              date: "2026-12-27", project: "Hexmoire",
              notes: `It isn't a setting. The image's startup script runs \`initdb --username=$POSTGRES_USER\`, and initdb makes the first role a superuser (the **bootstrap superuser**), whatever its name.

- POSTGRES_USER unset: the name is postgres. POSTGRES_DB unset: the database is named after the user.
- The script then creates the database and runs the files in \`/docker-entrypoint-initdb.d/\` as that role.
- To get a limited user: create another role without SUPERUSER and grant it only what it needs.
- Check: \`\\du\` in psql shows the role with the Superuser attribute.`,
              prompts: [
                { q: "Why is the POSTGRES_USER role a superuser?", a: "initdb makes the first role it creates the bootstrap superuser, whatever its name." },
                { q: "Which psql command lists roles and their attributes?", a: "\\du" },
              ],
            },
            {
              id: "why-roles", label: "Least privilege", title: "Why have different database users",
              date: "2026-12-27", project: "Hexmoire",
              notes: `- **Least privilege**: a leaked app password can't drop tables or read everything.
- **Separate jobs**: the app, migrations, read-only reports.
- Containment, audit logs, and sharing one server between apps.

What a superuser can do that the app never needs:

- DROP TABLE and DROP DATABASE
- CREATE ROLE and DROP ROLE
- Bypass every permission check
- Read and write server files, run programs (\`COPY ... TO PROGRAM\`)

From the test checklist (part D): "The app connects as a limited database user, and no passwords sit in init scripts."`,
              prompts: [
                { q: "Why shouldn't the app connect as the superuser?", a: "Least privilege: if its password leaks, the attacker could drop tables, create roles, bypass permissions and even run programs." },
                { q: "Name three things a superuser can do that the app never needs.", a: "DROP TABLE/DATABASE, CREATE/DROP ROLE, bypass permission checks, read/write server files or run programs (COPY ... TO PROGRAM)." },
              ],
              lesson: "Give each job its own role with only the rights it needs.",
            },
            {
              id: "grant-levels", label: "GRANT & its levels", title: "Authorization levels, and where roles are managed",
              date: "2026-12-27", project: "Hexmoire",
              notes: `A role has no rights until it's granted some. Levels:

- **Database**: CONNECT, CREATE
- **Schema**: USAGE, CREATE
- **Table**: SELECT, INSERT, UPDATE, DELETE, TRUNCATE
- **Column**, and **row** (row-level security policies)

Ready-made roles: \`pg_read_all_data\`, \`pg_write_all_data\`. **Group roles**: a role with no login that other roles join, so rights are managed in one place.

Defined in SQL by a role with enough power: \`CREATE ROLE ... LOGIN PASSWORD ...\` and \`GRANT ...\`. Places it can live: psql by hand; a file in \`/docker-entrypoint-initdb.d/\` (local only, no real passwords); Alembic migrations; Terraform (Postgres provider, passwords from Secrets Manager); the RDS master user (IAM database authentication is an option).

Look: \`\\du\` lists roles, \`\\dp\` lists table privileges. Docs: PostgreSQL "Database Roles", "Privileges", GRANT, "Row Security Policies".`,
              prompts: [
                { q: "Name the levels privileges can be granted at.", a: "Database, schema, table, column, and row (row-level security)." },
                { q: "What is a group role?", a: "A role with no login that other roles join, so rights are managed in one place." },
                { q: "Which psql command lists table privileges?", a: "\\dp" },
              ],
            },
            {
              id: "roles-proposal", label: "Hexmoire roles (idea)", title: "Hexmoire roles in Phase 6 (a proposal, not decided)",
              date: "2026-12-27", project: "Hexmoire",
              notes: `- **Read-only role**: rules, rule_references, cards, documents, document_versions (active rows)
- **Ingestion role**: writes documents, document_versions, discovered_links, sync_runs, rules
- Refused to the read-only role: discovered_links, sync_runs, users, conversations, messages, feedback
- config.py would need a second set of credentials for an admin or migration role.`,
              prompts: [
                { q: "In the proposal, which two roles would the Hexmoire app use?", a: "A read-only role for answering (rules, cards, active documents) and an ingestion role that writes documents, versions, links, sync runs and rules." },
              ],
            },
          ],
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "docker", label: "Docker", icon: "containers", row: 2.6,
      blurb: "Running Postgres in a container: images, the compose file, the commands, and healthchecks.",
      topics: [
        {
          id: "docker-images", label: "Images & builds",
          blurb: "What an image is, and Dockerfile vs Compose.",
          entries: [
            {
              id: "image-vs-container", label: "Image vs container", title: "Image vs container",
              date: "2026-12-18", project: "Hexmoire", commits: ["046f3b5"],
              notes: `- An **image** is a read-only template: the packaged app.
- A **container** is a running copy of an image.

Compose **pulls** a pre-built image (\`image: postgres:18\`); a Dockerfile **builds** one.`,
              misstep: {
                believed: "The Postgres image came from \"the Dockerfile\".",
                actually: "Compose pulled a pre-built image from a registry. A Dockerfile is only for building your own image.",
              },
              prompts: [
                { q: "Image vs container, in one line each.", a: "Image: a read-only template. Container: a running copy of it." },
                { q: "With `image: postgres:18` in compose, where does the image come from?", a: "It's pulled pre-built from a registry (Docker Hub). No Dockerfile is involved." },
              ],
            },
            {
              id: "dockerfile-vs-compose", label: "Dockerfile vs Compose", title: "Dockerfile vs docker-compose.yml",
              date: "2026-12-18", project: "Hexmoire",
              notes: `**Dockerfile**

- Builds one image.
- Plain text, one instruction per line (FROM, COPY, RUN). Not YAML.
- Procedural: runs top to bottom; order matters (layers and caching).
- Runs at build time (\`docker build\`). Produces an image.

**docker-compose.yml**

- Runs containers and wires them together (ports, volumes, environment).
- YAML: indentation sets the level.
- Declarative: describes the end state; key order doesn't matter.
- Runs at run time (\`docker compose up\`). Produces containers, networks, volumes.

**How they connect**

- \`build: ./backend\` builds from the Dockerfile in that folder, then runs it.
- \`image: postgres:18\` skips the Dockerfile and uses someone else's image.
- Same idea, different spelling: \`ENV\`/\`environment:\`, \`HEALTHCHECK\`/\`healthcheck:\`, \`EXPOSE\`/\`ports:\` (EXPOSE only documents a port; ports: publishes it).
- AWS analogy: Dockerfile ≈ the build that makes an image in ECR; compose file ≈ an ECS task definition.`,
              prompts: [
                { q: "Build time or run time: Dockerfile? Compose?", a: "Dockerfile: build time (docker build → image). Compose: run time (docker compose up → containers)." },
                { q: "Procedural or declarative: Dockerfile? Compose?", a: "Dockerfile is procedural (order matters). Compose is declarative (describes the end state)." },
                { q: "EXPOSE vs ports:, what's the difference?", a: "EXPOSE only documents a port; ports: actually publishes it on the host." },
                { q: "What's the AWS analogy for each?", a: "Dockerfile ≈ the build that puts an image in ECR. Compose file ≈ an ECS task definition." },
              ],
              lesson: "Compose pulls or runs images; a Dockerfile builds one.",
            },
          ],
        },
        {
          id: "docker-compose-file", label: "The compose file",
          blurb: "What's in docker-compose.yml for Hexmoire's database.",
          entries: [
            {
              id: "compose-anatomy", label: "Compose file anatomy", title: "Anatomy of a compose file",
              date: "2026-12-18", project: "Hexmoire", commits: ["046f3b5"],
              notes: `Three kinds of names: keys Compose fixes, names you choose, and names the image defines.

\`\`\`yml
name: hexmoire                 # optional: the project name

services:                      # top-level key (fixed)
  db:                          # YOUR name for the service
    image: postgres:18         # service-level keys (fixed)
    environment:
      POSTGRES_USER: hexmoire  # names defined by the IMAGE
    ports: [...]
    volumes: [...]
    healthcheck: {...}         # nested keys (fixed)

volumes:                       # top-level key (fixed)
  pgdata:                      # YOUR name for the volume
\`\`\`

Other top-level keys: \`networks\`, \`configs\`, \`secrets\`. Validate the file with \`docker compose config\`.`,
              prompts: [
                { q: "In `services: db: image: postgres:18`, which names are fixed by Compose and which did you choose?", a: "services and image are fixed keys; db is your name for the service." },
                { q: "Who defines POSTGRES_USER?", a: "The Postgres image. Compose just passes environment variables through." },
                { q: "Which command checks a compose file for mistakes?", a: "docker compose config" },
              ],
            },
            {
              id: "volumes", label: "Volumes & mounts", title: "Named volumes and bind mounts",
              date: "2026-12-18", project: "Hexmoire",
              notes: `- A **named volume** keeps data outside the container, so it survives the container being removed.
- Postgres 18 images keep data under \`/var/lib/postgresql\` (the path changed in 18; check the image docs).
- A **bind mount** maps a host file or folder into the container. It needs an absolute path, which is why \`$(pwd)\` is used with \`docker run\`.
- \`:ro\` mounts read-only.

Checked in the official image's source (docker-library/postgres): in 18+, \`PGDATA\` is \`/var/lib/postgresql/18/docker\` and the image's \`VOLUME\` moved from \`/var/lib/postgresql/data\` up to \`/var/lib/postgresql\`.

- So for 18, mount the volume at \`/var/lib/postgresql\`, not \`.../data\` (the path for 17 and older)
- The data sits in a folder per major version, so a later \`pg_upgrade\` can keep the old and new versions side by side on one mount
- An 18 container **refuses to start** if it finds old-layout data. Upgrading the image doesn't upgrade the data: dump and restore into a fresh volume, or run \`pg_upgrade\`

\`\`\`yml
volumes:
  - pgdata:/var/lib/postgresql     # Postgres 18+
\`\`\``,
              prompts: [
                { q: "Where do you mount the data volume for the postgres:18 image, and why did it change?", a: "At /var/lib/postgresql. In 18+ PGDATA became /var/lib/postgresql/18/docker (one folder per major version), so pg_upgrade can work on a single mount." },
                { q: "Named volume vs bind mount?", a: "A named volume is storage Docker manages (survives the container). A bind mount maps a specific host path into the container." },
                { q: "Why does `docker run -v` use `$(pwd)` for a bind mount?", a: "Bind mounts need an absolute path; $(pwd) builds one." },
                { q: "Where does Postgres 18 keep its data inside the container?", a: "Under /var/lib/postgresql (changed in Postgres 18)." },
              ],
            },
            {
              id: "ports", label: "Ports & loopback", title: "Publishing ports, and loopback",
              date: "2026-12-18", project: "Hexmoire",
              notes: `- \`127.0.0.1:5432:5432\` publishes container port 5432 on host port 5432, **on this machine only** (loopback).
- Format: \`host_ip:host_port:container_port\`.
- One program per port at a time: the throwaway test database used 5433 so it didn't clash with the real one on 5432. If another Postgres (e.g. a different project's) holds 5432, stop it first.

- Without an IP (\`"5432:5432"\`), Docker publishes on **every** network interface (\`0.0.0.0\`), so other machines on the network can reach it. \`docker compose ps\` then shows \`0.0.0.0:5432->5432/tcp\`. Databases get the \`127.0.0.1:\` prefix
- \`"5432"\` alone: Docker picks a random free host port. \`docker compose port db 5432\` tells you which (checked in the Compose networking docs)
- Check what's holding a port on the Mac: \`lsof -i :5432\``,
              prompts: [
                { q: "What does `127.0.0.1:5432:5432` mean?", a: "Publish container port 5432 on host port 5432, reachable only from this machine (loopback)." },
                { q: "Why did the test container use `-p 5433:5432`?", a: "Port 5432 on the host was already taken by the main database; one program per port." },
              ],
            },
            {
              id: "env-files", label: ".env & .env.example", title: ".env and .env.example",
              date: "2026-12-24", project: "Hexmoire", commits: ["04d6a9a"],
              notes: `- The database password lives in \`.env\`, which git ignores.
- Compose reads \`.env\` from the compose file's folder.
- \`.env.example\` is committed: it tells someone who clones the repo which variables to supply, with placeholders instead of secrets.

Two different things are both called "env files" (checked in the Compose docs, "Environment variables"):

| | \`.env\` in the project folder | \`env_file:\` under a service |
| --- | --- | --- |
| What it feeds | **Compose itself**: fills \`$\{VAR}\` placeholders in the compose file (interpolation) | **The container**: every line becomes an environment variable inside it |
| Reaches the container? | Only if the compose file passes it on, e.g. \`POSTGRES_PASSWORD: $\{POSTGRES_PASSWORD}\` | Yes, directly |

<<diagram:env-two-jobs>>

- Where Compose looks for \`.env\`: \`--project-directory\` if given, else the folder of the first \`-f\` file, else the current folder
- When filling placeholders, your shell's variables win over \`.env\`. \`--env-file other.env\` replaces \`.env\`
- Inside the container: \`environment:\` wins over \`env_file:\`, which wins over the image's \`ENV\`
- \`docker compose config --environment\` shows which values Compose actually used`,
              asked: [
                { q: "What is .env.example for?", a: "It lists the variables someone who clones the repo must supply, without the secrets." },
              ],
              prompts: [
                { q: "What's the difference between the .env file and env_file: in Compose?", a: ".env feeds Compose's own $\{VAR} interpolation in the compose file; env_file: loads variables into a container's environment." },
                { q: ".env vs .env.example: which is committed, and why?", a: ".env.example is committed (placeholders only, documents what's needed). .env holds real secrets and is git-ignored." },
                { q: "Where does Compose look for .env?", a: "In the compose file's folder." },
              ],
            },
          ],
        },
        {
          id: "docker-commands", label: "Commands",
          blurb: "The commands to run, check and get inside the database container.",
          entries: [
            {
              id: "compose-lifecycle", label: "Start to finish", title: "A session, start to finish",
              date: "2026-12-21", project: "Hexmoire",
              notes: `\`\`\`bash
open -a Docker          # start Docker Desktop
docker compose up -d    # create and start what's missing, in the background
docker compose ps       # check it's running
docker compose logs db  # read Postgres's output (db = the service name)
docker compose down     # stop and remove containers, keep the data
\`\`\`

- \`up\` creates whatever is missing; \`-d\` (detach) runs it in the background. Without \`-d\`, logs stream into the terminal.

What each command keeps (checked in the Compose docs, "Getting started"):

| Command | Containers | Named volume (the data) | Network |
| --- | --- | --- | --- |
| \`docker compose stop\` | stopped, kept | kept | kept |
| \`docker compose start\` | started again | kept | kept |
| \`docker compose down\` | removed | **kept** | removed |
| \`docker compose down -v\` | removed | **deleted** | removed |

<<diagram:compose-lifecycle>>

- \`down\` throws away each container's writable layer. Only what's in a volume survives
- \`up -d --wait\` returns once the services are running, or healthy if they have a healthcheck`,
              prompts: [
                { q: "What's the difference between docker compose stop, down and down -v?", a: "stop keeps the containers (just stopped). down removes containers and the network but keeps named volumes. down -v also deletes the named volumes, so the data is gone." },
                { q: "What does `-d` do in `docker compose up -d`?", a: "Detach: runs containers in the background instead of streaming logs to the terminal." },
                { q: "In `docker compose logs db`, what is `db`?", a: "The service name from the compose file." },
              ],
            },
            {
              id: "inspect-cmds", label: "Looking around", title: "Seeing what's running",
              date: "2026-12-21", project: "Hexmoire",
              notes: `\`\`\`bash
docker ps -a                    # every container, running and stopped
docker ps --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"
docker images                   # images on this machine
docker compose ls               # compose projects running on this machine
\`\`\``,
              prompts: [
                { q: "Which command lists stopped containers too?", a: "docker ps -a" },
                { q: "How do you list the compose projects running on this machine?", a: "docker compose ls" },
              ],
            },
            {
              id: "exec-psql", label: "exec into psql", title: "Running psql inside the container",
              date: "2026-12-21", project: "Hexmoire",
              notes: `\`\`\`bash
docker compose exec db psql -U hexmoire -d hexmoire
\`\`\`

- \`exec\`: run a command inside a running container.
- \`db\`: which service's container.
- \`psql\`: Postgres's terminal client.
- \`-U hexmoire\`: log in as this user (from POSTGRES_USER).
- \`-d hexmoire\`: connect to this database (from POSTGRES_DB).
- Add \`-c "SELECT …"\` to run one statement and exit.`,
              prompts: [
                { q: "Write the command to open a SQL prompt in the `db` service as user `hexmoire`.", a: "docker compose exec db psql -U hexmoire -d hexmoire" },
                { q: "What does `exec` do?", a: "Runs a command inside a container that's already running." },
              ],
            },
            {
              id: "run-rm", label: "Throwaway container", title: "A throwaway test database with docker run",
              date: "2026-12-21", project: "Hexmoire",
              notes: `\`\`\`bash
docker run --rm -d \\
  --name hexmoire-db-test \\
  -e POSTGRES_USER=test -e POSTGRES_PASSWORD=test -e POSTGRES_DB=hexmoire_test \\
  -p 5433:5432 \\
  -v "$(pwd)/backend/db/schema.sql:/docker-entrypoint-initdb.d/01-schema.sql:ro" \\
  postgres:18
\`\`\`

- \`--rm\`: delete the container (and the image's anonymous volume) when it stops.
- \`-d\`: background. \`-e\`: first-start credentials. \`-p 5433:5432\`: host 5433 → container 5432.
- \`-v\`: mount the schema into the init folder, read-only.

Philosophies behind it:

- **Disposable environments**: a test database you can create and destroy in seconds means every run starts clean, with no leftovers from the last one
- **Production parity**: the same \`postgres:18\` image as the real database, not a lookalike
- **Isolation by port and name**: 5433 and \`hexmoire-db-test\` keep the throwaway copy from touching the real database on 5432`,
              prompts: [
            { q: "Why does the test database run on port 5433 with its own container name?", a: "Isolation: it can't collide with or touch the real database on 5432." },
                { q: "What does `--rm` do?", a: "Deletes the container, and its anonymous volume, when it stops: nothing is left behind." },
                { q: "Why run tests in a throwaway container instead of the real database?", a: "Tests can break things freely, and the real data is never touched." },
              ],
            },
          ],
        },
        {
          id: "docker-health", label: "Healthchecks",
          blurb: "A container that's running isn't necessarily ready.",
          entries: [
            {
              id: "healthcheck", label: "Running vs ready", title: "Healthchecks: running is not ready",
              date: "2026-12-22", project: "Hexmoire", commits: ["427fdaf"],
              notes: `The Postgres process starts within a second, then spends a few more seconds setting up. A healthcheck is a command Docker runs inside the container on a timer to mark it \`healthy\` or \`unhealthy\`.

\`\`\`yml
healthcheck:
  test: ["CMD-SHELL", "pg_isready -h localhost -U $$POSTGRES_USER -d $$POSTGRES_DB"]
  interval: 5s
  timeout: 5s
  retries: 5
\`\`\`

- \`pg_isready\` exits 0 when the server accepts connections.
- \`docker compose up -d --wait\` blocks until the service is healthy.
- Proof (12-24): a fresh volume (\`down -v\`, then \`up -d --wait\`) went healthy in about 5 seconds with all four tables present.

Making another service wait for it (pattern from the Compose docs):

\`\`\`yml
services:
  app:
    depends_on:
      db:
        condition: service_healthy   # start app only once db's healthcheck passes
\`\`\`

- Plain \`depends_on: [db]\` only waits for the db container to **start**, not to be ready. \`condition: service_healthy\` is what makes the healthcheck matter to other services`,
              asked: [
                { q: "What is a container healthcheck?", a: "A command Docker runs inside the container on a repeating timer to decide if the program works; Docker records the result as a status." },
                { q: "What is --wait?", a: "A flag for docker compose up that blocks until the services are healthy." },
              ],
              prompts: [
                { q: "How do you make one Compose service wait until the database is actually ready?", a: "Give db a healthcheck, and in the other service use depends_on: db: condition: service_healthy. Plain depends_on only waits for the container to start." },
                { q: "Why isn't 'running' the same as 'ready' for Postgres?", a: "The process starts in a second but needs a few more seconds to set up before it accepts connections." },
                { q: "Which program does the Postgres healthcheck use, and what does it report?", a: "pg_isready: exits 0 when the server accepts connections." },
                { q: "What does `docker compose up -d --wait` add?", a: "It blocks until the services report healthy." },
              ],
              lesson: "Check readiness the way the app will connect.",
            },
            {
              id: "healthcheck-keys", label: "Healthcheck keys", title: "Where the healthcheck goes, and its keys",
              date: "2026-12-24", project: "Hexmoire", commits: ["427fdaf"],
              notes: `- It goes **under the service**, lined up with \`volumes:\`, not at the top level.
- YAML has no keywords. Compose defines the keys it accepts: \`test\`, \`interval\`, \`timeout\`, \`retries\`, \`start_period\` (and \`start_interval\`). An unknown key is an error.
- \`CMD-SHELL\` and \`pg_isready\` are **values**, not keys. \`CMD-SHELL\` runs the next string through a shell (others: \`CMD\`, \`NONE\`).
- \`$$\` stops Compose from expanding a variable, so the container's shell does it instead.
- \`-h localhost\` makes the check go over the network, like the Python app will.

Checked in Compose's own source and tests:

- \`start_period\`: a grace period while the app boots. Failed checks during it don't count toward \`retries\`; the first success ends it
- \`start_interval\`: how often to check **during** \`start_period\`. It needs \`start_period\`: without it Compose stops with "healthcheck.start_interval requires healthcheck.start_period to be set"
- After the start period, checks run every \`interval\` again

\`\`\`yml
healthcheck:
  test: ["CMD-SHELL", "pg_isready -h localhost -U $$POSTGRES_USER"]
  interval: 30s        # steady state
  start_period: 10s    # boot grace
  start_interval: 1s   # quick checks while booting, so --wait returns sooner
\`\`\``,
              asked: [
                { q: "Where does the healthcheck go?", a: "Under the service, lined up with volumes:, not at the top level." },
                { q: "Is healthcheck a keyword?", a: "YAML has no keywords; Compose defines the keys it accepts. healthcheck is one of them." },
              ],
              prompts: [
                { q: "What does start_interval do, and what does it need?", a: "It sets how often the healthcheck runs during start_period, so a service is marked healthy sooner. It requires start_period; Compose rejects it alone." },
                { q: "Why write `$$POSTGRES_USER` instead of `$POSTGRES_USER` in a healthcheck?", a: "$$ stops Compose expanding it from the host, so the container's shell expands it." },
                { q: "Name the healthcheck keys.", a: "test, interval, timeout, retries, start_period (and start_interval)." },
                { q: "Is `CMD-SHELL` a key?", a: "No, it's a value: the first item of the test list, meaning 'run the next string through a shell'." },
                { q: "Why add `-h localhost` to pg_isready?", a: "So the check connects over the network, the same way the app will." },
              ],
            },
            {
              id: "aws-health", label: "Health checks on AWS", title: "The same idea on AWS",
              date: "2026-12-22", project: "Hexmoire",
              notes: `AWS uses the same idea: **ALB target-group health checks** decide which targets get traffic, and **ECS task health checks** decide whether a task is healthy.`,
              asked: [
                { q: "How does AWS use the same idea?", a: "ALB target-group health checks and ECS task health checks." },
              ],
            },
          ],
        },
        {
          id: "docker-aws", label: "On AWS",
          blurb: "Where the Compose ideas reappear on AWS.",
          entries: [
            {
              id: "ecs-taskdef", label: "ECS task definition", title: "What an ECS task definition is",
              date: "2026-12-27", project: "Hexmoire",
              notes: `ECS is Elastic Container Service. A **task definition** is the blueprint for running containers: the same job as one service entry in docker-compose.yml (image, ports, environment, logging).

Two sections matter for config:

- **environment**: plain name and value pairs, like \`environment:\` in Compose. Example: the RDS host.
- **secrets**: a name plus a pointer (ARN) to Secrets Manager or SSM Parameter Store. ECS fetches the value at launch. Example: the password.

In Terraform: \`aws_ecs_task_definition\`, with \`container_definitions\` as JSON. ("Block" here means a section of the definition, not a Terraform HCL block.)

config.py doesn't change on AWS: same variable names, different source. RDS often needs an SSL option in the connection; check the RDS docs in Phase 6.`,
              prompts: [
                { q: "What's the Compose equivalent of an ECS task definition?", a: "One service entry in docker-compose.yml: image, ports, environment, logging." },
                { q: "environment vs secrets in a task definition?", a: "environment: plain values. secrets: a pointer (ARN) to Secrets Manager or SSM; ECS fetches the value at launch." },
                { q: "Does config.py change when Hexmoire moves to ECS?", a: "No: same variable names, they just come from the task definition instead of .env." },
              ],
            },
          ],
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "python", label: "Python & tooling", icon: "terminal", row: 4.9,
      blurb: "Phase 0's last step: connecting Python to Postgres. Drivers, config.py and .env, uv, and pytest.",
      topics: [
        {
          id: "py-drivers", label: "Postgres & drivers",
          blurb: "What Postgres is, what a driver does, and why psycopg 3.",
          entries: [
            {
              id: "what-postgres", label: "What Postgres is", title: "What Postgres is, and the words around it",
              date: "2026-12-27", project: "Hexmoire",
              notes: `- Postgres is a **DBMS** (database management system). It's relational, so an **RDBMS**.
- It runs as a **server**: a program that listens on port 5432.
- One server holds many **databases** (hexmoire, postgres, template0, template1). \`\\l\` in psql lists them.
- It isn't a framework. Frameworks and ORMs (SQLAlchemy, Django) are Python libraries that sit above the driver.
- **SQLite** is also a DBMS, but it has no server: it's a library that reads one file inside your program.

The words:

- **client**: the program that connects (psql, my Python code)
- **driver**: the library that lets one language talk to the server
- **ORM / framework**: an optional layer above the driver that lets you work with Python classes`,
              prompts: [
                { q: "Is Postgres a framework, a DBMS or a driver?", a: "A DBMS (relational, so an RDBMS). It runs as a server on port 5432." },
                { q: "How is SQLite different from Postgres?", a: "SQLite has no server: it's a library that reads one file inside your program." },
                { q: "Where does an ORM like SQLAlchemy sit?", a: "Above the driver: your code → ORM (optional) → driver → network → Postgres." },
              ],
            },
            {
              id: "db-families", label: "Kinds of databases", title: "Families of databases",
              date: "2026-12-21", week: true, project: "Hexmoire",
              notes: `- **Relational**: Postgres, MySQL / MariaDB, SQLite, SQL Server
- **Vector**: pgvector (a Postgres extension), Pinecone. FAISS is a library rather than a database.
- **Document (NoSQL)**: MongoDB, Amazon DynamoDB, Firestore
- **Key-value**: Redis / Valkey, Memcached
- **Graph** and **time series**: their own families (not filled in yet)

Worth knowing for each: the port its server listens on.`,
              prompts: [
                { q: "Name the family of each: MongoDB, Redis, pgvector, SQLite.", a: "Document (NoSQL), key-value, vector, relational." },
                { q: "Is FAISS a database?", a: "No, it's a library for vector search, not a database server." },
              ],
            },
            {
              id: "db-driver", label: "What a driver does", title: "What a database driver does",
              date: "2026-12-27", project: "Hexmoire",
              notes: `A driver is software that lets your program talk to something that speaks a different language, like a printer driver.

A database driver:

- **Connects**: opens a TCP connection to localhost:5432
- **Authenticates**: user and password (a SCRAM handshake)
- **Sends the query**: packs SQL into Postgres's wire protocol
- **Converts types**: bigint → int, timestamptz → datetime, NULL → None
- **Reports errors** as Python exceptions (\`psycopg.errors.UniqueViolation\`)
- **Manages the connection**: commit, rollback, close

\`\`\`
Your code ──► SQLAlchemy (optional) ──► driver (psycopg) ──► network (5432) ──► Postgres server
\`\`\``,
              prompts: [
                { q: "Name four jobs of a database driver.", a: "Connect, authenticate, send queries in the wire protocol, convert types, report errors as exceptions, manage commit / rollback / close." },
                { q: "What does the driver turn a Postgres NULL into in Python?", a: "None." },
              ],
            },
            {
              id: "psycopg-vs-asyncpg", label: "psycopg 3 vs asyncpg", title: "Choosing psycopg 3 over asyncpg",
              date: "2026-12-27", project: "Hexmoire", commits: ["cc09f62"],
              notes: `- **psycopg 3**: sync and async, the standard DB-API (PEP 249), \`%s\` placeholders, wraps libpq
- **asyncpg**: async only, its own API, \`$1\` placeholders, its own wire-protocol code (Cython), faster in benchmarks

**Decision: psycopg 3.** The CLI commands (Phases 0–4) are sync, and the Phase 6 web API can use its async side. Alembic works with it without extra setup.

Both are Postgres-only, but they also work with Postgres-compatible systems: RDS / Aurora PostgreSQL, Neon, Supabase, CockroachDB. Other databases have their own drivers: PyMySQL (MySQL), sqlite3 (SQLite), pyodbc (SQL Server), oracledb (Oracle), pymongo (MongoDB).`,
              prompts: [
                { q: "Why did Hexmoire pick psycopg 3 over asyncpg?", a: "It does both sync (the CLI, Phases 0–4) and async (the Phase 6 API), and Alembic works with it without extra setup." },
                { q: "Which placeholder does each use: psycopg 3, asyncpg?", a: "psycopg 3: %s. asyncpg: $1." },
                { q: "Can psycopg talk to Aurora PostgreSQL or Supabase?", a: "Yes: they speak the Postgres wire protocol." },
              ],
              lesson: "Pick the driver that covers the sync CLI now and the async API later.",
            },
            {
              id: "libpq", label: "libpq", title: "What libpq is",
              date: "2026-12-27", project: "Hexmoire",
              notes: `libpq is Postgres's official C client library: the translator Postgres made. It handles the client side: connecting, authenticating, SSL and the wire protocol. psql is built on it, and psycopg uses it.

Postgres has two halves:

- **Server** (the postgres program): inside the Docker container
- **Client** (libpq, psql, pg_dump): not on my Mac unless I install it (\`brew install libpq\`)

Python runs on the Mac, so it can't use the container's libpq. The translator has to live on the computer that runs the code.`,
              prompts: [
                { q: "What is libpq?", a: "Postgres's official C client library: connect, authenticate, SSL, wire protocol. psql and psycopg use it." },
                { q: "Postgres runs in Docker. Why can't Python on the Mac use the container's libpq?", a: "libpq is a client library: it has to be on the machine running the client code, and the container's copy isn't on the Mac." },
              ],
            },
            {
              id: "psycopg-installs", label: "plain, [binary], [c]", title: "The three ways to install psycopg 3",
              date: "2026-12-27", project: "Hexmoire", commits: ["cc09f62"],
              notes: `**Binary** means compiled machine code for one OS and CPU (macOS arm64). A **wheel** (.whl) is Python's package format; a binary wheel needs no compiler.

- **psycopg** (plain): pure Python, loads libpq from the system. Fails without it ("no pq wrapper available").
- **psycopg[binary]**: a pre-compiled C module with libpq bundled inside. Nothing else needed. **My choice for local dev.**
- **psycopg[c]**: the C module compiled on my Mac. Needs a compiler, libpq and pg_config.

Binary and c run at the same speed. The difference is which libpq you get and who updates it. With c, I update libpq myself (brew upgrade, OS patches); with binary, libpq is frozen in the wheel until psycopg releases a new one. psycopg's docs suggest a local build for production. A common pattern: binary on the laptop, compiled in the production Docker image (Phase 6).

\`\`\`
cd backend && uv add "psycopg[binary]"
uv run python -c "import psycopg; print(psycopg.__version__, psycopg.pq.__impl__)"
\`\`\`

- The quotes stop zsh reading \`[binary]\` as a file pattern ("no matches found").
- The check prints binary, c, or python (python = the C module is missing). If several are installed, c wins, then binary, then python. \`PSYCOPG_IMPL\` forces one.
- Later, for pooling (Phase 6): \`uv add "psycopg[binary,pool]"\`.`,
              prompts: [
                { q: "What's the difference between psycopg, psycopg[binary] and psycopg[c]?", a: "Plain: pure Python, needs libpq on the system. binary: pre-compiled with libpq bundled. c: compiled on your machine against your libpq." },
                { q: "Why might production use [c] instead of [binary]?", a: "You control libpq updates (security patches); in binary it's frozen in the wheel until psycopg releases." },
                { q: "Why quote \"psycopg[binary]\" in zsh?", a: "Otherwise zsh reads [binary] as a file pattern and fails with 'no matches found'." },
              ],
            },
            {
              id: "conn", label: "conn: a connection", title: "What conn (a connection) is",
              date: "2026-12-27", project: "Hexmoire",
              notes: `\`conn\` is just a variable name (con and c are common too); its type is \`psycopg.Connection\`. A connection is an open, logged-in session between the Python program and the Postgres server. It holds the network link to port 5432, the authenticated session and the current transaction.

Phone call comparison: connect = dial, queries = talk, close = hang up.

- \`conn.execute("SELECT 1")\`: run SQL; returns a **cursor** (the object that holds the results)
- \`.fetchone()\` / \`.fetchall()\`: read one row or all rows from a cursor
- \`conn.commit()\`: save the current transaction; \`conn.rollback()\`: throw it away
- \`conn.close()\`: hang up

Closing matters: every open connection uses server resources, and Postgres caps them (100 by default), so too many gives "too many connections". A **pool** (Phase 6) keeps a few connections open and reuses them.`,
              prompts: [
                { q: "What is a database connection, in one line?", a: "An open, logged-in session between the program and the Postgres server." },
                { q: "What does conn.execute() return?", a: "A cursor, which holds the results; read them with fetchone() or fetchall()." },
                { q: "Why does closing connections matter?", a: "Each uses server resources and Postgres caps them (100 by default); leaking them ends in 'too many connections'." },
              ],
            },
            {
              id: "with-block", label: "The with block", title: "What a with block is",
              date: "2026-12-27", project: "Hexmoire",
              notes: `A \`with\` block sets something up, runs the indented code, then always cleans up, even when an error happens. Anything that works with \`with\` is a **context manager** (docs: "The with statement").

Already in the code: \`with path.open("rb") as f:\` in fetch.py closes the file when the block ends.

\`\`\`
with psycopg.connect(url) as conn:
    conn.execute("SELECT 1")
\`\`\`

- Ends with no error: psycopg 3 **commits** and closes.
- Ends because of an error: it **rolls back** and closes.
- Without \`with\` you'd write try / finally and \`conn.close()\` by hand, and could forget.

For db.py, the caller writes the \`with\`: a \`get_connection()\` that returns a connection its own \`with\` block already closed is useless.`,
              prompts: [
                { q: "What does psycopg 3 do at the end of a with block, with and without an error?", a: "No error: commit and close. Error: roll back and close." },
                { q: "Who should write the with block: get_connection() or its caller? Why?", a: "The caller. If get_connection() used its own with, the connection would be closed before the caller got it." },
                { q: "What is an object that works with `with` called?", a: "A context manager." },
              ],
              lesson: "with = set up, run, always clean up.",
            },
          ],
        },
        {
          id: "py-config", label: "config.py & .env",
          blurb: "Where settings come from, and how .env reaches Python.",
          entries: [
            {
              id: "config-db-files", label: "config.py vs db.py", title: "What config.py and db.py are for",
              date: "2026-12-27", project: "Hexmoire", commits: ["c16712a"],
              notes: `- **config.py**: the one place the app gets its settings. Every other module imports from it.
- **db.py**: opens the connection to Postgres, using the database URL from config.py.
- Terraform comparison: config.py is like variables.tf, db.py like the provider block.
- Both live in \`backend/src/hexmoire/\`, inside the package, so \`from hexmoire.config import ...\` works.

config.py earns its place because fetch.py's constants (DATA_DIR, RECORD_PATH, the rules hub URL) move into it, and more settings are coming (LLM key, embedder, Riot API key, AWS values).

Layout, top to bottom (Python runs the file line by line on import): imports → paths (DATA_DIR, then RECORD_PATH) → fixed constants → values from the environment → values built from those (the database URL). Leave out connecting, creating folders and printing values.

Decision: \`database_url()\` is a function, not a constant, so importing DATA_DIR never demands database credentials. It escapes the user and password with \`quote()\`, so characters like @ and / can't break the URL.

Status: config.py and its tests are committed (drafted with Claude Code). db.py is still empty.`,
              prompts: [
                { q: "What's the job of config.py, and of db.py?", a: "config.py: the one place settings come from. db.py: opens the Postgres connection using config.py's URL." },
                { q: "Why is database_url() a function instead of a DATABASE_URL constant?", a: "So importing config.py (e.g. for DATA_DIR) doesn't demand database credentials, and tests can set the environment before calling it." },
              ],
            },
            {
              id: "env-flow", label: ".env → Python", title: "How .env reaches config.py",
              date: "2026-12-27", project: "Hexmoire",
              notes: `\`.env\` is a plain text file. A running Python process ignores it by default. Getting it in takes two steps, done by different things:

\`\`\`
.env file ──(1: load)──► process environment ──(2: read)──► config.py
\`\`\`

- **Load**: shell export, \`uv run --env-file .env\`, python-dotenv (my choice: \`load_dotenv()\` in config.py), or pydantic-settings (does both steps).
- **Read**: config.py reads \`os.environ\`.

Order of events: values sit in .env → the launcher (Compose, uv run, ECS) gives the new process its environment → config.py reads them → editing .env later changes nothing in a running process; restart it.

Compose already did step 1 for the Postgres container; nothing did it for Python until python-dotenv.

Terraform comparison: .env = terraform.tfvars, .env.example = a template of it, config.py = variables.tf, the process environment = TF_VAR_x. Terraform auto-loads tfvars; Python doesn't auto-load .env.

Diagrams: \`docs/phases/phase-00-foundations/env-flow.md\`.`,
              prompts: [
                { q: "What are the two steps that get a .env value into config.py?", a: "1. Something loads .env into the process environment (python-dotenv, uv run --env-file, export). 2. config.py reads os.environ." },
                { q: "You edit .env while the app is running. What happens?", a: "Nothing: the process already has its environment. Restart it." },
                { q: "What's the Terraform equivalent of .env, and of config.py?", a: ".env ≈ terraform.tfvars; config.py ≈ variables.tf. But Terraform auto-loads tfvars and Python doesn't auto-load .env." },
              ],
              lesson: "Values are plugged in at launch and read at startup.",
            },
            {
              id: "which-values", label: "Which values go where", title: "Secrets, per-environment values and constants",
              date: "2026-12-27", project: "Hexmoire", commits: ["3a62575"],
              notes: `Three kinds of settings:

- **Secret**: POSTGRES_PASSWORD. Environment only, no default.
- **Differs per environment, not secret**: host, user name, database name. From the environment with no default, because they change (RDS in Phase 6).
  - Port: default 5432; the environment can override it.
- **Fixed everywhere**: DATA_DIR, RECORD_PATH, the rules hub URL. In config.py.

Only config.py reads \`os.environ\`; other modules import from it.

Never type the password into source: it lands in git and inside \`.pyc\` files. A .pyc holds literals typed in the code, never values read at runtime.

Two Postgres gotchas:

- The image uses POSTGRES_PASSWORD only on the **first start of an empty volume**. Changing .env later doesn't change the stored password.
- A wrong POSTGRES_USER doesn't break Compose. It breaks when Python connects, with "password authentication failed", which points at the password when the user name is the problem.

Done: Compose now reads POSTGRES_USER and POSTGRES_DB from .env too, so the two can't drift, and .env.example lists POSTGRES_HOST, POSTGRES_USER and POSTGRES_DB.`,
              prompts: [
                { q: "Name the three kinds of settings and where each lives.", a: "Secrets (environment only, no default), per-environment values like host / user / db (environment, no default), fixed constants (in config.py)." },
                { q: "You change POSTGRES_PASSWORD in .env and restart. Why does login still use the old password?", a: "The image only uses it on the first start of an empty volume; the stored password doesn't change." },
                { q: "Python fails with 'password authentication failed' but the password is right. What else could it be?", a: "A wrong POSTGRES_USER: the error blames the password." },
              ],
            },
            {
              id: "parents-n", label: "parents[n]", title: "What number goes in parents[...]",
              date: "2026-12-27", project: "Hexmoire",
              notes: `\`Path(__file__).resolve().parents[n]\` climbs folders upward from the file. \`parents[0]\` is the folder that holds the file; each higher number climbs one more.

- fetch.py (\`backend/src/hexmoire/ingest/\`) needs \`parents[3]\` to reach \`backend/\`
- config.py (\`backend/src/hexmoire/\`) needs \`parents[2]\`

Check: print DATA_DIR; it must end in \`backend/data/raw\`. A test covers it, because moving the file quietly breaks the count.

Path tools: **pathlib** is the modern standard (fetch.py uses it); **os.path** is the older function style; \`os.environ\` (module os) reads environment variables.`,
              prompts: [
                { q: "What is parents[0] of a file's path?", a: "The folder that holds the file." },
                { q: "config.py sits in backend/src/hexmoire/. Which parents index reaches backend/?", a: "parents[2]." },
              ],
            },
            {
              id: "pyc", label: "Bytecode & .pyc", title: "Compiled vs interpreted, and what a .pyc is",
              date: "2026-12-27", project: "Hexmoire",
              notes: `- **C / C++**: compiled ahead of time to machine code, then the CPU runs it.
- **Python**: source compiled to bytecode at run time, then the Python virtual machine runs it.
- **JavaScript (V8)**: interpreter first, then JIT-compiles hot code to machine code while running.

Compiled vs interpreted describes an implementation, not a language.

A **.pyc** is the cached bytecode of an imported module, in \`__pycache__/\`. Safe to delete (Python rebuilds it) and already in .gitignore. It holds literals typed in the source, so a password typed into config.py would end up there too.

Noticed: .python-version and the venv use Python 3.14, but the handoff and master plan still say 3.13.`,
              prompts: [
                { q: "Is Python compiled or interpreted?", a: "Both: source is compiled to bytecode at run time, then the Python VM runs it. Compiled vs interpreted describes an implementation, not a language." },
                { q: "What is a .pyc file, and is it safe to delete?", a: "Cached bytecode of an imported module, in __pycache__/. Yes: Python rebuilds it." },
                { q: "Why would a hardcoded password end up in a .pyc but a value from os.environ wouldn't?", a: "A .pyc holds literals from the source; values read at runtime are never in it." },
              ],
            },
          ],
        },
        {
          id: "py-uv", label: "uv",
          blurb: "The Python project and package manager (uv 0.10.0 here).",
          entries: [
            {
              id: "uv-what", label: "What uv is", title: "What uv is",
              date: "2026-12-27", project: "Hexmoire",
              cornell: {
                rows: [
                  { cue: "What is uv?", notes: `- One tool that replaces several. It can:
  - install Python versions
  - create the virtual environment
  - add and remove packages
  - lock exact versions
  - run commands` },
                  { cue: "What does it replace?", notes: `- Most of what these did:
  - pip
  - venv
  - pip-tools
  - pyenv
- Written in Rust, so it's fast` },
                  { cue: "The rule", notes: `- Use \`uv add\`, not hand edits
  - keeps pyproject.toml, uv.lock and .venv in step` },
                  { cue: "Where are the docs?", notes: `- https://docs.astral.sh/uv/
  - Working on projects
  - Project structure
  - Locking and syncing
  - Python versions
  - Dependency groups` },
                ],
                summary: "uv is one fast tool for Python versions, environments and packages. Change dependencies with `uv add` so pyproject.toml, uv.lock and .venv stay in step.",
              },
              prompts: [
                { q: "Which older tools does uv replace?", a: "Mostly pip, venv, pip-tools and pyenv." },
                { q: "Why use `uv add` instead of editing pyproject.toml by hand?", a: "It keeps pyproject.toml, uv.lock and .venv in step." },
              ],
            },
            {
              id: "uv-steps", label: "New project, in order", title: "Creating a Python project with uv, in order",
              date: "2026-12-27", project: "Hexmoire",
              cornell: {
                rows: [
                  { cue: "1. Install", notes: `- \`brew install uv\`
- Check it: \`uv --version\`` },
                  { cue: "2. Create the project", notes: `- \`uv init myproject\` (or \`uv init\` in the current folder)
- Flags:
  - \`--app\` (default): scripts and apps
  - \`--lib\`: libraries
  - \`--bare\`: only pyproject.toml
  - \`--package\`: an installable package with the src/ layout (what Hexmoire uses)
- Also makes a git repo and a .gitignore, unless \`--vcs none\`` },
                  { cue: "3. Pick the Python version (optional)", notes: `- \`uv python install 3.14\`
- \`uv python pin 3.14\`
  - writes .python-version` },
                  { cue: "4. Add packages", notes: `- \`uv add requests\`
  - the first one also creates .venv and uv.lock` },
                  { cue: "5. Dev-only tools", notes: `- \`uv add --dev pytest\`` },
                  { cue: "6. Run code", notes: `- In the project environment:
  - \`uv run python something.py\`
  - \`uv run pytest\`` },
                  { cue: "7. After cloning", notes: `- \`uv sync\`
  - rebuilds .venv from uv.lock` },
                  { cue: "8. What to commit", notes: `- Commit:
  - pyproject.toml
  - uv.lock
  - .python-version
- Never commit .venv` },
                ],
                summary: "Install, `uv init --package`, pin Python, `uv add` (and `--dev`), `uv run`. After cloning, `uv sync`. Commit the three config files, never .venv.",
              },
              prompts: [
                { q: "Which uv init flag gives an installable package with the src/ layout?", a: "--package." },
                { q: "You just cloned a uv project. What rebuilds .venv?", a: "uv sync (from uv.lock)." },
                { q: "Which uv files get committed, and which don't?", a: "Commit pyproject.toml, uv.lock and .python-version; never .venv." },
              ],
            },
            {
              id: "uv-commands", label: "uv commands", title: "The basic uv commands",
              date: "2026-12-27", project: "Hexmoire",
              cornell: {
                rows: [
                  { cue: "Start a project", notes: `- \`uv init\`: create a project` },
                  { cue: "Change dependencies", notes: `- \`uv add <pkg>\`: add a dependency
  - edits pyproject.toml, updates uv.lock, installs into .venv
  - \`--dev\` for the dev group
- \`uv remove <pkg>\`: remove one` },
                  { cue: "uv sync vs uv lock", notes: `- \`uv sync\`: make .venv match uv.lock
  - \`--locked\` fails if uv.lock is out of date (useful in CI)
- \`uv lock\`: update uv.lock without installing` },
                  { cue: "Run things", notes: `- \`uv run <command>\`: run inside the project environment
  - syncs first
  - \`--env-file .env\` loads a .env first` },
                  { cue: "Look around", notes: `- \`uv tree\`: the dependency tree
- \`uv python list | install | pin\`: Python versions` },
                  { cue: "Rarely needed in a project", notes: `- \`uv venv\`: make a virtual environment by hand
  - add and run already do it
- \`uv pip install <pkg>\`: pip-style
  - skips pyproject.toml and uv.lock, so avoid it inside a project` },
                  { cue: "Tools outside the project", notes: `- \`uv tool install <tool>\` / \`uvx <tool>\`
  - a command-line tool in its own isolated environment` },
                  { cue: "Ship and maintain", notes: `- \`uv build\`: a wheel and a source archive
- \`uv export\`: the lock as requirements.txt
- \`uv self\`: manage uv itself
- \`uv <command> --help\`: built-in help` },
                ],
                summary: "add/remove change dependencies, lock writes uv.lock, sync makes .venv match it, run runs inside the environment. Avoid `uv pip install` in a project.",
              },
              prompts: [
                { q: "uv sync vs uv lock?", a: "uv lock updates uv.lock without installing; uv sync makes .venv match uv.lock." },
                { q: "Why avoid `uv pip install` inside a project?", a: "It skips pyproject.toml and uv.lock, so the project's record drifts from what's installed." },
                { q: "Which flag makes uv sync fail in CI when uv.lock is stale?", a: "--locked." },
              ],
            },
            {
              id: "uv-files", label: "What each file does", title: "What each file in backend/ does",
              date: "2026-12-27", project: "Hexmoire",
              cornell: {
                rows: [
                  { cue: "pyproject.toml", notes: `- The project's main config
  - \`[project]\`: name, version, description, readme, requires-python, dependencies
  - \`[dependency-groups] dev\`: development-only packages (pytest)
  - \`[build-system]\`: hatchling; installs \`src/hexmoire/\` into .venv (editable), so \`import hexmoire\` works
  - Not there yet: \`[project.scripts]\`, for the planned \`hexmoire\` command` },
                  { cue: "uv.lock", notes: `- The exact version of every package
  - including what your packages need
- Written by uv
  - commit it
  - never edit it` },
                  { cue: ".python-version", notes: `- The version uv uses here (3.14)
- vs requires-python (>=3.13): the allowed range` },
                  { cue: ".venv/", notes: `- The virtual environment
  - this project's packages
  - a link to the interpreter
- Not committed; \`uv sync\` rebuilds it` },
                  { cue: "main.py", notes: `- The hello-world from \`uv init\`
  - the app doesn't use it` },
                  { cue: "src/hexmoire/", notes: `- The package
  - \`__init__.py\` marks a folder as a package
  - modules: config.py, db.py, cli.py
  - subpackages: ingest/, retrieval/, models/, agent/, cards/` },
                  { cue: "The other folders", notes: `- **tests/**: pytest files
- **data/raw/**: downloads, ignored except .gitkeep
- **db/schema.sql**: SQL, not Python
- **scheduler/**: the launchd plist and sync script` },
                  { cue: "Not part of uv", notes: `- At the repo root:
  - .env, .env.example
  - .gitignore
  - docker-compose.yml` },
                  { cue: "To look into", notes: `- What .venv isolates, and why \`uv run\` beats activating it
- Ranges in pyproject.toml vs exact versions in uv.lock
- The src layout and editable installs
- \`[project.scripts]\`
- Dependency groups
- requires-python vs .python-version` },
                ],
                summary: "pyproject.toml says what I depend on (ranges); uv.lock pins exact versions; .python-version picks the interpreter; .venv is rebuilt, never committed. The code lives in src/hexmoire/.",
              },
              prompts: [
                { q: "pyproject.toml vs uv.lock?", a: "pyproject.toml lists what you depend on (ranges); uv.lock pins the exact version of every package, including indirect ones." },
                { q: "requires-python vs .python-version?", a: "requires-python is the allowed range (>=3.13); .python-version is the exact version uv uses here (3.14)." },
                { q: "Why does `import hexmoire` work inside .venv?", a: "The build system (hatchling) installs src/hexmoire/ into .venv as an editable package." },
              ],
            },
          ],
        },
        {
          id: "py-pytest", label: "pytest",
          blurb: "Finding and running tests, and how config.py is tested.",
          entries: [
            {
              id: "pytest-basics", label: "How pytest finds tests", title: "uv run pytest, and how pytest finds tests",
              date: "2026-12-27", project: "Hexmoire",
              notes: `uv doesn't include pytest. pytest is a separate package in the dev group of pyproject.toml, and \`uv run pytest\` runs it inside the project environment. With only empty test files it reports "no tests ran" and exits nonzero (expected).

Hexmoire sets no pytest config yet (no \`[tool.pytest.ini_options]\`, no pytest.ini), so the defaults apply:

- 1. **Where it looks**: from the folder you ran it in (backend/), every folder below, except hidden ones (.venv, .git), build, dist, node_modules, venv and anything that looks like a virtualenv.
- 2. **Which files**: \`test_*.py\` or \`*_test.py\`. A file named chunk_tests.py is ignored.
- 3. **What counts as a test**: functions starting with \`test\`, and \`test*\` methods in classes starting with \`Test\` that have no \`__init__\`.
- 4. **The rootdir**: pytest walks up looking for pytest.ini, pyproject.toml and similar. It finds backend/pyproject.toml, so backend/ is the rootdir. That decides test IDs and where conftest.py files are found.

\`\`\`
uv run pytest --collect-only -q         # list what it found, without running
uv run pytest tests/test_config.py      # one file
uv run pytest -v -x -k port             # verbose, stop at first failure, only matching names
\`\`\`

Docs: pytest "Conventions for Python test discovery", the ini-options reference, "Customize" (rootdir).

**Exit codes** (pytest docs, \`pytest.ExitCode\`):

| Code | Meaning |
| --- | --- |
| 0 | all collected tests passed |
| 1 | some tests failed |
| 2 | interrupted by the user (Ctrl+C) |
| 3 | internal error |
| 4 | command-line usage error |
| 5 | no tests collected |

CI relies on these: anything but 0 fails the build, and 5 means "you ran nothing", which is why empty test files make the run fail.

Philosophies behind it:

- **Convention over configuration**: name files \`test_*.py\` and functions \`test_*\`, and pytest finds them with no setup. Configure only when the default doesn't fit
- **Fail loudly**: "no tests ran" is an error (exit 5), not a success, so a broken test layout can't look green`,
              prompts: [
            { q: "What does pytest exit code 5 mean, and why is it a failure?", a: "No tests were collected. Treating it as a failure stops a broken layout or naming mistake from looking like a green run." },
            { q: "What's the philosophy behind pytest's test_*.py naming rules?", a: "Convention over configuration: follow the default names and there's nothing to set up." },
                { q: "Does uv include pytest?", a: "No: pytest is a separate package in the dev group; uv run pytest runs it in the project environment." },
                { q: "Which files and functions does pytest collect by default?", a: "Files named test_*.py or *_test.py; functions starting with test (and test* methods in Test* classes without __init__)." },
                { q: "How do you see what pytest found without running it?", a: "uv run pytest --collect-only -q" },
              ],
            },
            {
              id: "test-config-why", label: "Why test config.py", title: "Should config.py have tests?",
              date: "2026-12-27", project: "Hexmoire", commits: ["c16712a"],
              notes: `Yes, and before db.py:

- It has logic that breaks quietly: required variables, the default port, escaping, the error message.
- Its bugs surface far away: a wrong URL fails later as "password authentication failed" in db.py.
- It keeps changing: every new setting touches it.
- It has a trap: the \`parents[2]\` count.

What test_config.py checks:

- DATA_DIR ends in backend/data/raw, and RECORD_PATH sits inside it
- With all variables set, the URL has the right parts
- The port is 5432 without POSTGRES_PORT, and an override wins
- Each of the four required variables, when missing, raises a RuntimeError that names it (\`pytest.mark.parametrize\` and \`pytest.raises\`)
- An empty value counts as missing
- The error message never contains the password
- @ / : # and spaces in the password are escaped

Next: run \`uv run pytest\`, then change \`parents[2]\` on purpose and watch a test fail.

\`pytest.mark.parametrize\` runs one test function once per input, each as its own test with its own ID (\`test_missing_var[POSTGRES_HOST]\`), so one failure names the exact variable. \`pytest.raises(RuntimeError, match="POSTGRES_HOST")\` checks both the exception type and its message (\`match\` is a regular expression, tested with \`re.search\`).

Philosophies behind it:

- **Risk-based testing**: test where bugs are likely and costly, not where code is easy to test. Config is small but every request depends on it
- **Fail fast, fail close to the cause**: a missing variable should fail in config.py with its name, not later as a confusing login error in db.py
- **Errors are part of the interface**: the message is what the next person reads, so it's tested like any output (and must never leak the password)`,
              prompts: [
            { q: "What does pytest.mark.parametrize give you over a loop inside one test?", a: "Each input is its own test with its own ID, so a failure names the exact case and the others still run." },
            { q: "What is risk-based testing?", a: "Testing where bugs are likely and costly, not where code happens to be easy to test." },
                { q: "Give two reasons config.py deserves tests before db.py.", a: "Its bugs break quietly and surface far away (as auth failures in db.py); it changes with every new setting; the parents[n] count is a trap." },
                { q: "Which two pytest tools test 'each missing variable raises an error naming it'?", a: "pytest.mark.parametrize (one case per variable) and pytest.raises (expect the RuntimeError)." },
              ],
            },
            {
              id: "test-practices", label: "Testing practices", title: "Good testing practices",
              date: "2026-12-27", project: "Hexmoire",
              notes: `- **Test behavior, not code**: "a missing host raises an error that names POSTGRES_HOST", not "line 52 runs".
- **One behavior per test**, with a name that says what broke: \`test_missing_variable_is_named_in_the_error\`.
- **Arrange, act, assert**: set the variables, call the function, check the result.
- **Isolation**: a test never depends on the real .env. Set every variable it needs, clear every one it expects missing.
- **Fake secrets only** (test-password); never print a real one.
- **Fast apart from slow**: config tests need no database. A test that needs the container is an integration test and skips with a clear message when it's down.
- **A bug becomes a test**: write the test that catches it, then fix it.
- **Don't test libraries**: load_dotenv is python-dotenv's job; test your function's output.
- **Don't restate the code**: a test that copies the f-string only proves you can copy.

To look into: unit vs integration tests and the test pyramid; test-first development; the pytest docs on fixtures, parametrize, and skip / xfail.

Philosophies behind the list:

- **Tests are documentation**: a well-named test says what the code promises; reading the test names should explain the module
- **DAMP over DRY in tests** ("descriptive and meaningful phrases"): repeat a little setup so each test reads on its own; shared helpers that hide what's being tested make failures hard to understand
- **Hermetic tests**: a test depends on nothing outside itself (no real .env, network, clock or shared database), so it gives the same answer anywhere
- **The Beyoncé rule** (Google's **Software Engineering at Google**): "if you liked it, you should have put a test on it": behaviour nobody tested can change without anyone noticing
- **Regression tests lock in fixes**: a bug that happened once can happen again; the test makes sure it can't come back silently`,
              prompts: [
            { q: "What does 'DAMP over DRY' mean for test code?", a: "Prefer readable, self-contained tests (a little repetition) over clever shared helpers that hide what each test checks." },
            { q: "What is a hermetic test?", a: "One that depends on nothing outside itself (no real .env, network, clock or shared database), so it behaves the same everywhere." },
                { q: "What does 'test behavior, not code' mean?", a: "Check what the function promises (e.g. the error names the missing variable), not which lines run or how it's written." },
                { q: "What are the three parts of a test?", a: "Arrange (set up), act (call it), assert (check the result)." },
                { q: "A test needs the database container. What should it do when the container is down?", a: "Skip with a clear message: it's an integration test, kept apart from the fast unit tests." },
              ],
              lesson: "A bug becomes a test.",
            },
            {
              id: "monkeypatch", label: "monkeypatch", title: "What monkeypatch is",
              date: "2026-12-27", project: "Hexmoire", commits: ["c16712a"],
              notes: `**Monkey patching**: changing something (an attribute, a function, an environment variable) while the program runs, without editing its source.

pytest's \`monkeypatch\` is a built-in fixture that does it safely: every change is undone when the test ends, even if it fails. Ask for it by naming it as an argument: \`def test_x(monkeypatch):\`.

- \`setenv("NAME", "value")\` / \`delenv("NAME", raising=False)\`: environment variables (\`raising=False\`: don't fail if it was never set)
- \`setattr(obj, "name", value)\` / \`delattr\`: attributes of modules and objects (e.g. a function that calls the network)
- \`setitem(dict, key, value)\` / \`delitem\`: dictionary entries
- \`chdir(path)\`, \`syspath_prepend(path)\`: current folder, import path

Why: isolation from the real .env, network and database; no leaks (setting os.environ by hand stays set for later tests); repeatable; and it can create failures on demand (a missing variable, a broken network).

In test_config.py: the autouse fixture \`clean_db_env\` deletes every POSTGRES_* variable before each test, and \`db_env\` sets fake values.

Cautions: patch the name where the code looks it up, not where it's defined. Keep patching to the edges (environment, network, time, files); patching too much hides real bugs.

- \`monkeypatch.setattr("package.module.name", value)\` also accepts a dotted string, which makes "patch where it's looked up" explicit
- \`with monkeypatch.context() as m:\` limits a patch to one block instead of the whole test

Philosophies behind it:

- **Seams** (Michael Feathers, **Working Effectively with Legacy Code**): a seam is a place where you can change behaviour without editing the code. Environment variables, function arguments and module attributes are seams; monkeypatch uses the last kind
- **Don't mock what you don't own**: patching a library's internals ties the test to code you don't control. Wrap the library in your own small function and patch (or pass in) that
- **Isolation with guaranteed cleanup**: every change is undone, even on failure, so one test can't poison the next`,
              prompts: [
            { q: "What is a seam, in testing?", a: "A place where behaviour can be changed without editing the code: an argument, an environment variable, a module attribute." },
            { q: "Why 'don't mock what you don't own'?", a: "Patching a library's internals couples the test to code you don't control; wrap it in your own function and replace that instead." },
                { q: "What is monkey patching?", a: "Changing something (an attribute, function or environment variable) at run time without editing its source." },
                { q: "Why use monkeypatch.setenv instead of setting os.environ directly?", a: "monkeypatch undoes the change when the test ends, even on failure; a direct change leaks into later tests." },
                { q: "Where should you patch a name: where it's defined, or where it's looked up?", a: "Where the code looks it up." },
              ],
            },
            {
              id: "dotenv-trap", label: "The load_dotenv trap", title: "The load_dotenv trap in tests",
              date: "2026-12-27", project: "Hexmoire", commits: ["c16712a"],
              notes: `config.py calls \`load_dotenv()\` when it's first imported, so the real .env flows into the process environment during every pytest run.

- A test that expects a variable missing must delete it; a test that expects a value must set it.
- Fix in one place: an \`autouse\` fixture that clears all POSTGRES_* variables before each test. (Planned for conftest.py; it lives in test_config.py for now.)

Why \`test_port_can_be_overridden\` works: \`database_url()\` reads os.environ **when it's called**, after the test set the variable. If config.py read the environment at import time, the value would be frozen before the test could change it.

Philosophies behind it:

- **Avoid import-time side effects**: code that runs on import (reading files, the environment, the network) runs before any test can set things up, and once per process. Do the work when a function is called
- **Late binding**: read a setting when it's needed, not when the module loads, so tests (and real deployments) can change it
- **Hermetic tests**: the test controls its whole environment; anything leaking in from the developer's machine makes results depend on whose laptop ran them`,
              prompts: [
            { q: "Why is reading .env at import time a testing problem?", a: "It runs before any test can set up the environment, and only once per process, so tests see the real .env and can't change the values." },
                { q: "Why can the real .env leak into config tests?", a: "config.py runs load_dotenv() on import, which puts the real values into os.environ for the whole test run." },
                { q: "How do the config tests stop that leak?", a: "An autouse fixture deletes every POSTGRES_* variable before each test (monkeypatch restores them after)." },
                { q: "Why does reading os.environ inside database_url(), not at import, make testing easier?", a: "The value is read when the function is called, after the test has set it; at import time it would already be frozen." },
              ],
              lesson: "Read settings at call time, and clear the environment before each test.",
            },
            {
              id: "pytest-fixtures", label: "Fixtures in depth", title: "pytest fixtures in depth: scope, yield teardown, conftest.py, autouse",
              date: "2027-01-01", source: "pytest docs (checked 2027-01-01)",
              notes: `A **fixture** is a function that prepares something a test needs (a temp database, settings, a client) and, optionally, cleans it up. A test asks for it by naming it as an argument.

<<diagram:fixture-lifecycle>>

- **yield = setup, then teardown**: code before \`yield\` runs before the test, code after it runs afterwards, even if the test failed. Several fixtures tear down in **reverse order** (last set up, first torn down)
- **Scope** = how often it's created: \`function\` (default, once per test), \`class\`, \`module\`, \`package\`, \`session\` (once per run). Higher scopes are set up first. Use a wide scope only for things that are slow to make **and** never changed by tests (a migrated template database), or tests start sharing state
- **Fixtures can use fixtures**: \`migrated_db_path(tmp_path)\` builds on \`tmp_path\`
- **conftest.py**: fixtures defined there are available to every test in that folder and below, without importing. Lookup goes **up** the folders, never down, and the nearest definition wins, so a folder can override a fixture
- **autouse=True**: runs for every test in its scope without being asked for (ChAIron's "clear the caches" and Hexmoire's "clean the environment" fixtures). Use sparingly: hidden setup is hard to see when reading a test
- **Built-ins worth knowing**: \`tmp_path\` (a fresh folder per test), \`tmp_path_factory\` (for session-scoped temp folders), \`monkeypatch\`, \`capsys\` (captured output), \`caplog\` (captured logging)

\`\`\`python
@pytest.fixture
def rw_engine(tmp_path):
    engine = make_rw_engine(tmp_path / "chairon.db")   # setup
    yield engine                                        # the test runs here
    engine.dispose()                                    # teardown, even on failure
\`\`\`

Philosophies behind it:

- **Dependency injection for tests**: the test declares what it needs; pytest builds and hands it over
- **Isolation by default**: function scope means a fresh object for every test
- **Guaranteed cleanup**: teardown after \`yield\` always runs, so a failing test can't leave a mess for the next one
- **Explicit over implicit**: prefer requested fixtures to autouse ones, so a test's setup is visible in its signature`,
              prompts: [
                { q: "In a yield fixture, when does the code after yield run?", a: "After the test finishes, even if it failed. Multiple fixtures tear down in reverse order." },
                { q: "What's the default fixture scope, and when would you widen it?", a: "function (a fresh one per test). Widen only for things slow to build and never modified by tests, or tests start sharing state." },
                { q: "Which way does pytest look for fixtures in conftest.py files?", a: "Upward from the test's folder; the nearest definition wins, so a subfolder can override one." },
                { q: "Why use autouse sparingly?", a: "It's hidden setup: the test's signature no longer shows what it depends on." },
              ],
              lesson: "Declare what a test needs; let the fixture build it and always clean up.",
            },
            {
              id: "pytest-marks", label: "parametrize, skip, xfail", title: "parametrize, skip, xfail and markers: one test, many cases, honest outcomes",
              date: "2027-01-01", source: "pytest docs (checked 2027-01-01)",
              notes: `\`\`\`python
@pytest.mark.parametrize("text, cents", [
    ("-7.95", -795),
    ("$1,234.56", 123456),
    pytest.param("(7.95)", -795, id="accounting-negative"),
])
def test_to_cents(text, cents):
    assert to_cents(text) == cents
\`\`\`

- **parametrize**: each row becomes its own test with its own ID (\`test_to_cents[accounting-negative]\`), so one failure names the exact case and the rest still run. \`pytest.param(..., id=..., marks=...)\` names a row or marks only that row
- **skip / skipif**: don't run it, with a reason that shows in the report. \`@pytest.mark.skipif(sys.platform == "win32", reason="POSIX paths")\`. Use for "can't run here", never to hide a failure
- **xfail**: "this is expected to fail" (a known bug, not yet built). A failure shows as \`x\`; an unexpected pass shows as \`X\` and by default doesn't fail the run. \`strict=True\` (or the \`strict_xfail\` option) makes an unexpected pass a failure, so the marker gets removed once the bug is fixed
- **Custom markers** (\`@pytest.mark.slow\`, \`@pytest.mark.integration\`) let you choose what runs: \`pytest -m "not slow"\`. Register them in the pytest config; with \`strict_markers\` a misspelled marker is an error instead of a silent new one
- **pytest.raises(Exc, match=...)**: the test passes only if that exception (or a subclass) is raised and its message matches the regular expression (checked with \`re.search\`). Use \`re.escape()\` for a literal message with special characters

Philosophies behind it:

- **Table-driven tests**: the cases are data; adding one is adding a row, and the table reads like the spec
- **Honest outcomes**: skipped and expected failures are reported with reasons, not deleted or commented out
- **Make mistakes loud**: strict markers and strict xfail turn typos and forgotten markers into errors`,
              prompts: [
                { q: "What's the difference between skip and xfail?", a: "skip doesn't run the test ('can't run here'); xfail runs it and expects failure (a known bug)." },
                { q: "Why set strict=True on xfail?", a: "So an unexpected pass fails the run and the outdated marker gets removed once the bug is fixed." },
                { q: "How does pytest.raises(match=...) compare the message?", a: "As a regular expression with re.search against the exception's text; use re.escape for literal special characters." },
                { q: "What does pytest.param add to a parametrize row?", a: "Its own test ID and marks for just that row (e.g. xfail on one case)." },
              ],
            },
            {
              id: "property-testing", label: "Property-based testing", title: "Property-based testing with Hypothesis: let the computer find the cases",
              date: "2027-01-01", source: "Hypothesis docs (checked 2027-01-01)",
              notes: `Example-based tests check the cases you thought of. **Property-based tests** state a rule that must hold for **every** input, and a library generates inputs to try to break it.

\`\`\`python
from hypothesis import given, strategies as st

@given(st.integers(min_value=-10**9, max_value=10**9))
def test_cents_round_trip(cents):
    assert to_cents(format_cents(cents)) == cents   # a round-trip property
\`\`\`

- **Strategies** describe the inputs: \`st.integers()\`, \`st.text()\`, \`st.lists(...)\`, \`st.dates()\`, and combinations of them
- By default Hypothesis tries **100 examples** per test (\`@settings(max_examples=...)\` changes it)
- **Shrinking**: when it finds a failure, it simplifies the input to the **smallest** one that still fails (e.g. \`n=10\` for "n < 10"), so the report is easy to read
- **Example database**: failing inputs are saved and tried first on the next run, so a found bug doesn't disappear by chance. Add must-always-run cases with \`@example(...)\`
- **Good properties**: round trips (parse ∘ format = identity), invariants (a sum never changes when rows are reordered), "never crashes" on any input, agreement with a simpler reference implementation
- Where it fits ChAIron: \`money.py\` round trips, the dedup key (same rows in any order → same keys), the CSV engine never crashing on random cells (it must report, not raise)

Philosophies behind it:

- **Tests only prove the cases you imagined** ("testing shows the presence of bugs, not their absence", Dijkstra); generated cases cover some of the ones you didn't
- **Specify rules, not examples**: a property is a small piece of the spec, written as code
- **Minimal counterexamples**: the smallest failing case is the fastest to understand`,
              prompts: [
                { q: "What's the difference between example-based and property-based tests?", a: "Example-based checks chosen cases; property-based states a rule for all inputs and generates cases to break it." },
                { q: "What is shrinking?", a: "After finding a failure, Hypothesis simplifies the input to the smallest one that still fails." },
                { q: "Give a property you could test on money.py.", a: "Round trip: to_cents(format_cents(n)) == n for any integer n." },
                { q: "How many examples does Hypothesis try by default, and what happens to a failing one?", a: "100; failing inputs are saved in its example database and retried first next time." },
              ],
            },
          ],
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "net", label: "Networking", icon: "network", row: 7.4,
      blurb: "Addresses, ports and private networks, and how they map onto AWS.",
      topics: [
        {
          id: "net-basics", label: "Addresses & ports",
          blurb: "Which machine, which program, and who can reach it.",
          entries: [
            {
              id: "networking", label: "IP, MAC & ports", title: "IP addresses, MAC addresses and ports",
              date: null, project: "Hexmoire",
              notes: `- **IP address** (Internet Protocol): like a mailing address; how traffic is routed across networks to a machine.
- **MAC address** (Media Access Control): like delivering to the right building in the area; identifies a device on the local network.
- A machine runs many programs, each on its own port. Only one program can listen on a given port at a time (e.g. 443 for HTTPS).`,
              prompts: [
                { q: "IP address vs MAC address, using the mail analogy.", a: "IP: the mailing address (routing across networks). MAC: the right building in the area (a device on the local network)." },
                { q: "Can two programs listen on the same port at once?", a: "No: one program per port at a time." },
              ],
            },
            {
              id: "ports-conn", label: "Ports & connections", title: "Ports, and what a connection is",
              date: "2026-12-21", week: true, project: "Hexmoire",
              notes: `- IP = which machine, port = which program on that machine. Analogy: IP = building address, port = apartment number.
- A connection is (source IP, source port) → (destination IP, destination port).
  - Destination port: fixed and known (443 HTTPS, 5432 Postgres, 8000 FastAPI).
  - Source port: a random high number the OS picks, so replies find the right process.
- Range 0–65535, one listener per IP + port, or you get "address already in use".`,
              prompts: [
                { q: "Which part of a connection is a random high number, and why?", a: "The source port: the OS picks it so replies reach the right process." },
                { q: "What four values identify a connection?", a: "Source IP, source port, destination IP, destination port." },
              ],
            },
            {
              id: "private-public", label: "Private vs public IP", title: "Private vs public IPs, NAT and loopback",
              date: "2026-12-21", week: true, project: "Hexmoire",
              notes: `- **Private**: inside the network, reused everywhere; the internet won't route them.
- **Public**: the router's one address the internet sees, shared by every device in the house.
- **NAT**: the router rewrites private IP:port → public IP:port and keeps a mapping table.
  - Outbound works automatically (a mapping exists).
  - Inbound is dropped by default (no mapping), so it needs port forwarding.
- \`127.0.0.1\` / localhost: loopback, never leaves the machine.
- \`0.0.0.0\` as a bind address: listen on every interface.`,
              prompts: [
                { q: "Why does outbound traffic from home work but inbound is dropped?", a: "NAT creates a mapping when you connect out; an unsolicited inbound packet has no mapping, so it's dropped unless you forward a port." },
                { q: "127.0.0.1 vs 0.0.0.0 as a bind address?", a: "127.0.0.1: loopback only, reachable from this machine. 0.0.0.0: every interface." },
              ],
            },
            {
              id: "rfc1918", label: "10 / 172 / 192 & CIDR", title: "Why private IPs start with 10, 172 and 192",
              date: "2026-12-21", week: true, project: "Hexmoire",
              notes: `IPv4 is 32 bits, four octets of 0–255: about 4.3 billion addresses, and running out. RFC 1918 (1996) reserved private blocks anyone can use internally and that are never routed publicly.

Old classful addressing let the first octet decide network size: Class A (1–126) ~16.7M hosts, Class B (128–191) ~65K, Class C (192–223) 254. RFC 1918 took one block of each size:

- \`10.0.0.0/8\`: one Class A, ~16.7M addresses
- \`172.16.0.0/12\`: 16 Class Bs (172.16–172.31), ~1M
- \`192.168.0.0/16\`: 256 Class Cs, ~65K

Why those numbers: 10 was the original ARPANET network, shut down in 1990, so it was free; 172.16 and 192.168 were simply unassigned.

**CIDR**: /N means the first N bits are fixed (the network) and the rest are free (hosts). /8 → 2^24, /16 → 2^16 = 65,536, /24 → 256.

Where you see them: 192.168.x.x on home routers, 10.x.x.x in AWS VPCs (e.g. 10.0.0.0/16 split into 10.0.1.0/24, 10.0.2.0/24), 172.17.x.x on Docker's default bridge network.`,
              prompts: [
                { q: "What are the three RFC 1918 private ranges?", a: "10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16." },
                { q: "What does /24 mean, and how many addresses is it?", a: "The first 24 bits are the network; 8 bits are free: 256 addresses." },
                { q: "Where do you usually see 172.17.x.x?", a: "Docker's default bridge network." },
              ],
            },
          ],
        },
        {
          id: "net-aws", label: "On AWS",
          blurb: "The same ideas as a VPC, an ALB and security groups.",
          entries: [
            {
              id: "aws-network", label: "VPC, ALB & SGs", title: "How home networking maps onto AWS",
              date: "2026-12-21", week: true, project: "Hexmoire",
              notes: `- **VPC** = a private network (private IPs like 10.0.x.x). **NAT Gateway** = the home router (outbound only).
- **ALB** = port forwarding with extras; it holds the public address.
- **Security groups** = per-port allow rules.
- Docker \`-p 8080:8000\` is the same idea on one machine (host 8080 → container 8000).
- ECS tasks sit in private subnets, with private IPs and container ports.

For Hexmoire going public:

- ALB: 443 inbound from 0.0.0.0/0, with TLS ending at the ALB (an ACM certificate). Also open 80, only to 301-redirect HTTP to HTTPS.
- ECS task security group: allow 8000 only from the ALB's security group (the source is a security group, not an IP range).
- Which address FastAPI binds to: still open (see Open questions).`,
              prompts: [
                { q: "Map each to a home-network idea: VPC, NAT Gateway, ALB, security group.", a: "VPC: the private home network. NAT Gateway: the router (outbound). ALB: port forwarding with extras. Security group: per-port allow rules." },
                { q: "Which ports does Hexmoire's ALB open to the internet, and why each?", a: "443 for HTTPS (TLS ends at the ALB); 80 only to redirect to HTTPS." },
                { q: "Who may reach the ECS tasks on port 8000?", a: "Only the ALB's security group." },
              ],
            },
          ],
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "practices", label: "Practices & methodology", icon: "compass", row: 9.1,
      blurb: "How to work: what to do first, what to defer, and what I got wrong.",
      topics: [
        {
          id: "practices-missteps", label: "Missteps",
          blurb: "Mistakes that turned into lessons.",
          entries: [
            {
              id: "code-first", label: "Code before tables", title: "I wrote code before designing the tables",
              date: "2026-12-12", project: "Hexmoire", commits: ["2b48300", "9b48f3e"],
              notes: `I wrote \`fetch.py\` first: find the Core Rules links on Riot's rules hub, download the PDFs, hash them with SHA-256, build records. Merged in PR #1.

Then I stopped and stepped back to learn system design. This was the turn that led to everything after it.

Loose end: \`fetch.py\` crashes on relative links (left for Phase 1).`,
              misstep: {
                believed: "I could start with the scraper and design the data later.",
                actually: "I should have done the tables first, and mapped the user experience to the data being handled.",
              },
              prompts: [
                { q: "What should come before writing code like fetch.py?", a: "Mapping the user experience to the data, then designing the tables." },
              ],
              lesson: "Tables and user experience come first.",
            },
            {
              id: "naming", label: "Naming it right", title: "Naming things right is part of understanding them",
              date: "2026-12-18", project: "Hexmoire", commits: ["046f3b5"],
              notes: `My commit message said "dockerfile for postgrest", but the file was a Compose file for plain Postgres (PostgREST is a different program).`,
              misstep: {
                believed: "The compose file was a Dockerfile.",
                actually: "Compose runs containers from images; a Dockerfile builds an image. Different files, different jobs.",
              },
              lesson: "If I can't name it right, I don't understand it yet.",
            },
          ],
        },
        {
          id: "practices-planning", label: "Planning",
          blurb: "How to plan and scope a project.",
          entries: [
            {
              id: "smallest-slice", label: "Smallest useful slice", title: "Structure first, smallest slice first",
              date: "2026-12-08", project: "Hexmoire", commits: ["74b735d", "5f79a3b"],
              notes: `- "Scaffold" means folders and empty files. Structure first, code later.
- One repo, one backend made of modules (ingest, retrieval, models, agent, cards): a modular monolith.
- Ship the smallest useful slice first: the rules chatbot on the command line, before cards, accounts or cameras.`,
              prompts: [
                { q: "What does 'scaffold' mean?", a: "Folders and empty files: the structure, before any code." },
                { q: "What was Hexmoire's smallest useful slice?", a: "A rules chatbot on the command line, before cards, accounts or cameras." },
              ],
            },
            {
              id: "perceive-decide", label: "Perceive vs decide", title: "Networks perceive; code decides",
              date: "2026-11-28", project: "Hexmoire",
              notes: `From the original product vision: a camera-assisted companion for Riftbound.

- The idea moved from a rules **referee** to a **learning aid**.
- Design principle: neural networks perceive and advise; deterministic code decides what is true. A vision benchmark (LudoBench) showed models are weak at multi-step reasoning, so perception and reasoning are split.`,
              prompts: [
                { q: "In Hexmoire's design, what do the models do, and what does deterministic code do?", a: "Models perceive and advise; deterministic code decides what is true." },
              ],
            },
            {
              id: "defer", label: "Defer what's not needed", title: "Defer what you don't need yet",
              date: "2026-12-24", project: "Hexmoire",
              notes: `- pgvector waits until the \`rules\` table exists (Phase 2).
- Legal rules shape the product: Riot's developer policy means Riot API assets only, no automatic rules enforcement, no charging.`,
              prompts: [
                { q: "Why wait to add pgvector?", a: "Nothing needs it until the rules table exists (Phase 2); adding it early changes the image and init SQL for no benefit." },
                { q: "Name the three limits Riot's policy puts on Hexmoire.", a: "Riot API assets only, no automatic rules enforcement, no charging." },
              ],
            },
            {
              id: "living-docs", label: "Docs are work too", title: "Docs and decisions are engineering work",
              date: "2026-12-24", project: "Hexmoire", commits: ["8c2f56f", "158ff4c", "4fca7c9", "e13f33c", "63224ab"],
              notes: `- A master plan (12 phases in 5 milestones), per-phase docs, an SDLC checklist and research notes; three handoffs merged into one.
- Planning docs are living documents, updated each phase.
- Workflow: write → review → test → back up → deploy.
- PR #2 merged \`develop\` into \`main\`.`,
            },
            {
              id: "fundamentals", label: "Why fundamentals", title: "Why learn the fundamentals",
              date: null, project: "Hexmoire",
              notes: `- Tools are supplementary. To use them well you need the reflexes and fundamentals down.
- What to understand, in order: methodologies and concepts → system design, framing, communicating → databases → testing and verification → debugging and reading code.`,
            },
            {
              id: "phase-plan", label: "Plan a phase as steps", title: "Break the end of a phase into steps and questions",
              date: "2026-12-25", project: "Hexmoire",
              notes: `**Goal**: finish Phase 0. **Done when**: Python connects to the database and the test suite runs.

- 1. Pick and add a Postgres driver (\`uv add\`, not hand edits). Q: psycopg 3 or asyncpg?
- 2. Decide which settings the backend needs (.env.example). Q: read the user and database name from .env, or keep defaults? What changes on AWS?
- 3. Write config.py. Q: how does Python find the repo-root .env when run from backend/?
- 4. Write db.py: one function that returns a connection. Q: who closes it?
- 5. Prove the connection by hand: \`docker compose up -d --wait\`, then \`SELECT 1\` from Python.
- 6. Get the test suite running: \`uv run pytest\`. Q: when the database is down, fail or skip?
- 7. Commit in small steps on develop: driver, then config, then db and its test.
- 8. Update the docs: mark Phase 0 done and Phase 1 current in the master plan.

Tips I noted:

- Never hardcode or print the password.
- Ports map to 127.0.0.1:5432, so from the Mac the host is localhost, not \`db\`. The name db only works inside the Compose network.
- fetch.py runs network requests at import time (code outside a function). It matters once test_fetch.py imports it (Phase 1).`,
              prompts: [
                { q: "What is Phase 0's definition of done?", a: "Python connects to the database and the test suite runs." },
                { q: "From the Mac, is the Postgres host `db` or `localhost`? Why?", a: "localhost: the port is published on 127.0.0.1:5432. The name db only resolves inside the Compose network." },
                { q: "Why write each step with its open question?", a: "It shows what has to be decided before the code can be written, so the work doesn't stall halfway." },
              ],
              lesson: "Write the definition of done first, then the steps and the questions each one raises.",
            },
          ],
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "philosophy", label: "Philosophies", icon: "lamp", row: 10.8,
      blurb: "Ideas about how to learn and work, not tied to one tool or project.",
      topics: [
        {
          id: "philosophy-mastery", label: "Mastery",
          blurb: "What real competence looks like, in any layer.",
          entries: [
            {
              id: "rule-mastery", label: "Understand, use, break", title: "Understand the rule, use the rule, break the rule",
              date: "2026-12-26", source: "Hayyoth: \"Going low-level doesn't make you safe from AI\"",
              notes: `From Hayyoth's video "Going low-level doesn't make you safe from AI" (2026-12-26, http://www.youtube.com/watch?v=9zVnGz-Sj4E). He doesn't speak: he types into a spreadsheet and sticky notes, and ends on:

\`\`\`
In any layers, positions, jobs

understand the rule
use the rule
break the rule
\`\`\`

It isn't "be a rebel" advice. It's a progression of mastery, and it replaces the idea that some stacks (C, Linux, terminal, embedded) are smarter or more "AI-proof" than others (JavaScript, macOS, browser, web).

**X is not better than Y.** Linux vs Mac, terminal vs browser, backend vs frontend, systems vs web, C/Zig/Rust vs JavaScript/Python: different layers, same fundamental activity.

- Go's net/http docs, MDN's Web APIs and The Linux Programming Interface are each just an API: of a language, the browser, the OS or the hardware.
- Syntax comes down to the same building blocks everywhere: data types, variables, control flow, operators.

**Surface vs deep:**

- Surface ("is not enough"): memorizing syntax, APIs and libraries.
- Deep: learning programming itself, the philosophy behind a language, and what it allows. His middle column, "You": what you can program, what you can understand, what you can control.

**The three lines:**

- **Understand the rule**: don't stop at calling an API or copying syntax. Learn the constraints, the design philosophy and the mechanics of the layer: why POSIX, the browser event loop or a runtime behaves the way it does.
- **Use the rule**: work inside those conventions on purpose to solve real problems, instead of fighting the abstraction or relying on magic.
- **Break the rule**: fluency, not recklessness. Knowing the trade-offs well enough to bypass a convention or a best practice when the situation calls for it. You can't do that safely if you only memorized the surface.

**The jab at AI hype:** if "going low-level" only means memorizing a different set of syntax and OS APIs, it's no moat. Surface layers are interchangeable, and easy for AI to recall. What sets an engineer apart, in frontend JS or embedded C, is understanding the rules well enough to apply them, and then to bend or break them with intent.`,
              prompts: [
                { q: "What are the three stages of mastery Hayyoth ends on, and what does each mean?", a: "Understand the rule (the constraints and why the layer works that way), use the rule (work inside the conventions on purpose), break the rule (bypass a convention deliberately, because you know the trade-offs)." },
                { q: "Why doesn't going low-level (C, Linux, embedded) make you safe from AI, by his argument?", a: "Every layer is just a different API over the same building blocks. Memorizing a lower layer's syntax and APIs is still surface knowledge, and surface knowledge is what AI recalls easily." },
                { q: "What is surface-level learning, and what is the deeper level?", a: "Surface: memorizing syntax, APIs and libraries. Deep: learning programming itself, the philosophy behind a language, and what it allows you to program, understand and control." },
                { q: "Why is 'break the rule' last, and not a license to be reckless?", a: "You can only break a rule safely once you understand why it exists and have used it; breaking it means choosing a trade-off on purpose." },
              ],
              lesson: "No layer is a moat. Understand the rule, use it, then break it on purpose.",
            },
          ],
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "side", label: "Side quests", icon: "signpost", row: 11.8,
      blurb: "Small topics explored along the way.",
      entries: [
        {
          id: "git-pull", label: "git pull", title: "What git pull does",
          date: null, project: "Hexmoire",
          notes: `\`git pull\` is two commands:

- \`git fetch\`: download new commits from the remote.
- \`git merge\`: integrate them into the local branch.

Checked in the git-pull manual: "fetch + merge" is the old picture. \`git pull\` runs \`git fetch\`, then integrates the remote branch in one of four ways:

| Command | After the fetch |
| --- | --- |
| \`git pull --ff-only\` | Fast-forward only: moves your branch up to the remote's tip. Fails if you have local commits the remote doesn't. The manual lists this as the **default** when you haven't chosen one (older git merged instead) |
| \`git pull --rebase\` | Replays your local commits on top of the remote's |
| \`git pull --no-rebase\` | \`git merge\`: makes a merge commit if both sides moved |
| \`git pull --squash\` | \`git merge --squash\` |

<<diagram:git-pull-modes>>

- Choose once: \`git config pull.rebase true\` (always rebase) or \`git config pull.ff only\` (only fast-forward)
- A conflict you don't want to deal with: \`git merge --abort\` or \`git rebase --abort\` puts things back
- Nothing local to keep (e.g. on \`main\` right after a PR merged)? The fast-forward just works`,
          prompts: [
            { q: "Your branch and the remote have both moved, and you run git pull with nothing configured. What happens?", a: "With the current default (--ff-only) it refuses, because a fast-forward isn't possible. Pick --rebase or --no-rebase (merge), or set pull.rebase." },
            { q: "Which two commands make up `git pull`?", a: "git fetch, then git merge." },
          ],
        },
        {
          id: "redis", label: "What Redis is", title: "What is Redis (started)",
          date: null, project: "Hexmoire",
          notes: `- Redis is a server program that listens on port 6379.
- Use cases: not answered yet (see Open questions).`,
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "open", label: "Open questions", icon: "keyhole", row: 12.8, sealed: true,
      blurb: "Things I don't know yet. Write a guess first; when it's answered, move it to its cluster.",
      entries: [
        { id: "q-redis", label: "Redis use cases", title: "What is Redis used for?", date: null, project: "Hexmoire", guess: null, from: "journal.md, Other topics" },
        { id: "q-fargate", label: "ECS Fargate", title: "What is ECS Fargate?", date: null, project: "Hexmoire", guess: null, from: "journal.md, Section 4" },
        { id: "q-run-sync", label: "run_sync.sh", title: "What is run_sync.sh?", date: null, project: "Hexmoire", guess: null, from: "journal.md, Section 4" },
        { id: "q-acid-pg", label: "ACID in Postgres", title: "How does Postgres support ACID, and how do I apply it?", date: null, project: "Hexmoire", guess: null, from: "journal.md, Questions" },
        { id: "q-review-by", label: "review_by: text or FK?", title: "Should review_by be free text or a foreign key?", date: null, project: "Hexmoire", guess: null, from: "notes.md, Open questions" },
        { id: "q-pytest-pg", label: "pytest + Postgres", title: "How do I run pytest against a throwaway Postgres?", date: null, project: "Hexmoire", guess: null, from: "Test checklist, part B" },
        { id: "q-connect-pg", label: "Connecting to Postgres", title: "How do programs connect to the Postgres container, and the other way round?", date: "2026-12-25", project: "Hexmoire", guess: null, from: "journal.md, Section 5" },
        { id: "q-testpaths", label: "pytest testpaths", title: "pytest searches data/, db/, scheduler/ and src/ too. How do I limit it to tests/? (Look up testpaths.)", date: "2026-12-27", project: "Hexmoire", guess: null, from: "journal.md, Section 5.2.2" },
        { id: "q-bind", label: "Which bind address", title: "On AWS, should the FastAPI containers bind to 127.0.0.1 or 0.0.0.0?", date: "2026-12-21", week: true, project: "Hexmoire", guess: null, from: "journal.md, Section 5.4" },
        { id: "q-subnets", label: "/16 into /24s", title: "A 10.0.0.0/16 VPC splits into how many /24 subnets, and how many addresses does each have?", date: "2026-12-21", week: true, project: "Hexmoire", guess: null, from: "journal.md, Section 5.4" },
        { id: "q-sync-privs", label: "Sync job privileges", title: "Which privileges does the sync job's role need on document_versions, and which on rules?", date: "2026-12-27", project: "Hexmoire", guess: null, from: "journal.md, Section 5.5" },
        { id: "q-pgvector", label: "pgvector now or later", title: "Should pgvector go in now or later? (It changes the image and the init SQL.)", date: null, project: "Hexmoire", guess: null, from: "journal.md, Open questions" },
      ],
    },
  ],
};
