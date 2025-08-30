// Minimal wiring to make pages fetch real data when available.
document.addEventListener("DOMContentLoaded", async () => {
  const api = (window.VINCULA && window.VINCULA.api);
  if (!api) return;

  // FEED on index.html
  const feedList = document.getElementById("feed-list");
  const feedForm = document.getElementById("feed-form");
  const feedInput = document.getElementById("feed-input");
  if (feedList){
    try {
      const res = await api.posts.list({ limit: 20 });
      const items = res.items || res;
      feedList.innerHTML = items.map(p => `
        <div class="post">
          <div class="post-head"><strong>${p.author?.name || "Student"}</strong> <span class="small">· ${new Date(p.createdAt).toLocaleString()}</span></div>
          <div class="post-body">${(p.body||"").replace(/</g,"&lt;")}</div>
          ${p.tags && p.tags.length ? `<div class="tags">${p.tags.map(t=>`<span class="tag">#${t}</span>`).join(" ")}</div>` : ""}
        </div>
      `).join("");
    } catch (e){
      feedList.innerHTML = `<div class="small" style="color:var(--muted)">Couldn’t load posts (${e.message}).</div>`;
    }
  }
  if (feedForm && feedInput){
    feedForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const body = feedInput.value.trim();
      if (!body) return;
      try{
        await api.posts.create({ body });
        feedInput.value = "";
        // simplistic refresh
        if (feedList) {
          const res = await api.posts.list({ limit: 20 });
          const items = res.items || res;
          feedList.innerHTML = items.map(p => `
            <div class="post">
              <div class="post-head"><strong>${p.author?.name || "Student"}</strong> <span class="small">· ${new Date(p.createdAt).toLocaleString()}</span></div>
              <div class="post-body">${(p.body||"").replace(/</g,"&lt;")}</div>
              ${p.tags && p.tags.length ? `<div class="tags">${p.tags.map(t=>`<span class="tag">#${t}</span>`).join(" ")}</div>` : ""}
            </div>
          `).join("");
        }
      }catch(e){ alert("Failed to post: " + e.message); }
    });
  }

  // FORUM listing
  const threadList = document.getElementById("thread-list");
  const threadForm = document.getElementById("thread-form");
  if (threadList){
    try{
      const res = await api.threads.list({ limit: 20 });
      const items = res.items || res;
      threadList.innerHTML = items.map(t => `
        <div class="thread">
          <div class="thread-title">${t.title}</div>
          <div class="small">${t.tags?.map(x=>"#"+x).join(" ") || ""}</div>
        </div>
      `).join("");
    }catch(e){
      threadList.innerHTML = `<div class="small" style="color:var(--muted)">Couldn’t load threads (${e.message}).</div>`;
    }
  }
  if (threadForm){
    threadForm.addEventListener("submit", async (e)=>{
      e.preventDefault();
      const title = document.getElementById("thread-title")?.value.trim();
      const body = document.getElementById("thread-body")?.value.trim();
      if (!title) return;
      try{
        await api.threads.create({ title, body });
        // refresh
        if (threadList){
          const res = await api.threads.list({ limit: 20 });
          const items = res.items || res;
          threadList.innerHTML = items.map(t => `
            <div class="thread">
              <div class="thread-title">${t.title}</div>
              <div class="small">${t.tags?.map(x=>"#"+x).join(" ") || ""}</div>
            </div>
          `).join("");
        }
      }catch(e){ alert("Failed to create thread: " + e.message); }
    });
  }

  // PROFILE connect
  const connectButtons = Array.from(document.querySelectorAll("button.connect-btn"));
  connectButtons.forEach(btn => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-user-id") || "u_demo_target";
      const connected = btn.getAttribute("data-state")==="connected";
      try{
        if (connected){
          await api.connections.disconnect(targetId);
          btn.setAttribute("data-state","disconnected");
          btn.textContent = "Connect";
          btn.classList.remove("solid");
          btn.classList.add("ghost");
        }else{
          await api.connections.connect(targetId);
          btn.setAttribute("data-state","connected");
          btn.textContent = "Connected ✓";
          btn.classList.remove("ghost");
          btn.classList.add("solid");
        }
      }catch(e){ alert("Action failed: " + e.message); }
    });
  });

  // CHAT
  const messagesEl = document.getElementById("messages");
  const chatForm = document.getElementById("chat-form");
  const chatInput = document.getElementById("chat-input");
  let activeConvId = "c1";
  if (messagesEl){
    const msgs = await api.chat.messages(activeConvId);
    messagesEl.innerHTML = msgs.map(m => `<div class="msg"><strong>${m.from?.name||"Anon"}:</strong> ${m.text}</div>`).join("");
  }
  if (chatForm && chatInput){
    chatForm.addEventListener("submit", async (e)=>{
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text) return;
      const msg = await api.chat.send(activeConvId, text);
      const div = document.createElement("div");
      div.className = "msg me";
      div.textContent = msg.text;
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      chatInput.value = "";
    });
  }
});
