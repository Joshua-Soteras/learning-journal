// ─────────────────────────────────────────────────────────────────────────────
// THE JOURNAL — every star on the page comes from this file.
//
// To add something you learned: find its cluster (and topic), copy an entry, change it.
// Ids must be unique and must never change once you have reviewed them (your review
// progress is saved against the id).
//
//   cluster   → a big medallion (SQL tables, Docker, …)
//   topic     → a small sigil inside a cluster (optional: a cluster can hold entries directly)
//   entry     → a four-pointed star: one thing you learned
//
// Entry fields (only id, label, title are required):
//   label     short name on the chart (keep it under ~22 characters)
//   title     full title in the note
//   date      "YYYY-MM-DD", when you learned it (null if unknown; week: true if only the week is known)
//   project   which project taught it
//   commits   short hashes (shown as text; the Hexmoire repo is private)
//   notes     the note itself. Markdown-ish: paragraphs, "- " bullets (indent 2 spaces to nest),
//             ```code blocks```, `inline code`, **bold**
//   asked     the questions you asked at the time, with the answers you found
//   prompts   review questions for the Study tab. `mine: true` once you've rewritten one in
//             your own words; until then it shows as a draft. If an entry has no prompts,
//             the Study tab uses `asked` instead.
//   misstep   { believed, actually }: something you got wrong, and what was true
//   lesson    one line to remember
//
// Open questions: entries in the "open" cluster. Write your `guess` before you look it up.
// When you have the answer, move the entry to the cluster it belongs to.
// ─────────────────────────────────────────────────────────────────────────────

window.JOURNAL = {
  title: "Learning Journal",
  asOf: "2026-12-25",

  // how the clusters connect, top to bottom
  links: [["sql", "docker"], ["docker", "practices"], ["practices", "side"], ["side", "open"]],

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
      id: "j-next", label: "Python meets Postgres", after: ["j-wrap"], kind: "next", date: null, title: "Next: Python meets Postgres",
      built: "Fill in config.py and db.py, add a Postgres driver, connect from Python, and run the test suite.",
      entries: ["q-pytest-pg"],
    },
  ],

  clusters: [
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "sql", label: "SQL tables", row: 0,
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
  - The parent (referenced) table has to exist before the child table can point at it.`,
              prompts: [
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

Hexmoire uses **RESTRICT**: deleting rules history by accident would be worse than an error.`,
              asked: [
                { q: "What is RESTRICT vs CASCADE?", a: "RESTRICT refuses to delete a row others point to. CASCADE deletes the dependents too." },
              ],
              prompts: [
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

\`INSERT 0 1\` means one row was inserted.`,
              asked: [
                { q: "How do I test a table works after it's created?", a: "Test it by trying to break it: every constraint gets an insert that should fail." },
              ],
              prompts: [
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
- \`down -v\` also deletes the volume, so the tables and the row are gone.`,
              prompts: [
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
- **D. Before AWS**: staging rehearses migrations; backups run and a restore was tested; main queries checked with EXPLAIN ANALYZE; the app connects as a limited user.`,
              asked: [
                { q: "How does the industry test whether their tables work?", a: "In layers: schema correctness, then automated tests against real Postgres, then migration testing, then staging and backups before production." },
              ],
              prompts: [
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

\`BEGIN\` / \`COMMIT\` / \`ROLLBACK\` group statements so they all succeed or all undo. That's the A.`,
              prompts: [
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
          ],
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "docker", label: "Docker", row: 2.3,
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

Compose *pulls* a pre-built image (\`image: postgres:18\`); a Dockerfile *builds* one.`,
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
- \`:ro\` mounts read-only.`,
              prompts: [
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
- One program per port at a time: the throwaway test database used 5433 so it didn't clash with the real one on 5432. If another Postgres (e.g. a different project's) holds 5432, stop it first.`,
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
- \`.env.example\` is committed: it tells someone who clones the repo which variables to supply, with placeholders instead of secrets.`,
              asked: [
                { q: "What is .env.example for?", a: "It lists the variables someone who clones the repo must supply, without the secrets." },
              ],
              prompts: [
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

- \`up\` creates whatever is missing; \`-d\` (detach) runs it in the background. Without \`-d\`, logs stream into the terminal.`,
              prompts: [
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
- \`-v\`: mount the schema into the init folder, read-only.`,
              prompts: [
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
- Proof (12-24): a fresh volume (\`down -v\`, then \`up -d --wait\`) went healthy in about 5 seconds with all four tables present.`,
              asked: [
                { q: "What is a container healthcheck?", a: "A command Docker runs inside the container on a repeating timer to decide if the program works; Docker records the result as a status." },
                { q: "What is --wait?", a: "A flag for docker compose up that blocks until the services are healthy." },
              ],
              prompts: [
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
- \`-h localhost\` makes the check go over the network, like the Python app will.`,
              asked: [
                { q: "Where does the healthcheck go?", a: "Under the service, lined up with volumes:, not at the top level." },
                { q: "Is healthcheck a keyword?", a: "YAML has no keywords; Compose defines the keys it accepts. healthcheck is one of them." },
              ],
              prompts: [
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
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "practices", label: "Practices & methodology", row: 4.4,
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

- The idea moved from a rules *referee* to a *learning aid*.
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
          ],
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "side", label: "Side quests", row: 6,
      blurb: "Small topics explored along the way.",
      entries: [
        {
          id: "git-pull", label: "git pull", title: "What git pull does",
          date: null, project: "Hexmoire",
          notes: `\`git pull\` is two commands:

- \`git fetch\`: download new commits from the remote.
- \`git merge\`: integrate them into the local branch.`,
          prompts: [
            { q: "Which two commands make up `git pull`?", a: "git fetch, then git merge." },
          ],
        },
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
          id: "redis", label: "What Redis is", title: "What is Redis (started)",
          date: null, project: "Hexmoire",
          notes: `- Redis is a server program that listens on port 6379.
- Use cases: not answered yet (see Open questions).`,
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════
    {
      id: "open", label: "Open questions", row: 7, sealed: true,
      blurb: "Things I don't know yet. Write a guess first; when it's answered, move it to its cluster.",
      entries: [
        { id: "q-redis", label: "Redis use cases", title: "What is Redis used for?", date: null, project: "Hexmoire", guess: null, from: "journal.md, Other topics" },
        { id: "q-fargate", label: "ECS Fargate", title: "What is ECS Fargate?", date: null, project: "Hexmoire", guess: null, from: "journal.md, Section 4" },
        { id: "q-run-sync", label: "run_sync.sh", title: "What is run_sync.sh?", date: null, project: "Hexmoire", guess: null, from: "journal.md, Section 4" },
        { id: "q-acid-pg", label: "ACID in Postgres", title: "How does Postgres support ACID, and how do I apply it?", date: null, project: "Hexmoire", guess: null, from: "journal.md, Questions" },
        { id: "q-review-by", label: "review_by: text or FK?", title: "Should review_by be free text or a foreign key?", date: null, project: "Hexmoire", guess: null, from: "notes.md, Open questions" },
        { id: "q-pytest-pg", label: "pytest + Postgres", title: "How do I run pytest against a throwaway Postgres?", date: null, project: "Hexmoire", guess: null, from: "Test checklist, part B" },
      ],
    },
  ],
};
