(function(){
  const api = window.__VINCULA_API__;
  const qs = (s)=>document.querySelector(s);
  const url = new URL(location.href);
  const id = url.searchParams.get("id");
  if (!id){ alert("Missing thread id"); location.href = "forum.html"; return; }
  const state = { thread: null };
  function esc(s){ return String(s||"").replace(/[&<>\"']/g, m=>({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;" }[m])); }
  const fmt = (x)=> new Date(x||Date.now()).toLocaleString();
  function renderThread(){
    const t = state.thread; if (!t) return;
    qs("#t-title").textContent = t.title || "Untitled";
    qs("#t-likes").textContent = Number(t.likes||0);
    qs("#t-meta").textContent = `${fmt(t.createdAt||t.created)} • by ${(t.author && t.author.name) || t.author || "Anon"}`;
    qs("#t-body").innerHTML = esc(t.body||"");
    const tags = []
      .concat((t.tags||[]).map(s=>("#"+s).toLowerCase()))
      .concat(((t.title||"")+" "+(t.body||"")).match(/#[\p{L}\p{N}_-]+/gu) || []);
    qs("#t-tags").innerHTML = [...new Set(tags)].map(tag=>`<span class="tag">${esc(tag)}</span>`).join(" ");
  }
  function renderReplies(){
    const list = qs("#r-list"); list.innerHTML = "";
    const replies = state.thread.replies || [];
    if (!replies.length) qs("#r-empty").classList.remove("hidden");
    else qs("#r-empty").classList.add("hidden");
    replies.forEach(r=>{
      const div = document.createElement("div");
      div.className = "item";
      div.innerHTML = `
        <div class="space-between">
          <div><strong>${esc((r.author && r.author.name) || r.author || "Anon")}</strong></div>
          <div class="small muted">${fmt(r.createdAt||r.created)}</div>
        </div>
        <div style="margin-top:6px">${esc(r.body||"")}</div>`;
      list.appendChild(div);
    });
  }
  async function load(){
    try{
      if (window.__VINCULA_API__.threads && window.__VINCULA_API__.threads.get){
        state.thread = await window.__VINCULA_API__.threads.get(id);
      } else {
        const all = await window.__VINCULA_API__.threads.list();
        const t = (Array.isArray(all)? all : (all.items||[])).find(x=>String(x.id)===String(id));
        if (!t) throw new Error("Thread not found");
        state.thread = t;
      }
      renderThread(); renderReplies();
    }catch(e){ alert("Failed to load thread: " + e.message); location.href = "forum.html"; }
  }
  qs("#t-like").addEventListener("click", async ()=>{
    try{
      if (window.__VINCULA_API__.threads && window.__VINCULA_API__.threads.like){
        await window.__VINCULA_API__.threads.like(id);
      }
      state.thread.likes = Number(state.thread.likes||0) + 1;
      qs("#t-likes").textContent = state.thread.likes;
    }catch(e){ alert("Failed to like: "+e.message); }
  });
  qs("#r-form").addEventListener("submit", async (ev)=>{
    ev.preventDefault();
    const body = qs("#r-text").value.trim();
    if (!body) return;
    try{
      await window.__VINCULA_API__.threads.reply(id, { body });
      state.thread.replies = state.thread.replies || [];
      state.thread.replies.unshift({ body, author:"You", createdAt: new Date().toISOString() });
      qs("#r-text").value = "";
      renderReplies();
    }catch(e){ alert("Failed to reply: " + e.message); }
  });
  document.addEventListener("DOMContentLoaded", load, { once:true });
})();