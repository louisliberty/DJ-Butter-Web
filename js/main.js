(function () {
  "use strict";

  // A refresh keeps the visitor exactly where they were: no smooth scrolling on the page itself,
  // only when someone clicks a link to a section.
  var reloaded = (function () {
    try { var n = performance.getEntriesByType("navigation")[0]; return !!n && n.type === "reload"; }
    catch (e) { return false; }
  })();
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href").slice(1);
    var el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    if (history.pushState) history.pushState(null, "", "#" + id);
  });

  // ---------- phone menu ----------
  var menuBtn = document.getElementById("menuBtn");
  var nav = document.getElementById("nav");
  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      nav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });

  // ---------- copy mailing address ----------
  var copyBtn = document.getElementById("copyPo");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = "Crazy Noise Productions, PO Box 441171, Detroit, MI 48244";
      function selectIt() {
        var r = document.createRange();
        r.selectNodeContents(document.getElementById("po"));
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      }
      function done() {
        copyBtn.textContent = "Copied";
        setTimeout(function () { copyBtn.textContent = "Copy address"; }, 1600);
      }
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, selectIt);
      else selectIt();
    });
  }

  // ---------- the crates ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function ext(url, label, cls) {
    return '<a class="' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener">' + label + "</a>";
  }

  function hasPlayer(r) {
    return !!(r.bandcampAlbumId || r.mixcloud || (r.spotify && /album\//.test(r.spotify)));
  }

  function coverHTML(r) {
    if (r.cover) {
      return '<div class="cover"><img src="' + esc(r.cover) + '" alt="' + esc(r.coverAlt) + '" loading="lazy" width="600" height="600"></div>';
    }
    // drawn placeholder until the real art arrives
    return '<div class="cover cv' + (r.placeholder === "blood" ? " blood" : "") + '" role="img" aria-label="' + esc(r.coverAlt) + '">' +
      '<span class="mark">DJ BUTTER</span>' +
      '<div class="ttl">' + (r.placeholderSmall ? "<small>" + esc(r.placeholderSmall) + "</small>" : "") + esc(r.placeholderTitle || r.title) + "</div>" +
      '<span class="tag">' + esc(r.placeholderTag || r.label) + "</span></div>";
  }

  function actionsHTML(r, kind) {
    var a = [];
    if (hasPlayer(r)) a.push('<button type="button" class="btn-sm solid play" aria-controls="p-' + esc(r.id) + '">▶ Play</button>');
    if (kind === "album") {
      a.push(r.bandcamp ? ext(r.bandcamp, "Buy", "btn-sm") : '<span class="soon">Coming soon to Bandcamp</span>');
    } else if (!r.mixcloud) {
      a.push('<span class="soon">Mixcloud stream coming soon</span>');
    }
    if (r.discogs) a.push(ext(r.discogs, "Find a copy", "btn-sm"));
    return '<div class="acts">' + a.join("") + "</div>";
  }

  // under the player: the ways to buy or listen elsewhere
  function buyHTML(r) {
    var a = [];
    if (r.bandcamp) a.push(ext(r.bandcamp, "Buy on Bandcamp", "btn-sm solid"));
    if (r.spotify) a.push(ext(r.spotify, "Listen on Spotify ↗", "btn-sm"));
    if (r.mixcloud) a.push(ext(r.mixcloud, "Open on Mixcloud ↗", "btn-sm"));
    return a.length ? '<div class="buy">' + a.join("") + "</div>" : "";
  }

  function notesHTML(r) {
    var h = "";
    if (r.featuring) h += "<div><h5>Who's on it</h5><p>" + esc(r.featuring) + "</p></div>";
    h += "<div><h5>Tracklist</h5>" + (r.tracklist && r.tracklist.length
      ? "<ol>" + r.tracklist.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>"
      : '<p class="muted">Tracklist coming soon.</p>') + "</div>";
    if (r.credits && r.credits.length) {
      h += "<div><h5>Credits</h5><ul>" + r.credits.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></div>";
    }
    if (r.press && r.press.length) {
      h += '<div><h5>Read more</h5><div class="links">' + r.press.map(function (p) { return ext(p.url, esc(p.label) + " ↗", ""); }).join("") + "</div></div>";
    }
    return h;
  }

  function card(r, kind) {
    var pid = "p-" + r.id;
    return '<article class="rel" id="' + esc(r.id) + '" data-kind="' + kind + '">' +
      '<button type="button" class="rel-cover" aria-expanded="false" aria-controls="' + pid + '" aria-label="' + (hasPlayer(r) ? "Play " : "Open details for ") + esc(r.title) + '">' +
        coverHTML(r) + (hasPlayer(r) ? '<span class="play-badge" aria-hidden="true"></span>' : "") +
        '<span class="peek" aria-hidden="true">' + (hasPlayer(r) ? "Play" : "Tracklist & credits") + "</span></button>" +
      '<div class="rel-body">' +
        "<h4>" + esc(r.title) + "</h4>" +
        '<p class="by">' + esc(r.artists) + '<span class="yr">' + esc(r.year) + "</span></p>" +
        '<p class="note">' + esc(r.description) + "</p>" +
        actionsHTML(r, kind) +
        '<button type="button" class="more" aria-expanded="false" aria-controls="' + pid + '">Tracklist &amp; credits +</button>' +
      "</div>" +
      '<div class="panel" id="' + pid + '" hidden>' +
        '<div class="listen"><div class="player"></div>' + buyHTML(r) + "</div>" +
        '<div class="notes">' + notesHTML(r) + '<button type="button" class="close">Close</button></div>' +
      "</div></article>";
  }

  // Players load only when a card is opened, so the page stays fast.
  function playerHTML(r) {
    if (r.bandcampAlbumId) {
      var n = (r.tracklist && r.tracklist.length) || 10;
      return '<iframe title="' + esc(r.title) + ' on Bandcamp" loading="lazy" style="height:' + Math.min(140 + n * 33, 620) + 'px" ' +
        'src="https://bandcamp.com/EmbeddedPlayer/album=' + encodeURIComponent(r.bandcampAlbumId) +
        '/size=large/bgcol=17151a/linkcol=f2c230/artwork=small/tracklist=true/transparent=true/" seamless></iframe>';
    }
    if (r.mixcloud) {
      var path = r.mixcloud.replace(/^https?:\/\/(www\.)?mixcloud\.com/, "");
      return '<iframe title="' + esc(r.title) + ' on Mixcloud" loading="lazy" style="height:120px" allow="autoplay" ' +
        'src="https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&light=0&feed=' + encodeURIComponent(path) + '"></iframe>';
    }
    var sp = r.spotify && r.spotify.match(/album\/([A-Za-z0-9]+)/);
    if (sp) {
      return '<iframe title="' + esc(r.title) + ' on Spotify" loading="lazy" style="height:352px;border-radius:12px" ' +
        'allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" ' +
        'src="https://open.spotify.com/embed/album/' + sp[1] + '?theme=0"></iframe>';
    }
    return '<div class="empty">' + (r._kind === "album" ? "Player coming soon to Bandcamp" : "Mixcloud stream coming soon") + "</div>";
  }

  var byId = {};
  var openCard = null;

  function setOpen(el, open, scroll) {
    var r = byId[el.id];
    var panel = el.querySelector(".panel");
    el.classList.toggle("open", open);
    panel.hidden = !open;
    el.querySelectorAll("[aria-controls]").forEach(function (b) { b.setAttribute("aria-expanded", open); });
    el.querySelector(".more").textContent = open ? "Close" : "Tracklist & credits +";
    var player = el.querySelector(".player");
    if (open) {
      if (!player.innerHTML) player.innerHTML = playerHTML(r);
      openCard = el;
      if (scroll) el.scrollIntoView({ block: "start" });
    } else {
      player.innerHTML = ""; // stop any music that was playing
      if (openCard === el) openCard = null;
    }
  }

  function toggle(el) {
    var willOpen = !el.classList.contains("open");
    if (openCard && openCard !== el) setOpen(openCard, false);
    setOpen(el, willOpen, willOpen);
  }

  function render(data) {
    var shelves = { album: "shelf-albums", mixtape: "shelf-mixtapes" };
    [["album", data.albums || []], ["mixtape", data.mixtapes || []]].forEach(function (pair) {
      var kind = pair[0], list = pair[1];
      list.forEach(function (r) { r._kind = kind; byId[r.id] = r; });
      document.getElementById(shelves[kind]).innerHTML = list.map(function (r) { return card(r, kind); }).join("");
    });
    document.getElementById("shelf-vault").innerHTML = (data.vault || []).map(function (v) {
      return '<div class="vault-item"><div class="cover"><img src="' + esc(v.cover) + '" alt="' + esc(v.coverAlt) + '" loading="lazy" width="600" height="600"></div>' +
        '<div><div class="meta bill"><span class="type">' + esc(v.kind) + "</span></div><h4>" + esc(v.title) + "</h4><p>" + esc(v.description) + "</p>" +
        (v.link ? ext(v.link.url, esc(v.link.label) + " ↗", "") : "") + "</div></div>";
    }).join("");

    var crates = document.getElementById("crates");
    crates.addEventListener("click", function (e) {
      var b = e.target.closest(".rel-cover, .more, .close, .play");
      if (!b) return;
      var el = b.closest(".rel");
      if (b.classList.contains("close")) { setOpen(el, false); el.querySelector(".rel-cover").focus(); }
      else if (b.classList.contains("play") && el.classList.contains("open")) el.querySelector(".player").scrollIntoView({ block: "center" });
      else toggle(el);
    });

    // A link like /#kill-the-dj opens that release.
    var target = location.hash && document.getElementById(location.hash.slice(1));
    // A shared link like /#kill-the-dj opens that card. On a refresh the page stays where the visitor was.
    if (target && target.classList.contains("rel")) {
      setOpen(target, true, !reloaded);
      if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    }
  }

  if (window.RELEASES) render(window.RELEASES);
  else document.getElementById("shelf-albums").innerHTML =
    '<p class="note">The crates didn\'t load. Refresh the page, or find the music on <a href="https://djbutter313.bandcamp.com/">Bandcamp</a>.</p>';
})();
