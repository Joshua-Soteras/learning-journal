# Learning Journal

What I've learned, by topic, drawn as a star chart in the style of the DSA notes' Constellation tab.
Hexmoire is the first source. It's meant for daily review, and as notes to come back to later.

- **Journal tab:** the full notes. Click a star to read what I learned, the questions I asked, my missteps, and the commits.
  - **Stars: focused** (default) shows clusters and their topics only. Hover or tap a topic and its entries fan out around it.
  - **Stars: all** shows every star at once. The choice is remembered.
- **Study tab:** the same stars, question first. Answer from memory, reveal the answer, then grade it:
  - **Good** moves the note up a box: next review in 1, 2, 4, 8, 16, then 32 days.
  - **Again** brings it back today.
  - New notes are capped at 8 a day.
  - Progress lives in this browser only (localStorage). Use **Export progress** to back it up, since Safari can clear site data after 7 days away. **Anki export** writes a tab-separated file for Anki (File → Import).
- **Journey tab:** what happened, as a top-down tree in the style of neetcode.io's roadmap: cards joined by curves that branch and merge (`after` in `journal.js`). Dashed arrows mark the places I went back to an earlier stop. Click a card for what I built, the lesson, and the notes it taught.
- **Index:** every entry as a searchable list under the chart.
- Drag a star and it stays where you drop it. The position is saved in this browser, and **Reset positions** under the chart puts every star back.

## Adding what you learned

Edit `journal.js` only. Copy an entry under the right cluster and topic, and fill in its fields; the comment at the top of the file explains each one.

- Ids must stay the same once you've reviewed an entry, because progress is saved against the id.
- Review questions marked **draft** were written by Claude from your notes. Rewrite them in your own words, then set `mine: true`.
- **Journey:** when you finish a step, add a stop to `journey` in `journal.js`: a short `label` for its card, `after` (the stops it grew out of), and the entries it taught. Mark a turning point with `kind: "misstep"`, and a return to an earlier topic with `kind: "revisit"` plus `loop: { to, label }`.
- **Open questions:** write a `guess` before you look the answer up. Once it's answered, move the entry into the cluster it belongs to.

## Preview locally

```sh
python3 -I -m http.server 8010 --bind 127.0.0.1
open -a "Google Chrome" http://127.0.0.1:8010/
```

Deep links: `#journal/<entry-id>` or `#study/<entry-id>`.

## Notes

- One HTML file, React 18 and Babel from unpkg, no build step. Same approach as the DSA site.
- `assets/sky/` is copied from the DSA site (soteras.dev's night sky).
- Commit hashes are shown as plain text, because the Hexmoire repo is private.
