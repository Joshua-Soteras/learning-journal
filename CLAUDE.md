# Codex

Josh's learning journal site (soteras.dev/learning-journal, GitHub Pages from `main`). The README explains the data files and every tab.

## Syncing notes from a project

Never re-read a project's journals from the top. Start from the commits the last sync stopped at (`JOURNAL_CHAIRON.source.commits` in `journal-chairon.js`), read only `git log` / `git diff` since then (plus `git status` for uncommitted entries), and move the markers when done. If you're unsure what needs syncing, ask Josh instead of guessing or re-reading everything. Steps: README, "Syncing a project's journal (only what's new)".

## Rules

- The site is public; ChAIron's repo is private. No real financial data (amounts, account digits, local merchants): examples are synthetic.
- Notes are JS template literals: escape backticks as \`, never write `${`. The page renders no italics, and no code inside bold.
- Keep entry ids stable (study progress is saved against them).
- Commit or push only when Josh asks.
