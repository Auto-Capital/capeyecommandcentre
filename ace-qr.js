/* ===========================================================================
   CapEye QR  —  a unique QR code for every vehicle.
   ceShowQR(reg, extra) pops a branded modal with a QR that, when scanned,
   opens the PUBLIC vehicle-history page for that registration. Works for any
   vehicle (new stock included) because the QR is derived from the reg.
   Uses the qrcode-generator library (loaded from cdnjs on demand).
   =========================================================================== */
(function(){
  'use strict';
  if (window.ceShowQR) return;

  var QR_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
  var _qrReady = false, _qrLoading = false, _qrQueue = [];

  function loadQR(cb){
    if (_qrReady || window.QRCode){ _qrReady=true; return cb(); }
    _qrQueue.push(cb);
    if (_qrLoading) return;
    _qrLoading = true;
    var s=document.createElement('script'); s.src=QR_LIB;
    s.onload=function(){ _qrReady=true; _qrQueue.forEach(function(f){f();}); _qrQueue=[]; };
    s.onerror=function(){ _qrLoading=false; _qrQueue.forEach(function(f){f(true);}); _qrQueue=[]; };
    document.head.appendChild(s);
  }

  // Build the absolute public URL for a vehicle's history page.
  function historyURL(reg){
    var base = location.origin + location.pathname.replace(/[^\/]*$/, '');  // same folder as current page
    return base + 'vehicle-history.html?reg=' + encodeURIComponent(String(reg||'').trim());
  }

  function modal(){
    var m=document.getElementById('ceQrModal');
    if(m) return m;
    m=document.createElement('div'); m.id='ceQrModal';
    m.style.cssText='position:fixed;inset:0;background:rgba(2,8,23,.6);display:none;align-items:center;justify-content:center;z-index:100000;padding:18px';
    m.innerHTML='<div id="ceQrCard" style="background:#fff;border-radius:18px;max-width:360px;width:100%;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.4);font-family:inherit">'+
      '<div style="background:linear-gradient(135deg,#0b1b3a,#001a4d);color:#fff;padding:16px 18px;display:flex;align-items:center;justify-content:space-between">'+
        '<div><div style="font-weight:800;font-size:16px">Vehicle QR code</div><div style="font-size:11px;opacity:.75">Scan for full history</div></div>'+
        '<button onclick="document.getElementById(\'ceQrModal\').style.display=\'none\'" style="background:rgba(255,255,255,.15);border:none;color:#fff;width:32px;height:32px;border-radius:9px;font-size:18px;cursor:pointer;line-height:1">&times;</button>'+
      '</div>'+
      '<div style="padding:20px;text-align:center">'+
        '<div id="ceQrPlate" style="font-family:\'Courier New\',monospace;font-weight:800;background:#f5c518;color:#000;padding:6px 14px;border-radius:6px;font-size:20px;display:inline-block;margin-bottom:4px"></div>'+
        '<div id="ceQrModel" style="font-size:13px;color:#64748b;font-weight:600;margin-bottom:14px"></div>'+
        '<div id="ceQrBox" style="display:inline-block;padding:14px;background:#fff;border:1px solid #e4e7ec;border-radius:14px"></div>'+
        '<div style="font-size:11px;color:#94a3b8;margin-top:10px;word-break:break-all" id="ceQrUrl"></div>'+
        '<div style="display:flex;gap:8px;margin-top:16px">'+
          '<button id="ceQrPrint" style="flex:1;background:#001a4d;color:#fff;border:none;border-radius:10px;padding:11px;font-weight:700;font-size:13px;cursor:pointer"><i class="fas fa-print"></i> Print label</button>'+
          '<button id="ceQrDownload" style="flex:1;background:#0d9488;color:#fff;border:none;border-radius:10px;padding:11px;font-weight:700;font-size:13px;cursor:pointer"><i class="fas fa-download"></i> Download</button>'+
        '</div>'+
        '<button id="ceQrOpen" style="width:100%;margin-top:8px;background:#f1f5f9;color:#334155;border:none;border-radius:10px;padding:10px;font-weight:700;font-size:12px;cursor:pointer"><i class="fas fa-up-right-from-square"></i> Open history page</button>'+
      '</div>'+
    '</div>';
    document.body.appendChild(m);
    m.addEventListener('click',function(e){ if(e.target===m) m.style.display='none'; });
    return m;
  }

  window.ceShowQR = function(reg, extra){
    extra = extra || {};
    var m=modal(); m.style.display='flex';
    var url=historyURL(reg);
    document.getElementById('ceQrPlate').textContent = reg||'';
    document.getElementById('ceQrModel').textContent = (extra.make||'')+' '+(extra.model||'');
    document.getElementById('ceQrUrl').textContent = url;
    var box=document.getElementById('ceQrBox'); box.innerHTML='<div style="font-size:12px;color:#64748b;padding:30px">Generating…</div>';
    loadQR(function(err){
      if(err || !window.QRCode){ box.innerHTML='<div style="font-size:12px;color:#ef4444;padding:20px">Could not load the QR generator (offline?). The link still works:</div>'; return; }
      box.innerHTML='';
      try {
        new QRCode(box, { text:url, width:220, height:220, colorDark:'#001a4d', colorLight:'#ffffff', correctLevel: QRCode.CorrectLevel.M });
      } catch(e){ box.innerHTML='<div style="font-size:12px;color:#ef4444;padding:20px">QR error.</div>'; }
    });
    document.getElementById('ceQrOpen').onclick=function(){ window.open(url,'_blank'); };
    document.getElementById('ceQrPrint').onclick=function(){ _printLabel(reg, extra, url); };
    document.getElementById('ceQrDownload').onclick=function(){ _download(reg); };
  };

  // Download the QR as a PNG.
  function _download(reg){
    try {
      var box=document.getElementById('ceQrBox');
      var cv=box.querySelector('canvas'); var img=box.querySelector('img');
      var dataUrl = cv ? cv.toDataURL('image/png') : (img?img.src:'');
      if(!dataUrl) return;
      var a=document.createElement('a'); a.href=dataUrl; a.download='QR-'+String(reg||'vehicle').replace(/\s/g,'')+'.png'; a.click();
    } catch(e){}
  }

  // Print a clean A-label: QR + plate + make/model, ready to stick on the van.
  function _printLabel(reg, extra, url){
    var box=document.getElementById('ceQrBox');
    var cv=box.querySelector('canvas'); var img=box.querySelector('img');
    var src = cv ? cv.toDataURL('image/png') : (img?img.src:'');
    var w=window.open('','_blank','width=420,height=560');
    if(!w) return;
    w.document.write('<!doctype html><html><head><title>QR '+(reg||'')+'</title><style>'+
      'body{font-family:Arial,Helvetica,sans-serif;margin:0;padding:28px;text-align:center}'+
      '.card{border:2px solid #001a4d;border-radius:16px;padding:22px;display:inline-block;max-width:320px}'+
      '.brand{color:#001a4d;font-weight:800;font-size:17px;letter-spacing:.5px}'+
      '.sub{color:#64748b;font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:14px}'+
      '.plate{font-family:\'Courier New\',monospace;font-weight:800;background:#f5c518;color:#000;padding:7px 16px;border-radius:6px;font-size:24px;display:inline-block;margin:12px 0 4px}'+
      '.mk{font-size:14px;color:#334155;font-weight:700;margin-bottom:12px}'+
      'img{width:230px;height:230px}'+
      '.scan{font-size:12px;color:#64748b;margin-top:10px}'+
      '</style></head><body onload="window.print()">'+
      '<div class="card"><div class="brand">AUTO CAPITAL</div><div class="sub">Vehicle History</div>'+
      '<div class="plate">'+(reg||'')+'</div>'+
      '<div class="mk">'+((extra.make||'')+' '+(extra.model||'')).trim()+'</div>'+
      (src?'<img src="'+src+'">':'')+
      '<div class="scan">📱 Scan to view full preparation history &amp; photos</div>'+
      '</div></body></html>');
    w.document.close();
  }
})();
