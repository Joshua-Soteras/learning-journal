# Codex

What I've learned, by topic, drawn as a star chart in the style of the DSA notes' Constellation tab.
Two projects share one sky so far: Hexmoire (the first) and ChAIron. Every note says which project taught it.
It's meant for daily review, and as notes to come back to later.

- **Title bar:** the original slim bar: Codex's own crest (a closed knight's codex with a crystal in its cover, also the favicon: `assets/icon.svg`) and CODEX in glowing blue, then the tabs as on soteras.dev's menu (the open tab's name glows with a light streak under it, and the sword pointer slides in beside the tab under the mouse), and soteras.dev ↗ on the right. Each tab's heading reads "Codex — …", and so does the browser tab.
- **Journal tab:** the full notes. Click a star to read what I learned, the questions I asked, my missteps, and the commits. The chart's counts (clusters, topics, notes, open questions, and notes per project) sit under the heading.
  - A **side window** stands beside the chart and stays in view as it scrolls (on a phone it sits above the chart). Styled like soteras.dev's arms windows (filigree corners, woven texture), it holds three sections in one column: **Options**, one setting a row like a game's options menu (**Project ‹ All ›**, **View ‹ Constellation ›**, and **Moved · Reset** once you've dragged a star; click the arrows or the choice, or focus a row and use ← →); the **Key** (cluster, topic, note, open question); and **Focus**, the star you're pointing at, with its path, projects and blurb, right beside you however far down the chart you are. **Hide** in its header (or the **O** key) folds it into a small **Options** tab in the chart's corner and gives the chart the whole width; the choice is remembered.
  - **Clusters first:** only the clusters and the path between them show at first; topics and notes stay hidden. Click a cluster to show its topics and notes (hover a topic to fan out its notes): the other clusters and every line outside it turn see-through, and clicking one of them switches to it. Click the open cluster again, or the empty sky, to close it. A click that wobbles a few pixels still counts as a click; a real drag moves the star. Opening a note from a link, search or the drawer opens its cluster.
  - **Tips:** the chart teaches itself one step at a time, like a game's tutorial (open a cluster, fan out a topic, open a note, drag a star). Each tip goes once you've done it, for good; **Skip tips** drops them all. **?** (the button, or the key) opens a small help window at the side, and its **Show the tips again** brings them back.
  - **Windows:** a note, a journey stop and the help open docked at the side, but each acts like a window: drag its title strip to move it, drag any edge or corner to resize it, and double-click the strip (or **⇥**) to dock it again. Where you leave it is remembered. Scrolling inside a window stays in it and never scrolls the page behind; on a phone a note is still a bottom sheet.
  - The **View** switch is remembered:
    - **View: Constellation** (default) is the star chart of clusters and topics. Hover or tap a topic and its entries fan out around it. **View: Tree** lays out every cluster, topic and entry from top to bottom: a spine through the clusters, topics branching left and right, entries hanging below each topic. A narrow page gets one indented column.
    - Constellation keeps its clusters close together, for less scrolling; Tree uses more room.
  - The **Project** switch (All / Hexmoire / ChAIron) sits beside it, and is remembered too. On the Constellation, other projects' stars fade; on the Tree and in the Index they're left out. A cluster or topic with nothing from the chosen project dims.
  - **Project badges** show where a note came from. A topic or cluster shows every project under it: a SQL cluster with notes from both shows both badges; a topic only ChAIron taught shows only ChAIron.
- **Study tab:** the same stars, question first, with the same Project switch: today's queue and the due counts include only the chosen project. Answer from memory, reveal the answer, then grade it:
  - **Good** moves the note up a box: next review in 1, 2, 4, 8, 16, then 32 days.
  - **Again** brings it back today.
  - New notes are capped at 8 a day.
  - Progress lives in this browser only (localStorage). Use **Export progress** to back it up, since Safari can clear site data after 7 days away. **Anki export** writes a tab-separated file for Anki (File → Import).
- **Journey tab:** what happened on one project (switch between Hexmoire and ChAIron at the top), as a top-down tree in the style of neetcode.io's roadmap: cards joined by curves that branch and merge (`after` in `journal.js`). Dashed arrows mark the places I went back to an earlier stop. Click a card for what I built, the lesson, and the notes it taught.
- **Stats tab:** how I'm leveling up, with a **Hexmoire | ChAIron | Combined** switch. Each skill has a level out of 100, earned by milestones from that project's plan, and each milestone counts only with proof (a commit or a journal entry). XP is counted from the journal and the Study progress, so every note and review moves the bars; a project's view counts only that project's notes. Also: XP over time, an activity heatmap, the project's milestone track (Hexmoire's A to E, ChAIron's M0 to M5), and XP by cluster.
  - **Combined** adds up XP from every note, merges the skills by their `key`, and shows each project's track in turn. A skill both plans share gets points earned ÷ points possible across both × 100.
- **Docs tab:** a project's design document, whole, as written in its repo. For now that's ChAIron's Software Design Document (`chairon/docs/SDD.md`), picked with the **Document** switch at the top (one entry per project's doc). Every heading, paragraph, table, list and code block is there, and each mermaid diagram is drawn out as an SVG in the site's colours (**Full size** shows it at full scale, scrolling sideways; **Source** shows the mermaid it was drawn from). The **Contents** beside it lists every section and subsection (◆ marks the ones with diagrams) and lights up the one you're reading; the document scrolls inside its own panel, like the note windows. Links to other files in the project's repo show their path on hover, since the repo is private. ChAIron's research notes (`docs/research/`, `research_notes/`) have no tab of their own: each is summarized in the SDD's §11, and §12 (the adoption register) tracks what's taken from them, so the Docs tab covers them.
- **Index:** every entry as a searchable list under the chart.
- Drag a star and it stays where you drop it. The position is saved in this browser, and **Reset** in the toolbar puts every star back.
- A new layout is worked out in the background, a few milliseconds at a time, so the page never freezes: while you resize, the chart stays up, dimmed, behind a "Charting the stars…" note, and the new one fades in. Layouts already worked out (per width and view) come back at once.

