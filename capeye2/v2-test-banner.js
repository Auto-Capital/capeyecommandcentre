// CapEYE V2 TEST banner — V2-Dec16a
// Shows a clear, fixed "V2 TEST" strip on every V2 page so testers never
// confuse the V2 sandbox (capeye.co.uk/capeye2/) with the live system.
// This file exists ONLY in the /capeye2/ fork — it is never added to V1.
(function(){
  try {
    if (window.__ceV2Banner) return; window.__ceV2Banner = true;
    var bar = document.createElement('div');
    bar.id = 'ce-v2-test-banner';
    bar.setAttribute('role','note');
    bar.innerHTML =
      '<span class="ce-v2-dot"></span>' +
      '<strong>V2 TEST</strong>' +
      '<span class="ce-v2-sep">·</span>' +
      '<span class="ce-v2-msg">Separate test data — nothing here affects the live system</span>';
    var css = document.createElement('style');
    css.textContent =
      '#ce-v2-test-banner{position:fixed;top:0;left:0;right:0;z-index:99999;' +
      'display:flex;align-items:center;gap:8px;justify-content:center;' +
      'background:repeating-linear-gradient(45deg,#C8102E,#C8102E 14px,#a50d26 14px,#a50d26 28px);' +
      'color:#fff;font:700 12px/1 "Barlow Condensed",system-ui,sans-serif;' +
      'letter-spacing:.06em;text-transform:uppercase;padding:5px 12px;' +
      'box-shadow:0 1px 6px rgba(0,0,0,.35);pointer-events:none}' +
      '#ce-v2-test-banner .ce-v2-dot{width:8px;height:8px;border-radius:50%;background:#ffd400;' +
      'box-shadow:0 0 0 3px rgba(255,212,0,.3);animation:ceV2Pulse 1.6s ease-in-out infinite}' +
      '#ce-v2-test-banner .ce-v2-sep{opacity:.6}' +
      '#ce-v2-test-banner .ce-v2-msg{font-weight:600;text-transform:none;letter-spacing:0;opacity:.95}' +
      '@keyframes ceV2Pulse{0%,100%{opacity:1}50%{opacity:.35}}' +
      '@media(max-width:560px){#ce-v2-test-banner .ce-v2-msg,#ce-v2-test-banner .ce-v2-sep{display:none}}' +
      // push the page content down so the fixed bar never covers the header
      'body{padding-top:26px!important}';
    (document.head||document.documentElement).appendChild(css);
    function mount(){ if(document.body && !document.getElementById('ce-v2-test-banner')) document.body.insertBefore(bar, document.body.firstChild); }
    if (document.body) mount();
    else document.addEventListener('DOMContentLoaded', mount);
  } catch(e){ /* banner must never break a page */ }
})();
