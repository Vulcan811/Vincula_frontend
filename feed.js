// feed.js — real API, no mocks
(function () {
  const api = window.__VINCULA_API__;
  const $ = (s) => document.querySelector(s);

  const input = $("#compose-input");
  const form = $("#feed-form");
  const container = $("#feed-container");

  function esc(s) {
    return String(s || "").replace(/[&<>\"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;" }[m]));
  }
  const fmt = (iso) => {
    try { return new Date(iso).toLocaleString(); } catch { return ""; }
  };

  function renderPost(p) {
    const div = document.createElement("div");
    div.className = "item";
    div.innerHTML = `
      <div class="space-between">
        <div><strong>${esc((p.author && p.author.name) || "Anon")}</strong></div>
        <div class="small muted">${fmt(p.createdAt)}</div>
      </div>
      <div style="margin-top:6px">${esc(p.text || "")}</div>
      <div class="small muted" style="margin-top:6px">▲ ${Number(p.likes || 0)} • 💬 ${(p.replies ? p.replies.length : 0)}</div>
    `;
    return div;
  }

  async function loadFeed() {
    try {
      const posts = await api.posts.list();
      container.innerHTML = "";
      posts.forEach(p => container.appendChild(renderPost(p)));
    } catch (e) {
      container.innerHTML = `<div class="small muted">Failed to load feed: ${esc(e.message)}</div>`;
      console.error(e);
    }
  }

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const text = (input.value || "").trim();
    if (!text) return;
    try {
      const created = await api.posts.create({ text });
      input.value = "";
      // Prepend to the top
      container.insertBefore(renderPost(created), container.firstChild);
    } catch (e) {
      alert("Failed to post: " + e.message);
    }
  });

  document.addEventListener("DOMContentLoaded", loadFeed, { once: true });
})();