## Adding what you learned

Hexmoire's notes live in `journal.js` and `stats.js`; ChAIron's in `journal-chairon.js` and `stats-chairon.js`. Copy an entry under the right cluster and topic, and fill in its fields; the comment at the top of each file explains each one. Every entry needs `project` ("Hexmoire" or "ChAIron"): the filter and the badges come from it.

- **The data files**, loaded in this order:
  - `journal.js`: the clusters, Hexmoire's notes and Hexmoire's journey (`window.JOURNAL`).
  - `journal-chairon.js`: ChAIron's notes and journey (`window.JOURNAL_CHAIRON`): `add` (entries for an existing cluster or topic), `newTopics`, `newClusters`, and `journey`.
  - `merge.js`: folds ChAIron's notes into the clusters, so both projects share one sky, and sets `JOURNAL.journeys = { Hexmoire, ChAIron }` for the Journey switch. It also sets **the order of the clusters** (its `ORDER` list), read as a learning path: Philosophies → Practices → System design → SQL tables → Python → Git → Docker → Networking → Money data → Local AI → Side quests → Open questions. Each cluster links to the next, and the room under each one grows with its topics and notes. The `row` values in the data files are overridden; a new cluster goes in `ORDER` where it fits the path.
  - `stats.js` (`window.STATS`) and `stats-chairon.js` (`window.STATS_CHAIRON`): each project's skills, milestones and track. Shared skills use the same `key`, so Combined can merge them.
  - If the ChAIron files are missing, the page still works: the Project switches and Combined simply don't appear.

- **Cluster icons:** give a cluster an `icon` for the emblem in its medallion (database, containers, terminal, network, compass, signpost, lamp, keyhole, coin, spark, branch, blocks, question, book). The list is in the comment at the top of `journal.js`; anything else falls back to the book.
- Ids must stay the same once you've reviewed an entry, because progress is saved against the id.
- Review questions marked **draft** were written by Claude from your notes. Rewrite them in your own words, then set `mine: true`.
- **Journey:** when you finish a step, add a stop to `journey` in `journal.js`: a short `label` for its card, `after` (the stops it grew out of), and the entries it taught. Mark a turning point with `kind: "misstep"`, and a return to an earlier topic with `kind: "revisit"` plus `loop: { to, label }`.
- **Open questions:** write a `guess` before you look the answer up. Once it's answered, move the entry into the cluster it belongs to.
- **Stats:** when you finish a milestone, open `stats.js` and give it a `proof` (a commit hash or a journal entry id) and a `date`; that's what raises a skill's level. When a phase's build item is done, set `done: true` with its proof, and update the phase `status`. XP needs no editing: it comes from `journal.js`. The comment at the top of `stats.js` explains every field.

## Syncing a project's journal (only what's new)

A project's notes are copied in from its own repo. To avoid re-reading material that's already here, every sync starts from the commits the last one stopped at, recorded in the data file:

- ChAIron: `JOURNAL_CHAIRON.source.commits` in `journal-chairon.js`, with `journal` (the `chairon-journal` worktree, branch `docs/journal`) and `develop` (the SDD and ROADMAP in `../chairon`).

