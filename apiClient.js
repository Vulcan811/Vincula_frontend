(function(){
  const BASE = () => (window.__CONFIG__ && window.__CONFIG__.BASE_URL) || "";
  const TOKEN_KEY = "vincula_token";
  function headers(extra){
    const h = {"Content-Type":"application/json"};
    const t = localStorage.getItem(TOKEN_KEY);
    if (t) h.Authorization = "Bearer " + t;
    return Object.assign(h, extra||{});
  }
  async function http(method, path, body){
    const res = await fetch(BASE() + path, {
      method,
      headers: headers(),
      body: body ? JSON.stringify(body) : undefined,
      credentials: "include"
    });
    if (!res.ok){
      let text = await res.text().catch(()=>res.statusText);
      throw new Error(res.status + " " + text);
    }
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) return res.json();
    return res.text();
  }
  // Surface a unified API surface
  const api = {
    auth: {
      async login(email, password){
        const data = await http("POST","/auth/login",{email,password});
        if (data.token) localStorage.setItem(TOKEN_KEY, data.token);
        return data;
      },
      async me(){ return http("GET","/auth/me"); },
      logout(){ localStorage.removeItem(TOKEN_KEY); }
    },
    profiles: {
      get(id){ return http("GET", `/profiles/${id}`); },
      search(q){ return http("GET", `/profiles?q=${encodeURIComponent(q||"")}`); },
      update(id, payload){ return http("PATCH", `/profiles/${id}`, payload); },
    },
    connections: {
      connect(targetId){ return http("POST", "/connections", { targetId }); },
      disconnect(targetId){ return http("DELETE", `/connections/${targetId}`); },
      list(){ return http("GET","/connections"); }
    },
    posts: {
      list(params){ 
        const qs = new URLSearchParams(params || {}).toString();
        return http("GET", `/posts${qs ? ("?"+qs) : ""}`);
      },
      create(payload){ return http("POST","/posts", payload); },
      like(id){ return http("POST", `/posts/${id}/like`); },
      reply(id, payload){ return http("POST", `/posts/${id}/replies`, payload); }
    },
    threads: {
      list(params){
        const qs = new URLSearchParams(params||{}).toString();
        return http("GET", `/threads${qs ? ("?"+qs) : ""}`);
      },
      create(payload){ return http("POST","/threads", payload); },
      get(id){ return http("GET", `/threads/${id}`); },
      reply(id, payload){ return http("POST", `/threads/${id}/replies`, payload); }
    },
    chat: {
      conversations(){ return http("GET","/conversations"); },
      messages(conversationId, params){
        const qs = new URLSearchParams(params||{}).toString();
        return http("GET", `/conversations/${conversationId}/messages${qs?("?"+qs):""}`);
      },
      send(conversationId, text){ return http("POST", `/conversations/${conversationId}/messages`, { text }); },
      // Optional: WebSocket real-time
      connectWS(token, onMessage){
        const url = (BASE().replace(/^http/,"ws")) + `/realtime?token=${encodeURIComponent(token)}`;
        const ws = new WebSocket(url);
        ws.onmessage = (ev)=>{
          try{ onMessage && onMessage(JSON.parse(ev.data)); }catch(e){}
        };
        return ws;
      }
    }
  };
  window.__VINCULA_API__ = api;
})();
