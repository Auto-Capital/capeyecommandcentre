// CapEye Auto Capital | Version 1.2 | 24 August 2026 | Build v20260824
// ╔══════════════════════════════════════════════════════════════════╗
// ║  CAPEYE — FIREBASE INIT + FIRESTORE SYNC                        ║
// ║  Project: capeye-autocapital                                     ║
// ║  All data synced to Firestore — localStorage used as cache only  ║
// ╚══════════════════════════════════════════════════════════════════╝

var _firebaseApp, DB, AUTH, STORE, FS;

// ── LIVE DATA CHANGE BROADCAST ────────────────────────────────────────
// A single place that tells every open page "the data changed, re-render".
// Fixes the "audit shows it but dashboard/workflow don't update" problem:
// pages listen for 'ce:datachanged' and refresh their views. Debounced so a
// burst of writes causes one repaint, not a flicker.
var _ceBcTimer = null;
function _ceBroadcastDataChange(what){
  try {
    if (_ceBcTimer) clearTimeout(_ceBcTimer);
    _ceBcTimer = setTimeout(function(){
      try { window.dispatchEvent(new CustomEvent('ce:datachanged', { detail:{ what: what||'all' } })); } catch(e){}
    }, 180);
  } catch(e){}
}

// V2 one-time stock reset — clear any cached vehicle additions from an earlier
// V2 load so CapEYE stock genuinely starts at 0 for manual entry. Runs once per
// browser (guarded by a flag) so it never wipes vehicles Ibrahim adds later.
try {
  if (localStorage.getItem('ce_v2_stock_reset') !== 'Dec15a') {
    localStorage.removeItem('ce_vehicle_additions');
    localStorage.setItem('ce_v2_stock_reset', 'Dec15a');
  }
} catch(e){}

// IMPORTANT: each Firebase service is initialised INDEPENDENTLY and guarded.
// The staff app does NOT load the Realtime Database SDK, so firebase.database()
// throws there — previously that crashed the whole init and left FS undefined
// (the "no-firebase" banner). Now one missing SDK can't break the others.
try { _firebaseApp = firebase.initializeApp(FIREBASE_CONFIG); }
catch(e){ try { _firebaseApp = firebase.app(); } catch(e2){ console.warn('[CapEye] firebase app init failed', e2); } }

try { AUTH  = (firebase.auth)      ? firebase.auth()      : null; } catch(e){ AUTH=null;  console.warn('[CapEye] auth unavailable', e); }
try { FS    = (firebase.firestore) ? firebase.firestore() : null; } catch(e){ FS=null;    console.warn('[CapEye] firestore unavailable', e); }

// ══════════════════════════════════════════════════════════════════════
// CAPEYE V2 — DATA ISOLATION
// Every Firestore collection is transparently prefixed with "v2_" so this
// preview build reads/writes its OWN data and can never touch or corrupt the
// live V1 system. One wrapper does it for every page — no per-call changes.
// To promote V2 to live later, simply remove this prefix (set to '').
// ══════════════════════════════════════════════════════════════════════
var CE_V2_PREFIX = 'v2_';
if (FS && !FS.__v2wrapped) {
  var _realCollection = FS.collection.bind(FS);
  FS.collection = function(name){
    // Only prefix top-level app collections; leave anything already prefixed.
    if (typeof name === 'string' && name.indexOf(CE_V2_PREFIX) !== 0) {
      return _realCollection(CE_V2_PREFIX + name);
    }
    return _realCollection(name);
  };
  FS.__v2wrapped = true;
  try { console.log('[CapEye V2] data isolated → collections prefixed "'+CE_V2_PREFIX+'"'); } catch(e){}
}
try { STORE = (firebase.storage)   ? firebase.storage()   : null; } catch(e){ STORE=null; }
try { DB    = (firebase.database)  ? firebase.database()   : null; } catch(e){ DB=null; }   // optional — app doesn't load this SDK

// Firestore offline persistence (best-effort; never fatal).
if (FS) {
  try {
    FS.enablePersistence({ synchronizeTabs: true }).catch(function(err) {
      if (err && err.code === 'failed-precondition') { console.log('[CapEye] Firestore persistence: multiple tabs open'); }
      else if (err && err.code === 'unimplemented') { console.log('[CapEye] Firestore persistence not available'); }
    });
  } catch(e){}
}

