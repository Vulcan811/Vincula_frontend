// forum.js — posts real threads to your backend, no mocks
(function () {
  const api = window.__VINCULA_API__;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  // Try to detect composer fields in either layout
  const form =
    $("#compose-form") || $("#discussion-form") || $("#discussion") || $("form[action='#forum-compose']");
  const titleInput =
    $("#compose-title") || $("#discussion-title") || null; // optional
  const bodyInput =
    $("#compose-body") || $("#discussion-body") || $("textarea[placeholder*='Ask']") || $("textarea");
  const tagsInput =
    $("#compose-tags") || $("#discussion-tags") || null; // optional

  const feedList = $("#feed-list") || $("#forum-feed") || $("#threads") || document.createElement("div");
  const trendingList = $("#trending-list");
  const trendingEmpty = $("#trending-empty");
  const tagsList = $("#tags-list");
  const tagsEmpty = $("#tags-empty");
  const loadMoreBtn = $("#load-more");

  let all = []; // threads in memory
  const PAGE_SIZE = 10;
  let page = 0;
  let searchQuery = "";
  let activeTag = null;

  // Utilities
  function esc(s) {
    return String(s || "").replace(/[&<>\"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  }
  const fmt = (x) => {
    try {
      return new Date(x || Date.now()).toLocaleString();
    } catch {
      return "";
    }
  };
  const extractHashTags = (text) =>
    (String(text || "").match(/#[\p{L}\p{N}_-]+/gu) || []).map((t) => t.toLowerCase());

  function score(t) {
    const likes = Number(t.likes || 0);
    const replies = Number(t.repliesCount || (Array.isArray(t.replies) ? t.replies.length : 0));
    return likes * 2 + replies;
  }
  function byNewest(a, b) {
    return new Date(b.createdAt || b.created || 0) - new Date(a.createdAt || a.created || 0);
  }

  // Renderers
  function renderThreadItem(t) {
    const tags =
      [...new Set([...(t.tags || []).map((s) => ("#" + s).toLowerCase()), ...extractHashTags((t.title || "") + " " + (t.body || ""))])];
    const div = document.createElement("div");
    div.className = "thread";
    if (t.id != null) div.setAttribute("data-id", t.id);
    div.innerHTML = `
      <div class="space-between">
        <div style="max-width:75%">
          <div><strong>${esc(t.title || "Untitled")}</strong></div>
          <div class="small muted">${fmt(t.createdAt || t.created)} • by ${esc(
      (t.author && t.author.name) || t.author || "Anon"
    )}</div>
        </div>
        <div class="small muted" title="Score = 2×likes + replies">▲ ${Number(t.likes || 0)} • 💬 ${Number(
      t.repliesCount || (t.replies ? t.replies.length : 0)
    )}</div>
      </div>
      <div style="margin-top:6px">${esc((t.body || "").slice(0, 300))}${t.body && t.body.length > 300 ? "…" : ""}</div>
      <div class="small" style="margin-top:6px">${tags.map((tg) => `<span class="chip">${esc(tg)}</span>`).join(" ")}</div>
    `;
    // Click to open detail page if present
    div.addEventListener("click", () => {
      if (t.id != null) location.href = `thread.html?id=${encodeURIComponent(t.id)}`;
    });
    return div;
  }

  function filterSearch(list) {
    let out = list;
    if (activeTag) {
      out = out.filter((t) => {
        const tagSet = new Set([...(t.tags || []).map((s) => ("#" + s).toLowerCase()), ...extractHashTags((t.title || "") + " " + (t.body || ""))]);
        return tagSet.has(activeTag);
      });
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      out = out.filter(
        (t) =>
          (t.title && t.title.toLowerCase().includes(q)) ||
          (t.body && t.body.toLowerCase().includes(q)) ||
          extractHashTags(t.title + " " + t.body).some((tg) => tg.includes(q))
      );
    }
    return out;
  }

  function renderFeed() {
    const base = filterSearch(all.slice()).sort(byNewest);
    const slice = base.slice(0, (page + 1) * PAGE_SIZE);
    feedList.innerHTML = "";
    slice.forEach((t) => feedList.appendChild(renderThreadItem(t)));
    if (loadMoreBtn) loadMoreBtn.disabled = slice.length >= base.length;
  }

  function renderTrending() {
    if (!trendingList) return;
    const list = filterSearch(all.slice()).sort((a, b) => score(b) - score(a)).slice(0, 5);
    trendingList.innerHTML = "";
    if (!list.length) {
      if (trendingEmpty) trendingEmpty.classList.remove("hidden");
      return;
    }
    if (trendingEmpty) trendingEmpty.classList.add("hidden");
    list.forEach((t) => trendingList.appendChild(renderThreadItem(t)));
  }

  function renderTags() {
    if (!tagsList) return;
    const counts = new Map();
    all.forEach((t) => {
      const merged = new Set([...(t.tags || []).map((x) => ("#" + x).toLowerCase()), ...extractHashTags((t.title || "") + " " + (t.body || ""))]);
      merged.forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1));
    });
    const sorted = [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])) // tie-break alphabetically
      .slice(0, 30);
    tagsList.innerHTML = "";
    if (!sorted.length) {
      if (tagsEmpty) tagsEmpty.classList.remove("hidden");
      return;
    }
    if (tagsEmpty) tagsEmpty.classList.add("hidden");
    sorted.forEach(([tag, count]) => {
      const b = document.createElement("button");
      b.className = "chip" + (activeTag === tag ? " active" : "");
      b.textContent = `${tag} (${count})`;
      b.addEventListener("click", () => {
        activeTag = activeTag === tag ? null : tag;
        page = 0;
        renderAll();
      });
      tagsList.appendChild(b);
    });
  }

  function renderAll() {
    renderTrending();
    renderTags();
    renderFeed();
  }

  async function loadInitial() {
    try {
      const list = await api.threads.list(); // expects array
      all = Array.isArray(list) ? list : list.items || [];
      renderAll();
    } catch (e) {
      console.error("Failed to load threads:", e);
    }
  }

  // Handle compose submit (works for single or title+body composer)
  if (form && bodyInput) {
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const rawTitle = titleInput ? titleInput.value.trim() : "";
      const rawBody = bodyInput ? bodyInput.value.trim() : "";
      const rawTags = tagsInput ? tagsInput.value.trim() : "";
      const title = rawTitle || (rawBody.split("\n")[0] || "Untitled").slice(0, 120);
      const body = rawBody;
      const tags = (rawTags.match(/#[\p{L}\p{N}_-]+/gu) || []).map((s) => s.replace(/^#/, "").toLowerCase());

      if (!body && !title) return;

      try {
        const created = await api.threads.create({ title, body, tags });
        // Optimistic prepend
        all.unshift(Object.assign({ likes: 0, replies: [], createdAt: new Date().toISOString() }, created || { title, body, tags }));
        // Clear inputs
        if (titleInput) titleInput.value = "";
        if (bodyInput) bodyInput.value = "";
        if (tagsInput) tagsInput.value = "";
        page = 0;
        renderAll();
        // Optional: scroll to top of feed
        const top = document.querySelector("#feed-list") || document.querySelector("#feed-card");
        if (top) top.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (e) {
        alert("Failed to post discussion: " + (e?.message || e));
      }
    });
  }

  if (loadMoreBtn) loadMoreBtn.addEventListener("click", () => {
    page++;
    renderFeed();
  });

  // Optional search wire-up (if present)
  const search = $("#forum-search") || $("#search");
  if (search) {
    search.addEventListener("input", (e) => {
      searchQuery = e.target.value || "";
      page = 0;
      renderAll();
    });
  }
  const clearBtn = $("#clear-search");
  if (clearBtn && search) {
    clearBtn.addEventListener("click", () => {
      search.value = "";
      searchQuery = "";
      page = 0;
      renderAll();
    });
  }

  document.addEventListener("DOMContentLoaded", loadInitial, { once: true });
})();
