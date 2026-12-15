// KF0FHA trip votes: adds up/down vote buttons to every activity card (.tile),
// sends each tap (with the voter's name) to the organizer's Google Sheet,
// and shows the running totals. Unlimited taps are allowed on purpose.
(function () {
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbx3pUxYsU9pSZEtZDS2PZLgtJmSMZwqvZs-rdvl4BlSxw_L-DcJA-tEOrGUSpAwGs8/exec";
  var tiles = Array.prototype.slice.call(document.querySelectorAll(".grid .tile"));
  if (!tiles.length) return;
  var page = (location.pathname.split("/").pop() || "index.html").replace(".html", "");
  var tally = {};

  function slug(s) {
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  }
  function getName() { try { return localStorage.getItem("voterName") || ""; } catch (e) { return ""; } }
  function setName(n) { try { localStorage.setItem("voterName", n); } catch (e) {} }

  // Voting bar under the page intro: name box + sort switch
  var bar = document.createElement("div");
  bar.className = "votebar";
  bar.innerHTML =
    '<label>Voting as <input id="voterName" type="text" maxlength="40" placeholder="your name" autocomplete="name"></label>' +
    '<label>Sort <select id="voteSort"><option value="page">Page order</option><option value="top">Most liked first</option></select></label>' +
    '<span class="votemsg" id="voteMsg" role="status"></span>';
  var lede = document.querySelector(".lede");
  (lede || tiles[0].parentNode).insertAdjacentElement(lede ? "afterend" : "beforebegin", bar);
  var nameBox = document.getElementById("voterName");
  var sortBox = document.getElementById("voteSort");
  var msg = document.getElementById("voteMsg");
  nameBox.value = getName();
  nameBox.addEventListener("change", function () { setName(nameBox.value.trim()); });
  try { sortBox.value = localStorage.getItem("voteSort") || "page"; } catch (e) {}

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
    v.innerHTML =
      '<button type="button" class="up" aria-label="Vote up: ' + title.replace(/"/g, "") + '">&#9650; <span>0</span></button>' +
      '<button type="button" class="down" aria-label="Vote down: ' + title.replace(/"/g, "") + '">&#9660; <span>0</span></button>' +
      '<span class="score" title="Score (up minus down)">0</span>';
    t.appendChild(v);
    v.querySelector(".up").addEventListener("click", function () { send(t, 1); });
    v.querySelector(".down").addEventListener("click", function () { send(t, -1); });
  });

  function render() {
    tiles.forEach(function (t) {
      var c = tally[t.dataset.voteId] || { up: 0, down: 0 };
      var v = t.querySelector(".vote");
      v.querySelector(".up span").textContent = c.up;
      v.querySelector(".down span").textContent = c.down;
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
  sortBox.addEventListener("change", function () {
    try { localStorage.setItem("voteSort", sortBox.value); } catch (e) {}
    sort();
  });

  function say(text) { msg.textContent = text; clearTimeout(say.t); say.t = setTimeout(function () { msg.textContent = ""; }, 3000); }

  function send(t, dir) {
    var name = nameBox.value.trim();
    if (!name) { say("Type your name first, so the organizer knows who voted."); nameBox.focus(); return; }
    setName(name);
    var id = t.dataset.voteId;
    var c = tally[id] || (tally[id] = { up: 0, down: 0 });
    if (dir > 0) c.up++; else c.down++;
    render();
    fetch(ENDPOINT, {
      method: "POST",
      body: JSON.stringify({ id: id, title: t.dataset.voteTitle, page: page, name: name, vote: dir })
    }).then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.tally) { tally = d.tally; render(); } })
      .catch(function () { say("Vote didn't send. Check your connection and try again."); });
  }

  fetch(ENDPOINT).then(function (r) { return r.json(); })
    .then(function (d) { if (d && d.tally) { tally = d.tally; render(); } })
    .catch(function () { say("Couldn't load vote counts right now."); });
  render();
})();