// PWA service worker + "Update available" banner (desktop pages).
function ceShowUpdateBanner(reg){
  if (document.getElementById('ceUpdateBanner')) return;
  var bar=document.createElement('div');
  bar.id='ceUpdateBanner';
  bar.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:99999;'+
    'background:#001a4d;color:#fff;display:flex;align-items:center;gap:12px;padding:12px 16px;'+
    'border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.3);font-family:inherit;max-width:460px';
  bar.innerHTML='<span style="font-size:20px">🔄</span>'+
    '<div style="flex:1;line-height:1.3"><div style="font-weight:800;font-size:14px">Update available</div>'+
    '<div style="font-size:12px;opacity:.8">A new version of CapEye is ready.</div></div>'+
    '<button id="ceUpdateBtn" style="background:#f5c518;color:#000;border:none;border-radius:9px;padding:10px 15px;font-weight:800;font-size:13px;cursor:pointer">Update now</button>';
  document.body.appendChild(bar);
  document.getElementById('ceUpdateBtn').onclick=function(){
    this.textContent='Updating…'; this.disabled=true;
    try { if (reg && reg.waiting){ reg.waiting.postMessage({type:'SKIP_WAITING'}); }
      setTimeout(function(){ if(!window.__ceReloaded){ window.__ceReloaded=true; location.reload(); } }, 1200);
    } catch(e){ location.reload(); }
  };
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(function(reg){
    try { reg.update(); } catch(e){}
    if (reg.waiting && navigator.serviceWorker.controller){ ceShowUpdateBanner(reg); }
    reg.addEventListener('updatefound', function(){
      var nw = reg.installing; if (!nw) return;
      nw.addEventListener('statechange', function(){
        if (nw.state==='installed' && navigator.serviceWorker.controller){ ceShowUpdateBanner(reg); }
      });
    });
    document.addEventListener('visibilitychange', function(){ if (!document.hidden){ try { reg.update(); } catch(e){} } });
    navigator.serviceWorker.addEventListener('controllerchange', function(){
      if (!window.__ceReloaded){ window.__ceReloaded=true; location.reload(); }
    });
  }).catch(function(){});
}

// ── SESSION ──────────────────────────────────────────────────────────
var SESSION_TTL = 12 * 60 * 60 * 1000;

function isSessionValid() {
  var ts = parseInt(localStorage.getItem('ce_auth_ts') || '0');
  return ts && (Date.now() - ts) < SESSION_TTL;
}

function getCurrentUser() {
  if (isSessionValid()) {
    var id = localStorage.getItem('ce_user_id') || 'keith';
    var staffMatch = AC_STAFF.find(function(s){ return s.id === id; });
    return staffMatch || {
      id: id,
      name: localStorage.getItem('ce_user_name') || 'Unknown',
      dept: localStorage.getItem('ce_user_dept') || 'Management',
      canSeePurchasePrice: localStorage.getItem('ce_user_price') === '1',
      canSkipStages:       localStorage.getItem('ce_user_mgr')   === '1',
      canSendBack:         localStorage.getItem('ce_user_mgr')   === '1',
      admin:               localStorage.getItem('ce_user_admin') === '1',
    };
  }
  return AC_STAFF.find(function(s){ return s.id === 'keith'; }) || AC_STAFF[2];
}

function canSeePurchasePrice() {
  var u = getCurrentUser();
  if (u.dept === 'Workshop' || u.dept === 'Checklist') return false;
  return !!u.canSeePurchasePrice;
}
function isManager() {
  var u = getCurrentUser();
  return !!(u.canSkipStages || u.canSendBack || u.dept === 'Management');
}
function isAdmin() { return !!getCurrentUser().admin; }

