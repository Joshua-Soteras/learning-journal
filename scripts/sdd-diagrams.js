// The SDD's mermaid diagrams, drawn by hand as SVG (no mermaid at runtime).
// Each entry lays out the same nodes, edges, labels, subgraphs and lifelines as its ```mermaid block in
// chairon/docs/SDD.md, in the Codex palette. `hash` is the mermaid source it was drawn from: if the SDD's
// block changes, sync-sdd.js warns that the drawing needs redoing (it still ships the new source).
// Used by scripts/sync-sdd.js; not loaded by the page.

const FONT = "'Fira Code', ui-monospace, monospace";
const C = {
  fill: "#11202a", stroke: "#7fa6e6", text: "#eef4ff", sub: "#b9cbe0",
  gold: "#e8c47e", goldFill: "#1a1f1e", violet: "#b4abe8", violetFill: "#17182a",
  edge: "#a9c8fb", label: "#e8d9b0", labelBg: "#0a1418", group: "rgba(168,208,255,0.35)",
  ok: "#8fd6a8", err: "#f0a08a",
};
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tw = (s, fs) => [...String(s)].length * fs * 0.6;
const LH = 16, FS = 12, LFS = 11;

// ── flowcharts ───────────────────────────────────────────────────────────────
function flow(id, title, W, H, nodes, edges, groups = []) {
  const N = {};
  for (const n of nodes) {
    const lines = n.t.split("\n");
    const textW = Math.max(...lines.map((l) => tw(l, FS)));
    let w = n.w || textW + 28, h = lines.length * LH + 16;
    if (n.shape === "cyl") h += 16;
    if (n.shape === "diamond") { w = n.w || textW + 64; h = lines.length * LH + 40; }
    if (n.shape === "round") w = n.w || textW + 40;
    N[n.id] = { ...n, lines, w, h };
  }
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}" font-family="${esc(FONT)}" style="font-variant-ligatures:none">`);
  out.push(`<defs><marker id="${id}-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${C.edge}"/></marker></defs>`);
  for (const g of groups) {
    out.push(`<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="10" fill="rgba(168,208,255,0.035)" stroke="${C.group}" stroke-dasharray="6 4"/>`);
    out.push(`<text x="${g.x + g.w / 2}" y="${g.y + 20}" text-anchor="middle" font-size="12.5" font-weight="600" letter-spacing="0.06em" fill="${C.gold}">${esc(g.t)}</text>`);
  }
  // edges under the nodes; labels drawn after the nodes so nothing covers them
  const labels = [];
  for (const e of edges) {
    const a = N[e.from], b = N[e.to];
    const pts = [[a.x, a.y], ...(e.via || []), [b.x, b.y]];
    pts[0] = e.fromPt ? port(a, e.fromPt) : clip(a, pts[1]);
    pts[pts.length - 1] = e.toPt ? port(b, e.toPt) : clip(b, pts[pts.length - 2]);
    const d = "M" + pts.map((p) => `${r(p[0])} ${r(p[1])}`).join("L");
    out.push(`<path d="${d}" fill="none" stroke="${C.edge}" stroke-width="1.5"${e.dashed ? ' stroke-dasharray="5 4"' : ""} marker-end="url(#${id}-a)"/>`);
    if (e.label) {
      let lp = e.at;
      if (!lp) { const k = Math.floor((pts.length - 1) / 2); const p = pts[k], q = pts[k + 1]; lp = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }
      labels.push([e.label, lp]);
    }
  }
  for (const n of Object.values(N)) out.push(shape(n));
  for (const [t, [x, y]] of labels) {
    const ls = t.split("\n"), w = Math.max(...ls.map((l) => tw(l, LFS))) + 12, h = ls.length * 14 + 6;
    out.push(`<rect x="${r(x - w / 2)}" y="${r(y - h / 2)}" width="${r(w)}" height="${h}" rx="4" fill="${C.labelBg}" stroke="rgba(232,196,126,0.25)"/>`);
    ls.forEach((l, i) => out.push(`<text x="${r(x)}" y="${r(y - h / 2 + 14 + i * 14)}" text-anchor="middle" font-size="${LFS}" fill="${C.label}">${esc(l)}</text>`));
  }
  out.push("</svg>");
  return out.join("");
}
const r = (v) => Math.round(v * 10) / 10;
function port(n, side) {
  return { t: [n.x, n.y - n.h / 2], b: [n.x, n.y + n.h / 2], l: [n.x - n.w / 2, n.y], r: [n.x + n.w / 2, n.y] }[side];
}
function clip(n, [tx, ty]) {
  const dx = tx - n.x, dy = ty - n.y;
  if (!dx && !dy) return [n.x, n.y];
  const hw = n.w / 2, hh = n.h / 2;
  const s = n.shape === "diamond" ? 1 / (Math.abs(dx) / hw + Math.abs(dy) / hh) : Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
  return [n.x + dx * s, n.y + dy * s];
}
function shape(n) {
  const { x, y, w, h, lines } = n, L = x - w / 2, T = y - h / 2, o = [];
  const tone = n.tone || (n.shape === "cyl" || n.shape === "round" ? "gold" : n.shape === "diamond" ? "violet" : "blue");
  const stroke = { gold: C.gold, violet: C.violet, blue: C.stroke, ok: C.ok, err: C.err }[tone];
  const fill = tone === "gold" ? C.goldFill : tone === "violet" ? C.violetFill : C.fill;
  let ty = y - (lines.length * LH) / 2 + 12;
  if (n.shape === "cyl") {
    const ry = 7;
    o.push(`<path d="M${r(L)} ${r(T + ry)}A${r(w / 2)} ${ry} 0 0 1 ${r(L + w)} ${r(T + ry)}V${r(T + h - ry)}A${r(w / 2)} ${ry} 0 0 1 ${r(L)} ${r(T + h - ry)}Z" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>`);
    o.push(`<path d="M${r(L)} ${r(T + ry)}A${r(w / 2)} ${ry} 0 0 0 ${r(L + w)} ${r(T + ry)}" fill="none" stroke="${stroke}" stroke-width="1.4"/>`);
    ty += 5;
  } else if (n.shape === "diamond") {
    o.push(`<path d="M${r(x)} ${r(T)}L${r(L + w)} ${r(y)}L${r(x)} ${r(T + h)}L${r(L)} ${r(y)}Z" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>`);
  } else {
    o.push(`<rect x="${r(L)}" y="${r(T)}" width="${r(w)}" height="${r(h)}" rx="${n.shape === "round" ? r(h / 2) : 6}" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>`);
  }
  lines.forEach((l, i) => o.push(`<text x="${r(x)}" y="${r(ty + i * LH)}" text-anchor="middle" xml:space="preserve" font-size="${FS}" fill="${i === 0 ? C.text : C.sub}"${i === 0 ? ' font-weight="600"' : ""}>${esc(l)}</text>`));
  return o.join("");
}

// ── sequence diagrams ────────────────────────────────────────────────────────
function seq(id, title, parts, gaps, steps) {
  const SFS = 11.5, M = 30;
  const P = {}; let x = M;
  parts.forEach((p, i) => {
    const w = Math.max(tw(p.t, FS) + 24, 96);
    if (i === 0) x = M + w / 2; else x += gaps[i - 1];
    P[p.id] = { ...p, x, w };
  });
  const last = parts[parts.length - 1], W = r(P[last.id].x + P[last.id].w / 2 + M);
  const body = [];
  let y = 70;
  const loops = [];
  for (const s of steps) {
    if (s.loop) { loops.push({ t: s.loop, y0: y, xs: [] }); y += 30; continue; }
    if (s.end) { const L = loops[loops.length - 1]; L.y1 = y - 4; body.unshift(loopBox(L)); loops.pop(); y += 14; continue; }
    if (s.note) {
      const [a, b] = s.note.map((k) => P[k].x), ls = s.t.split("\n");
      const w = Math.max(Math.abs(b - a) + 60, Math.max(...ls.map((l) => tw(l, SFS))) + 24), cx = (a + b) / 2, h = ls.length * 15 + 12;
      body.push(`<rect x="${r(cx - w / 2)}" y="${y}" width="${r(w)}" height="${h}" rx="4" fill="#2a2618" stroke="${C.gold}" stroke-opacity="0.7"/>`);
      ls.forEach((l, i) => body.push(`<text x="${r(cx)}" y="${y + 16 + i * 15}" text-anchor="middle" font-size="${SFS}" fill="#f3e3bb">${esc(l)}</text>`));
      y += h + 18; continue;
    }
    const [f, t, text, reply] = s.m, ls = text.split("\n");
    const x1 = P[f].x, x2 = P[t].x, dir = x2 > x1 ? 1 : -1;
    y += ls.length * 15;
    ls.forEach((l, i) => body.push(`<text x="${r((x1 + x2) / 2)}" y="${y - 6 - (ls.length - 1 - i) * 15}" text-anchor="middle" font-size="${SFS}" fill="${C.label}">${esc(l)}</text>`));
    body.push(`<path d="M${r(x1)} ${y}H${r(x2 - dir * 2)}" stroke="${C.edge}" stroke-width="1.5"${reply ? ' stroke-dasharray="5 4"' : ""} marker-end="url(#${id}-a)"/>`);
    loops.forEach((L) => L.xs.push(x1, x2));
    y += 22;
  }
  const H = y + 54;
  const o = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}" font-family="${esc(FONT)}" style="font-variant-ligatures:none">`,
    `<defs><marker id="${id}-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${C.edge}"/></marker></defs>`];
  for (const p of Object.values(P)) o.push(`<path d="M${r(p.x)} 46V${H - 46}" stroke="rgba(168,208,255,0.35)" stroke-dasharray="3 4"/>`);
  o.push(...body);
  for (const p of Object.values(P)) for (const top of [10, H - 46]) {
    o.push(`<rect x="${r(p.x - p.w / 2)}" y="${top}" width="${r(p.w)}" height="36" rx="6" fill="${C.fill}" stroke="${C.stroke}" stroke-width="1.4"/>`);
    o.push(`<text x="${r(p.x)}" y="${top + 22}" text-anchor="middle" font-size="${FS}" font-weight="600" fill="${C.text}">${esc(p.t)}</text>`);
  }
  o.push("</svg>");
  return o.join("");
  function loopBox(L) {
    const x0 = Math.min(...L.xs) - 40, x1 = Math.max(...L.xs) + 40, w = x1 - x0, lw = 44;
    return `<rect x="${r(x0)}" y="${L.y0}" width="${r(w)}" height="${r(L.y1 - L.y0)}" rx="4" fill="rgba(180,171,232,0.05)" stroke="${C.violet}" stroke-opacity="0.7"/>` +
      `<path d="M${r(x0)} ${L.y0}h${lw}v14l-6 6H${r(x0)}Z" fill="#232043" stroke="${C.violet}" stroke-opacity="0.7"/>` +
      `<text x="${r(x0 + 8)}" y="${L.y0 + 14}" font-size="11" font-weight="600" fill="${C.violet}">loop</text>` +
      `<text x="${r(x0 + w / 2)}" y="${L.y0 + 16}" text-anchor="middle" font-size="11" fill="#d9d3ff">[${esc(L.t)}]</text>`;
  }
}

