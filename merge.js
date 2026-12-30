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

  // "open" (the sealed cluster) always sits at the bottom, one step below the lowest other cluster
  var open = null, maxRow = 0;
  J.clusters.forEach(function (c) {
    if (c.id === "open") open = c; else maxRow = Math.max(maxRow, c.row || 0);
  });
  if (open && (open.row || 0) <= maxRow) open.row = maxRow + 1;

  // rebuild the cluster chain top to bottom so new clusters are linked in
  var ids = J.clusters.slice()
    .sort(function (a, b) { return (a.row || 0) - (b.row || 0); })
    .map(function (c) { return c.id; });
  J.links = ids.slice(1).map(function (id, i) { return [ids[i], id]; });
})();
