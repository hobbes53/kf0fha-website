// KF0FHA trip votes: adds up/down vote buttons to every activity card (.tile).
// One vote per device per card, no names. Each browser gets a random ID
// (kept in localStorage) so the sheet can store that device's current vote:
// up (+1), down (-1) or none (0). Tapping the same arrow again takes the vote
// back; tapping the other arrow switches it. Totals count devices, not taps.
(function () {
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbx3pUxYsU9pSZEtZDS2PZLgtJmSMZwqvZs-rdvl4BlSxw_L-DcJA-tEOrGUSpAwGs8/exec";
  var tiles = Array.prototype.slice.call(document.querySelectorAll(".grid .tile"));
  if (!tiles.length) return;
  var page = (location.pathname.split("/").pop() || "index.html").replace(".html", "");
  var tally = {}, mine = {};

  function slug(s) {
    return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // Random, anonymous device ID. Not linked to a person.
  var device = load("voteDevice");
  if (!device || !/^[a-z0-9-]{8,40}$/.test(device)) {
    device = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
      : "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
    save("voteDevice", device);
  }
  try { mine = JSON.parse(load("voteMine:" + page) || "{}") || {}; } catch (e) { mine = {}; }

  // Voting bar under the page intro: sort switch + status line
  var bar = document.createElement("div");
  bar.className = "votebar";
  bar.innerHTML =
    '<span>One vote per device. Tap again to take it back.</span>' +
    '<label>Sort <select id="voteSort"><option value="page">Page order</option><option value="top">Most liked first</option></select></label>' +
    '<span class="votemsg" id="voteMsg" role="status"></span>';
  var lede = document.querySelector(".lede");
  (lede || tiles[0].parentNode).insertAdjacentElement(lede ? "afterend" : "beforebegin", bar);
  var sortBox = document.getElementById("voteSort");
  var msg = document.getElementById("voteMsg");
  sortBox.value = load("voteSort") || "page";

  tiles.forEach(function (t, i) {
    var h = t.querySelector("h3");
    var title = h ? h.textContent.trim() : "item " + i;
    // A card can pin its vote ID with data-vote-id="page:old-slug", so a renamed
    // activity keeps its votes. Otherwise the ID comes from the title.
    if (!t.dataset.voteId) t.dataset.voteId = page + ":" + slug(title);
    t.dataset.voteTitle = title;
    t.dataset.order = i;
    var v = document.createElement("div");
    v.className = "vote";
    var label = title.replace(/"/g, "");
    v.innerHTML =
      '<button type="button" class="up" aria-pressed="false" aria-label="Vote up: ' + label + '">&#9650; <span>0</span></button>' +
      '<button type="button" class="down" aria-pressed="false" aria-label="Vote down: ' + label + '">&#9660; <span>0</span></button>' +
      '<span class="score" title="Score (up minus down)">0</span>';
    t.appendChild(v);
    v.querySelector(".up").addEventListener("click", function () { tap(t, 1); });
    v.querySelector(".down").addEventListener("click", function () { tap(t, -1); });
  });

  function render() {
    tiles.forEach(function (t) {
      var id = t.dataset.voteId;
      var c = tally[id] || { up: 0, down: 0 };
      var m = mine[id] || 0;
      var v = t.querySelector(".vote");
      var up = v.querySelector(".up"), down = v.querySelector(".down");
      up.querySelector("span").textContent = c.up;
      down.querySelector("span").textContent = c.down;
      up.classList.toggle("on", m > 0); up.setAttribute("aria-pressed", m > 0);
      down.classList.toggle("on", m < 0); down.setAttribute("aria-pressed", m < 0);
      var s = c.up - c.down;
      var sc = v.querySelector(".score");
      sc.textContent = (s > 0 ? "+" : "") + s;
      sc.className = "score" + (s > 0 ? " pos" : s < 0 ? " neg" : "");
    });
    sort();
  }

  function score(t) { var c = tally[t.dataset.voteId] || { up: 0, down: 0 }; return c.up - c.down; }

  function sort() {
    var top = sortBox.value === "top";
    document.querySelectorAll(".grid").forEach(function (g) {
      var kids = Array.prototype.slice.call(g.querySelectorAll(":scope > .tile"));
      kids.sort(function (a, b) {
        if (top) { var d = score(b) - score(a); if (d) return d; }
        return a.dataset.order - b.dataset.order;
      });
      kids.forEach(function (k) { g.appendChild(k); });
    });
  }
  sortBox.addEventListener("change", function () { save("voteSort", sortBox.value); sort(); });

  function say(text) { msg.textContent = text; clearTimeout(say.t); say.t = setTimeout(function () { msg.textContent = ""; }, 3000); }
  function keepMine() { save("voteMine:" + page, JSON.stringify(mine)); }

  function apply(d) {
    if (!d) return;
    if (d.tally) tally = d.tally;
    if (d.mine) { mine = d.mine; keepMine(); }
    render();
  }

  function tap(t, dir) {
    var id = t.dataset.voteId;
    var was = mine[id] || 0;
    var now = was === dir ? 0 : dir;           // same arrow again = take it back
    // Update the screen right away; the sheet's answer replaces this.
    var c = tally[id] || (tally[id] = { up: 0, down: 0 });
    if (was > 0) c.up--; else if (was < 0) c.down--;
    if (now > 0) c.up++; else if (now < 0) c.down++;
    mine[id] = now; keepMine(); render();
    fetch(ENDPOINT, {
      method: "POST",
      body: JSON.stringify({ device: device, id: id, title: t.dataset.voteTitle, page: page, vote: now })
    }).then(function (r) { return r.json(); })
      .then(apply)
      .catch(function () { say("Vote didn't send. Check your connection and try again."); });
  }

  fetch(ENDPOINT + "?device=" + encodeURIComponent(device))
    .then(function (r) { return r.json(); })
    .then(apply)
    .catch(function () { say("Couldn't load vote counts right now."); });
  render();
})();