// ── DESKTOP ACCESS CONTROL ────────────────────────────────────────────
// Full-access people (Keith, Ibrahim, Ajay, David + admins/Management) see the
// whole site. Lite staff who log into the website see only the operational
// pages they need; management-only pages are hidden and blocked.
var CE_FULL_PAGES = ['index.html','workflow.html','inventory.html','calendar.html','alerts.html','analytics.html','auction.html','accessories.html','aftersales.html','staff-jobs.html','import.html','audit.html','team.html','admin.html','management-report.html'];
var CE_LITE_PAGES = ['workflow.html','inventory.html','accessories.html','aftersales.html','staff-jobs.html'];
function ceUserIsFull(){
  try {
    var u=getCurrentUser();
    // An explicit desktopAccess flag grants full DESKTOP navigation without
    // changing what the person sees in the app or their data permissions.
    if (u && u.desktopAccess) return true;
    return (typeof ceIsFullAccess==='function') ? ceIsFullAccess(u) : (!!u.admin||u.dept==='Management');
  }
  catch(e){ return true; }
}
function ceApplyDesktopAccess(){
  try {
    if (ceUserIsFull()) return;                 // full access — nothing to hide
    var allowed = CE_LITE_PAGES;
    // Hide nav links that aren't allowed.
    document.querySelectorAll('.nav-link').forEach(function(a){
      var href=(a.getAttribute('href')||'').split('?')[0];
      if (href && allowed.indexOf(href) === -1) a.style.display='none';
    });
    // If they've landed on a page they shouldn't see, send them to Workflow.
    var here=(location.pathname.split('/').pop()||'index.html');
    if (allowed.indexOf(here) === -1 && CE_FULL_PAGES.indexOf(here) !== -1) {
      location.replace('workflow.html');
    }
  } catch(e){ console.warn('[CapEye] access gate', e); }
}
// Run automatically once the page + nav exist.
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(ceApplyDesktopAccess, 0); });
}

function doLogout() {
  ['ce_user_id','ce_user_name','ce_user_dept','ce_user_email',
   'ce_user_admin','ce_user_price','ce_user_mgr','ce_auth_ts'].forEach(function(k){
    localStorage.removeItem(k);
  });
  if (AUTH) AUTH.signOut().catch(function(){});
  window.location.href = 'login.html';
}

// ══════════════════════════════════════════════════════════════════════
// FIRESTORE HELPERS — all data reads/writes go through these
// ══════════════════════════════════════════════════════════════════════

// ── WORKFLOW ──────────────────────────────────────────────────────────
function getWorkflow(stockNo, callback) {
  // Returns workflow data — callback(data) pattern for async
  // Also returns cached data immediately from localStorage
  var cached = {};
  try { cached = JSON.parse(localStorage.getItem('ac_wf_'+stockNo)||'{}'); } catch(e){}

  if (!FS) { if (callback) callback(cached); return cached; }

  // Fetch from Firestore
  FS.collection('workflows').doc(String(stockNo)).get()
    .then(function(doc) {
      var data = doc.exists ? doc.data() : {};
      // Merge with local cache (local may have newer unsaved data)
      var merged = Object.assign({}, data, cached);
      // Update local cache
      localStorage.setItem('ac_wf_'+stockNo, JSON.stringify(merged));
      if (callback) callback(merged);
    })
    .catch(function(err) {
      console.warn('[CapEye] Firestore getWorkflow error:', err);
      if (callback) callback(cached);
    });

  return cached; // return cached immediately for sync callers
}

function saveWorkflow(stockNo, data) {
  // Save to localStorage immediately (fast)
  localStorage.setItem('ac_wf_'+stockNo, JSON.stringify(data));
  // Then sync to Firestore
  if (!FS) return;
  FS.collection('workflows').doc(String(stockNo)).set(data, { merge: true })
    .catch(function(err) {
      console.warn('[CapEye] Firestore saveWorkflow error:', err);
    });
}

// Subscribe to real-time workflow updates for a vehicle
function subscribeWorkflow(stockNo, callback) {
  if (!FS) return function(){};
  return FS.collection('workflows').doc(String(stockNo))
    .onSnapshot(function(doc) {
      if (doc.exists) {
        var data = doc.data();
        localStorage.setItem('ac_wf_'+stockNo, JSON.stringify(data));
        callback(data);
      }
    }, function(err) {
      console.warn('[CapEye] Firestore subscribeWorkflow error:', err);
    });
}

// ── HANDOVERS ─────────────────────────────────────────────────────────
function getHandover(stockNo, stageId) {
  try {
    return JSON.parse(localStorage.getItem('ac_ho_'+stockNo+'_'+stageId)||'null');
  } catch(e) { return null; }
}

