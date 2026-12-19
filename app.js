/* ==========================================================================
   테크펄스 (Tech Pulse KR) — app.js
   - data/articles.json 을 불러와 홈(목록)과 기사 페이지를 렌더링
   - 카테고리 필터 · 검색 · 다크/라이트 테마 · 광고 슬롯 · 쿠팡 파트너스 카드
   ========================================================================== */
(function () {
  "use strict";

  var STATE = {
    data: null,
    category: "all",
    query: "",
    view: document.body.getAttribute("data-view") || "home"
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function fmtDate(iso) {
    if (!iso) return "";
    var m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? (m[1] + "." + m[2] + "." + m[3]) : iso;
  }

  function articleHref(id) { return "article.html?id=" + encodeURIComponent(id); }

  function getParam(name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (e) { return null; }
  }

  function setParams(params) {
    try {
      var url = new URL(window.location.href);
      Object.keys(params).forEach(function (k) {
        if (params[k]) url.searchParams.set(k, params[k]); else url.searchParams.delete(k);
      });
      window.history.replaceState(null, "", url.toString());
    } catch (e) { /* file:// 등에서는 무시 */ }
  }

  /* ---------------- theme ---------------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    var btn = $("#themeToggle");
    if (btn) {
      var dark = theme === "dark";
      btn.textContent = dark ? "☀️" : "🌙";
      btn.setAttribute("aria-label", dark ? "라이트 모드로 전환" : "다크 모드로 전환");
      btn.setAttribute("aria-pressed", dark ? "true" : "false");
    }
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem("tp-theme"); } catch (e) {}
    var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
    var btn = $("#themeToggle");
    if (btn) {
      btn.addEventListener("click", function () {
        var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
        try { localStorage.setItem("tp-theme", next); } catch (e) {}
      });
    }
  }

  function setTodayPill() {
    var pill = $("#todayPill");
    if (!pill) return;
    var d = new Date();
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    pill.textContent = d.getFullYear() + "." + p(d.getMonth() + 1) + "." + p(d.getDate());
  }

  /* ---------------- ad slots ---------------- */
  function adSlotHtml(slot, extraClass, title, note) {
    return (
      '<div class="ad-slot ' + extraClass + '" data-ad-slot="' + esc(slot) + '" role="complementary" aria-label="광고">' +
        '<span class="ad-label">AD</span>' +
        '<span class="ad-title">' + esc(title) + '</span>' +
        '<span class="ad-note">' + esc(note) + '</span>' +
        '<!-- AdSense 승인 후 이 안에 <ins class="adsbygoogle" data-ad-client="ca-pub-XXXXXXXXXXXXXXXX" data-ad-slot="' + esc(slot) + '"></ins> 를 넣고 push({}) 를 호출하세요. -->' +
      '</div>'
    );
  }

  function makeAdElement(slot, extraClass, title, note) {
    var tpl = document.createElement("template");
    tpl.innerHTML = adSlotHtml(slot, extraClass, title, note);
    return tpl.content.firstElementChild;
  }

  /* ---------------- shared bits ---------------- */
  function categoryLabel(id) {
    var cats = (STATE.data && STATE.data.categories) || [];
    for (var i = 0; i < cats.length; i++) if (cats[i].id === id) return cats[i].label;
    return id;
  }

  function categoryCount(id) {
    if (id === "all") return STATE.data.articles.length;
    return STATE.data.articles.filter(function (a) { return a.category === id; }).length;
  }

  function matchesQuery(a, q) {
    if (!q) return true;
    var hay = [
      a.title, a.subtitle, a.lead, a.categoryLabel,
      (a.summary || []).join(" "),
      (a.tags || []).join(" "),
      (a.sources || []).map(function (s) { return s.name; }).join(" "),
      (a.body || []).map(function (b) { return b.h + " " + b.p; }).join(" ")
    ].join(" ").toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function filteredArticles() {
    var q = STATE.query.trim().toLowerCase();
    return STATE.data.articles.filter(function (a) {
      if (STATE.category !== "all" && a.category !== STATE.category) return false;
      return matchesQuery(a, q);
    });
  }

  function cardHtml(a, headingTag) {
    var h = headingTag || "h3";
    var tags = (a.tags || []).slice(0, 3).map(function (t) {
      return '<span class="tag">#' + esc(t) + "</span>";
    }).join("");
    return (
      '<article class="card" data-id="' + esc(a.id) + '" data-category="' + esc(a.category) + '">' +
        '<a class="card-link" href="' + articleHref(a.id) + '" aria-label="' + esc(a.title) + '">' +
          '<div class="card-thumb" style="--t-from:' + esc(a.thumb.from) + ';--t-to:' + esc(a.thumb.to) + '">' +
            '<span class="cat-badge">' + esc(a.categoryLabel) + "</span>" +
            '<span class="glyph" aria-hidden="true">' + esc(a.thumb.emoji) + "</span>" +
          "</div>" +
          '<div class="card-body">' +
            "<" + h + ">" + esc(a.title) + "</" + h + ">" +
            '<p class="card-excerpt">' + esc(a.lead) + "</p>" +
            '<div class="card-tags">' + tags + "</div>" +
            '<div class="card-meta">' +
              "<span>" + fmtDate(a.date) + " · " + esc(a.readMinutes) + "분 읽기</span>" +
              "<span>" + esc((a.sources && a.sources[0] && a.sources[0].name || "").split(" — ")[0]) + "</span>" +
            "</div>" +
          "</div>" +
        "</a>" +
      "</article>"
    );
  }

  /* ---------------- coupang ---------------- */
  function coupangCardHtml(item, icon) {
    var pending = !item.partnerUrl;
    var href = item.partnerUrl || item.searchUrl;
    var rel = pending ? "nofollow noopener" : "nofollow sponsored noopener";
    return (
      '<div class="cp-card">' +
        '<span class="cp-ico" aria-hidden="true">' + (icon || "🛒") + "</span>" +
        "<h3>" + esc(item.name) + "</h3>" +
        "<p>" + esc(item.blurb || "") + "</p>" +
        '<a class="cp-btn" href="' + esc(href) + '" target="_blank" ' + (pending ? 'data-partner-pending="true" data-search-keyword="' + esc(item.keyword) + '" ' : 'data-partner-verified="true" ') +
          'rel="' + rel + '" title="' + esc(item.keyword ? item.keyword + " 검색" : item.name) + '">쿠팡에서 최저가 보기 →</a>' +
      "</div>"
    );
  }

  function disclosureHtml() {
    return '<p class="disclosure">' + esc(STATE.data.meta.coupang.disclosure) + "</p>";
  }

  function uniqueGadgetItems(limit) {
    var seen = {}, items = [];
    STATE.data.articles.forEach(function (a) {
      var list = (a.coupang && a.coupang.items) || [];
      list.forEach(function (it) {
        if (!seen[it.keyword] && items.length < limit) {
          seen[it.keyword] = true;
          items.push(it);
        }
      });
    });
    return items;
  }

  function renderCoupangSection() {
    var box = $("#coupangSection");
    if (!box) return;
    var meta = STATE.data.meta;
    var goldbox = meta.coupang.goldbox;
    var items = uniqueGadgetItems(4);
    var icons = ["⌨️", "🖱️", "💾", "🔌", "📷", "🎧"];
    var cards = '<div class="cp-card cp-goldbox">' +
        '<span class="cp-ico" aria-hidden="true">🔥</span>' +
        "<h3>" + esc(goldbox.label) + "</h3>" +
        "<p>" + esc(goldbox.blurb) + "</p>" +
        '<a class="cp-btn" href="' + esc(goldbox.url) + '" target="_blank" rel="nofollow sponsored noopener" data-partner-verified="true">골드박스 보러 가기 →</a>' +
      "</div>";
    cards += items.map(function (it, i) { return coupangCardHtml(it, icons[i % icons.length]); }).join("");

    box.innerHTML =
      '<div class="coupang-head">' +
        "<h2>쿠팡 파트너스 · IT 주변기기 추천</h2>" +
        '<span class="coupang-badge">AD · 제휴</span>' +
      "</div>" +
      '<p class="coupang-desc">기사 주제와 어울리는 IT 가젯·주변기기를 모았습니다. 아래 버튼을 누르면 쿠팡으로 이동합니다.</p>' +
      '<div class="cp-grid">' + cards + "</div>" +
      disclosureHtml();
  }

  /* ---------------- home view ---------------- */
  function renderChips() {
    var wrap = $("#categoryChips");
    if (!wrap) return;
    wrap.innerHTML = STATE.data.categories.map(function (c) {
      var selected = c.id === STATE.category;
      return '<button class="chip" type="button" role="tab" data-cat="' + esc(c.id) + '" aria-selected="' + (selected ? "true" : "false") + '">' +
        esc(c.label) + ' <span class="count">' + categoryCount(c.id) + "</span></button>";
    }).join("");
    $$(".chip", wrap).forEach(function (btn) {
      btn.addEventListener("click", function () {
        STATE.category = btn.getAttribute("data-cat");
        setParams({ cat: STATE.category === "all" ? "" : STATE.category });
        renderChips();
        renderGrid();
      });
    });
  }

  function renderHero() {
    var box = $("#hero");
    if (!box) return;
    var arts = STATE.data.articles;
    if (!arts.length) { box.innerHTML = ""; return; }
    var main = arts[0];
    var side = arts.slice(1, 3);

    var html =
      '<a class="hero-main" href="' + articleHref(main.id) + '" style="--h-from:' + esc(main.thumb.from) + ';--h-to:' + esc(main.thumb.to) + '" data-emoji="' + esc(main.thumb.emoji) + '">' +
        '<span class="hero-kicker">' + esc(main.categoryLabel) + " · 오늘의 헤드라인</span>" +
        "<h2>" + esc(main.title) + "</h2>" +
        '<p class="hero-lead">' + esc(main.lead) + "</p>" +
        '<div class="hero-meta"><span>' + fmtDate(main.date) + "</span><span class=\"dot\">·</span><span>" + esc(main.readMinutes) + "분 읽기</span><span class=\"dot\">·</span><span>" + esc((main.sources && main.sources[0] && main.sources[0].name || "").split(" — ")[0]) + "</span></div>" +
      "</a>";

    html += '<div class="hero-side">' + side.map(function (a) {
      return '<a class="hero-side-card" href="' + articleHref(a.id) + '" style="--h-from:' + esc(a.thumb.from) + ';--h-to:' + esc(a.thumb.to) + '" data-emoji="' + esc(a.thumb.emoji) + '">' +
        '<span class="hero-kicker">' + esc(a.categoryLabel) + "</span>" +
        "<h3>" + esc(a.title) + "</h3>" +
        '<div class="hero-meta"><span>' + fmtDate(a.date) + "</span><span class=\"dot\">·</span><span>" + esc(a.readMinutes) + "분 읽기</span></div>" +
      "</a>";
    }).join("") + "</div>";

    box.innerHTML = html;
  }

  function renderGrid() {
    var grid = $("#articleGrid");
    var count = $("#resultCount");
    if (!grid) return;
    var list = filteredArticles();
    var total = STATE.data.articles.length;

    if (count) {
      var q = STATE.query.trim();
      count.innerHTML = "전체 <b>" + total + "</b>건 중 <b>" + list.length + "</b>건 표시" +
        (STATE.category !== "all" ? " · 카테고리 <b>" + esc(categoryLabel(STATE.category)) + "</b>" : "") +
        (q ? " · 검색어 <b>" + esc(q) + "</b>" : "");
    }

    if (!list.length) {
      grid.innerHTML = '<div class="empty-state"><strong>검색 결과가 없습니다.</strong>다른 키워드로 검색하거나 카테고리를 ‘전체’로 바꿔 보세요.<br><button type="button" id="resetFilters">필터 초기화</button></div>';
      var reset = $("#resetFilters");
      if (reset) reset.addEventListener("click", function () {
        STATE.category = "all";
        STATE.query = "";
        var input = $("#searchInput");
        if (input) input.value = "";
        setParams({ cat: "", q: "" });
        renderChips();
        renderGrid();
      });
      return;
    }

    var html = list.map(function (a) { return cardHtml(a); }).join("");
    grid.innerHTML = html;

    // 목록 사이 광고 슬롯 (카드 3번째 뒤, 결과가 적으면 마지막 뒤)
    var ad = makeAdElement("infeed", "ad-infeed", "목록 중간 광고 영역", "Google AdSense 승인 후 이 자리에 인피드 광고가 표시됩니다 · data-ad-slot=\"infeed\"");
    var cards = $$(".card", grid);
    var anchor = cards[Math.min(2, cards.length - 1)];
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(ad, anchor.nextSibling);
  }

  function initHome() {
    var q = getParam("q");
    var cat = getParam("cat");
    if (q) STATE.query = q;
    if (cat && STATE.data.categories.some(function (c) { return c.id === cat; })) STATE.category = cat;

    var input = $("#searchInput");
    if (input) {
      input.value = STATE.query;
      var timer = null;
      input.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          STATE.query = input.value;
          setParams({ q: STATE.query.trim() ? STATE.query : "", cat: STATE.category === "all" ? "" : STATE.category });
          renderGrid();
        }, 120);
      });
    }

    renderHero();
    renderChips();
    renderGrid();
    renderCoupangSection();
  }

  /* ---------------- article view ---------------- */
  function findArticle(id) {
    var arts = STATE.data.articles;
    for (var i = 0; i < arts.length; i++) if (arts[i].id === id) return arts[i];
    return null;
  }

  function setMeta(selector, attr, value) {
    var el = document.head.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  }

  function updateArticleSeo(a) {
    var site = STATE.data.meta.siteUrl;
    var url = site + "article.html?id=" + encodeURIComponent(a.id);
    document.title = a.title + " | 테크펄스";

    setMeta('meta[name="description"]', "content", a.lead);
    setMeta('meta[name="keywords"]', "content", (a.tags || []).concat(["해외 IT 뉴스", "AI 뉴스", "테크펄스"]).join(", "));
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[property="og:title"]', "content", a.title);
    setMeta('meta[property="og:description"]', "content", a.lead);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[property="og:type"]', "content", "article");
    setMeta('meta[property="article:published_time"]', "content", a.date);
    setMeta('meta[name="twitter:title"]', "content", a.title);
    setMeta('meta[name="twitter:description"]', "content", a.lead);

    var ld = document.getElementById("articleJsonLd");
    if (!ld) {
      ld = document.createElement("script");
      ld.type = "application/ld+json";
      ld.id = "articleJsonLd";
      document.head.appendChild(ld);
    }
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "NewsArticle",
          headline: a.title,
          description: a.lead,
          datePublished: a.date,
          dateModified: STATE.data.meta.updatedAt,
          inLanguage: "ko-KR",
          articleSection: a.categoryLabel,
          keywords: (a.tags || []).join(", "),
          url: url,
          mainEntityOfPage: url,
          image: [site + "og-image.png"],
          isBasedOn: (a.sources || []).map(function (s) { return s.url; }),
          author: { "@type": "Organization", name: "테크펄스" },
          publisher: { "@type": "Organization", name: "테크펄스", url: site }
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "홈", item: site },
            { "@type": "ListItem", position: 2, name: a.categoryLabel, item: site + "?cat=" + encodeURIComponent(a.category) },
            { "@type": "ListItem", position: 3, name: a.title, item: url }
          ]
        }
      ]
    });
  }

  function renderArticleNotFound() {
    var box = $("#article");
    if (!box) return;
    box.innerHTML = '<div class="not-found"><h1>기사를 찾을 수 없습니다</h1><p>주소가 바뀌었거나 삭제된 기사입니다.</p><a class="btn" href="index.html">홈으로 돌아가기</a></div>';
    var rel = $("#related");
    if (rel) rel.innerHTML = "";
    document.title = "기사를 찾을 수 없습니다 | 테크펄스";
  }

  function renderArticle(a) {
    var box = $("#article");
    if (!box) return;

    var crumbs = $("#crumbs");
    if (crumbs) {
      crumbs.innerHTML = '<a href="index.html">홈</a><span class="sep">›</span>' +
        '<a href="index.html?cat=' + encodeURIComponent(a.category) + '">' + esc(a.categoryLabel) + "</a>" +
        '<span class="sep">›</span><span>' + esc(a.title) + "</span>";
    }

    var shareUrl = STATE.data.meta.siteUrl + "article.html?id=" + encodeURIComponent(a.id);

    var summaryHtml = (a.summary || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
    var bodyHtml = (a.body || []).map(function (b) {
      return "<h2>" + esc(b.h) + "</h2><p>" + esc(b.p) + "</p>";
    }).join("");
    var insightHtml = (a.insight || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
    var factsHtml = (a.facts || []).map(function (f) {
      return "<tr><th scope=\"row\">" + esc(f.label) + "</th><td>" + esc(f.value) + "</td></tr>";
    }).join("");
    var sourcesHtml = (a.sources || []).map(function (s) {
      return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.name) + "</a></li>";
    }).join("");
    var tagsHtml = (a.tags || []).map(function (t) { return '<span class="tag">#' + esc(t) + "</span>"; }).join("");

    var cp = a.coupang || { heading: "이 기사와 어울리는 IT 가젯", items: [] };
    var cpItems = (cp.items || []).map(function (it, i) { return coupangCardHtml(it, i === 0 ? "🖥️" : "🎧"); }).join("");

    box.innerHTML =
      '<header class="article-head">' +
        '<div class="article-badges">' +
          '<span class="pill">' + esc(a.categoryLabel) + "</span>" +
          '<span class="pill pill-soft">원문 재가공 · 요약</span>' +
        "</div>" +
        '<h1 class="article-title">' + esc(a.title) + "</h1>" +
        '<p class="article-subtitle">' + esc(a.subtitle) + "</p>" +
        '<div class="article-meta">' +
          "<span>" + fmtDate(a.date) + "</span><span class=\"dot\">·</span>" +
          "<span>" + esc(a.readMinutes) + "분 읽기</span><span class=\"dot\">·</span>" +
          "<span>출처: " + esc((a.sources && a.sources[0] && a.sources[0].name || "").split(" — ")[0]) + "</span>" +
          '<div class="article-actions">' +
            '<button class="share-btn" type="button" id="copyLinkBtn">🔗 링크 복사</button>' +
            '<a class="share-btn" href="https://twitter.com/intent/tweet?text=' + encodeURIComponent(a.title) + '&url=' + encodeURIComponent(shareUrl) + '" target="_blank" rel="noopener noreferrer">𝕏 공유</a>' +
          "</div>" +
        "</div>" +
      "</header>" +

      '<div class="article-hero" style="--t-from:' + esc(a.thumb.from) + ';--t-to:' + esc(a.thumb.to) + '" aria-hidden="true">' +
        '<span class="glyph">' + esc(a.thumb.emoji) + "</span>" +
      "</div>" +

      '<p class="article-lead">' + esc(a.lead) + "</p>" +

      '<section class="summary-box" aria-label="핵심 요약">' +
        "<h2>⚡ 핵심 요약</h2>" +
        "<ul>" + summaryHtml + "</ul>" +
      "</section>" +

      '<div class="ad-slot ad-article-top" data-ad-slot="article-top" role="complementary" aria-label="광고">' +
        '<span class="ad-label">AD</span>' +
        '<span class="ad-title">기사 상단 광고 영역</span>' +
        '<span class="ad-note">Google AdSense 승인 후 이 자리에 광고가 표시됩니다 · data-ad-slot="article-top"</span>' +
        '<!-- AdSense 승인 후 이 안에 <ins class="adsbygoogle" ...></ins> 코드를 넣습니다. -->' +
      "</div>" +

      '<div class="article-body">' + bodyHtml + "</div>" +

      '<section class="insight-box" aria-label="왜 중요한가">' +
        "<h2>💡 왜 중요한가</h2>" +
        "<ol>" + insightHtml + "</ol>" +
      "</section>" +

      (factsHtml ? '<section class="facts-wrap" aria-label="숫자로 보기">' +
        "<h2>📊 숫자로 보기</h2>" +
        '<table class="facts-table"><tbody>' + factsHtml + "</tbody></table>" +
      "</section>" : "") +

      '<section class="sources-box" aria-label="원문 출처">' +
        "<h2>🔗 원문 출처</h2>" +
        "<ul>" + sourcesHtml + "</ul>" +
        '<p class="source-note">이 기사는 위 원문을 한국 독자가 읽기 좋게 번역·요약·재가공한 것입니다. 원문 전문을 그대로 옮기지 않으며, 세부 내용과 최신 수치는 각 원문 링크에서 확인해 주세요. 원문 저작권은 각 매체에 있습니다.</p>' +
      "</section>" +

      '<section class="coupang-inline" aria-label="쿠팡 파트너스 추천">' +
        '<div class="coupang-head">' +
          "<h2>" + esc(cp.heading) + "</h2>" +
          '<span class="coupang-badge">AD · 제휴</span>' +
        "</div>" +
        '<div class="cp-grid">' + cpItems + "</div>" +
        disclosureHtml() +
      "</section>" +

      '<div class="ad-slot ad-article-bottom" data-ad-slot="article-bottom" role="complementary" aria-label="광고">' +
        '<span class="ad-label">AD</span>' +
        '<span class="ad-title">기사 본문 하단 광고 영역</span>' +
        '<span class="ad-note">Google AdSense 승인 후 이 자리에 광고가 표시됩니다 · data-ad-slot="article-bottom"</span>' +
        '<!-- AdSense 승인 후 이 안에 <ins class="adsbygoogle" ...></ins> 코드를 넣습니다. -->' +
      "</div>" +

      '<div class="article-tags" aria-label="태그">' + tagsHtml + "</div>";

    var copyBtn = $("#copyLinkBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var done = function () {
          copyBtn.textContent = "✓ 복사됨";
          setTimeout(function () { copyBtn.textContent = "🔗 링크 복사"; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).then(done, function () { fallbackCopy(shareUrl, done); });
        } else {
          fallbackCopy(shareUrl, done);
        }
      });
    }

    renderRelated(a);
    updateArticleSeo(a);
  }

  function fallbackCopy(text, done) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      done();
    } catch (e) { /* 무시 */ }
  }

  function renderRelated(current) {
    var box = $("#related");
    if (!box) return;
    var others = STATE.data.articles.filter(function (a) { return a.id !== current.id; });
    others.sort(function (a, b) {
      var sa = a.category === current.category ? 0 : 1;
      var sb = b.category === current.category ? 0 : 1;
      return sa - sb;
    });
    var picks = others.slice(0, 3);
    box.innerHTML =
      '<div class="section-head"><h2>함께 보면 좋은 기사</h2><p><a href="index.html">전체 목록 보기 →</a></p></div>' +
      '<div class="related-grid">' + picks.map(function (a) { return cardHtml(a); }).join("") + "</div>";
  }

  function initArticle() {
    var id = getParam("id");
    if (!id) {
      var first = STATE.data.articles[0];
      if (first) {
        id = first.id;
        try { window.history.replaceState(null, "", articleHref(id)); } catch (e) {}
      }
    }
    var a = findArticle(id);
    if (!a) { renderArticleNotFound(); return; }
    renderArticle(a);
  }

  /* ---------------- boot ---------------- */
  function showLoadError(err) {
    var msg = '<div class="empty-state"><strong>데이터를 불러오지 못했습니다</strong>' +
      "data/articles.json 을 읽을 수 없습니다. 로컬에서 파일을 직접 열었다면 간단한 HTTP 서버로 열어 주세요.<br><code>python3 -m http.server 8000</code><br>" +
      '<button type="button" onclick="location.reload()">다시 시도</button></div>';
    var grid = $("#articleGrid");
    if (grid) grid.innerHTML = msg;
    var art = $("#article");
    if (art) art.innerHTML = msg;
    if (window.console) console.error("[tech-pulse] load error:", err);
  }

  function boot() {
    initTheme();
    setTodayPill();
    if (STATE.view !== "home" && STATE.view !== "article") return; // 소개·개인정보 페이지
    fetch("data/articles.json", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        STATE.data = data;
        if (STATE.view === "article") initArticle(); else initHome();
      })
      .catch(showLoadError);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
