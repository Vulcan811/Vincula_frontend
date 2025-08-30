
(function(){
  const wait = (ms)=>new Promise(r=>setTimeout(r,ms));

  // Demo in-memory state
  const me = { id:"u_demo", name:"Aarav Shah", title:"CS Undergraduate", skills:["C","Python"], university:"QUT", bio:"Loves building things." };

  const samplePosts = [
    { id:"p1", author:{id:"u2", name:"Maya"}, body:"Anyone here into bioinformatics? Looking for collaborators.", tags:["collab","bioinfo"], createdAt:new Date(Date.now()-86400000).toISOString(), likesCount:2, repliesCount:1 },
    { id:"p2", author:{id:"u3", name:"Rohan"}, body:"What are the best laptops under 70k for coding?", tags:["hardware","india"], createdAt:new Date().toISOString(), likesCount:5, repliesCount:0 }
  ];

  const sampleThreads = [
    { id:"t1", title:"Best laptops under 70k", author:{id:"u4", name:"Priya"}, tags:["hardware","india"], createdAt:new Date().toISOString(), replyCount:3 },
    { id:"t2", title:"Internships for Fall", author:{id:"u5", name:"Ali"}, tags:["internship"], createdAt:new Date().toISOString(), replyCount:1 }
  ];

  const conversations = [{ id:"c1", title:"General", lastMessageAt:new Date().toISOString() }];
  const messages = {"c1":[{id:"m1", from:{id:"u2",name:"Maya"}, text:"Welcome to Vincula!", createdAt:new Date().toISOString()}]};

  const api = {
    me: {
      async get(){ await wait(80); return me; }
    },
    posts: {
      async list(params){ await wait(120); return { items: samplePosts, nextCursor:null }; },
      async create(payload){
        await wait(120);
        const p = {
          id: "p"+(samplePosts.length+1),
          author: { id: me.id, name: me.name },
          body: payload.body || "",
          tags: payload.tags || [],
          createdAt: new Date().toISOString(),
          likesCount: 0,
          repliesCount: 0
        };
        samplePosts.unshift(p);
        return p;
      }
    },
    threads: {
      async list(params){ await wait(160); return { items: sampleThreads, nextCursor:null }; },
      async create(payload){
        await wait(160);
        const t = {
          id: "t"+(sampleThreads.length+1),
          title: payload.title || "Untitled",
          author: { id: me.id, name: me.name },
          tags: payload.tags || [],
          createdAt: new Date().toISOString(),
          replyCount: 0
        };
        sampleThreads.unshift(t);
        return t;
      },
      async get(id){ await wait(100); return sampleThreads.find(x=>x.id===id) || null; },
      async reply(id, payload){ await wait(120); return { ok:true }; }
    },
    chat: {
      async conversations(){ await wait(120); return conversations; },
      async messages(conversationId, params){ await wait(120); return messages[conversationId] || []; },
      async send(conversationId, text){
        await wait(80);
        const msg = { id:"m"+Math.random().toString(36).slice(2,8), from:{id:me.id, name:me.name}, text:String(text||""), createdAt:new Date().toISOString() };
        (messages[conversationId] ||= []).push(msg);
        return msg;
      },
      connectWS(){ return { close(){} }; }
    }
  };

  window.__VINCULA_API_MOCK__ = api;
})();
