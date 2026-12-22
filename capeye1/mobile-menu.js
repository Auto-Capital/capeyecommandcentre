// ══════════════════════════════════════════════════════════════════════
// CapEye — Mobile Menu — BOX-STYLE OVERLAY
// Adds a ☰ button on small screens. Tapping it opens a full-screen overlay
// with the nav items as a 2-column grid of tappable tiles. Works on any
// page by cloning that page's existing .nav-links. No desktop impact.
// ══════════════════════════════════════════════════════════════════════
(function () {
  // Inject the menu's own CSS so it's self-contained (hidden until opened) on
  // every page, even ones that don't ship the shared nav styles.
  function injectCSS() {
    if (document.getElementById('ceMenuCSS')) return;
    var s = document.createElement('style'); s.id = 'ceMenuCSS';
    s.textContent =
      '.ce-hamburger{display:none;background:rgba(255,255,255,.14);border:none;color:#fff;width:34px;height:34px;border-radius:8px;font-size:16px;cursor:pointer;flex:none}'+
      '.ce-nav-overlay{position:fixed;inset:0;background:#414042;z-index:9999;display:none;flex-direction:column;padding:20px}'+
      '.ce-nav-overlay.ce-show{display:flex}'+
      '.ce-nav-close{align-self:flex-end;background:rgba(255,255,255,.14);border:none;color:#fff;width:40px;height:40px;border-radius:10px;font-size:20px;cursor:pointer}'+
      '.ce-nav-title{color:#fff;font-weight:800;font-size:18px;margin:6px 4px 16px}'+
      '.ce-nav-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;overflow-y:auto}'+
      '.ce-nav-grid a{display:flex;align-items:center;gap:9px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:14px 12px;border-radius:12px}'+
      '.ce-nav-grid a.active{background:#e2231a;border-color:#e2231a}'+
      '.ce-nav-grid a i{width:18px;text-align:center;opacity:.9}'+
      '@media(max-width:768px){.ce-hamburger{display:flex;align-items:center;justify-content:center}.nav .nav-links{display:none !important}}';
    document.head.appendChild(s);
  }
  function init() {
    injectCSS();
    var nav = document.querySelector('nav.nav') || document.querySelector('nav') || document.querySelector('.nav');
    var links = nav && nav.querySelector('.nav-links');
    if (!nav) return;
    if (document.getElementById('ceHamburger')) return;

    var btn = document.createElement('button');
    btn.id = 'ceHamburger'; btn.className = 'ce-hamburger';
    btn.setAttribute('aria-label', 'Menu');
    btn.innerHTML = '<i class="fas fa-bars"></i>';
    var brand = nav.querySelector('.nav-brand') || nav.querySelector('.back-btn');
    if (brand && brand.nextSibling) nav.insertBefore(btn, brand.nextSibling);
    else nav.insertBefore(btn, nav.firstChild);

    var overlay = document.createElement('div');
    overlay.className = 'ce-nav-overlay'; overlay.id = 'ceNavOverlay';
    var close = document.createElement('button');
    close.className = 'ce-nav-close'; close.innerHTML = '<i class="fas fa-times"></i>';
    close.setAttribute('aria-label', 'Close menu');
    var title = document.createElement('div');
    title.className = 'ce-nav-title'; title.textContent = 'CapEye Menu';
    var grid = document.createElement('div'); grid.className = 'ce-nav-grid';

    var built = false;
    if (links) {
      links.querySelectorAll('a').forEach(function (a) {
        var tile = document.createElement('a');
        tile.href = a.getAttribute('href');
        tile.innerHTML = a.innerHTML;
        if (a.classList.contains('active')) tile.classList.add('active');
        grid.appendChild(tile); built = true;
      });
    }
    if (!built) {
      [['index.html','fa-gauge-high','Dashboard'],['workflow.html','fa-arrows-rotate','Workflow'],
       ['inventory.html','fa-car','Inventory'],['alerts.html','fa-bell','Alerts'],
       ['analytics.html','fa-chart-bar','Analytics'],
       ['auction.html','fa-gavel','Auction'],['accessories.html','fa-wrench','Accessories'],
       ['aftersales.html','fa-headset','Aftersales'],['staff-jobs.html','fa-clipboard-list','Staff Jobs'],
       ['import.html','fa-file-import','Import'],['audit.html','fa-list-check','Audit'],
       ['team.html','fa-users','Team'],['admin.html','fa-cog','Admin']
      ].forEach(function (m) {
        var tile = document.createElement('a');
        tile.href = m[0]; tile.innerHTML = '<i class="fas ' + m[1] + '"></i> ' + m[2];
        grid.appendChild(tile);
      });
    }

    overlay.appendChild(close); overlay.appendChild(title); overlay.appendChild(grid);
    document.body.appendChild(overlay);

    function open()  { overlay.classList.add('ce-show'); document.body.style.overflow = 'hidden'; }
    function shut()  { overlay.classList.remove('ce-show'); document.body.style.overflow = ''; }
    btn.addEventListener('click', open);
    close.addEventListener('click', shut);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) shut(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 768) shut(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
