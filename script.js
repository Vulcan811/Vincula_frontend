// --- active nav highlight ---
(function(){
  const map = { "index.html":"nav-home","profile.html":"nav-profile","forum.html":"nav-forum","chat.html":"nav-chat" };
  const path = location.pathname.split('/').pop() || "index.html";
  const id = map[path] || "nav-home";
  const el = document.getElementById(id);
  if (el) { el.classList.add("active"); el.setAttribute("aria-current","page"); }
})();

// --- chat: send + Enter + (optional) local save ---
document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("chat-input");
  const send = document.getElementById("send-btn");
  const messages = document.getElementById("messages");

  function addMyMessage(text){
    const div = document.createElement("div");
    div.className = "msg me";
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  if (send && input && messages){
    send.addEventListener("click", () => {
      const text = input.value.trim();
      if(!text) return;
      addMyMessage(text);
      input.value = "";
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter"){ e.preventDefault(); send.click(); }
    });
  }

  // --- forum: search + hashtag filters ---
  const forumList = document.getElementById("forum-list");
  const forumEmpty = document.getElementById("forum-empty");
  const search = document.getElementById("forum-search");
  const clear = document.getElementById("clear-search");
  const chips = document.querySelectorAll(".tag-chip");

  if (forumList){
    const items = Array.from(forumList.querySelectorAll(".item"));
    const selected = new Set();

    function norm(s){ return (s||"").toLowerCase(); }

    function applyFilters(){
      const q = norm(search ? search.value : "");
      let visibleCount = 0;

      items.forEach(it => {
        const text = norm(it.getAttribute("data-text"));
        const tags = (it.getAttribute("data-tags")||"")
                      .split(",").map(t => norm(t.trim()));
        const textMatch = q === "" || text.includes(q);
        const tagMatch = selected.size === 0 || [...selected].every(t => tags.includes(t));
        const show = textMatch && tagMatch;
        it.style.display = show ? "" : "none";
        if (show) visibleCount++;
      });

      if (forumEmpty){
        forumEmpty.classList.toggle("hidden", visibleCount !== 0);
      }
    }

    chips.forEach(btn => {
      btn.addEventListener("click", () => {
        const t = norm(btn.getAttribute("data-tag"));
        if (selected.has(t)) { selected.delete(t); btn.classList.remove("active"); }
        else { selected.add(t); btn.classList.add("active"); }
        applyFilters();
      });
    });

    if (search){ search.addEventListener("input", applyFilters); }
    if (clear && search){
      clear.addEventListener("click", () => { search.value = ""; applyFilters(); });
    }
    applyFilters();
  }

  // --- simple "Connect" button toggle (works on any page) ---
  document.querySelectorAll("button.connect-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      btn.textContent = btn.dataset.state === "connected" ? "Connect" : "Connected";
      btn.dataset.state = btn.dataset.state === "connected" ? "disconnected" : "connected";
      btn.classList.toggle("ghost");
    });
  });
});


// --- feed: simple no-op submit (UI-only) ---
document.addEventListener("DOMContentLoaded", () => {
  const feedForm = document.getElementById("feed-form");
  const feedInput = document.getElementById("feed-input");
  if (feedForm && feedInput){
    feedForm.addEventListener("submit", (e) => {
      e.preventDefault();
      // visually acknowledge "posting" without persistence
      feedInput.value = "";
      const btn = feedForm.querySelector("button[type='submit']");
      if (btn){
        const old = btn.textContent;
        btn.textContent = "Posted ✓";
        setTimeout(()=>{ btn.textContent = old; }, 800);
      }
    });
  }
});


// --- chat: handle form submit too ---
document.addEventListener("DOMContentLoaded", () => {
  const chatForm = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  const messages = document.getElementById("messages");
  function addMyMessage(text){
    const div = document.createElement("div");
    div.className = "msg me";
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }
  if (chatForm && input && messages){
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      addMyMessage(text);
      input.value = "";
    });
  }
});