function saveHandover(stockNo, stageId, data) {
  var obj = Object.assign({}, data, {
    ts: Date.now(),
    savedAt: new Date().toISOString(),
  });
  // localStorage cache
  localStorage.setItem('ac_ho_'+stockNo+'_'+stageId, JSON.stringify(obj));
  // Firestore
  if (FS) {
    FS.collection('handovers').doc(String(stockNo)+'_stage'+stageId).set(obj)
      .catch(function(err){ console.warn('[CapEye] saveHandover error:', err); });
  }
  // Realtime DB (legacy — keep for notifications)
  if (DB) {
    DB.ref('handovers/'+stockNo+'/stage'+stageId).set(obj).catch(function(){});
  }
}

// ── AUDIT LOG ─────────────────────────────────────────────────────────
function logWorkflowEvent(reg, eventType, details, userName) {
  var entry = {
    timestamp: Date.now(),
    date: new Date().toLocaleDateString('en-GB'),
    time: new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),
    eventType: eventType,
    details: details,
    user: userName || 'Unknown',
    reg: reg,
  };
  // Firestore
  if (FS) {
    FS.collection('audit_log').add(entry)
      .catch(function(err){ console.warn('[CapEye] logWorkflowEvent error:', err); });
  }
  // Realtime DB (legacy)
  if (DB) {
    DB.ref('workflow_log/'+reg).push(entry).catch(function(){});
  }
}

function writeAuditLog(type, reg, title, desc, staff, priority) {
  var entry = {
    type: type,
    ts: Date.now(),
    reg: reg || '',
    title: title || '',
    desc: desc || '',
    staff: staff || getCurrentUser().name,
    priority: priority || 'normal',
    date: new Date().toLocaleDateString('en-GB'),
    time: new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),
  };
  // localStorage (for audit page)
  try {
    var log = JSON.parse(localStorage.getItem('ac_audit_log')||'[]');
    log.unshift(entry);
    localStorage.setItem('ac_audit_log', JSON.stringify(log.slice(0, 200)));
  } catch(e){}
  // Firestore
  if (FS) {
    FS.collection('audit_log').add(entry)
      .catch(function(err){ console.warn('[CapEye] writeAuditLog error:', err); });
  }
}

// Subscribe to audit log — for real-time audit page
function subscribeAuditLog(callback, limitTo) {
  if (!FS) return function(){};
  return FS.collection('audit_log')
    .orderBy('ts', 'desc')
    .limit(limitTo || 200)
    .onSnapshot(function(snap) {
      var entries = [];
      snap.forEach(function(doc) { entries.push(doc.data()); });
      callback(entries);
    }, function(err){
      console.warn('[CapEye] subscribeAuditLog error:', err);
    });
}

// ── NOTIFICATIONS ─────────────────────────────────────────────────────
function saveNotificationFS(recipientId, notif) {
  if (!FS) return;
  FS.collection('notifications').doc(recipientId)
    .collection('items').add(notif)
    .catch(function(err){ console.warn('[CapEye] saveNotification error:', err); });
}

function subscribeNotifications(userId, callback) {
  if (!FS) return function(){};
  return FS.collection('notifications').doc(userId)
    .collection('items')
    .orderBy('ts', 'desc')
    .limit(50)
    .onSnapshot(function(snap) {
      var items = [];
      snap.forEach(function(doc) {
        items.push(Object.assign({ _id: doc.id }, doc.data()));
      });
      callback(items);
    }, function(err){
      console.warn('[CapEye] subscribeNotifications error:', err);
    });
}

function markNotificationRead(userId, notifId) {
  if (!FS) return;
  FS.collection('notifications').doc(userId)
    .collection('items').doc(notifId)
    .update({ read: true })
    .catch(function(){});
}

// ── AFTERSALES ────────────────────────────────────────────────────────
function loadFaultsFS(callback) {
  // Load from localStorage immediately
  var cached = [];
  try { cached = JSON.parse(localStorage.getItem('ce_aftersales_faults')||'[]'); } catch(e){}
  if (callback) callback(cached);

  if (!FS) return;
  // Then sync from Firestore
  FS.collection('aftersales')
    .orderBy('loggedAt', 'desc')
    .get()
    .then(function(snap) {
      var faults = [];
      snap.forEach(function(doc) { faults.push(Object.assign({ _id: doc.id }, doc.data())); });
      localStorage.setItem('ce_aftersales_faults', JSON.stringify(faults));
      if (callback) callback(faults);
    })
    .catch(function(err){ console.warn('[CapEye] loadFaultsFS error:', err); });
}

