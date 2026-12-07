/* ──────────────────────────────────────────────────────────────────────────
   CapEYE — Maintenance gate (Dec04t)
   One flag controls the whole system (desktop + mobile app). When ON, everyone
   sees a "back soon" page EXCEPT David, Ibrahim and Ajay, who get in with a
   secret bypass link. The bypass is remembered on their device so they only
   need the link once.

   TO TURN MAINTENANCE ON:  set  CE_MAINTENANCE = true   (below) and re-upload.
   TO TURN IT OFF:          set  CE_MAINTENANCE = false  and re-upload.

   Bypass link (give ONLY to David / Ibrahim / Ajay):
     Desktop:  https://www.capeye.co.uk/?unlock=AC-KEITH-2601
     App:      https://www.capeye.co.uk/staff-app.html?unlock=AC-KEITH-2601
   Visiting either once unlocks the whole site on that device until maintenance
   ends. To revoke everyone's access, change CE_MAINTENANCE_KEY below.
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  var CE_MAINTENANCE     = false;             // ← master on/off switch
  var CE_MAINTENANCE_KEY = 'AC-KEITH-2601';   // ← secret bypass token (change to revoke)
  var STORE_KEY = 'ce_maint_bypass';

  if (!CE_MAINTENANCE) return;                // system open to everyone

  // 1) Honour a bypass link and remember it on this device.
  try {
    var qs = new URLSearchParams(location.search);
    var tok = qs.get('unlock');
    if (tok && tok === CE_MAINTENANCE_KEY) {
      try { localStorage.setItem(STORE_KEY, CE_MAINTENANCE_KEY); } catch (e) {}
      // strip the token from the address bar so the link isn't left on screen
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      return; // allowed through
    }
    if (localStorage.getItem(STORE_KEY) === CE_MAINTENANCE_KEY) return; // already unlocked
  } catch (e) { /* if storage blocked, fall through to the gate */ }

  // 2) Everyone else: replace the page with the "back soon" screen.
  function paint() {
    try {
      document.documentElement.innerHTML =
      '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<title>CapEYE — Back soon</title></head>'+
      '<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;'+
      'font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif;'+
      'background:#2b2c2e;color:#fff;text-align:center;padding:24px">'+
        '<div style="max-width:440px">'+
          '<div style="font-family:\'Barlow Condensed\',sans-serif;font-weight:800;font-size:52px;line-height:1;letter-spacing:1px">CapEYE</div>'+
          '<div style="color:#c7ccd6;font-size:12px;letter-spacing:3px;text-transform:uppercase;margin-top:6px">Auto Capital · Command Centre</div>'+
          '<div style="width:46px;height:4px;background:#C8102E;border-radius:4px;margin:26px auto"></div>'+
          '<div style="font-size:26px;font-weight:700;margin-bottom:12px">We’ll be back soon</div>'+
          '<div style="color:#cfd4dd;font-size:15.5px;line-height:1.55">CapEYE is briefly offline while we update the stock. '+
          'Everything will be back to normal shortly — thanks for your patience.</div>'+
          '<div style="margin-top:28px;display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.08);'+
          'border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:10px 18px;font-size:13px;color:#e7eaf0">'+
            '<span style="width:9px;height:9px;border-radius:50%;background:#e8a33d;display:inline-block"></span>'+
            'Stock update in progress</div>'+
          '<div style="margin-top:22px;color:#8a909c;font-size:12px">www.capeye.co.uk</div>'+
        '</div>'+
      '</body>';
      // stop anything else on the page running
      try { window.stop && window.stop(); } catch (e) {}
    } catch (e) {}
  }
  paint();
  // Guard against later scripts re-rendering the app over the gate.
  if (document.addEventListener) {
    document.addEventListener('DOMContentLoaded', paint);
    window.addEventListener('load', paint);
  }
})();