// ── the eleven diagrams, in the SDD's order ──────────────────────────────────
const DIAGRAMS = [
  {
    id: "ingestion-m1", section: "2.2", title: "One Chase CSV through M1's ingestion modules", hash: "d92bc65001",
    svg: (id) => {
      const X = 430;
      const nodes = [
        { id: "F", x: 250, y: 36, t: "Chase CSV", shape: "round" },
        { id: "API", x: 250, y: 112, t: "api/imports.py" },
        { id: "S", x: 250, y: 188, t: "service.py" },
        { id: "FP", x: 110, y: 286, t: "fingerprint.py" },
        { id: "P", x: 110, y: 384, t: "profile.py\n+ profiles/*.toml" },
        { id: "E", x: X, y: 286, t: "csv_engine.py" },
        { id: "M", x: 690, y: 232, t: "money.py" },
        { id: "H", x: 690, y: 316, t: "hooks/chase.py" },
        { id: "V", x: X, y: 400, t: "validate.py" },
        { id: "XB", x: 690, y: 400, t: "block file", tone: "err" },
        { id: "D", x: X, y: 482, t: "dedup.py" },
        { id: "PD", x: X, y: 560, t: "pending.py" },
        { id: "T", x: X, y: 638, t: "transfers.py" },
        { id: "PV", x: X, y: 728, t: "import_batch\nstatus=preview", tone: "gold" },
        { id: "CM", x: X, y: 836, t: "commit: one DB transaction", tone: "ok" },
        { id: "Q", x: X, y: 926, t: "M2: categorization queue", tone: "violet" },
      ];
      const edges = [
        { from: "F", to: "API" }, { from: "API", to: "S" }, { from: "S", to: "FP" }, { from: "FP", to: "P" },
        { from: "S", to: "E" }, { from: "E", to: "M" }, { from: "E", to: "H" }, { from: "E", to: "V" },
        { from: "V", to: "XB", label: "malformed" }, { from: "V", to: "D" }, { from: "D", to: "PD" }, { from: "PD", to: "T" },
        { from: "T", to: "PV" }, { from: "PV", to: "CM", label: "user confirms" }, { from: "CM", to: "Q", dashed: true },
      ];
      return flow(id, "Flowchart: a Chase CSV goes from the imports API to the service, which finds its profile by header fingerprint and runs the CSV engine (money, Chase hooks, validation, dedup, pending, transfers) into a preview batch; the user confirms and one DB transaction commits it, queued for M2 categorization", 820, 966, nodes, edges);
    },
  },
  {
    id: "schema-rounds", section: "4.6", title: "How the schema grew, round by round", hash: "b22eeba8b7",
    svg: (id) => {
      const X = 330, ys = [40, 150, 260, 370, 490, 610, 730, 840, 950];
      const ts = [
        "Round 0: transactions\nthe core fact: money moved",
        "Round 1\naccounts · categories",
        "Round 2\nimport_batches · dedup_key",
        "Round 3\nmerchants · merchant_aliases",
        "Round 4\nrules · corrections · llm_runs\n+ provenance columns",
        "Round 5\nreimbursements\n+ is_transfer, transfer_pair_id",
        "Round 6\nsubscriptions · subscription_charges · alerts",
        "Round 7\nundo_log · settings",
        "Round 8\nmerchants.parent_merchant_id (ADR 0010)",
      ];
      const ids = ["T", "R1", "R2", "R3", "R4", "R5", "R6", "R7", "R8"];
      const qs = ["Which account? What kind of spending?", "Which file? Already imported? Undo it?", "Descriptions are messy: who was paid?",
        "Label it without me, and explain why", "Transfers and paybacks distort the totals", "What repeats? What renews? What went up?",
        "Undo bulk changes, remember preferences", "Total at Amazon?"];
      const nodes = ids.map((k, i) => ({ id: k, x: X, y: ys[i] + (i === 4 || i === 5 ? 8 : 0), t: ts[i], shape: i === 0 ? "round" : undefined }));
      const edges = qs.map((q, i) => ({ from: ids[i], to: ids[i + 1], label: q, fromPt: "b", toPt: "t" }));
      return flow(id, "Flowchart: the schema's nine rounds, each arrow a question the tables couldn't yet answer", 660, 990, nodes, edges);
    },
  },
  {
    id: "alembic-deps", section: "4.7", title: "What Alembic relies on", hash: "46cfb59ce7",
    svg: (id) => flow(id, "Flowchart: the files and modules alembic commands depend on", 900, 470, [
      { id: "CLI", x: 330, y: 34, t: "uv run alembic ...\n(run from backend/)" },
      { id: "INI", x: 330, y: 136, t: "alembic.ini\nscript_location, file_template,\nprepend_sys_path, logging" },
      { id: "MAKO", x: 745, y: 136, t: "migrations/script.py.mako\ntemplate for new files" },
      { id: "ENV", x: 330, y: 246, t: "migrations/env.py" },
      { id: "VER", x: 745, y: 246, t: "migrations/versions/*.py\nrevision chain" },
      { id: "MODELS", x: 135, y: 340, t: "app/domain/models.py\nBase.metadata + naming convention" },
      { id: "CFG", x: 360, y: 340, t: "app/core/config.py\nsettings.db_path" },
      { id: "DBPY", x: 560, y: 340, t: "app/core/db.py\nmake_rw_engine + PRAGMAs" },
      { id: "DB", x: 560, y: 434, t: "DATA_DIR/chairon.db\ntables + alembic_version", shape: "cyl" },
    ], [
      { from: "CLI", to: "INI", fromPt: "b", toPt: "t" },
      { from: "INI", to: "ENV", fromPt: "b", toPt: "t" },
      { from: "INI", to: "VER" },
      { from: "MAKO", to: "VER", label: "revision command", fromPt: "b", toPt: "t" },
      { from: "ENV", to: "MODELS", fromPt: "b", via: [[330, 292], [135, 292]], toPt: "t" },
      { from: "ENV", to: "CFG", fromPt: "b", via: [[330, 292], [360, 292]], toPt: "t" },
      { from: "ENV", to: "DBPY", fromPt: "b", via: [[330, 292], [560, 292]], toPt: "t" },
      { from: "DBPY", to: "DB", fromPt: "b", toPt: "t" },
      { from: "VER", to: "DB", fromPt: "b", via: [[745, 434]], toPt: "r", label: "upgrade() / downgrade()", at: [745, 360] },
    ]),
  },
  {
    id: "alembic-upgrade", section: "4.7", title: "What happens on alembic upgrade head", hash: "533d500a1e",
    svg: (id) => seq(id, "Sequence diagram: alembic upgrade head, from the CLI to chairon.db", [
      { id: "CLI", t: "alembic CLI" }, { id: "INI", t: "alembic.ini" }, { id: "VER", t: "versions/" },
      { id: "ENV", t: "env.py" }, { id: "APP", t: "config.py + db.py" }, { id: "DB", t: "chairon.db" },
    ], [150, 150, 150, 190, 190], [
      { m: ["CLI", "INI", "read configuration"] },
      { m: ["CLI", "VER", "load the revision chain"] },
      { m: ["CLI", "ENV", "run env.py"] },
      { m: ["ENV", "APP", "get settings.db_path,\nmake_rw_engine"] },
      { m: ["APP", "DB", "connect\n(foreign_keys ON, WAL)"] },
      { m: ["ENV", "DB", "which revision is in alembic_version?"] },
      { note: ["ENV", "VER"], t: "path = every revision after that one, up to head" },
      { loop: "each missing revision, oldest first" },
      { m: ["ENV", "VER", "call upgrade()"] },
      { m: ["VER", "DB", "CREATE / ALTER / INSERT"] },
      { m: ["ENV", "DB", "record the revision in alembic_version"] },
      { end: true },
    ]),
  },
  {
    id: "tests-migrate", section: "4.7", title: "How tests run the migrations", hash: "5905f5c5b9",
    svg: (id) => flow(id, "Flowchart: the test fixture migrates a temporary database", 1090, 90, [
      { id: "FIX", x: 80, y: 45, t: "conftest.py\nmigrated_db_path" },
      { id: "UP", x: 480, y: 45, t: "command.upgrade(config, 'head')" },
      { id: "ENV", x: 785, y: 45, t: "env.py uses\nattributes['connection']" },
      { id: "TMP", x: 995, y: 45, t: "tmp_path/chairon.db", shape: "cyl" },
    ], [
      { from: "FIX", to: "UP", label: "temp file + connection" },
      { from: "UP", to: "ENV" },
      { from: "ENV", to: "TMP" },
    ]),
  },
  {
    id: "health-check", section: "4.7", title: "How /api/health checks the schema version", hash: "ca5547f124",
    svg: (id) => flow(id, "Flowchart: GET /api/health compares the database's revision with the newest migration", 1170, 230, [
      { id: "H", x: 80, y: 115, t: "GET /api/health" },
      { id: "C", x: 270, y: 115, t: "check_db\n(read-only engine)" },
      { id: "DB", x: 640, y: 50, t: "chairon.db\nalembic_version", shape: "cyl" },
      { id: "V", x: 640, y: 180, t: "migrations/versions/" },
      { id: "CMP", x: 850, y: 115, t: "equal?", shape: "diamond" },
      { id: "OK", x: 1055, y: 55, t: "db: ok", tone: "ok", w: 150 },
      { id: "ERR", x: 1055, y: 175, t: "db: error\nrun alembic upgrade head", tone: "err" },
    ], [
      { from: "H", to: "C" },
      { from: "C", to: "DB", label: "SELECT version_num", via: [[270, 50]], fromPt: "t", at: [440, 50] },
      { from: "C", to: "V", label: "ScriptDirectory.get_current_head()", via: [[270, 180]], fromPt: "b", at: [412, 180] },
      { from: "DB", to: "CMP" },
      { from: "V", to: "CMP" },
      { from: "CMP", to: "OK", label: "yes" },
      { from: "CMP", to: "ERR", label: "no" },
    ]),
  },
  {
    id: "seed-revisions", section: "4.7", title: "The revision chain after seeding the categories", hash: "fb4e1b2942",
    svg: (id) => flow(id, "Flowchart: base, then the initial schema, then the category seed at head", 760, 100, [
      { id: "BASE", x: 95, y: 50, t: "base\n(empty database)", shape: "round" },
      { id: "A", x: 340, y: 50, t: "6a2e22155cc4\ninitial_schema" },
      { id: "B", x: 600, y: 50, t: "c0dcf0c60680\nseed_default_categories\n(head)" },
    ], [
      { from: "BASE", to: "A" },
      { from: "A", to: "B" },
    ]),
  },
  {
    id: "db-layers", section: "4.8", title: "The layers between code and the database", hash: "116301fc40",
    svg: (id) => {
      const X = 470;
      return flow(id, "Flowchart: application code, ORM, toolkit, driver and database, with Alembic beside the ORM", 980, 560, [
        { id: "APP", x: X, y: 40, t: "Application code\nservices, API routes, agent tools" },
        { id: "ORM", x: X, y: 160, t: "ORM\nclasses ↔ tables, objects ↔ rows\nSession = unit of work" },
        { id: "CORE", x: X, y: 290, t: "Toolkit / query builder\nSQL from Python, Engine + connection pool,\ndialect (SQLite vs Postgres differences)" },
        { id: "DRV", x: X, y: 405, t: "Driver (DBAPI, PEP 249)\nsends SQL + parameters, returns tuples" },
        { id: "DB", x: X, y: 510, t: "Database\nfile in-process OR server over a socket", shape: "cyl" },
        { id: "MIG", x: 880, y: 225, t: "Migration tool\nAlembic", tone: "gold" },
      ], [
        { from: "APP", to: "ORM", label: "objects: session.add(Transaction(...))", fromPt: "b", toPt: "t" },
        { from: "APP", to: "CORE", dashed: true, label: "or rows: select(...)", fromPt: "l", via: [[200, 40], [200, 290]], toPt: "l", at: [200, 225] },
        { from: "APP", to: "DRV", dashed: true, label: "or raw SQL strings", fromPt: "l", via: [[80, 40], [80, 405]], toPt: "l", at: [80, 355] },
        { from: "ORM", to: "CORE", fromPt: "b", toPt: "t" },
        { from: "CORE", to: "DRV", fromPt: "b", toPt: "t" },
        { from: "DRV", to: "DB", fromPt: "b", toPt: "t" },
        { from: "MIG", to: "ORM", label: "reads Base.metadata", fromPt: "t", via: [[880, 160]], toPt: "r", at: [880, 160] },
        { from: "MIG", to: "CORE", label: "DDL through\nthe same engine", fromPt: "b", via: [[880, 290]], toPt: "r", at: [880, 290] },
      ]);
    },
  },
  {
    id: "orm-query", section: "4.8", title: "One ORM query, down and back up", hash: "765b40da10",
    svg: (id) => seq(id, "Sequence diagram: one ORM query from service code down to chairon.db and back", [
      { id: "S", t: "service code" }, { id: "O", t: "Session (ORM)" }, { id: "C", t: "Engine (Core)" },
      { id: "D", t: "sqlite3 (driver)" }, { id: "F", t: "chairon.db" },
    ], [250, 230, 250, 210], [
      { m: ["S", "O", "session.scalars(\nselect(Transaction).where(...))"] },
      { m: ["O", "C", "compile to SQL\nfor the sqlite dialect"] },
      { m: ["C", "D", "\"SELECT ... WHERE posted_on >= ?\"\n+ parameters"] },
      { m: ["D", "F", "run in-process (no network)"] },
      { m: ["F", "D", "rows", true] },
      { m: ["D", "C", "tuples", true] },
      { m: ["C", "O", "Row objects", true] },
      { m: ["O", "S", "Transaction objects\n(tracked in the identity map)", true] },
    ]),
  },
  {
    id: "chairon-vs-hexmoire", section: "4.8", title: "ChAIron vs Hexmoire: the database stack", hash: "ad9f9bcd0a",
    svg: (id) => flow(id, "Flowchart: ChAIron's SQLAlchemy and sqlite3 stack beside Hexmoire's raw SQL over psycopg to Postgres", 960, 540, [
      { id: "C1", x: 255, y: 70, t: "app code" },
      { id: "C2", x: 150, y: 160, t: "SQLAlchemy ORM\nwrites" },
      { id: "C3", x: 370, y: 160, t: "SQLAlchemy Core\nread-only analytics" },
      { id: "C4", x: 255, y: 260, t: "Engine, dialect: sqlite" },
      { id: "C5", x: 255, y: 355, t: "sqlite3\nbuilt into Python, sync" },
      { id: "C6", x: 255, y: 460, t: "data/chairon.db\nfile, in-process", shape: "cyl" },
      { id: "CA", x: 450, y: 260, t: "Alembic", tone: "gold" },
      { id: "H1", x: 750, y: 80, t: "app code\nraw SQL strings" },
      { id: "H2", x: 750, y: 200, t: "psycopg 3\npip install, sync or async" },
      { id: "H3", x: 750, y: 350, t: "Postgres server\nDocker container", shape: "cyl" },
      { id: "HS", x: 750, y: 470, t: "schema.sql\nrun once on first start", tone: "gold" },
    ], [
      { from: "C1", to: "C2" }, { from: "C1", to: "C3" },
      { from: "C2", to: "C4" }, { from: "C3", to: "C4" },
      { from: "C4", to: "C5", fromPt: "b", toPt: "t" }, { from: "C5", to: "C6", fromPt: "b", toPt: "t" },
      { from: "CA", to: "C4", dashed: true, fromPt: "l", toPt: "r" },
      { from: "H1", to: "H2", fromPt: "b", toPt: "t" },
      { from: "H2", to: "H3", label: "TCP, Postgres wire protocol", fromPt: "b", toPt: "t" },
      { from: "HS", to: "H3", dashed: true, fromPt: "t", toPt: "b" },
    ], [
      { x: 20, y: 20, w: 510, h: 500, t: "ChAIron (this project)" },
      { x: 570, y: 20, w: 370, h: 500, t: "Hexmoire" },
    ]),
  },
  {
    id: "eval-splits", section: "9.2", title: "Splitting labelled rows correctly", hash: "ac0e7dba52",
    svg: (id) => flow(id, "Flowchart: drop duplicates, split by time, then group by merchant into train and validation", 1140, 280, [
      { id: "ALL", x: 140, y: 140, t: "Labelled rows\n(synthetic answer key;\nlater my own corrected rows)", shape: "cyl" },
      { id: "DEDUP", x: 385, y: 140, t: "Drop exact duplicates" },
      { id: "TIME", x: 590, y: 140, t: "Split by time", shape: "diamond" },
      { id: "G", x: 845, y: 80, t: "Group by merchant_key", shape: "diamond" },
      { id: "TEST", x: 845, y: 230, t: "Test (holdout)", tone: "gold" },
      { id: "TRAIN", x: 1080, y: 30, t: "Train" },
      { id: "VAL", x: 1080, y: 135, t: "Validation" },
    ], [
      { from: "ALL", to: "DEDUP" },
      { from: "DEDUP", to: "TIME" },
      { from: "TIME", to: "G", label: "older months", fromPt: "t", via: [[590, 80]], at: [640, 80] },
      { from: "TIME", to: "TEST", label: "most recent months", fromPt: "b", via: [[590, 230]], at: [660, 230] },
      { from: "G", to: "TRAIN", label: "~80% of merchants", fromPt: "t", via: [[845, 30]], at: [930, 30] },
      { from: "G", to: "VAL", label: "~20% of merchants", fromPt: "b", via: [[845, 135]], at: [930, 135] },
    ]),
  },
];