function saveFaultFS(fault, callback) {
  if (!FS) {
    // localStorage only
    var faults = [];
    try { faults = JSON.parse(localStorage.getItem('ce_aftersales_faults')||'[]'); } catch(e){}
    faults.unshift(fault);
    localStorage.setItem('ce_aftersales_faults', JSON.stringify(faults));
    if (callback) callback();
    return;
  }
  FS.collection('aftersales').add(fault)
    .then(function() {
      loadFaultsFS(callback);
    })
    .catch(function(err){ console.warn('[CapEye] saveFaultFS error:', err); });
}

function updateFaultStatusFS(docId, status, callback) {
  if (!FS || !docId) {
    if (callback) callback();
    return;
  }
  FS.collection('aftersales').doc(docId).update({ status: status })
    .then(function() { loadFaultsFS(callback); })
    .catch(function(err){ console.warn('[CapEye] updateFaultStatusFS error:', err); });
}

// ── ACCESSORIES ───────────────────────────────────────────────────────
function loadBookingsFS(callback) {
  var cached = [];
  try { cached = JSON.parse(localStorage.getItem('ce_accessories_bookings')||'[]'); } catch(e){}
  if (callback) callback(cached);

  if (!FS) return;
  FS.collection('accessories')
    .orderBy('createdAt', 'desc')
    .get()
    .then(function(snap) {
      var bookings = [];
      snap.forEach(function(doc) { bookings.push(Object.assign({ _id: doc.id }, doc.data())); });
      localStorage.setItem('ce_accessories_bookings', JSON.stringify(bookings));
      if (callback) callback(bookings);
    })
    .catch(function(err){ console.warn('[CapEye] loadBookingsFS error:', err); });
}

function saveBookingFS(booking, callback) {
  if (!FS) {
    var bookings = [];
    try { bookings = JSON.parse(localStorage.getItem('ce_accessories_bookings')||'[]'); } catch(e){}
    bookings.unshift(booking);
    localStorage.setItem('ce_accessories_bookings', JSON.stringify(bookings));
    if (callback) callback();
    return;
  }
  FS.collection('accessories').add(booking)
    .then(function() { loadBookingsFS(callback); })
    .catch(function(err){ console.warn('[CapEye] saveBookingFS error:', err); });
}

// ── AUCTION ───────────────────────────────────────────────────────────
function loadAuctionsFS(callback) {
  var cached = [];
  try { cached = JSON.parse(localStorage.getItem('ce_auction_entries')||'[]'); } catch(e){}
  if (callback) callback(cached);

  if (!FS) return;
  FS.collection('auction')
    .orderBy('updatedAt', 'desc')
    .get()
    .then(function(snap) {
      var entries = [];
      snap.forEach(function(doc) { entries.push(Object.assign({ _id: doc.id }, doc.data())); });
      localStorage.setItem('ce_auction_entries', JSON.stringify(entries));
      if (callback) callback(entries);
    })
    .catch(function(err){ console.warn('[CapEye] loadAuctionsFS error:', err); });
}

function saveAuctionFS(entry, docId, callback) {
  if (!FS) {
    var entries = [];
    try { entries = JSON.parse(localStorage.getItem('ce_auction_entries')||'[]'); } catch(e){}
    if (docId) {
      var idx = entries.findIndex(function(e){ return e._id === docId; });
      if (idx >= 0) entries[idx] = entry; else entries.unshift(entry);
    } else { entries.unshift(entry); }
    localStorage.setItem('ce_auction_entries', JSON.stringify(entries));
    if (callback) callback();
    return;
  }
  var op = docId
    ? FS.collection('auction').doc(docId).set(entry)
    : FS.collection('auction').add(entry);
  op.then(function() { loadAuctionsFS(callback); })
    .catch(function(err){ console.warn('[CapEye] saveAuctionFS error:', err); });
}

