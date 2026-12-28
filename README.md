# Learning Journal

What I've learned, by topic, drawn as a star chart in the style of the DSA notes' Constellation tab.
Hexmoire is the first source. It's meant for daily review, and as notes to come back to later.

- **Journal tab:** the full notes. Click a star to read what I learned, the questions I asked, my missteps, and the commits.
  - The **View** switch sits on the right above the chart, and the choice is remembered:
    - **View: Constellation** (default) is the star chart of clusters and topics. Hover or tap a topic and its entries fan out around it. **View: Tree** lays out every cluster, topic and entry from top to bottom: a spine through the clusters, topics branching left and right, entries hanging below each topic. A narrow page gets one indented column.
    - Constellation keeps its clusters close together, for less scrolling; Tree uses more room.
- **Study tab:** the same stars, question first. Answer from memory, reveal the answer, then grade it:
  - **Good** moves the note up a box: next review in 1, 2, 4, 8, 16, then 32 days.
  - **Again** brings it back today.
  - New notes are capped at 8 a day.
  - Progress lives in this browser only (localStorage). Use **Export progress** to back it up, since Safari can clear site data after 7 days away. **Anki export** writes a tab-separated file for Anki (File → Import).
- **Journey tab:** what happened, as a top-down tree in the style of neetcode.io's roadmap: cards joined by curves that branch and merge (`after` in `journal.js`). Dashed arrows mark the places I went back to an earlier stop. Click a card for what I built, the lesson, and the notes it taught.
- **Stats tab:** how I'm leveling up. Each skill has a level out of 100, earned by milestones from Hexmoire's master plan, and each milestone counts only with proof (a commit or a journal entry). XP is counted from the journal and the Study progress, so every note and review moves the bars. Also: XP over time, an activity heatmap, the Hexmoire phase track (Milestones A to E), and XP by cluster.
- **Index:** every entry as a searchable list under the chart.
- Drag a star and it stays where you drop it. The position is saved in this browser, and **Reset positions** under the chart puts every star back.

## Adding what you learned

Edit `journal.js` (and `stats.js` when you earn a milestone). Copy an entry under the right cluster and topic, and fill in its fields; the comment at the top of the file explains each one.

- **Cluster icons:** give a cluster an `icon` for the emblem in its medallion (database, containers, terminal, network, compass, signpost, lamp, keyhole, question, book). The list is in the comment at the top of `journal.js`; anything else falls back to the book.
- Ids must stay the same once you've reviewed an entry, because progress is saved against the id.
- Review questions marked **draft** were written by Claude from your notes. Rewrite them in your own words, then set `mine: true`.
- **Journey:** when you finish a step, add a stop to `journey` in `journal.js`: a short `label` for its card, `after` (the stops it grew out of), and the entries it taught. Mark a turning point with `kind: "misstep"`, and a return to an earlier topic with `kind: "revisit"` plus `loop: { to, label }`.
- **Open questions:** write a `guess` before you look the answer up. Once it's answered, move the entry into the cluster it belongs to.
- **Stats:** when you finish a milestone, open `stats.js` and give it a `proof` (a commit hash or a journal entry id) and a `date`; that's what raises a skill's level. When a phase's build item is done, set `done: true` with its proof, and update the phase `status`. XP needs no editing: it comes from `journal.js`. The comment at the top of `stats.js` explains every field.

## Preview locally

```sh
python3 -I -m http.server 8010 --bind 127.0.0.1
open -a "Google Chrome" http://127.0.0.1:8010/
```

Deep links: `#journal/<entry-id>`, `#study/<entry-id>`, `#journey` or `#stats`.

## Notes

- One HTML file, React 18 and Babel from unpkg, no build step. Same approach as the DSA site.
- `assets/sky/` is copied from the DSA site (soteras.dev's night sky).
- Commit hashes are shown as plain text, because the Hexmoire repo is private.
