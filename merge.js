// ─────────────────────────────────────────────────────────────────────────────
// MERGE — folds other projects' notes into the one shared star chart.
//
// journal.js holds the clusters (and Hexmoire's notes). Each other project has its own file
// (journal-chairon.js → window.JOURNAL_CHAIRON) with:
//   add        [{ cluster, topic?, entries }]  entries for an existing cluster or topic
//   newTopics  [{ cluster, topic }]            new topics inside existing clusters
//   newClusters [cluster, ...]                 new clusters (same shape as journal.js)
//   journey    [...]                           that project's own Journey tree
// Notes are sorted by topic, not project: every entry carries `project`, and the page's
// filter and badges come from that field.
// This file runs after journal.js and the project files, before the page reads JOURNAL.
// ─────────────────────────────────────────────────────────────────────────────

(function () {
  var J = window.JOURNAL;
  if (!J) return;

  var EXTRA = [["ChAIron", window.JOURNAL_CHAIRON]];

  J.journeys = { Hexmoire: J.journey || [] };

  function findCluster(id) {
    for (var i = 0; i < J.clusters.length; i++) if (J.clusters[i].id === id) return J.clusters[i];
    return null;
  }
  function findTopic(cluster, id) {
    var ts = cluster.topics || [];
    for (var i = 0; i < ts.length; i++) if (ts[i].id === id) return ts[i];
    return null;
  }
  function warn(msg) { if (window.console) console.warn("[merge] " + msg); }

  EXTRA.forEach(function (pair) {
    var name = pair[0], src = pair[1];
    if (!src) return;

    (src.newClusters || []).forEach(function (c) {
      if (findCluster(c.id)) { warn(name + ": cluster " + c.id + " already exists"); return; }
      // keep "open" (the sealed cluster) last in the chain
      var openIdx = -1;
      for (var i = 0; i < J.clusters.length; i++) if (J.clusters[i].id === "open") openIdx = i;
      if (openIdx >= 0) J.clusters.splice(openIdx, 0, c); else J.clusters.push(c);
    });

    (src.newTopics || []).forEach(function (nt) {
      var c = findCluster(nt.cluster);
      if (!c) { warn(name + ": no cluster " + nt.cluster); return; }
      if (findTopic(c, nt.topic.id)) { warn(name + ": topic " + nt.topic.id + " already exists"); return; }
      (c.topics = c.topics || []).push(nt.topic);
    });

    (src.add || []).forEach(function (a) {
      var c = findCluster(a.cluster);
      if (!c) { warn(name + ": no cluster " + a.cluster); return; }
      var target = c;
      if (a.topic) {
        target = findTopic(c, a.topic);
        if (!target) { warn(name + ": no topic " + a.topic + " in " + a.cluster); return; }
      }
      target.entries = (target.entries || []).concat(a.entries || []);
    });

    if (src.journey && src.journey.length) J.journeys[name] = src.journey;
    if (src.asOf && (!J.asOf || src.asOf > J.asOf)) J.asOf = src.asOf;
  });

  // ── The path through the sky, top to bottom ──────────────────────────────
  // Read it as a learning path: how I think → how I plan → the big design → the data →
  // the code → versioning it → packaging it → connecting it → each project's own domain →
  // side quests → what's still open. Each cluster links to the next one in this list.
  // This order wins over the `row` values in the data files: rows are worked out here, with
  // more room under a cluster that has more topics and notes. A cluster missing from the list
  // goes just before the side quests.
  var ORDER = [
    "philosophy",  // Philosophies: how I learn and think about the craft
    "practices",   // Practices & methodology: planning, ADRs, missteps
    "sysdesign",   // System design: how the whole system is shaped
    "sql",         // SQL tables: designing the data
    "python",      // Python & tooling: writing the code
    "git",         // Git & GitHub: versioning it
    "docker",      // Docker: packaging it
    "net",         // Networking: connecting and hosting it
    "money",       // Money data: ChAIron's domain
    "llm",         // Local AI: ChAIron's AI
    "side",        // Side quests
    "open",        // Open questions (sealed, always last)
  ];
  function rank(c) {
    var i = ORDER.indexOf(c.id);
    return i >= 0 ? i : ORDER.indexOf("side") - 0.5;
  }
  function room(c) {  // rows of space a cluster needs below its medallion
    var topics = (c.topics || []).length, notes = (c.entries || []).length;
    (c.topics || []).forEach(function (t) { notes += (t.entries || []).length; });
    return topics ? 1 + 0.25 * topics + 0.005 * notes : 1;
  }
  J.clusters.sort(function (a, b) { return rank(a) - rank(b); });
  var row = 0;
  J.clusters.forEach(function (c) { c.row = Math.round(row * 10) / 10; row += room(c); });

  // the chain: each cluster leads into the next
  var ids = J.clusters.map(function (c) { return c.id; });
  J.links = ids.slice(1).map(function (id, i) { return [ids[i], id]; });
})();