function deleteAuctionFS(docId, callback) {
  if (!FS || !docId) {
    var entries = [];
    try { entries = JSON.parse(localStorage.getItem('ce_auction_entries')||'[]'); } catch(e){}
    entries = entries.filter(function(e){ return e._id !== docId; });
    localStorage.setItem('ce_auction_entries', JSON.stringify(entries));
    if (callback) callback();
    return;
  }
  FS.collection('auction').doc(docId).delete()
    .then(function() { loadAuctionsFS(callback); })
    .catch(function(err){ console.warn('[CapEye] deleteAuctionFS error:', err); });
}

// ── VEHICLE ADDITIONS ─────────────────────────────────────────────────
// MERGE helper — combine the local cache with Firestore by registration so a
// vehicle just added locally is NEVER wiped by a Firestore snapshot that hasn't
// caught up yet. This is what stops the "shows then disappears then shows"
// flicker. The newest write (by editedAt/stageStarted/_ts) wins per reg.
function _ceMergeVehicles(localArr, remoteArr){
  var byReg = {};
  function key(v){ return String(v.registration||v._id||'').toUpperCase(); }
  function stamp(v){ return Date.parse(v.editedAt||v.stageStarted||v.addedAt||'')||v._ts||0; }
  (localArr||[]).forEach(function(v){ var k=key(v); if(k) byReg[k]=v; });
  (remoteArr||[]).forEach(function(v){
    var k=key(v); if(!k) return;
    var cur=byReg[k];
    // Keep whichever record is newer; if remote is newer or equal, take remote.
    if(!cur || stamp(v)>=stamp(cur)) byReg[k]=v;
  });
  return Object.keys(byReg).map(function(k){ return byReg[k]; });
}

function loadVehicleAdditionsFS(callback) {
  var cached = [];
  try { cached = JSON.parse(localStorage.getItem('ce_vehicle_additions')||'[]'); } catch(e){}
  if (callback) callback(cached);

  if (!FS) return;
  FS.collection('vehicles').get()
    .then(function(snap) {
      var remote = [];
      snap.forEach(function(doc) { remote.push(Object.assign({ _id: doc.id }, doc.data())); });
      // MERGE, don't overwrite — local-only additions survive until Firestore
      // confirms them, and confirmed Firestore rows win on later edits.
      var merged = _ceMergeVehicles(cached, remote);
      try { localStorage.setItem('ce_vehicle_additions', JSON.stringify(merged)); } catch(e){}
      if (callback) callback(merged);
      // Tell every open page the vehicle data changed so it re-renders.
      _ceBroadcastDataChange('vehicles');
    })
    .catch(function(err){ console.warn('[CapEye] loadVehicleAdditionsFS error:', err); });
}

function saveVehicleFS(vehicle, callback) {
  // Stamp the write so the merge can tell which record is newest.
  try { vehicle.editedAt = new Date().toISOString(); vehicle._ts = Date.now(); } catch(e){}
  // Always update the local cache FIRST (keyed by reg → no duplicates) so the
  // vehicle shows instantly and never flickers out.
  try {
    var arr = JSON.parse(localStorage.getItem('ce_vehicle_additions')||'[]');
    var k = String(vehicle.registration||'').toUpperCase();
    var i = arr.findIndex(function(x){ return String(x.registration||'').toUpperCase()===k; });
    if (i>-1) arr[i] = Object.assign({}, arr[i], vehicle); else arr.push(vehicle);
    localStorage.setItem('ce_vehicle_additions', JSON.stringify(arr));
  } catch(e){}
  _ceBroadcastDataChange('vehicles');

  if (!FS) { if (callback) callback(); return; }
  FS.collection('vehicles').doc(vehicle.registration).set(vehicle, {merge:true})
    .then(function() { if (callback) callback(); _ceBroadcastDataChange('vehicles'); })
    .catch(function(err){ console.warn('[CapEye] saveVehicleFS error:', err); if (callback) callback(); });
}

