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

  var QR_LIB = 'qrcode-lib.js?v=GOLIVE-Dec23c';   // vendored locally — no external CDN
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
        '<div id="ceQrModel" style="font-size:13px;color:#64748b;font-weight:600;margin-bottom:12px"></div>'+
        '<div style="font-size:14px;font-weight:800;color:#001a4d;margin-bottom:10px">Please Scan Below for Vehicle Status</div>'+
        '<div id="ceQrBox" style="display:inline-block;padding:14px;background:#fff;border:2px solid #001a4d;border-radius:14px"></div>'+
        '<div style="font-size:11px;color:#94a3b8;margin-top:10px;word-break:break-all" id="ceQrUrl"></div>'+
        '<div style="margin-top:12px;background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:9px 11px;font-size:11.5px;color:#9a3412;font-weight:600">⚠ Should any scanned details not match the vehicle, please report to management.</div>'+
        '<button id="ceQrPoster" style="width:100%;margin-top:16px;background:#001a4d;color:#fff;border:none;border-radius:10px;padding:13px;font-weight:800;font-size:14px;cursor:pointer"><i class="fas fa-file-pdf"></i> Print Vehicle Poster (A4)</button>'+
        '<div style="display:flex;gap:8px;margin-top:8px">'+
          '<button id="ceQrPrint" style="flex:1;background:#f1f5f9;color:#334155;border:none;border-radius:10px;padding:10px;font-weight:700;font-size:12px;cursor:pointer"><i class="fas fa-tag"></i> Small label</button>'+
          '<button id="ceQrDownload" style="flex:1;background:#f1f5f9;color:#334155;border:none;border-radius:10px;padding:10px;font-weight:700;font-size:12px;cursor:pointer"><i class="fas fa-download"></i> QR only</button>'+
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
    document.getElementById('ceQrPoster').onclick=function(){ _printPosterA4(reg, extra, url); };
    document.getElementById('ceQrPrint').onclick=function(){ _printLabel(reg, extra, url); };
    document.getElementById('ceQrDownload').onclick=function(){ _download(reg); };
  };

  // FULL A4 VEHICLE POSTER — branded, full-size, for the vehicle window.
  // This is the default/primary print action.
  function _printPosterA4(reg, extra, url){
    var box=document.getElementById('ceQrBox');
    var cv=box?box.querySelector('canvas'):null, img=box?box.querySelector('img'):null;
    var qrSrc = cv ? cv.toDataURL('image/png') : (img?img.src:'');
    var make=(extra.make||''), model=(extra.model||''), variant=(extra.variant||'');
    var mm=(make+' '+model+(variant?(' '+variant):'')).trim();
    var w=window.open('','_blank');
    if(!w){ alert('Please allow pop-ups to print the poster.'); return; }
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>CapEYE · '+(reg||'')+'</title><style>'+
      '@page{ size:A4 portrait; margin:0 }*{box-sizing:border-box}'+
      'html,body{margin:0;font-family:Arial,Helvetica,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;color:#0f172a}'+
      '.sheet{width:210mm;min-height:297mm;margin:0 auto;padding:22mm 18mm;display:flex;flex-direction:column}'+
      '.hd{display:flex;align-items:center;gap:16px;border-bottom:4px solid #001a4d;padding-bottom:18px}'+
      '.logo{width:78px;height:78px;border-radius:16px;background:#001a4d;color:#fff;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:800;letter-spacing:-1px;flex:none}'+
      '.hd .t{font-size:32px;font-weight:800;color:#001a4d;line-height:1}'+
      '.hd .s{font-size:14px;color:#64748b;font-weight:700;margin-top:5px;text-transform:uppercase;letter-spacing:1.5px}'+
      '.plate{font-family:\'Courier New\',monospace;font-weight:800;background:#f5c518;color:#000;padding:14px 28px;border-radius:10px;font-size:46px;letter-spacing:2px;display:inline-block;margin:30px 0 8px}'+
      '.mm{font-size:26px;font-weight:700;color:#1e293b;margin-bottom:6px}'+
      '.scan{text-align:center;margin:30px 0 6px;font-size:26px;font-weight:800;color:#001a4d}'+
      '.sub{text-align:center;font-size:15px;color:#64748b;margin-bottom:14px}'+
      '.qrwrap{text-align:center}.qrbox{display:inline-block;padding:22px;border:4px solid #001a4d;border-radius:22px}'+
      '.qrbox img{width:360px;height:360px;display:block}'+
      '.url{text-align:center;font-size:13px;color:#94a3b8;margin-top:14px;word-break:break-all}'+
      '.note{margin-top:auto;background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:18px;font-size:15px;color:#9a3412;text-align:center;font-weight:700}'+
      '.foot{margin-top:18px;text-align:center;font-size:12px;color:#94a3b8}'+
      '</style></head><body><div class="sheet">'+
      '<div class="hd"><div class="logo">AC</div><div><div class="t">Auto Capital</div><div class="s">Vehicle History Record</div></div></div>'+
      '<div style="text-align:center"><div class="plate">'+(reg||'')+'</div>'+(mm?'<div class="mm">'+mm+'</div>':'')+'</div>'+
      '<div class="scan">Please Scan Below for Vehicle Status</div>'+
      '<div class="sub">Scan anytime for this vehicle’s live preparation status, history &amp; photos</div>'+
      '<div class="qrwrap"><div class="qrbox">'+(qrSrc?'<img src="'+qrSrc+'">':'<div style="width:360px;height:360px;display:flex;align-items:center;justify-content:center;color:#94a3b8">QR unavailable</div>')+'</div></div>'+
      '<div class="url">'+(url||'')+'</div>'+
      '<div class="note">⚠ Should any of the details scanned not match the vehicle, please report to management immediately.</div>'+
      '<div class="foot">Generated by CapEYE · Auto Capital · '+new Date().toLocaleString('en-GB')+'</div>'+
      '</div><scr'+'ipt>setTimeout(function(){window.print();},250);<\/scr'+'ipt></body></html>');
    w.document.close();
  }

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
  // Print an A5 sheet styled like the on-screen QR card: navy header, gold
  // plate, model, QR, url and scan line — centred on the page.
  function _printLabel(reg, extra, url){
    var box=document.getElementById('ceQrBox');
    var cv=box.querySelector('canvas'); var img=box.querySelector('img');
    var src = cv ? cv.toDataURL('image/png') : (img?img.src:'');
    var model=((extra.make||'')+' '+(extra.model||'')).trim();
    var w=window.open('','_blank','width=560,height=800');
    if(!w) return;
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>QR '+(reg||'')+'</title><style>'+
      '@page{ size:A5 portrait; margin:0; }'+
      '*{box-sizing:border-box}'+
      'html,body{margin:0;padding:0;font-family:Arial,Helvetica,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
      '.sheet{ width:148mm; height:210mm; margin:0 auto; display:flex; align-items:center; justify-content:center; padding:14mm 12mm; }'+
      '.card{ width:100%; border:1px solid #e4e7ec; border-radius:18px; overflow:hidden; box-shadow:0 2px 14px rgba(0,0,0,.08); }'+
      '.head{ background:linear-gradient(135deg,#0b1b3a,#001a4d); color:#fff; padding:22px 24px; }'+
      '.head .t{ font-weight:800; font-size:24px; line-height:1.1 }'+
      '.head .s{ font-size:13px; opacity:.72; margin-top:3px }'+
      '.body{ padding:26px 24px 30px; text-align:center }'+
      '.plate{ font-family:\'Courier New\',monospace; font-weight:800; background:#f5c518; color:#000; padding:10px 22px; border-radius:8px; font-size:34px; letter-spacing:1px; display:inline-block; }'+
      '.mk{ font-size:18px; color:#334155; font-weight:700; margin:12px 0 20px }'+
      '.qrbox{ display:inline-block; padding:16px; border:1px solid #e4e7ec; border-radius:16px }'+
      '.qrbox img{ width:300px; height:300px; display:block }'+
      '.url{ font-size:12px; color:#94a3b8; margin-top:16px; word-break:break-all }'+
      '.scan{ margin-top:18px; font-size:15px; color:#001a4d; font-weight:700 }'+
      '.foot{ margin-top:6px; font-size:12px; color:#64748b }'+
      '</style></head><body onload="setTimeout(function(){window.print();},120)">'+
      '<div class="sheet"><div class="card">'+
        '<div class="head"><div class="t">Vehicle QR code</div><div class="s">Auto Capital · Scan for full history</div></div>'+
        '<div class="body">'+
          '<div class="plate">'+(reg||'')+'</div>'+
          (model?'<div class="mk">'+model+'</div>':'<div style="height:14px"></div>')+
          (src?'<div class="qrbox"><img src="'+src+'"></div>':'')+
          '<div class="url">'+(url||'')+'</div>'+
          '<div class="scan">📱 Scan to view the full preparation history &amp; photos</div>'+
          '<div class="foot">AUTO CAPITAL</div>'+
        '</div>'+
      '</div></div>'+
      '</body></html>');
    w.document.close();
  }
})();
