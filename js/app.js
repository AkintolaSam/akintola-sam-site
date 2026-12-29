// Akintola Sam: portfolio and shop. Content comes from /content/works.json and /content/site.json,
// which the artist edits through /admin (Decap CMS).
(function () {
  var W = [], S = {}, cat = "All", gaOn = false, tm, si = 0, app = document.getElementById("app");

  var CURS = ["NGN", "USD", "GBP", "EUR", "CAD"], cur = "NGN", rates = null;
  function guessCur() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (tz === "Africa/Lagos") return "NGN";
      var r = (navigator.language || "").split("-")[1] || "";
      if (r === "US") return "USD"; if (r === "GB") return "GBP"; if (r === "CA") return "CAD";
      if (["DE", "FR", "ES", "IT", "NL", "IE", "PT", "BE", "AT", "FI", "GR"].indexOf(r) > -1) return "EUR";
    } catch (e) {}
    return "NGN";
  }
  // Daily rates from ExchangeRate-API open access (no key; attribution link is in the footer). Cached for 12 hours.
  function loadRates(cb) {
    try { var c = JSON.parse(localStorage.getItem("rates") || "null"); if (c && Date.now() - c.t < 43200000) { rates = c.r; return cb(); } } catch (e) {}
    fetch("https://open.er-api.com/v6/latest/NGN").then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.rates) { rates = d.rates; try { localStorage.setItem("rates", JSON.stringify({ t: Date.now(), r: rates })); } catch (e) {} }
      cb();
    }).catch(function () { cb(); });
  }
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  };
  var naira = function (n) { return "₦" + Number(n).toLocaleString("en-NG"); };
  var money = function (n) {
    if (!n) return "Price on request";
    if (cur !== "NGN" && rates && rates[cur]) {
      try { return "≈ " + new Intl.NumberFormat("en", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(n * rates[cur]); } catch (e) {}
    }
    return naira(n);
  };
  var digits = function (s) { return String(s || "").replace(/\D/g, ""); };
  var paras = function (t) {
    return String(t || "").split(/\n\s*\n/).filter(function (p) { return p.trim(); })
      .map(function (p) { return "<p>" + esc(p.trim()) + "</p>"; }).join("");
  };

  var COLS = [["figurative", "Figurative Realism"], ["wildlife", "Wildlife Realism"], ["botanica", "Botanica — Floral Realism"]];
  // Netlify Image CDN serves a resized, modern-format copy; the original is the fallback.
  function img(src, width) { return "/.netlify/images?url=" + encodeURIComponent(src) + "&w=" + width + "&q=82"; }
  function art(i, lazy) {
    var w = W[i - 1];
    if (!w || !w.image) return '<div class="art" style="aspect-ratio:4/5;background:var(--card)"></div>';
    return '<img class="art" ' + (lazy ? 'loading="lazy" ' : "") + 'decoding="async" src="' + esc(img(w.image, lazy ? 600 : 1400)) + '" data-full="' + esc(w.image) + '" onerror="this.onerror=null;this.src=this.dataset.full" alt="' + esc(w.title) + '">';
  }
  function enq(msg) {
    var n = digits(S.whatsapp);
    return n ? "https://wa.me/" + n + "?text=" + msg
             : "mailto:" + (S.email || "") + "?subject=" + encodeURIComponent("Artwork enquiry") + "&body=" + msg;
  }
  function card(w) {
    return '<a class="card" href="#/work/' + w.id + '">' + art(w.id, true) + (w.avail ? "" : '<span class="tag">' + w.status + "</span>") +
      "<div><b>" + esc(w.title) + "</b><small>" + esc(w.cat) + (w.year ? " · " + esc(w.year) : "") + (w.price ? " · " + money(w.price) : "") + "</small></div></a>";
  }
  function socials() {
    var L = [["Instagram", S.instagram], ["Facebook", S.facebook], ["TikTok", S.tiktok], ["LinkedIn", S.linkedin], ["X (Twitter)", S.x]];
    if (S.email) L.push(["Email", "mailto:" + S.email]);
    return L.filter(function (s) { return s[1]; }).map(function (s) {
      return '<a class="pill" target="_blank" rel="noopener" href="' + esc(s[1]) + '">' + esc(s[0]) + "</a>";
    }).join("");
  }
  var SV = [
    ["Commissioned portraits", "Realistic oil and acrylic portraits of people, families and loved ones, painted from your story."],
    ["Pencil &amp; graphite work", "Detailed black-and-white portraits and drawings on canvas."],
    ["Animal &amp; wildlife paintings", "Bold, expressive animals painted with meaning, from zebras to tigers."],
    ["Story-driven custom pieces", "Share your story, purpose or idea and it becomes a painting with its own message."],
    ["Exhibitions &amp; collections", "Enquiries from galleries, curators, collectors and corporate spaces."]
  ];
  function form() {
    var opts = ["Buy an artwork", "Commission a painting", "Exhibition / gallery enquiry", "Collaboration", "Other"]
      .map(function (o) { return "<option>" + o + "</option>"; }).join("");
    return '<form id="f" name="contact" method="POST"><input type="hidden" name="form-name" value="contact"><p hidden><input name="bot-field"></p>' +
      '<input required name="name" placeholder="Your name"><input required type="email" name="email" placeholder="Email">' +
      '<input type="tel" name="phone" placeholder="Phone / WhatsApp"><select name="type">' + opts + "</select>" +
      '<textarea required name="message" rows="4" placeholder="Describe the piece, size and deadline"></textarea>' +
      '<button class="btn" type="submit">Send request</button></form><p id="ok" class="meta" role="status"></p>';
  }

  function home() {
    var av = W.filter(function (w) { return w.avail; }), sl = av.slice(0, 6);
    return '<section class="hero"><div class="work"><div><p class="meta">AKINTOLA SAM · REALISM PAINTER · LAGOS, NIGERIA</p><h1>' + esc(S.heroTitle) + "</h1><p>" + esc(S.heroText) +
      '</p><a class="btn" href="#/gallery">View the gallery</a><a class="btn alt" href="#/" id="goc">Enquire or commission</a></div>' +
      '<div style="max-width:440px;width:100%;justify-self:center">' + (S.photo ? '<img class="art" src="' + esc(S.photo) + '" alt="Akintola Sam">' : "") + "</div></div></section>" +
      (sl.length ? '<section class="sec" style="margin-top:24px"><div class="show">' + sl.map(function (w) {
        return '<a class="slide" href="#/work/' + w.id + '">' + art(w.id) + '<div class="cap"><b>' + esc(w.title) + "</b>" + esc(w.cat) + (w.year ? " · " + esc(w.year) : "") + " · Read the story →</div></a>";
      }).join("") + '<button class="nv" id="prev" aria-label="Previous">‹</button><button class="nv" id="next" aria-label="Next">›</button><div class="dots">' +
      sl.map(function () { return '<button class="dot" aria-label="Slide"></button>'; }).join("") + "</div></div></section>" : "") +
      '<section class="sec"><h2>Statement &amp; vision</h2><div class="info"><div class="box"><h3>Artist statement</h3><p>' + esc(S.statement) + '</p></div><div class="box"><h3>Vision</h3><p>' + esc(S.vision) +
      '</p></div><div class="box"><h3>What the work explores</h3><ul><li>Purpose and the journey toward fulfilling one’s potential</li><li>Mathematics as a visual language</li><li>Expressive human faces and animals</li><li>Storytelling, memory and human experience</li></ul></div></div></section>' +
      '<section class="sec"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="margin:0">Featured works</h2><a href="#/gallery" class="meta">View all →</a></div><div class="grid" style="margin-top:16px">' +
      av.slice(6, 14).map(card).join("") + "</div></section>" +
      '<section class="sec"><h2>Commissions &amp; enquiries</h2><div class="info">' + SV.map(function (s) { return '<div class="box"><h3>' + s[0] + "</h3><p>" + s[1] + "</p></div>"; }).join("") + "</div></section>" +
      '<section class="sec" id="contact-us"><h2>Contact &amp; request a piece</h2><div class="work"><div><p>Interested in a painting, a commission or an exhibition? Tell Sam what you have in mind and he will reply with details.</p><p class="meta">Email: ' +
      esc(S.email) + '<br>Lagos, Nigeria</p><div class="soc" style="justify-content:flex-start">' + socials() + "</div></div><div>" + form() + "</div></div></section>";
  }
  function gallery(slug) {
    var one = COLS.filter(function (c) { return c[0] === slug; })[0];
    var pool = one ? W.filter(function (w) { return w.col === one[1]; }) : W;
    var cs = ["All"].concat(pool.map(function (w) { return w.cat; }).filter(function (c, i, a) { return c && a.indexOf(c) === i; }));
    if (cs.indexOf(cat) < 0) cat = "All";
    var tabs = [["", "All collections"]].concat(COLS).map(function (c) {
      var on = c[0] === (one ? one[0] : "");
      return '<a class="tab' + (on ? " on" : "") + '"' + (on ? ' aria-current="page"' : "") + ' href="#/gallery' + (c[0] ? "/" + c[0] : "") + '">' + c[1] + "</a>";
    }).join("");
    var body = (one ? [one] : COLS).map(function (c) {
      var list = pool.filter(function (w) { return w.col === c[1] && (cat === "All" || w.cat === cat); });
      if (!list.length && !one && cat !== "All") return "";
      return '<section class="col"><div class="colhead"><h2>' + c[1] + "</h2>" + (one ? "" : '<a class="meta" href="#/gallery/' + c[0] + '">View this collection</a>') +
        "</div>" + (list.length ? '<div class="grid">' + list.map(card).join("") + "</div>" : '<p class="meta">New works are coming to this collection.</p>') + "</section>";
    }).join("");
    return '<h1>Gallery &amp; shop</h1><p class="meta">Mathematics is the artistic signature running through all three collections.</p><nav class="tabs" aria-label="Collections">' + tabs +
      '</nav><div class="chips" aria-label="Filter by medium">' + cs.map(function (c) {
        return '<button class="chip' + (c === cat ? " on" : "") + '" data-c="' + esc(c) + '">' + esc(c) + "</button>";
      }).join("") + "</div>" + body;
  }
  function work(id) {
    var w = W[id - 1];
    if (!w) return '<h2>Not found</h2><a href="#/gallery">Back to gallery</a>';
    var msg = encodeURIComponent("Hello, I’m interested in “" + w.title + "” (" + (w.price ? naira(w.price) : "price on request") + ").");
    var same = W.filter(function (x) { return x.col === w.col; }), k = same.indexOf(w);
    var slug = (COLS.filter(function (c) { return c[1] === w.col; })[0] || [""])[0];
    var p = same[k - 1], n = same[k + 1], wa = !!digits(S.whatsapp);
    var buy = "";
    var convNote = cur !== "NGN" && w.price ? '<p class="meta">' + (rates ? "Listed price " + naira(w.price) + ". Converted amounts are approximate; the final price is confirmed in Naira." : "Exchange rates are unavailable right now, so the price is shown in Naira.") + "</p>" : "";
    if (w.avail) {
      if (w.paystack_link) buy += '<a class="btn" target="_blank" rel="noopener" href="' + esc(w.paystack_link) + '">Buy now with Paystack</a>';
      else if (w.price) buy += '<button class="btn" id="buy" type="button">Buy now</button>';
      buy += '<a class="btn alt" target="_blank" rel="noopener" href="' + enq(msg) + '">' +
        (w.price ? "Negotiate or order" : "Enquire about this piece") + (wa ? " on WhatsApp" : " by email") + "</a>";
      if (w.price && !w.paystack_link) buy += '<form id="pf" data-id="' + w.id + '" hidden style="margin-top:14px"><p class="meta">Secure checkout by Paystack. Tell us where to send your receipt and the painting.</p>' +
        '<input required name="name" placeholder="Your name"><input required type="email" name="email" placeholder="Email for your receipt"><input name="phone" type="tel" placeholder="Phone / WhatsApp"><textarea name="address" rows="2" placeholder="Delivery address"></textarea><input required name="country" autocomplete="country-name" placeholder="Delivery country">' +
        '<button class="btn" type="submit">Continue to payment · ' + naira(w.price) + '</button><p id="pmsg" class="meta" role="status"></p></form>';
    } else if (w.status === "Reserved") buy = '<p class="meta">This piece is currently reserved.</p><a class="btn alt" target="_blank" rel="noopener" href="' + enq(msg) + '">Ask about availability</a>';
    else buy = '<p class="meta">This piece has found a home. <a href="#/contact">Commission something similar.</a></p>';
    return '<a href="#/gallery/' + slug + '" class="meta">← Back to ' + esc(w.col) + '</a><div class="work" style="margin-top:14px">' + art(w.id) + '<div><h1 style="margin:0">' + esc(w.title) + '</h1><p class="meta">' +
      esc(w.med || w.cat) + (w.size ? " · " + esc(w.size) : "") + (w.year ? " · " + esc(w.year) : "") + '</p><p class="price">' + money(w.price) + (w.avail ? "" : ' <small class="meta">· ' + w.status + '</small>') +
      '</p>' + convNote + '<h3 style="margin-bottom:0">The story behind it</h3><div class="story">' + paras(w.story) + "</div>" + buy + (S.shipping ? '<h3>Delivery</h3>' + paras(S.shipping) : "") +
      '<p class="meta" style="margin-top:22px">' + (p ? '<a href="#/work/' + p.id + '">← ' + esc(p.title) + "</a>" : "") + (n ? ' &nbsp;·&nbsp; <a href="#/work/' + n.id + '">' + esc(n.title) + " →</a>" : "") + "</p></div></div>";
  }
  function about() {
    return "<h2>About Akintola Sam</h2><div class=\"work\"><div style=\"max-width:440px;width:100%;justify-self:center\">" + (S.photo ? '<img class="art" src="' + esc(S.photo) + '" alt="Akintola Sam">' : "") +
      "</div><div>" + paras(S.bio) + '<h3 style="margin-bottom:6px">Artist statement</h3><div class="story">' + paras(S.statement) + '</div><div class="soc" style="justify-content:flex-start">' + socials() + "</div></div></div>";
  }
  function thanks() {
    return '<h2>Thank you!</h2><p>If your payment went through, Paystack will email you a receipt, and Sam will contact you about delivery.</p><p><a class="btn" href="#/gallery">Back to the gallery</a></p>';
  }
  function contact() {
    return "<h2>Contact &amp; commissions</h2><p>Questions, purchases or a custom piece? Send a message.</p>" + form() + '<div class="soc" style="justify-content:flex-start">' + socials() + "</div>";
  }

  function startShow() {
    clearInterval(tm);
    var lg = document.getElementById("lg");
    if (lg) lg.innerHTML = S.logo ? '<img src="' + esc(S.logo) + '" alt="Sam God Artz logo">' : '<span class="mono">A</span>';
    var fs = document.getElementById("fs"); if (fs) fs.innerHTML = socials();
    var g = document.getElementById("goc");
    if (g) g.onclick = function (e) { e.preventDefault(); document.getElementById("contact-us").scrollIntoView({ behavior: "smooth" }); };
    var s = document.querySelectorAll(".slide"); if (!s.length) return;
    function go(i) {
      si = (i + s.length) % s.length;
      s.forEach(function (e, k) { e.classList.toggle("on", k === si); });
      document.querySelectorAll(".dot").forEach(function (d, k) { d.classList.toggle("on", k === si); });
    }
    go(0); tm = setInterval(function () { go(si + 1); }, 4000);
    document.getElementById("prev").onclick = function () { go(si - 1); };
    document.getElementById("next").onclick = function () { go(si + 1); };
    document.querySelectorAll(".dot").forEach(function (d, k) { d.onclick = function () { go(k); }; });
  }
  function bind() {
    document.querySelectorAll(".chip").forEach(function (b) { b.onclick = function () { cat = b.dataset.c; render(); }; });
    var bb = document.getElementById("buy"), pf = document.getElementById("pf");
    if (bb && pf) bb.onclick = function () { pf.hidden = false; bb.hidden = true; pf.querySelector("input").focus(); };
    if (pf) pf.onsubmit = function (e) {
      e.preventDefault();
      var m = document.getElementById("pmsg"), d = new FormData(pf); m.textContent = "Preparing secure checkout…";
      fetch("/.netlify/functions/pay", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: pf.dataset.id, name: d.get("name"), email: d.get("email"), phone: d.get("phone"), address: d.get("address"), country: d.get("country") }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (x) { if (x.ok && x.j.url) location.href = x.j.url; else m.textContent = x.j.error || "Sorry, checkout is not available right now. Please order on WhatsApp."; })
        .catch(function () { m.textContent = "Sorry, checkout is not available right now. Please order on WhatsApp."; });
    };
    var f = document.getElementById("f");
    if (f) f.onsubmit = function (e) {
      e.preventDefault();
      var ok = document.getElementById("ok"); ok.textContent = "Sending…";
      fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(f)).toString() })
        .then(function (r) { if (!r.ok) throw 0; ok.textContent = "Thank you! Your message has been sent. Sam will reply soon."; f.reset(); })
        .catch(function () { ok.textContent = "Sorry, that did not send. Please email " + (S.email || "") + " or message on WhatsApp."; });
    };
  }
  // Google Analytics: loads only once an ID is saved in Site settings; counts each painting as its own page.
  function track() {
    if (!/^G-[A-Z0-9]+$/.test(S.gaId || "")) return;
    if (!gaOn) {
      gaOn = true;
      var t = document.createElement("script"); t.async = true; t.src = "https://www.googletagmanager.com/gtag/js?id=" + S.gaId; document.head.appendChild(t);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date()); window.gtag("config", S.gaId, { send_page_view: false });
    }
    window.gtag("event", "page_view", { page_title: document.title, page_location: location.href });
  }
  function render(keep) {
    var h = location.hash || "#/", m = h.match(/^#\/work\/(\d+)/);
    app.innerHTML = m ? work(+m[1]) : h.indexOf("#/gallery") === 0 ? gallery(h.split("/")[2]) : h === "#/about" ? about() : h === "#/contact" ? contact() : h === "#/thanks" ? thanks() : home();
    var name = String(S.name || "Akintola Sam").trim();
    document.title = m && W[+m[1] - 1] ? W[+m[1] - 1].title + " · " + name : name + " · Realism Painter · Lagos, Nigeria";
    if (!keep) { window.scrollTo(0, 0); track(); } startShow(); bind();
  }

  Promise.all([
    fetch("/content/works.json").then(function (r) { return r.json(); }),
    fetch("/content/site.json").then(function (r) { return r.json(); })
  ]).then(function (d) {
    S = d[1] || {};
    W = ((d[0] && d[0].works) || []).map(function (w, i) {
      return { id: i + 1, title: w.title || "Untitled", cat: w.category || "", col: w.collection || "Figurative Realism", med: w.medium || "", size: w.size || "", year: w.year || "",
        price: Number(w.price) || Number(S.defaultPrice) || 0, status: w.status || (w.available === false ? "Sold" : "Available"), avail: (w.status || (w.available === false ? "Sold" : "Available")) === "Available", image: w.image || "", story: w.story || "", paystack_link: w.paystack_link || "" };
    });
    if (/[?&](trxref|reference)=/.test(location.search)) history.replaceState(null, "", "/#/thanks");
    window.addEventListener("hashchange", function () { render(); });
    try { cur = localStorage.getItem("cur") || guessCur(); } catch (e) { cur = guessCur(); }
    if (CURS.indexOf(cur) < 0) cur = "NGN";
    var sel = document.getElementById("cur");
    if (sel) {
      sel.value = cur;
      sel.onchange = function () {
        cur = sel.value; try { localStorage.setItem("cur", cur); } catch (e) {}
        if (cur !== "NGN" && !rates) loadRates(function () { render(true); }); else render(true);
      };
    }
    if (cur !== "NGN") loadRates(function () { render(); }); else render();
  }).catch(function () {
    app.innerHTML = "<p>Sorry, the gallery could not load. Please refresh the page.</p>";
  });
})();