// ── PHOTO STORAGE ─────────────────────────────────────────────────────
function uploadPhotoFS(stockNo, photoKey, dataUrl, callback) {
  if (!STORE) {
    // No storage — keep as base64 in workflow data
    if (callback) callback(dataUrl);
    return;
  }
  // Convert base64 to blob
  var parts = dataUrl.split(',');
  var mime = parts[0].match(/:(.*?);/)[1];
  var binary = atob(parts[1]);
  var array = new Uint8Array(binary.length);
  for (var i = 0; i < binary.length; i++) { array[i] = binary.charCodeAt(i); }
  var blob = new Blob([array], { type: mime });

  var path = 'photos/' + stockNo + '/' + photoKey + '_' + Date.now() + '.jpg';
  var ref = STORE.ref(path);
  ref.put(blob)
    .then(function() { return ref.getDownloadURL(); })
    .then(function(url) {
      if (callback) callback(url);
    })
    .catch(function(err) {
      console.warn('[CapEye] uploadPhotoFS error:', err);
      // Fall back to base64
      if (callback) callback(dataUrl);
    });
}

// ── PUSH SUBSCRIPTIONS ────────────────────────────────────────────────
function savePushSubscription(userId, subscription) {
  if (FS) {
    FS.collection('push_subscriptions').doc(userId).set({
      subscription: JSON.stringify(subscription),
      updatedAt: new Date().toISOString(),
      userId: userId,
    }).catch(function(){});
  }
  if (DB) {
    DB.ref('push_subscriptions/'+userId).set(JSON.stringify(subscription)).catch(function(){});
  }
}

// ── REAL-TIME VEHICLE STATUS LISTENER ────────────────────────────────
// Call this to get live updates when any vehicle's workflow stage changes
function subscribeVehicleStages(callback) {
  if (!FS) return function(){};
  return FS.collection('workflows')
    .onSnapshot(function(snap) {
      var updates = {};
      snap.forEach(function(doc) {
        var data = doc.data();
        if (data.currentStage) updates[doc.id] = data;
      });
      callback(updates);
    }, function(err){
      console.warn('[CapEye] subscribeVehicleStages error:', err);
    });
}

// ── HELPERS ────────────────────────────────────────────────────────────
function formatGBP(n) {
  if (!n && n !== 0) return '—';
  return '£' + Number(n).toLocaleString('en-GB', {minimumFractionDigits:0, maximumFractionDigits:0});
}
function getDaysInStage(stageStarted) {
  if (!stageStarted) return 0;
  var p = stageStarted.split('/');
  if (p.length === 3) {
    var d = new Date(p[2], p[1]-1, p[0]);
    return Math.floor((Date.now() - d.getTime()) / 86400000);
  }
  // ISO format
  var d2 = new Date(stageStarted);
  if (!isNaN(d2)) return Math.floor((Date.now() - d2.getTime()) / 86400000);
  return 0;
}
function getMOTDaysLeft(motExpiry) {
  if (!motExpiry) return 999;
  var p = motExpiry.split('/');
  if (p.length !== 3) return 999;
  var d = new Date(p[2], p[1]-1, p[0]);
  return Math.floor((d.getTime() - Date.now()) / 86400000);
}
function isOverdue(v) {
  return getDaysInStage(v.stageStarted) > 3 &&
    !['Sold','Aftersales','Ready for Sale'].includes(v.workflowStage);
}
function stageColor(stageName) {
  var s = AC_WORKFLOW_STAGES.find(function(x){ return x.name === stageName; });
  return s ? s.color : '#64748b';
}
function showToast(msg, type) {
  type = type || 'info';
  var colors = {info:'#3b82f6',success:'#10b981',warning:'#f59e0b',error:'#ef4444',urgent:'#C8102E'};
  document.querySelectorAll('.ce-toast').forEach(function(t){ t.remove(); });
  var t = document.createElement('div');
  t.className = 'ce-toast';
  t.style.cssText = 'position:fixed;bottom:24px;right:24px;padding:12px 20px;background:'+(colors[type]||colors.info)+';color:#fff;border-radius:10px;font-family:"IBM Plex Sans",sans-serif;font-size:13px;font-weight:600;z-index:9999;box-shadow:0 4px 24px rgba(0,0,0,.25);max-width:340px;line-height:1.4;transition:opacity .3s';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function(){ t.style.opacity='0'; setTimeout(function(){ t.remove(); },300); },3500);
}

// ── NAV USER ───────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  var el = document.getElementById('nav-user');
  if (el) {
    var u = getCurrentUser();
    el.textContent = u.name || 'CapEye';
    el.title = 'Click to sign out';
    el.style.cursor = 'pointer';
    el.onclick = function() {
      if (confirm('Sign out of CapEye?')) doLogout();
    };
  }
});