// ── drawings for journal notes (not in the SDD) ──────────────────────────────
// A note shows one with a line <<diagram:ID>>. `source` is the plain-text version from the journal it was
// drawn from (chairon/docs/journal/journal_m1.md), shown behind the Source toggle.
const NOTE_DIAGRAMS = [
  {
    id: "desc-text-m1", title: "What happens to the description text in M1", from: "journal_m1.md §3, diagram 2",
    source: ` CSV cell: "TST* JUNIPER CAFE   BERKELEY CA 11/07"
      │
      ├──► stored UNTOUCHED as raw_description (and in the raw-cell copy)
      │
      └──► dedup.py: dedup_desc = collapse spaces + uppercase ONLY
               "TST* JUNIPER CAFE BERKELEY CA 11/07"
               → used only inside the dedup_key hash, never shown
 NOT in M1: stripping "TST*", city, dates → turning it into "Juniper Cafe"
            = merchant recognition = M2 (categorize/)`,
    svg: (id) => flow(id, "Flowchart: a made-up CSV description is stored untouched as raw_description; dedup.py only collapses spaces and uppercases it for the dedup_key hash; turning it into a merchant name is M2", 840, 380, [
      { id: "CELL", x: 420, y: 44, t: "CSV cell (made up)\nTST* JUNIPER CAFE   BERKELEY CA 11/07", shape: "round" },
      { id: "RAW", x: 200, y: 170, t: "raw_description\nstored untouched\n(+ the raw-cell copy)", shape: "cyl" },
      { id: "DD", x: 620, y: 170, t: "dedup.py: dedup_desc\ncollapse spaces + uppercase only" },
      { id: "KEY", x: 620, y: 300, t: "TST* JUNIPER CAFE BERKELEY CA 11/07\nonly inside the dedup_key hash,\nnever shown", tone: "gold" },
      { id: "MER", x: 200, y: 310, t: "\"Juniper Cafe\"\nmerchant recognition\ncategorize/", tone: "violet" },
    ], [
      { from: "CELL", to: "RAW", label: "as-is" }, { from: "CELL", to: "DD" }, { from: "DD", to: "KEY" },
      { from: "RAW", to: "MER", dashed: true, label: "M2, not M1" },
    ]),
  },
  {
    id: "llm-where-m1", title: "Where the LLM is (and isn't)", from: "journal_m1.md §3, diagram 3",
    source: ` M1 ingestion:  NO LLM in the normal path. Parsing, money, dedup, pending,
                transfers and checks are all plain, deterministic code.
                Optional later: unknown bank layout → LLM PRE-FILLS the mapping
                form (reads the header + a few rows once) → validate.py proves
                it with the balance check → user confirms → saved as a profile.
 M2 categorize: llm/ provider (LM Studio) is called by categorize/ for NEW
                descriptions only: picks a merchant from candidates or "new",
                then category; cached as aliases, so each description costs one call.`,
    svg: (id) => flow(id, "Flowchart: in M1 ingestion no LLM runs in the normal path, only an optional pre-fill of the mapping form for an unknown layout that validate.py must prove and the user confirms; in M2 the LLM is called for new descriptions only, picks among candidates, and the answer is cached as an alias", 980, 500, [
      { id: "CSV", x: 95, y: 88, t: "Chase CSV" },
      { id: "DET", x: 375, y: 88, t: "plain, deterministic code\nparse · money · dedup\npending · transfers · checks", tone: "ok" },
      { id: "TX", x: 700, y: 88, t: "transactions", shape: "cyl" },
      { id: "UNK", x: 122, y: 188, t: "unknown layout?", shape: "diamond" },
      { id: "L1", x: 390, y: 188, t: "LLM pre-fills\nthe mapping form (once)", tone: "violet" },
      { id: "VAL", x: 635, y: 188, t: "validate.py\nbalance must reconcile" },
      { id: "OK", x: 860, y: 188, t: "user confirms\n→ saved profile", tone: "gold" },
      { id: "NEW", x: 110, y: 330, t: "new description" },
      { id: "CAND", x: 350, y: 330, t: "categorize/\nrules + fuzzy candidates" },
      { id: "L2", x: 610, y: 330, t: "llm/ (LM Studio)\npicks one or \"new\"", tone: "violet" },
      { id: "CAT", x: 850, y: 330, t: "merchant\n+ category" },
      { id: "SEEN", x: 110, y: 440, t: "seen before" },
      { id: "AL", x: 610, y: 440, t: "alias cache", shape: "cyl" },
    ], [
      { from: "CSV", to: "DET" }, { from: "DET", to: "TX" },
      { from: "UNK", to: "L1", label: "optional", dashed: true }, { from: "L1", to: "VAL" }, { from: "VAL", to: "OK" },
      { from: "NEW", to: "CAND" }, { from: "CAND", to: "L2" }, { from: "L2", to: "CAT" },
      { from: "CAT", to: "AL", via: [[850, 440]], label: "cached" }, { from: "SEEN", to: "AL", label: "no LLM call" },
    ], [
      { x: 14, y: 14, w: 952, h: 232, t: "M1 INGESTION: no LLM in the normal path" },
      { x: 14, y: 262, w: 952, h: 224, t: "M2 CATEGORIZE: the LLM, for new descriptions only" },
    ]),
  },
  {
    id: "worktree-desks", title: "One archive, many desks (git worktrees)", from: "journal.md Section 4, Worktrees → Life cycle diagrams",
    source: `                    ┌──────────────────────────────────────┐
                    │        chairon/.git  (THE ARCHIVE)   │
                    │  commits · branches · stashes · tags │
                    │  remotes (origin → GitHub)           │
                    └───────┬──────────────────────┬───────┘
                            │ shared               │ shared
              ┌─────────────▼────────┐   ┌─────────▼──────────────┐
              │  DESK 1 (main)       │   │  DESK 2 (linked)       │
              │  chairon/            │   │  chairon-journal/      │
              │  branch: feature/... │   │  branch: docs/journal  │
              │  own files           │   │  own files             │
              │  own staging area    │   │  own staging area      │
              │  own uncommitted work│   │  own uncommitted work  │
              └──────────────────────┘   └────────────────────────┘
                          ▲                          ▲
                          └──── PRIVATE to each ─────┘`,
    svg: (id) => flow(id, "Diagram: one .git archive holding every commit and branch, shared by two worktrees (desks); each desk has its own files, staging area and uncommitted work, which stay private; GitHub is a separate archive reached by push and fetch", 900, 340, [
      { id: "AR", x: 400, y: 62, t: "chairon/.git (the archive)\ncommits · branches · stashes · tags\nremotes (origin → GitHub)", shape: "cyl" },
      { id: "GH", x: 775, y: 62, t: "GitHub (origin)\na separate archive", shape: "round" },
      { id: "D1", x: 220, y: 246, t: "Desk 1 (main worktree)\nchairon/\nbranch: feature/...\nown files · own staging area\nown uncommitted work" },
      { id: "D2", x: 640, y: 246, t: "Desk 2 (linked worktree)\nchairon-journal/\nbranch: docs/journal\nown files · own staging area\nown uncommitted work" },
    ], [
      { from: "AR", to: "D1", label: "shared", at: [300, 128] }, { from: "AR", to: "D2", label: "shared", at: [500, 128] },
      { from: "AR", to: "GH", label: "push · fetch" },
    ], [
      { x: 40, y: 150, w: 360, h: 180, t: "PRIVATE to desk 1" },
      { x: 460, y: 150, w: 360, h: 180, t: "PRIVATE to desk 2" },
    ]),
  },
  {
    id: "worktree-lifecycle", title: "A worktree's life cycle", from: "journal.md Section 4, Worktrees → Life cycle diagrams",
    source: ` ① CREATE            ② WORK               ③ COMMIT              ④ SHARE              ⑤ FINISH
┌───────────┐     ┌────────────┐       ┌────────────┐        ┌────────────┐       ┌────────────┐
│ worktree  │ ──► │ edit files │  ──►  │ git add    │  ──►   │ git push   │ ──►   │ PR merged  │
│ add       │     │ in desk 2  │       │ git commit │        │ gh pr      │       │ into       │
│           │     │ (private)  │       │ → ARCHIVE  │        │ create     │       │ develop    │
└───────────┘     └────────────┘       └─────┬──────┘        └────────────┘       └─────┬──────┘
                        desk 1 sees it ◄─────┘ instantly                                ▼
                                                                                 ⑥ CLEAN UP
                                                                          worktree remove · branch -d
A long-lived desk (the journal) skips ⑥ and loops:
  ② edit journal ──► ③ commit ──► ④ push + PR ──► ⑤ merged ──► git fetch → git merge origin/develop ──► ②`,
    svg: (id) => flow(id, "Flowchart: create a worktree, work privately, commit into the shared archive (the other desk sees it at once), push and open a PR, the PR merges into develop, then remove the worktree and delete the branch; a long-lived desk like the journal instead merges origin/develop and loops back to work", 1000, 300, [
      { id: "C1", x: 95, y: 100, t: "1. create\ngit worktree add" },
      { id: "C2", x: 290, y: 100, t: "2. work\nedit files\n(private to the desk)" },
      { id: "C3", x: 490, y: 100, t: "3. commit\ngit add + commit\n→ the shared archive", tone: "gold" },
      { id: "C4", x: 700, y: 100, t: "4. share\ngit push\ngh pr create" },
      { id: "C5", x: 895, y: 100, t: "5. merged\ninto develop", tone: "ok" },
      { id: "C6", x: 895, y: 240, t: "6. clean up\nworktree remove\nbranch -d" },
      { id: "SEE", x: 490, y: 240, t: "desk 1 sees it\ninstantly (git log)", tone: "violet" },
    ], [
      { from: "C1", to: "C2" }, { from: "C2", to: "C3" }, { from: "C3", to: "C4" }, { from: "C4", to: "C5" },
      { from: "C5", to: "C6", label: "short-lived" }, { from: "C3", to: "SEE", dashed: true },
      { from: "C5", to: "C2", fromPt: "t", toPt: "t", via: [[895, 22], [290, 22]], dashed: true, label: "long-lived desk (journal): merge origin/develop, loop", at: [592, 22] },
    ]),
  },
  {
    id: "merge-squash-rebase", title: "Merging a PR: merge commit, squash, rebase", from: "journal.md Section 4, Merging a PR: merge, squash, rebase",
    source: `before:    develop: A───B
                         \\
           feature:       c1──c2──c3

merge:     develop: A───B───────────M      all 3 commits kept + merge commit
                         \\         /
                          c1──c2──c3

squash:    develop: A───B───S              S = c1+c2+c3 as ONE new commit
           feature: c1──c2──c3             (left behind; IDs not in develop)

rebase:    develop: A───B───c1'──c2'──c3'  replayed on top, no merge commit`,
    svg: (id) => {
      const c = (k, x, y, t, tone) => ({ id: k, x, y, t, shape: "round", tone, w: t.length > 2 ? 58 : 48 });
      return flow(id, "Diagram: a merge commit keeps c1, c2 and c3 and adds M; a squash makes one new commit S with the same changes and leaves the original commits behind; a rebase replays them as c1', c2', c3' on top of develop", 900, 470, [
        c("mA", 80, 66, "A", "blue"), c("mB", 180, 66, "B", "blue"), c("m1", 290, 118, "c1"), c("m2", 400, 118, "c2"), c("m3", 510, 118, "c3"), c("mM", 630, 66, "M", "ok"),
        c("sA", 80, 222, "A", "blue"), c("sB", 180, 222, "B", "blue"), c("sS", 300, 222, "S", "ok"), c("s1", 290, 274, "c1", "violet"), c("s2", 400, 274, "c2", "violet"), c("s3", 510, 274, "c3", "violet"),
        c("rA", 80, 404, "A", "blue"), c("rB", 180, 404, "B", "blue"), c("r1", 290, 404, "c1'"), c("r2", 400, 404, "c2'"), c("r3", 510, 404, "c3'"),
        { id: "mN", x: 780, y: 92, t: "all 3 commits kept\n+ merge commit M", tone: "blue", w: 170 },
        { id: "sN", x: 735, y: 248, t: "S = c1+c2+c3 as one new commit;\nthe originals are left behind\n(same content, new hash)", w: 250 },
        { id: "rN", x: 735, y: 404, t: "replayed on top:\nnew commits, no merge commit", w: 250 },
      ], [
        { from: "mA", to: "mB" }, { from: "mB", to: "mM" }, { from: "mB", to: "m1" }, { from: "m1", to: "m2" }, { from: "m2", to: "m3" }, { from: "m3", to: "mM" },
        { from: "sA", to: "sB" }, { from: "sB", to: "sS" }, { from: "sB", to: "s1", dashed: true }, { from: "s1", to: "s2", dashed: true }, { from: "s2", to: "s3", dashed: true },
        { from: "rA", to: "rB" }, { from: "rB", to: "r1" }, { from: "r1", to: "r2" }, { from: "r2", to: "r3" },
      ], [
        { x: 20, y: 14, w: 860, h: 136, t: "MERGE COMMIT  (gh pr merge --merge)" },
        { x: 20, y: 170, w: 860, h: 136, t: "SQUASH  (--squash)" },
        { x: 20, y: 326, w: 860, h: 124, t: "REBASE  (--rebase)" },
      ]);
    },
  },
  {
    id: "git-pull-modes", title: "What git pull does: fetch, then integrate", from: "git-pull manual (checked 2027-01-01), for the note What git pull does",
    source: `git pull  =  git fetch  +  integrate

 GitHub (origin) ──fetch──► origin/main updated locally
                                  │
                      did both sides move?
                  no ─┘                 └─ yes
          fast-forward                     --rebase     replay my commits on top
          (move the pointer)               --no-rebase  merge commit
                                           --ff-only    (the default) refuse: choose one`,
    svg: (id) => flow(id, "Flowchart: git pull first fetches from GitHub, then if only the remote moved it fast-forwards; if both sides moved, --rebase replays local commits, --no-rebase makes a merge commit, and the default --ff-only refuses", 900, 400, [
      { id: "GH", x: 140, y: 70, t: "GitHub (origin)", shape: "cyl" },
      { id: "F", x: 140, y: 210, t: "1. git fetch\ndownload new commits,\nupdate origin/main" },
      { id: "D", x: 400, y: 210, t: "2. did both\nsides move?", shape: "diamond" },
      { id: "FF", x: 720, y: 60, t: "fast-forward\nmove my branch's pointer", tone: "ok" },
      { id: "RB", x: 720, y: 160, t: "--rebase\nreplay my commits on top" },
      { id: "MG", x: 720, y: 255, t: "--no-rebase\nmake a merge commit" },
      { id: "ER", x: 720, y: 350, t: "--ff-only (the default)\nrefuse: pick one of the above", tone: "err" },
    ], [
      { from: "GH", to: "F" }, { from: "F", to: "D" },
      { from: "D", to: "FF", label: "no, only\nthe remote", at: [545, 100] },
      { from: "D", to: "RB", label: "yes", at: [560, 178] },
      { from: "D", to: "MG" }, { from: "D", to: "ER" },
    ]),
  },
  {
    id: "fk-on-delete", title: "Deleting a parent row: the five ON DELETE actions", from: "Postgres docs, CREATE TABLE and Constraints (checked 2027-01-01), for the note ON DELETE RESTRICT vs CASCADE",
    source: `DELETE FROM documents WHERE id = 1;     child rows still point at id 1
   │
   ├─ NO ACTION (default) ─► error (the check can be deferred to end of transaction)
   ├─ RESTRICT ────────────► error, checked at once
   ├─ CASCADE ─────────────► child rows deleted too
   ├─ SET NULL ────────────► child FK column = NULL
   └─ SET DEFAULT ─────────► child FK column = its default (must exist in the parent)`,
    svg: (id) => {
      const o = (k, y, t, tone) => ({ id: k, x: 650, y, t, tone, w: 380 });
      return flow(id, "Flowchart: deleting a parent row that child rows point at; NO ACTION and RESTRICT raise an error, CASCADE deletes the children, SET NULL and SET DEFAULT change the children's foreign key column", 900, 440, [
        { id: "P", x: 170, y: 150, t: "DELETE a parent row\n(documents, id = 1)", shape: "cyl" },
        { id: "C", x: 170, y: 320, t: "child rows\nstill point at id 1" },
        o("NA", 50, "NO ACTION (default)\nerror; the check can be deferred", "err"),
        o("RE", 135, "RESTRICT\nerror, checked at once", "err"),
        o("CA", 220, "CASCADE\nthe child rows are deleted too", "violet"),
        o("SN", 305, "SET NULL\nchild FK column becomes NULL"),
        o("SD", 394, "SET DEFAULT\nchild FK column gets its default\n(which must exist in the parent)"),
      ], [
        { from: "C", to: "P", dashed: true, label: "FK" },
        { from: "P", to: "NA", toPt: "l" }, { from: "P", to: "RE", toPt: "l" }, { from: "P", to: "CA", toPt: "l" },
        { from: "P", to: "SN", toPt: "l" }, { from: "P", to: "SD", toPt: "l" },
      ]);
    },
  },
  {
    id: "env-two-jobs", title: "Two kinds of env file in Compose", from: "Compose docs, Environment variables (checked 2027-01-01), for the note .env and .env.example",
    source: `COMPOSE'S OWN PLACEHOLDERS (interpolation)
  shell variables ──(win)──┐
  .env (project folder) ───┴─► Compose fills $\{VAR} in compose.yaml ─► resolved model
                                                                        (docker compose config)
INSIDE THE CONTAINER (highest first)
  environment:  ──► container environment
  env_file:     ──►
  image ENV     ──► (lowest)`,
    svg: (id) => flow(id, "Flowchart: shell variables and the .env file fill the placeholders in compose.yaml; separately, environment:, env_file: and the image's ENV set the container's variables, in that order of precedence", 920, 440, [
      { id: "SH", x: 140, y: 80, t: "shell variables" },
      { id: "DE", x: 140, y: 160, t: ".env\n(project folder)", tone: "gold" },
      { id: "IN", x: 440, y: 120, t: "Compose fills ${VAR}\nin compose.yaml" },
      { id: "CF", x: 750, y: 120, t: "resolved compose file\n(docker compose config)" },
      { id: "EV", x: 140, y: 285, t: "environment:\n(in compose.yaml)" },
      { id: "EF", x: 140, y: 365, t: "env_file: app.env", tone: "gold" },
      { id: "IM", x: 440, y: 395, t: "image ENV" },
      { id: "CT", x: 750, y: 325, t: "container\nenvironment", shape: "cyl" },
    ], [
      { from: "SH", to: "IN", label: "wins" }, { from: "DE", to: "IN" }, { from: "IN", to: "CF" },
      { from: "EV", to: "CT", label: "1st", at: [300, 298] }, { from: "EF", to: "CT", label: "2nd", at: [420, 350] },
      { from: "IM", to: "CT", dashed: true, label: "3rd" },
    ], [
      { x: 20, y: 24, w: 880, h: 180, t: "COMPOSE'S OWN PLACEHOLDERS (.env)" },
      { x: 20, y: 222, w: 880, h: 204, t: "INSIDE THE CONTAINER (env_file: and friends)" },
    ]),
  },
  {
    id: "compose-lifecycle", title: "Compose commands and what survives them", from: "Compose docs, Getting started (checked 2027-01-01), for the note A session, start to finish",
    source: `nothing ──up -d──► running ──down──► containers + network removed, VOLUME KEPT
                     │  ▲                       │
                stop │  │ start                 └──up -d──► running again, same data
                     ▼  │
                   stopped (containers kept)
           running ──down -v──► everything removed, VOLUME DELETED (data gone)`,
    svg: (id) => flow(id, "State diagram: up -d starts the stack; stop and start pause and resume it with containers kept; down removes containers and the network but keeps the named volume, so up -d brings the data back; down -v also deletes the volume", 920, 420, [
      { id: "N", x: 110, y: 110, t: "nothing yet", shape: "round" },
      { id: "R", x: 420, y: 110, t: "running\ncontainers + network + volume", tone: "ok" },
      { id: "S", x: 420, y: 330, t: "stopped\ncontainers kept" },
      { id: "D", x: 770, y: 110, t: "after down\ncontainers + network gone\nvolume KEPT", tone: "gold" },
      { id: "G", x: 770, y: 330, t: "after down -v\nvolume DELETED\n(the data is gone)", tone: "err" },
    ], [
      { from: "N", to: "R", label: "up -d" },
      { from: "R", to: "S", fromPt: "b", toPt: "t", via: [[370, 220]], label: "stop", at: [370, 220] },
      { from: "S", to: "R", via: [[470, 220]], label: "start", at: [470, 220] },
      { from: "R", to: "D", via: [[600, 72]], label: "down", at: [600, 72] },
      { from: "D", to: "R", via: [[605, 180]], label: "up -d: same data", at: [610, 182], dashed: true },
      { from: "R", to: "G", label: "down -v", at: [640, 262] },
    ]),
  },
  {
    id: "wal-vs-rollback", title: "Rollback journal vs WAL in SQLite", from: "sqlite.org/lockingv3.html and wal.html (checked 2027-01-01), for the note journal_mode = WAL",
    source: `ROLLBACK JOURNAL (default)
  writer ──1. copy old pages──► chairon.db-journal
  writer ──2. write pages in place──► chairon.db   (commit needs the file to itself:
  readers ─────────────────────────► chairon.db    readers wait during the commit)

WAL
  writer ──append new pages──► chairon.db-wal ──checkpoint──► chairon.db
  readers ──newest pages from the WAL, the rest from the main file
  one writer at a time; readers and the writer never block each other`,
    svg: (id) => flow(id, "Flowchart: in rollback-journal mode the writer saves old pages to a journal and writes into the database file, so readers wait during the commit; in WAL mode the writer appends to the WAL file, readers read the WAL and the main file, and a checkpoint copies pages back", 940, 480, [
      { id: "W1", x: 120, y: 95, t: "writer" },
      { id: "J", x: 470, y: 80, t: "chairon.db-journal\nold pages, for undo", shape: "cyl" },
      { id: "DB1", x: 790, y: 125, t: "chairon.db", shape: "cyl" },
      { id: "R1", x: 470, y: 180, t: "readers", tone: "err" },
      { id: "W2", x: 120, y: 305, t: "writer" },
      { id: "WAL", x: 470, y: 305, t: "chairon.db-wal\nnew pages appended", shape: "cyl" },
      { id: "DB2", x: 790, y: 305, t: "chairon.db", shape: "cyl" },
      { id: "R2", x: 470, y: 420, t: "readers", tone: "ok" },
    ], [
      { from: "W1", to: "J", label: "1. save old pages", at: [290, 86] },
      { from: "W1", to: "DB1", via: [[120, 140], [640, 140]], label: "2. write in place", at: [290, 140] },
      { from: "R1", to: "DB1", dashed: true, label: "wait while\nit commits", at: [625, 172] },
      { from: "W2", to: "WAL", label: "append" },
      { from: "WAL", to: "DB2", label: "checkpoint" },
      { from: "R2", to: "WAL", label: "newest pages", at: [470, 366] },
      { from: "R2", to: "DB2", label: "the rest", at: [660, 375] },
    ], [
      { x: 20, y: 14, w: 900, h: 208, t: "ROLLBACK JOURNAL (default): the commit needs the file to itself" },
      { x: 20, y: 238, w: 900, h: 226, t: "WAL: one writer, many readers, nobody waits" },
    ]),
  },
  {
    id: "batch-recreate", title: "Alembic batch mode on SQLite: move and copy", from: "Alembic docs, Running Batch Migrations for SQLite (checked 2027-01-01), for the note Alembic with SQLite: three things to know",
    source: `with op.batch_alter_table("accounts") as batch_op:  ...
  1. CREATE a temp table with the new shape   (built from the REFLECTED old table)
  2. INSERT INTO temp SELECT ... FROM accounts
  3. DROP TABLE accounts
  4. RENAME temp → accounts
  reflected → named CHECKs come along (1.7+); unnamed CHECKs are dropped (warning since 1.20)`,
    svg: (id) => flow(id, "Flowchart: batch mode creates a temporary table with the new shape from the reflected old table, copies the rows, drops the old table and renames the new one; named CHECK constraints are kept, unnamed ones are dropped", 900, 400, [
      { id: "OLD", x: 110, y: 90, t: "accounts\n(old shape)", shape: "cyl" },
      { id: "S1", x: 400, y: 90, t: "1. CREATE temp table\nwith the new shape" },
      { id: "S2", x: 730, y: 90, t: "2. copy the rows\nINSERT ... SELECT" },
      { id: "S3", x: 730, y: 220, t: "3. DROP the old table" },
      { id: "S4", x: 400, y: 220, t: "4. RENAME temp to accounts", tone: "ok" },
      { id: "CK", x: 400, y: 340, t: "named CHECKs: kept (Alembic 1.7+)\nunnamed CHECKs: dropped (warning since 1.20)", tone: "err" },
    ], [
      { from: "OLD", to: "S1", label: "reflect" }, { from: "S1", to: "S2" }, { from: "S2", to: "S3" }, { from: "S3", to: "S4" },
      { from: "OLD", to: "CK", via: [[110, 340]], dashed: true, label: "constraints copied\nfrom the reflection", at: [110, 250] },
    ]),
  },
  {
    id: "alembic-chain", title: "Alembic's chain of migrations", from: "Alembic docs and journal_2 notes, for the note Migrations: git for the database's shape",
    source: ` rev 1  ◄──down_revision──  rev 2  ◄──down_revision──  rev 3
 initial schema              (e.g. seed rows)            newest = head
                                  ▲
               alembic_version table: "rev 2"   (where THIS database is)

 alembic upgrade head  → runs rev 3's upgrade(), then sets alembic_version = rev 3
 alembic downgrade -1  → runs rev 2's downgrade(), then sets alembic_version = rev 1`,
    svg: (id) => flow(id, "Diagram: three migration files linked backwards by down_revision; the database's alembic_version table points at rev 2; upgrade head runs rev 3's upgrade and moves the pointer; head is the newest file", 900, 360, [
      { id: "R1", x: 130, y: 90, t: "rev 1\ninitial schema" },
      { id: "R2", x: 450, y: 90, t: "rev 2\ne.g. seed rows" },
      { id: "R3", x: 770, y: 90, t: "rev 3\nthe newest file", tone: "gold" },
      { id: "AV", x: 450, y: 245, t: "alembic_version table\nversion_num = rev 2\n(where this database is)", shape: "cyl" },
      { id: "HD", x: 770, y: 245, t: "head\n= the newest file", shape: "round" },
    ], [
      { from: "R2", to: "R1", label: "down_revision" }, { from: "R3", to: "R2", label: "down_revision" },
      { from: "AV", to: "R2", dashed: true }, { from: "HD", to: "R3", dashed: true },
      { from: "AV", to: "R3", via: [[620, 180]], label: "upgrade head:\nrun rev 3's upgrade()", at: [620, 180] },
    ]),
  },
  {
    id: "git-three-places", title: "The three places a change lives, and the commands between them", from: "git-restore and git-reset manuals (checked 2027-01-01), for the note The three places a change lives",
    source: ` working dir ──git add──► staging ──git commit──► local repo ──git push──► GitHub
 working dir ◄─git restore── staging ◄─git restore --staged── (last commit)
                (discard edits)        (unstage; edits stay)       ◄─git fetch/pull── GitHub
 git diff = working dir vs staging      git diff --staged = staging vs last commit`,
    svg: (id) => flow(id, "Diagram: git add moves changes from the working directory to staging, git commit to the local repository, git push to GitHub; git restore --staged unstages, git restore discards working-directory edits, and git fetch or pull brings commits back from GitHub", 960, 340, [
      { id: "WD", x: 110, y: 170, t: "working\ndirectory\n(files on disk)" },
      { id: "ST", x: 360, y: 170, t: "staging area\n(the index)" },
      { id: "RP", x: 610, y: 170, t: "local repo\n(commits)", shape: "cyl" },
      { id: "GH", x: 850, y: 170, t: "GitHub\n(origin)", shape: "cyl" },
    ], [
      { from: "WD", to: "ST", label: "git add" },
      { from: "ST", to: "RP", label: "git commit" },
      { from: "RP", to: "GH", label: "git push" },
      { from: "ST", to: "WD", fromPt: "t", toPt: "t", via: [[360, 70], [110, 70]], label: "git restore <file>\n(discard edits)", at: [235, 70] },
      { from: "RP", to: "ST", fromPt: "b", toPt: "b", via: [[610, 275], [360, 275]], label: "git restore --staged\n(unstage)", at: [485, 275] },
      { from: "GH", to: "RP", fromPt: "t", toPt: "t", via: [[850, 70], [610, 70]], label: "git fetch / pull", at: [730, 70] },
    ]),
  },
  {
    id: "fastapi-stack", title: "Who does what when a request reaches ChAIron's backend", from: "FastAPI docs (TestClient, Concurrency) and the note FastAPI, uvicorn, pydantic-settings: who does what",
    source: ` browser / curl ──HTTP──► uvicorn (ASGI server, :8000)
                                  │ ASGI
                        ┌─ Starlette: routing, requests, responses ─┐
   TestClient (httpx) ──┤  FastAPI: Pydantic validation, Depends(), /docs  ◄── Settings (pydantic-settings)
   (no network)         └─ your route: GET /api/health ─────────────┘
                                  └──► httpx.AsyncClient ──► LLM server (outgoing)`,
    svg: (id) => flow(id, "Flowchart: a browser request goes to uvicorn, which passes it over ASGI to Starlette, then FastAPI's validation and dependencies, then the route; TestClient calls the app directly without the network; Settings come from pydantic-settings; the route uses httpx for outgoing calls to the LLM server", 960, 450, [
      { id: "CL", x: 150, y: 60, t: "browser / curl\n(HealthBadge)" },
      { id: "UV", x: 480, y: 60, t: "uvicorn\nASGI server on :8000" },
      { id: "ST", x: 480, y: 170, t: "Starlette\nrouting, requests, responses" },
      { id: "FA", x: 480, y: 270, t: "FastAPI\nPydantic validation, Depends(), /docs" },
      { id: "RT", x: 480, y: 375, t: "your route\nGET /api/health", tone: "gold" },
      { id: "TC", x: 150, y: 220, t: "TestClient\n(built on httpx)", tone: "violet" },
      { id: "SE", x: 860, y: 170, t: "pydantic-settings\nSettings from .env" },
      { id: "HX", x: 860, y: 375, t: "httpx.AsyncClient\nto the LLM server" },
    ], [
      { from: "CL", to: "UV", label: "HTTP" }, { from: "UV", to: "ST", label: "ASGI" }, { from: "ST", to: "FA" }, { from: "FA", to: "RT" },
      { from: "TC", to: "ST", dashed: true, label: "no uvicorn,\nno network", at: [262, 204] },
      { from: "SE", to: "FA", label: "Depends(get_settings)", at: [745, 222] },
      { from: "RT", to: "HX", label: "outgoing" },
    ], [
      { x: 310, y: 118, w: 460, h: 312, t: "THE APP" },
    ]),
  },
  {
    id: "fixture-lifecycle", title: "A pytest fixture's life cycle: wider scopes set up first, teardown in reverse", from: "pytest docs, How to use fixtures and the fixtures reference (checked 2027-01-01), for the note pytest fixtures in depth",
    source: `SETUP (wider scopes first)
  session setup (once per run) ─► module setup (once per file) ─► function: code before yield ─► TEST
TEARDOWN (reverse order)
  TEST ─► function: code after yield (even if the test failed) ─► module teardown ─► session teardown
  next test in the file: a fresh function fixture, the module and session ones are reused`,
    svg: (id) => flow(id, "Flowchart: session, module and function fixtures are set up in that order, the test runs, then the function fixture's code after yield runs even on failure, followed by module and session teardown; the next test gets a fresh function fixture", 1050, 350, [
      { id: "S", x: 130, y: 95, t: "session scope\nsetup, once per run" },
      { id: "M", x: 420, y: 95, t: "module scope\nsetup, once per file" },
      { id: "F", x: 760, y: 95, t: "function scope\ncode before yield" },
      { id: "T", x: 960, y: 175, t: "the test", tone: "ok" },
      { id: "F2", x: 760, y: 265, t: "code after yield\nruns even if the test failed" },
      { id: "M2", x: 420, y: 265, t: "module teardown\nafter the file's last test" },
      { id: "S2", x: 130, y: 265, t: "session teardown\nat the end of the run" },
    ], [
      { from: "S", to: "M" }, { from: "M", to: "F" }, { from: "F", to: "T", via: [[960, 95]] },
      { from: "T", to: "F2", via: [[960, 265]] },
      { from: "F2", to: "F", dashed: true, label: "next test:\na fresh one", at: [760, 180] },
      { from: "F2", to: "M2", label: "last test\nin the file", at: [590, 265] }, { from: "M2", to: "S2", label: "last file", at: [265, 265] },
    ], [
      { x: 20, y: 14, w: 880, h: 130, t: "SETUP: WIDER SCOPES FIRST" },
      { x: 20, y: 206, w: 880, h: 124, t: "TEARDOWN: REVERSE ORDER" },
    ]),
  },
  {
    id: "test-shapes", title: "The testing pyramid and the testing trophy", from: "Mike Cohn's test pyramid and Kent C. Dodds' testing trophy, for the note Kinds of tests",
    source: `PYRAMID                                TROPHY
      [ end-to-end ]                        [ end-to-end ]
    [  integration   ]            [ integration: the most value ]
  [       unit         ]                    [ unit ]
                                      [ static: types, linters ]
many fast unit tests, few slow E2E     integration in the middle, static checks as the base`,
    svg: (id) => flow(id, "Two stacks of boxes. The testing pyramid: a narrow end-to-end layer on top, wider integration, widest unit layer at the bottom. The testing trophy: narrow end-to-end, the widest integration layer, a smaller unit layer and a static-checks base", 940, 380, [
      { id: "P1", x: 260, y: 120, w: 250, t: "End-to-end\nupload a CSV, see the dashboard" },
      { id: "P2", x: 260, y: 195, w: 330, t: "Integration\ntest_db.py: real SQLite in tmp_path" },
      { id: "P3", x: 260, y: 270, w: 420, t: "Unit\ntest_config.py: pure path rules", tone: "ok" },
      { id: "T1", x: 705, y: 95, w: 190, t: "End-to-end\na few key journeys" },
      { id: "T2", x: 705, y: 160, w: 370, t: "Integration\nthe best value: real parts together", tone: "ok" },
      { id: "T3", x: 705, y: 225, w: 250, t: "Unit\npure logic" },
      { id: "T4", x: 705, y: 290, w: 330, t: "Static\nPyright, Ruff: typos caught for free" },
    ], [], [
      { x: 30, y: 14, w: 460, h: 346, t: "PYRAMID: MANY FAST UNIT TESTS" },
      { x: 505, y: 14, w: 400, h: 346, t: "TROPHY: INTEGRATION IN THE MIDDLE" },
    ]),
  },
  {
    id: "tdd-cycle", title: "Red, green, refactor", from: "Kent Beck, Test-Driven Development: By Example, for the note Testing principles and good practice",
    source: `1. RED       write a test for the next behaviour; watch it fail (for the right reason)
2. GREEN     write the simplest code that makes it pass
3. REFACTOR  clean up; the tests must stay green
   → back to 1.       a bug report starts at 1: reproduce it in a test first`,
    svg: (id) => flow(id, "Cycle: red, write a failing test; green, the simplest code that passes; refactor, clean up while tests stay green; then back to red. A bug report enters at red by being reproduced in a test", 820, 330, [
      { id: "R", x: 170, y: 90, t: "1. Red\nwrite a test, watch it fail", tone: "err" },
      { id: "G", x: 640, y: 90, t: "2. Green\nthe simplest code that passes", tone: "ok" },
      { id: "F", x: 405, y: 250, t: "3. Refactor\nclean up, tests stay green" },
      { id: "B", x: 120, y: 260, t: "a bug report", shape: "round" },
    ], [
      { from: "R", to: "G", label: "make it pass" },
      { from: "G", to: "F", label: "now tidy it", at: [560, 180] },
      { from: "F", to: "R", label: "next behaviour", at: [270, 180] },
      { from: "B", to: "R", dashed: true, label: "reproduce it\nin a test first", at: [95, 180] },
    ]),
  },
  {
    id: "hexagonal-chairon", title: "Ports and adapters in ChAIron: the core in the middle, the outside plugged in", from: "Alistair Cockburn's hexagonal architecture, applied to ChAIron's SDD, for the note Hexagonal (ports and adapters)",
    source: `DRIVING (calls in)                 CORE                      DRIVEN (called out)
  FastAPI routes ──►                                      ──► SourceAdapter  ◄── Chase CSV reader / QFX (later)
  pytest tests   ──►   import, dedup, categorize rules   ──► LLMProvider    ◄── LM Studio / Ollama / fake LLM
                                                         ──► storage        ◄── SQLite via core/db.py / temp DB
dependencies point inward: the core never imports FastAPI, SQLAlchemy or the LLM client`,
    svg: (id) => flow(id, "Diagram: FastAPI routes and pytest tests call into the core; the core defines ports for bank files, the LLM and storage; adapters such as the Chase CSV reader, LM Studio or a fake LLM, and SQLite plug into those ports", 1010, 400, [
      { id: "API", x: 110, y: 150, t: "FastAPI routes" },
      { id: "TST", x: 110, y: 250, t: "pytest tests" },
      { id: "CORE", x: 430, y: 200, t: "the core\nimport, dedup, categorize rules\nno FastAPI, SQLAlchemy or LLM imports", tone: "ok" },
      { id: "P1", x: 730, y: 100, t: "SourceAdapter (port)" },
      { id: "P2", x: 730, y: 200, t: "LLMProvider (port)" },
      { id: "P3", x: 730, y: 300, t: "storage (port)" },
      { id: "A1", x: 925, y: 100, t: "Chase CSV\nQFX later" },
      { id: "A2", x: 925, y: 200, t: "LM Studio\nor a fake LLM" },
      { id: "A3", x: 925, y: 300, t: "SQLite\nor a temp DB", shape: "cyl" },
    ], [
      { from: "API", to: "CORE" }, { from: "TST", to: "CORE" },
      { from: "CORE", to: "P1" }, { from: "CORE", to: "P2" }, { from: "CORE", to: "P3" },
      { from: "A1", to: "P1", dashed: true }, { from: "A2", to: "P2", dashed: true }, { from: "A3", to: "P3", dashed: true },
    ], [
      { x: 20, y: 40, w: 180, h: 300, t: "DRIVING: CALLS IN" },
      { x: 625, y: 40, w: 370, h: 340, t: "DRIVEN: PORTS AND ADAPTERS" },
    ]),
  },
  {
    id: "saga-compensate", title: "A saga: each step has an undo, run in reverse when a later step fails", from: "Garcia-Molina and Salem, Sagas (1987), for the note Sagas",
    source: `book flight ──► book hotel ──► charge card ✗ (fails)
                                   │
cancel flight ◄── cancel hotel ◄───┘   compensations run in reverse order`,
    svg: (id) => flow(id, "Flowchart: book flight, book hotel, then charging the card fails; the saga runs compensations in reverse: cancel hotel, then cancel flight", 880, 270, [
      { id: "F", x: 130, y: 80, t: "1. book flight", tone: "ok" },
      { id: "H", x: 430, y: 80, t: "2. book hotel", tone: "ok" },
      { id: "C", x: 730, y: 80, t: "3. charge card\nfails", tone: "err" },
      { id: "CH", x: 430, y: 210, t: "cancel hotel" },
      { id: "CF", x: 130, y: 210, t: "cancel flight" },
    ], [
      { from: "F", to: "H" }, { from: "H", to: "C" },
      { from: "C", to: "CH", via: [[730, 210]], label: "compensate", at: [730, 160] },
      { from: "CH", to: "CF", label: "in reverse" },
    ]),
  },
  {
    id: "breaker-states", title: "A circuit breaker's three states", from: "Michael Nygard, Release It! (2007), for the note Timeouts, retries, circuit breakers and bulkheads",
    source: `CLOSED (calls pass) ──too many failures──► OPEN (fail fast, no calls)
OPEN ──after a cool-down──► HALF-OPEN (let one trial call through)
HALF-OPEN ──trial succeeds──► CLOSED      HALF-OPEN ──trial fails──► OPEN`,
    svg: (id) => flow(id, "State diagram: closed passes calls until too many failures open it; open fails fast until a cool-down moves it to half-open; a successful trial call closes it, a failed one opens it again", 820, 300, [
      { id: "CL", x: 140, y: 90, t: "CLOSED\ncalls pass through", tone: "ok" },
      { id: "OP", x: 680, y: 90, t: "OPEN\nfail fast, don't call", tone: "err" },
      { id: "HO", x: 410, y: 240, t: "HALF-OPEN\none trial call" },
    ], [
      { from: "CL", to: "OP", label: "too many failures" },
      { from: "OP", to: "HO", label: "after a cool-down", at: [590, 175] },
      { from: "HO", to: "CL", label: "trial succeeds", at: [230, 175] },
      { from: "HO", to: "OP", via: [[680, 240]], dashed: true, label: "trial fails", at: [600, 240] },
    ]),
  },
  {
    id: "core-shell-m1", title: "Functional core, imperative shell in M1 ingestion", from: "Gary Bernhardt's functional core, imperative shell, applied to SDD v0.7's M1 file responsibilities",
    source: `IMPERATIVE SHELL: api/imports.py → service.py (the only writer; one DB transaction)
FUNCTIONAL CORE (data in, data out; lookups through a handed-in session, never writes):
  fingerprint → profile → csv_engine (+ money, hooks) → validate → dedup → pending → transfers
service.py hands each step the data (and a session where a lookup is needed), then commits`,
    svg: (id) => flow(id, "Diagram: api/imports.py and service.py form the shell, the only code that writes to the database; inside, fingerprint, profile, csv_engine, validate, dedup, pending and transfers are data-in, data-out steps", 1000, 330, [
      { id: "API", x: 110, y: 80, t: "api/imports.py\nthe front door" },
      { id: "SV", x: 400, y: 80, t: "service.py\ncalls each step, the only writer", tone: "ok" },
      { id: "DB", x: 850, y: 80, t: "SQLite\none transaction", shape: "cyl" },
      { id: "S1", x: 120, y: 240, t: "fingerprint\nprofile" },
      { id: "S2", x: 290, y: 240, t: "csv_engine\nmoney, hooks" },
      { id: "S3", x: 450, y: 240, t: "validate" },
      { id: "S4", x: 590, y: 240, t: "dedup" },
      { id: "S5", x: 730, y: 240, t: "pending" },
      { id: "S6", x: 880, y: 240, t: "transfers" },
    ], [
      { from: "API", to: "SV" }, { from: "SV", to: "DB", label: "commit" },
      { from: "S1", to: "S2" }, { from: "S2", to: "S3" }, { from: "S3", to: "S4" }, { from: "S4", to: "S5" }, { from: "S5", to: "S6" },
    ], [
      { x: 20, y: 20, w: 960, h: 112, t: "IMPERATIVE SHELL: TOUCHES THE OUTSIDE" },
      { x: 20, y: 172, w: 960, h: 140, t: "FUNCTIONAL CORE: DATA IN, DATA OUT, NO WRITES" },
    ]),
  },
];

module.exports = { DIAGRAMS, NOTE_DIAGRAMS };
