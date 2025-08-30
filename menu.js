
(function(){
  function injectMenu(){
    if (document.getElementById('quickmenu-fab')) return;
    const fab = document.createElement('button');
    fab.id = 'quickmenu-fab';
    fab.className = 'quickmenu-fab';
    fab.title = 'Menu';
    fab.innerHTML = '☰';
    const panel = document.createElement('div');
    panel.id = 'quickmenu-panel';
    panel.className = 'quickmenu-panel';
    panel.innerHTML = `
      <div class="quickmenu-header">Quick Menu</div>
      <ul class="quickmenu-list">
        <li><a href="profile.html">Profile <span>→</span></a></li>
        <li><a href="settings.html">Settings <span>→</span></a></li>
        <li><a href="posts.html">Your Posts <span>→</span></a></li>
        <li><a href="privacy.html">Privacy <span>→</span></a></li>
        <li><a href="appearance.html">Appearance <span>→</span></a></li>
        <li><a href="visibility.html">Profile Visibility <span>→</span></a></li>
        <li><a href="notifications.html">Notifications <span>→</span></a></li>
        <li><a href="about.html">About <span>→</span></a></li>
        <li><a href="help.html">Help <span>→</span></a></li>
      </ul>
      <div class="quickmenu-footer">
        
        <button id="signout-all" class="btn small block">Sign Out</button>
      </div>
    `;
    document.body.appendChild(fab);
    document.body.appendChild(panel);
    // Note: left-side sign out button removed to avoid duplication.
    fab.addEventListener('click', ()=> panel.classList.toggle('open'));
    document.addEventListener('click', (e)=>{
      if (!panel.contains(e.target) && e.target !== fab) panel.classList.remove('open');
    });
    // signout
    const so = panel.querySelector('#signout-all');
    so.addEventListener('click', ()=>{
      try{ localStorage.clear(); sessionStorage.clear(); }catch(e){}
      location.href = 'login.html';
    });
  }
  document.addEventListener('DOMContentLoaded', ()=>{
    injectMenu();
  });
})();