Steps:

1. **See what's new.** Fetch first (`git -C ../chairon fetch`), then from this folder:
   ```sh
   git -C ../chairon-journal log --oneline e31eda4..HEAD -- docs/journal   # new journal commits
   git -C ../chairon-journal diff e31eda4..HEAD -- docs/journal            # only the new text
   git -C ../chairon log --oneline 9741d95..origin/develop -- docs/SDD.md ROADMAP.md
   git -C ../chairon-journal status --short docs/journal                   # entries not committed yet
   ```
   (Use the hashes in `source.commits`, not the ones shown here.) Since ChAIron's CLAUDE.md (2027-01-02), every doc change (journals, SDD, SRS, ROADMAP, research, handoffs) is committed on `docs/journal` and merged into develop with a merge commit, so the journal log already shows SDD and research changes; sync the SDD from `../chairon-journal/docs/SDD.md`. Read only those diffs, not the whole journals. The journal folder's own README explains which file holds what: `journal.md` is learning (dated entries, `### Section N` references, the Questions log at the end), `task_journal.md` is actions (what was built and decided: journey stops and Stats items), `journal_2.md` is hand-written notes, `journal_m1.md` is frozen.
2. **Add only what the diff brings:** new learning → notes (`asked` from the Questions log rows); new actions → journey stops and Stats `done`/`proof`; a new SDD version → `node scripts/sync-sdd.js` (below). A diff that only moves text (like the 2027-01-01 split into two journals) adds nothing.
3. **Check** there are no duplicate ids or missing diagrams, each Stats skill still totals 100, and no real figures from a bank export got in (synthetic examples only).
4. **Unsure? Ask Josh.** If it isn't clear what needs syncing (a diff that might be a move or might be new, material outside these files, a marker that looks wrong or missing), ask him which material to sync rather than guessing or re-reading everything.
5. **Move the markers:** set `source.commits` to the new HEADs, `lastSynced` to today, and summarize the sync in `synced`. If you copied entries that aren't committed yet, list their headings in `source.uncommitted`, so the next sync skips them once they're committed.

## Re-syncing the design doc

The Docs tab reads `sdd-chairon.js`, a copy of ChAIron's SDD made by a script. When the SDD changes, run from this folder:

```sh
node scripts/sync-sdd.js            # reads ../chairon/docs/SDD.md; or pass another path
```

- The markdown is copied verbatim; each ```` ```mermaid ```` block becomes a `<<diagram:id>>` line, and its source is kept for the **Source** toggle.
- The drawings are hand-made SVG layouts in `scripts/sdd-diagrams.js` (one entry per mermaid block, in order), so the page never loads mermaid. Each entry records the `hash` of the mermaid it was drawn from. If the script warns that a diagram changed, or that the SDD has a new block, redraw it there (same nodes, edges and labels) and update its `hash`; until then the page shows the new source under a note that the drawing is out of date.
- The newest SDD lives on the chairon `docs/journal` worktree once its PRs merge, so pass that path when `../chairon` is behind: `node scripts/sync-sdd.js ../chairon-journal/docs/SDD.md`.
- **Diagrams in notes:** a journal note can show a drawing with a line of its own, `<<diagram:id>>`. The id can be any SDD diagram (e.g. `ingestion-m1`) or one of the `NOTE_DIAGRAMS` in `scripts/sdd-diagrams.js`: drawings made from a journal's plain-text diagrams (e.g. `desc-text-m1`, `llm-where-m1` from `journal_m1.md`), whose Source toggle shows that text. The script writes them into `sdd-chairon.js` beside the SDD's own, but the Docs tab doesn't count them.

## Preview locally

```sh
python3 -I -m http.server 8010 --bind 127.0.0.1
open -a "Google Chrome" http://127.0.0.1:8010/
```

Deep links: `#journal/<entry-id>`, `#study/<entry-id>`, `#journey`, `#journey/chairon`, `#journey/<stop-id>`, `#stats`, `#stats/chairon`, `#stats/combined`, `#docs` or `#docs/<section-id>` (a section's **#** link gives its id).

## Notes

- One HTML file, React 18 and Babel from unpkg, no build step. Same approach as the DSA site.
- `assets/sky/` is copied from the DSA site (soteras.dev's night sky).
- Commit hashes are shown as plain text, because the project repos are private.
- Saved progress, star positions and the view still use the `learning-journal:*` keys in localStorage (renaming them would lose them); the Project switch is `learning-journal:project`.
