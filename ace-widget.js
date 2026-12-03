/* ===========================================================================
   ACE desktop widget  —  Auto Capital Expert
   A floating bottom-right assistant for the DESKTOP pages that mirrors the
   mobile "Ask ACE": type or speak a question, search a reg, get live yard data.
   Self-contained: reuses the page's global data (getVehicles, AC_STAFF,
   AC_WORKFLOW_STAGES, AC_LOCATIONS, CE_JOBS) but carries its own answer engine
   and UI so it drops onto any page with one <script> tag.
   Full-access only (Keith / Ibrahim / Ajay / David).
   ===========================================================================*/
(function(){
  'use strict';
  if (window.__ACE_WIDGET__) return;  // guard against double-include
  window.__ACE_WIDGET__ = true;

  var ICON = 'ace-icon-96.png';
  var NAVY = '#001a4d', RED='#C8102E', TEAL='#0d9488';

  // Baked keys (shared with the mobile app) so it just works on any device.
  var DEF_AI_KEY  = 'AQ.Ab8RN6JKxj4jqDCD0sOgs4k52y5Mez4sobLyGNChZognlDqHyQ';
  var DEF_TTS_KEY = 'b78a86f5e122f320a5fca22cb45b93e5a0a47f1f2adb7a9d742ac2059398f77e';
  var DEF_TTS_VOICE='mlvXFS1MP5qndOFkWz1M';
  function aiKey(){ try{ return localStorage.getItem('ce_ai_key')||DEF_AI_KEY; }catch(e){ return DEF_AI_KEY; } }
  function ttsCfg(){ try{ return { key:localStorage.getItem('ce_tts_key')||DEF_TTS_KEY, voice:localStorage.getItem('ce_tts_voice')||DEF_TTS_VOICE }; }catch(e){ return {key:DEF_TTS_KEY,voice:DEF_TTS_VOICE}; } }

  /* ---- access gate: only full-access staff see the widget ---------------- */
  function amFull(){
    try {
      if (typeof ceIsFullAccess==='function' && typeof AC_STAFF!=='undefined'){
        var id=(localStorage.getItem('ac_staff_id')||'').toLowerCase();
        var me=AC_STAFF.find(function(s){ return (s.id||'').toLowerCase()===id; });
        if(me) return ceIsFullAccess(me);
      }
      var id2=(localStorage.getItem('ac_staff_id')||'').toLowerCase();
      return ['keith','ibrahim','ajay','david','master'].indexOf(id2)>-1;
    } catch(e){ return false; }
  }

  /* ---- data helpers (reuse page globals) --------------------------------- */
  function allV(){ try{ return (typeof getVehicles==='function')?(getVehicles()||[]):[]; }catch(e){ return []; } }
  function staffList(){ try{ return (typeof AC_STAFF!=='undefined')?AC_STAFF.filter(function(s){return s.role!=='Test User'&&!s.archived;}):[]; }catch(e){ return []; } }
  function allJobs(){ try{ return (typeof CE_JOBS!=='undefined'&&CE_JOBS.all)?(CE_JOBS.all()||[]):[]; }catch(e){ return []; } }
  function openJobs(){ return allJobs().filter(function(j){return j.status!=='done'&&j.status!=='Done'&&!j.completedAt;}); }
  function normReg(s){ return String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,''); }

  function stageOf(v){
    try {
      var wf=JSON.parse(localStorage.getItem('ac_wf_'+v.stockNo)||'{}');
      if(wf[8]&&wf[8].completed) return 'Sold';
      if(wf[7]&&wf[7].completed) return 'Ready for Sale';
      if(wf.currentStage) return wf.currentStage;
      var done=Object.keys(wf).map(Number).filter(function(n){return wf[n]&&wf[n].completed;});
      if(done.length){ var mx=Math.max.apply(null,done);
        var nx=(typeof AC_WORKFLOW_STAGES!=='undefined')?AC_WORKFLOW_STAGES.find(function(s){return s.id===mx+1;}):null;
        return nx?nx.name:'Ready for Sale'; }
    } catch(e){}
    return v.workflowStage||'Intake';
  }
  function daysInStage(v){
    try { var wf=JSON.parse(localStorage.getItem('ac_wf_'+v.stockNo)||'{}');
      var t=wf.currentStageAt||(wf[1]&&wf[1].inspectedAt)||v.stageStarted;
      if(t){ var d=new Date(t); if(!isNaN(d)) return Math.floor((Date.now()-d.getTime())/86400000); }
    } catch(e){} return null;
  }
  function assignee(v){
    try { var jobs=openJobs().filter(function(j){return String(j.stockNo)===String(v.stockNo);});
      var names=jobs.map(function(j){return j.assignedTo;}).filter(function(x){return x&&x!=='Management';});
      names=names.filter(function(v,i,a){return a.indexOf(v)===i;}); return names.length?names.join(', '):null;
    } catch(e){ return null; }
  }
  function vehiclesForPerson(name){
    var who=String(name||'').toLowerCase(); if(!who) return [];
    var s=staffList().find(function(x){return (x.name||'').toLowerCase().indexOf(who)>-1;}); if(s)who=s.name.toLowerCase();
    var st={}; openJobs().forEach(function(j){ if((j.assignedTo||'').toLowerCase()===who) st[String(j.stockNo)]=true; });
    return allV().filter(function(v){ return st[String(v.stockNo)]; });
  }
  function lastOn(v){
    try { var jobs=allJobs().filter(function(j){return String(j.stockNo)===String(v.stockNo);}); if(!jobs.length) return null;
      var done=jobs.filter(function(j){return j.completedAt;}).sort(function(a,b){return b.completedAt-a.completedAt;});
      if(done.length){ var d=done[0]; return {who:d.completedBy||d.assignedTo||'',stage:d.stageName||d.title||'',when:d.completedAt,state:'completed'}; }
      var asn=jobs.slice().sort(function(a,b){return (b.assignedAt||0)-(a.assignedAt||0);}); var g=asn[0];
      return {who:g.assignedTo||'',stage:g.stageName||g.title||'',when:g.assignedAt,state:'assigned'};
    } catch(e){ return null; }
  }
  function whenAgo(ms){ if(!ms)return''; var d=Math.floor((Date.now()-ms)/86400000); if(d<=0)return'today'; if(d===1)return'yesterday'; return d+' days ago'; }

  /* ---- spoken reg + number-word decoding (same rules as mobile) ---------- */
  var PHON={alpha:'A',bravo:'B',charlie:'C',delta:'D',echo:'E',foxtrot:'F',golf:'G',hotel:'H',india:'I',juliet:'J',juliett:'J',kilo:'K',lima:'L',mike:'M',november:'N',oscar:'O',papa:'P',quebec:'Q',romeo:'R',sierra:'S',tango:'T',uniform:'U',victor:'V',whiskey:'W',xray:'X','x-ray':'X',yankee:'Y',zulu:'Z'};
  var LS={ay:'A',bee:'B',cee:'C',see:'C',sea:'C',dee:'D',ee:'E',eff:'F',gee:'G',aitch:'H',haitch:'H',jay:'J',kay:'K',cue:'Q',queue:'Q',ar:'R',are:'R',ess:'S',tee:'T',tea:'T',vee:'V',dub:'W','double-u':'W',ex:'X',wye:'Y',why:'Y',zed:'Z',em:'M',en:'N',el:'L',pee:'P'};
  var TENS={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
  var UNITS={zero:0,oh:0,'o':0,one:1,won:1,two:2,to:2,too:2,three:3,four:4,'for':4,fore:4,five:5,six:6,seven:7,eight:8,ate:8,nine:9,niner:9};
  var FILLER={status:1,of:1,'the':1,is:1,where:1,find:1,locate:1,on:1,show:1,me:1,a:1,an:1,'for':1,'this':1,that:1,vehicle:1,van:1,reg:1,registration:1,number:1,plate:1,check:1,'what':1,'whats':1,about:1,'please':1,'get':1,'give':1,tell:1,'do':1,we:1,have:1,got:1,ace:1,ask:1};
  function spokenToReg(text){
    var w=String(text||'').toLowerCase().replace(/[.,?!]/g,' ').split(/\s+/).filter(Boolean).filter(function(x){return !FILLER[x];});
    var out='';
    for(var i=0;i<w.length;i++){ var k=w[i];
      if(TENS[k]!==undefined){ var nx=w[i+1]; if(nx&&UNITS[nx]!==undefined&&UNITS[nx]!==0){ out+=String(TENS[k]+UNITS[nx]); i++; continue;} out+=String(TENS[k]); continue; }
      if(PHON[k]!==undefined){ out+=PHON[k]; continue; }
      if(LS[k]!==undefined){ out+=LS[k]; continue; }
      if(UNITS[k]!==undefined){ out+=String(UNITS[k]); continue; }
      var c=k.replace(/[^a-z0-9]/g,''); var mm=c.match(/^([a-z]+)(\d.*)$/);
      if(mm&&PHON[mm[1]]!==undefined){ out+=PHON[mm[1]]+mm[2]; continue; } out+=c;
    }
    out=out.replace(/([2-9])0([1-9])/g,'$1$2'); return out.toUpperCase();
  }
  function lev(a,b){ a=a||'';b=b||''; var m=a.length,n=b.length; if(!m)return n; if(!n)return m;
    var d=[]; for(var i=0;i<=m;i++)d[i]=[i]; for(var j=0;j<=n;j++)d[0][j]=j;
    for(i=1;i<=m;i++)for(j=1;j<=n;j++){ var c=a[i-1]===b[j-1]?0:1; d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);} return d[m][n]; }
  function findVehicle(text){
    var all=allV(); if(!all.length) return null;
    var raw=normReg(text), spoken=normReg(spokenToReg(text));
    var cands=[raw]; if(spoken&&spoken!==raw) cands.push(spoken);
    cands.slice().forEach(function(c){ cands.push(c.replace(/O/g,'0').replace(/I/g,'1')); });
    for(var ci=0;ci<cands.length;ci++){ var r2=cands[ci];
      var hit=all.find(function(v){ var r=normReg(v.registration); return r&&(r2.indexOf(r)>-1||r===r2); }); if(hit)return hit;
      var a=r2.replace(/O/g,'0').replace(/I/g,'1');
      hit=all.find(function(v){ var r=normReg(v.registration).replace(/O/g,'0').replace(/I/g,'1'); return r&&(a.indexOf(r)>-1||r===a); }); if(hit)return hit;
    }
    for(ci=0;ci<cands.length;ci++){ var m=cands[ci].match(/[A-Z]{2}[0-9]{2}[A-Z]{3}/); if(m){ var h=all.find(function(v){return normReg(v.registration)===m[0];}); if(h)return h; } }
    var best=null,bd=99; cands.forEach(function(c){ if(c.length<5||!/\d/.test(c))return; all.forEach(function(v){ var r=normReg(v.registration); if(r.length<5)return; var d=lev(c,r); if(d<bd){bd=d;best=v;} }); });
    if(best){ var bl=normReg(best.registration).length; if(bd<=2||(bl>=7&&bd<=3)) return best; }
    return null;
  }
  function wordsToNumbers(s){
    var t=' '+String(s||'').toLowerCase()+' ';
    t=t.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\s+thousand\b/g,function(m,w){var N={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};return ' '+((N[w]||0)*1000)+' ';});
    t=t.replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[\s-](one|two|three|four|five|six|seven|eight|nine)\b/g,function(m,a,b){var T={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};var U={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9};return ' '+(T[a]+U[b])+' ';});
    return t.trim();
  }
  var STAGE_WORDS={'intake':'Intake','bodywork':'Bodywork','body work':'Bodywork','bodyshop':'Bodywork','dent':'Dent Repair','dent repair':'Dent Repair','mechanical':'Mechanical','mechanic':'Mechanical','workshop':'Mechanical','external':'External Work','external work':'External Work','valet':'Valeting','valeting':'Valeting','prep':'Prep for Sale','ready':'Ready for Sale','ready for sale':'Ready for Sale','sold':'Sold'};
  function stageFromText(t){ t=' '+t.toLowerCase()+' '; var keys=Object.keys(STAGE_WORDS).sort(function(a,b){return b.length-a.length;}); for(var i=0;i<keys.length;i++){ if(t.indexOf(keys[i])>-1) return STAGE_WORDS[keys[i]]; } return null; }
  function locFromText(t){ if(typeof AC_LOCATIONS==='undefined')return null; var low=t.toLowerCase(); var h=AC_LOCATIONS.find(function(L){return low.indexOf(L.toLowerCase())>-1;}); if(h)return h; if(/stanmore/.test(low))return'Stanmore'; return null; }

  /* ---- the answer engine ------------------------------------------------- */
  function answer(q){
    var text=(q||'').trim(); if(!text) return {say:"I didn't catch that — try again.",html:''};
    var low=wordsToNumbers(text.toLowerCase()); var all=allV();

    // who was last on X
    if(/\b(who)\b.*\b(last|worked|work|on|did|touched|inspected|handled)\b/.test(low)||/\blast\s+(on|worked)\b/.test(low)){
      var lv=findVehicle(text); if(lv){ var li=lastOn(lv);
        if(li&&li.who){ var vb=li.state==='completed'?'last worked on':'is currently on'; return {say:li.who+' '+vb+' '+lv.registration+(li.stage?(' ('+li.stage+')'):'')+(li.when?(', '+whenAgo(li.when)):'')+'.',html:vCard(lv)}; }
        return {say:'No one is logged against '+lv.registration+' yet.',html:vCard(lv)}; }
    }
    // allocation
    if(/\b(allocated|allocation|assigned to|working on|has got|have got|does .* have|responsible for|looking after)\b/.test(low)||/\bhow many (vans|vehicles).*\b(has|have|does)\b/.test(low)){
      var p1=null,sa=staffList(); for(var ai=0;ai<sa.length;ai++){ var fn=(sa[ai].name||'').split(' ')[0].toLowerCase(); if(fn&&low.indexOf(fn)>-1){p1=sa[ai].name;break;} }
      if(p1){ var pv=vehiclesForPerson(p1); var f1=p1.split(' ')[0]; return {say:f1+' has '+pv.length+' vehicle'+(pv.length===1?'':'s')+' allocated.',html:listCard(f1+"'s allocated vehicles",pv)}; }
    }
    // specific vehicle
    var veh=findVehicle(text);
    var asksV=/\b(status|where|find|locate|report|reg|registration|this vehicle|the van|v5|on)\b/.test(low)||veh;
    if(veh&&asksV){ var st=stageOf(veh),loc=veh.location||'unknown location'; return {say:veh.registration+' — '+(veh.make||'')+' '+(veh.model||'')+' — is at '+st+(loc?(', '+loc):'')+'.',html:vCard(veh)}; }
    // staff
    if(/\b(staff|team|who works|who is in|who.?s in|who covers|people in|members)\b/.test(low)){
      var d0=null; ['intake','bodyshop','workshop','mechanical','valeting','sales','advertising','management'].forEach(function(d){if(low.indexOf(d)>-1)d0=d;});
      var l0=staffList(); if(d0){ var inD=l0.filter(function(s){return (s.dept||'').toLowerCase().indexOf(d0)>-1||(s.role||'').toLowerCase().indexOf(d0)>-1;}); return {say:inD.length+(inD.length===1?' person':' people')+' in '+d0+'.',html:staffCard(d0+' team',inD)}; }
      return {say:'There are '+l0.length+' staff on the team.',html:staffCard('The team',l0)};
    }
    // tasks
    if(/\b(task|tasks|job|jobs|outstanding|assigned|workload)\b/.test(low)){
      var pr=null,st0=staffList(); for(var pi=0;pi<st0.length;pi++){ var fn0=(st0[pi].name||'').split(' ')[0].toLowerCase(); if(fn0&&low.indexOf(fn0)>-1){pr=st0[pi].name;break;} }
      if(pr){ var pj=openJobs().filter(function(j){return (j.assignedTo||'').toLowerCase()===pr.toLowerCase();}); return {say:pr.split(' ')[0]+' has '+pj.length+' open job'+(pj.length===1?'':'s')+'.',html:jobsCard(pr.split(' ')[0]+"'s open jobs",pj)}; }
      var oj=openJobs(); return {say:oj.length+' open job'+(oj.length===1?'':'s')+' across the team.',html:jobsCard('Open jobs',oj)};
    }
    // stage
    var stage=stageFromText(low); var asksCount=/\bhow many\b|\bcount\b|\bnumber of\b|\blist\b|\bshow me\b|\bwhat.?s in\b|\bwhich\b/.test(low);
    if(stage&&(asksCount||/\bin\b|\bat\b|\bwith\b/.test(low))){ var inS=all.filter(function(v){return stageOf(v)===stage;}); return {say:inS.length+' vehicle'+(inS.length===1?'':'s')+' in '+stage+'.',html:listCard('In '+stage,inS)}; }
    // location
    var lq=locFromText(low); if(lq){ var atL=all.filter(function(v){return lq==='Stanmore'?/stanmore/i.test(v.location||''):(v.location===lq);}); return {say:atL.length+' vehicle'+(atL.length===1?'':'s')+' at '+lq+'.',html:listCard('At '+lq,atL)}; }
    // fixed
    if(/overdue/.test(low)){ var od=all.filter(function(v){var d=daysInStage(v);return d!==null&&d>3&&stageOf(v)!=='Sold'&&stageOf(v)!=='Ready for Sale';}); return {say:od.length+' vehicle'+(od.length===1?'':'s')+' overdue.',html:listCard('Overdue (3+ days in stage)',od)}; }
    if(/reserved/.test(low)){ var rv=all.filter(function(v){return /reserved/i.test(v.status||'');}); return {say:rv.length+' reserved vehicle'+(rv.length===1?'':'s')+'.',html:listCard('Reserved',rv)}; }
    if(/ready for sale|ready to sell/.test(low)){ var rfs=all.filter(function(v){return stageOf(v)==='Ready for Sale';}); return {say:rfs.length+' ready for sale.',html:listCard('Ready for Sale',rfs)}; }
    if(/\bsold\b/.test(low)){ var sld=all.filter(function(v){return stageOf(v)==='Sold'||/sold/i.test(v.status||'');}); return {say:sld.length+' sold.',html:listCard('Sold',sld)}; }
    // mileage/price/make/colour
    var num=function(s){ return parseInt(String(s).replace(/[,k]/gi,function(x){return x.toLowerCase()==='k'?'000':'';}).replace(/[^0-9]/g,''),10); };
    var mUnder=low.match(/(?:under|less than|below|up to|max)\s*£?\s*([\d.,k]+)\s*(miles|mile|k)?/);
    var mOver=low.match(/(?:over|more than|above|at least|min)\s*£?\s*([\d.,k]+)\s*(miles|mile|k)?/);
    var mMiles=/mile|mileage/.test(low), mPrice=/£|price|cost|cheaper|budget/.test(low);
    var mileMax=null,mileMin=null,priceMax=null,priceMin=null;
    if(mUnder){ var vU=num(mUnder[1]); if(mUnder[2]||mMiles||!mPrice)mileMax=vU; else priceMax=vU; }
    if(mOver){ var vO=num(mOver[1]); if(mOver[2]||mMiles||!mPrice)mileMin=vO; else priceMin=vO; }
    var MAKES=['ford','vauxhall','mercedes','mercedes-benz','citroen','peugeot','renault','volkswagen','vw','nissan','toyota','iveco','maxus','fiat','kgm','bmw','isuzu'];
    var mk=null; MAKES.forEach(function(x){if(low.indexOf(x)>-1)mk=x;});
    var col=null; ['white','black','grey','gray','silver','blue','red','green'].forEach(function(c){if(low.indexOf(c)>-1)col=c;});
    if(mileMax!=null||mileMin!=null||priceMax!=null||priceMin!=null||mk||col){
      var res=all.filter(function(v){
        if(mileMax!=null&&!(Number(v.mileage)<=mileMax))return false;
        if(mileMin!=null&&!(Number(v.mileage)>=mileMin))return false;
        if(priceMax!=null&&!(Number(v.price)<=priceMax))return false;
        if(priceMin!=null&&!(Number(v.price)>=priceMin))return false;
        if(mk&&String(v.make||'').toLowerCase().indexOf(mk==='vw'?'volkswagen':mk)<0)return false;
        if(col&&String(v.colour||'').toLowerCase().indexOf(col==='gray'?'grey':col)<0)return false;
        return true;
      });
      var bits=[]; if(col)bits.push(col); if(mk)bits.push(mk); bits.push('vehicle'+(res.length===1?'':'s'));
      if(mileMax!=null)bits.push('under '+mileMax.toLocaleString()+' mi'); if(mileMin!=null)bits.push('over '+mileMin.toLocaleString()+' mi');
      if(priceMax!=null)bits.push('under £'+priceMax.toLocaleString()); if(priceMin!=null)bits.push('over £'+priceMin.toLocaleString());
      return {say:res.length+' '+bits.join(' '),html:listCard('Results',res)};
    }
    if(/how many.*(stock|total|vehicles|vans)|total stock|whole stock/.test(low)){ var inst=all.filter(function(v){return (v.status||'In Stock')==='In Stock';}); return {say:inst.length+' vehicles in stock.',html:listCard('In stock',inst)}; }
    if(veh) return {say:veh.registration+' is at '+stageOf(veh)+'.',html:vCard(veh)};
    return {say:'I can help with vehicles, tasks, staff and stock. Try "how many in valeting", "what\'s overdue", or search a reg.',html:''};
  }

  /* ---- cards ------------------------------------------------------------- */
  function kv(k,v){ return '<div><div style="color:#94a3b8;font-size:10px;font-weight:700;text-transform:uppercase">'+k+'</div><div style="color:#1e293b;font-weight:600;font-size:13px">'+v+'</div></div>'; }
  function vCard(v){
    var stage=stageOf(v),days=daysInStage(v),who=assignee(v);
    var loc=v.location||'—',price=v.price?('£'+Number(v.price).toLocaleString()):'No price';
    var badge={'Intake':'#6366f1','Bodywork':'#f97316','Dent Repair':'#fb923c','Mechanical':'#ef4444','External Work':'#dc2626','Valeting':'#10b981','Prep for Sale':'#8b5cf6','Ready for Sale':'#16a34a','Sold':'#64748b'}[stage]||'#64748b';
    var atS=/stanmore/i.test(loc);
    return '<div style="background:#fff;border:1px solid #e4e7ec;border-radius:12px;padding:14px;margin-top:10px">'+
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">'+
      '<span style="font-family:monospace;font-weight:800;background:#f5c518;color:#000;padding:3px 9px;border-radius:5px;font-size:14px">'+(v.registration||'')+'</span>'+
      '<span style="background:'+badge+'22;color:'+badge+';font-weight:800;font-size:11px;padding:4px 10px;border-radius:20px">'+stage+'</span></div>'+
      '<div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:8px">'+(v.make||'')+' '+(v.model||'')+'</div>'+
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">'+kv('Location',loc+(atS?' ✅':''))+kv('Days in stage',days===null?'—':(days+'d'))+kv('Assigned to',who||'—')+kv('Price',price)+kv('Stock no',v.stockNo||'—')+kv('Status',v.status||'In Stock')+'</div>'+
      '<a href="vehicle-overview.html?reg='+encodeURIComponent((v.registration||'').trim())+'" style="display:inline-block;margin-top:10px;background:'+NAVY+';color:#fff;text-decoration:none;font-size:12px;font-weight:700;padding:7px 12px;border-radius:8px">Open full record →</a>'+
    '</div>';
  }
  function listCard(title,list){
    if(!list.length) return '<div style="margin-top:10px;background:#fff;border:1px solid #e4e7ec;border-radius:12px;padding:14px;color:#64748b;font-size:13px">No vehicles found for <b>'+title+'</b>.</div>';
    var rows=list.slice(0,30).map(function(v){ return '<a href="vehicle-overview.html?reg='+encodeURIComponent((v.registration||'').trim())+'" style="display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px solid #f1f5f9;text-decoration:none">'+
      '<span style="font-family:monospace;font-weight:700;background:#f5c518;color:#000;padding:2px 6px;border-radius:4px;font-size:11px">'+(v.registration||'')+'</span>'+
      '<span style="flex:1;font-size:12px;color:#1e293b">'+(v.make||'')+' '+(v.model||'')+'</span>'+
      '<span style="font-size:11px;color:#64748b">'+(v.location||'—')+'</span></a>'; }).join('');
    return '<div style="margin-top:10px;background:#fff;border:1px solid #e4e7ec;border-radius:12px;padding:14px">'+
      '<div style="font-size:26px;font-weight:800;color:'+NAVY+';line-height:1">'+list.length+'</div>'+
      '<div style="font-size:12px;color:#64748b;font-weight:700;margin-bottom:6px">'+title+'</div>'+rows+(list.length>30?'<div style="font-size:11px;color:#94a3b8;margin-top:6px">…and '+(list.length-30)+' more</div>':'')+'</div>';
  }
  function jobsCard(title,jobs){
    if(!jobs.length) return '<div style="margin-top:6px;color:#64748b;font-size:13px">No open jobs for <b>'+title+'</b>.</div>';
    var rows=jobs.slice(0,30).map(function(j){ return '<div style="display:flex;gap:8px;padding:8px 0;border-bottom:1px solid #f1f5f9"><span style="width:7px;height:7px;border-radius:50%;background:'+(/urgent/i.test(j.priority||'')?'#ef4444':'#f59e0b')+';margin-top:5px;flex:none"></span><div style="flex:1;font-size:12px"><div style="color:#1e293b;font-weight:600">'+(j.reg?('<span style="font-family:monospace;background:#f5c518;color:#000;padding:1px 5px;border-radius:4px;font-size:10px;margin-right:5px">'+j.reg+'</span>'):'')+(j.stageName||j.title||'Task')+'</div><div style="color:#64748b;font-size:10px">'+(j.assignedTo||'—')+'</div></div></div>'; }).join('');
    return '<div style="margin-top:6px"><div style="font-size:22px;font-weight:800;color:'+NAVY+';line-height:1">'+jobs.length+'</div><div style="font-size:11px;color:#64748b;font-weight:700;margin-bottom:6px">'+title+'</div>'+rows+'</div>';
  }
  function staffCard(title,staff){
    if(!staff.length) return '<div style="margin-top:6px;color:#64748b;font-size:13px">No staff for <b>'+title+'</b>.</div>';
    var rows=staff.slice(0,30).map(function(s){ return '<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #f1f5f9;font-size:12px"><span style="width:28px;height:28px;border-radius:50%;background:'+NAVY+';color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;flex:none">'+(s.name||'?').charAt(0)+'</span><div style="flex:1"><div style="color:#1e293b;font-weight:600">'+(s.name||'')+'</div><div style="color:#64748b;font-size:10px">'+(s.role||'')+(s.dept?(' · '+s.dept):'')+'</div></div></div>'; }).join('');
    return '<div style="margin-top:6px"><div style="font-size:22px;font-weight:800;color:'+NAVY+';line-height:1">'+staff.length+'</div><div style="font-size:11px;color:#64748b;font-weight:700;margin-bottom:6px">'+title+'</div>'+rows+'</div>';
  }

  /* ---- predefined questions ---------------------------------------------- */
  var QBANK={
    'Manager':["What's overdue?","How many vehicles are ready for sale?","How many vans do we have in stock?","How many are in Mechanical?","What's reserved?","How many vehicles are at Stanmore?"],
    'Sales':["How many are ready for sale?","White vans under 30,000 miles","Show me vans under £15,000","What's reserved?","How many Ford Transits do we have?","What's sold?"],
    'Workshop':["How many are in Mechanical?","What's overdue?","How many jobs are open?","Who is in the workshop?","What's in External Work?"],
    'Valeting':["How many are in Valeting?","How many jobs has the Valeting team got?"],
    'Intake':["How many are in Intake?","How many vehicles in total?"],
    'Staff & jobs':["Who is on the team?","How many jobs are open?","How many vehicles does David have allocated?","How many jobs has Sia got?"]
  };
  var qDept=null;
  function pickerHTML(){
    if(!qDept){ return '<div style="margin-top:12px"><div style="font-size:12px;font-weight:800;color:'+NAVY+';margin-bottom:7px">Or pick a ready-made question:</div><div style="display:flex;flex-wrap:wrap;gap:6px">'+
      Object.keys(QBANK).map(function(d){ return '<button data-dept="'+d+'" class="ace-dept" style="background:'+NAVY+';color:#fff;border:none;border-radius:18px;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer">'+d+' ›</button>'; }).join('')+'</div></div>'; }
    var qs=QBANK[qDept]||[];
    return '<div style="margin-top:12px"><div style="display:flex;align-items:center;gap:7px;margin-bottom:7px"><button class="ace-dept" data-dept="" style="background:#f1f5f9;border:none;border-radius:8px;width:28px;height:28px;color:#475569;cursor:pointer">‹</button><span style="font-size:12px;font-weight:800;color:'+NAVY+'">'+qDept+'</span></div><div style="display:flex;flex-direction:column;gap:5px">'+
      qs.map(function(q){ return '<button class="ace-q" data-q="'+q.replace(/"/g,'&quot;')+'" style="text-align:left;background:#eef2ff;color:#1e293b;border:1px solid #e0e7ff;border-radius:10px;padding:10px 12px;font-size:12.5px;font-weight:600;cursor:pointer">? '+q+'</button>'; }).join('')+'</div></div>';
  }

  /* ---- speech (in + out) ------------------------------------------------- */
  var recog=null,listening=false,voiceOut=false,audioEl=null,audioUnlocked=false;
  var SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=';
  function unlockAudio(){
    try { if(!audioEl){ audioEl=new Audio(); audioEl.setAttribute('playsinline',''); } audioEl.muted=true; audioEl.src=SILENT; var p=audioEl.play(); if(p&&p.then)p.then(function(){try{audioEl.pause();audioEl.currentTime=0;audioEl.muted=false;}catch(e){}}).catch(function(){}); } catch(e){}
    if(audioUnlocked)return; try{ if('speechSynthesis'in window){var u=new SpeechSynthesisUtterance(' ');u.volume=0;window.speechSynthesis.speak(u);window.speechSynthesis.cancel();} }catch(e){} audioUnlocked=true;
  }
  function speak(text){
    if(!text||!voiceOut)return;
    try{ if('speechSynthesis'in window)window.speechSynthesis.cancel(); }catch(e){}
    try{ if(audioEl)audioEl.pause(); }catch(e){}
    var useEl=false; try{ useEl=localStorage.getItem('ce_use_elevenlabs')==='1'; }catch(e){}
    var t=ttsCfg();
    if(useEl&&t.key&&t.voice){ try{
      fetch('https://api.elevenlabs.io/v1/text-to-speech/'+t.voice+'?optimize_streaming_latency=2',{method:'POST',headers:{'xi-api-key':t.key,'Content-Type':'application/json','Accept':'audio/mpeg'},body:JSON.stringify({text:text,model_id:'eleven_turbo_v2_5',voice_settings:{stability:0.5,similarity_boost:0.75}})})
      .then(function(r){if(!r.ok)throw 0;return r.blob();}).then(function(b){ var url=URL.createObjectURL(b); if(!audioEl){audioEl=new Audio();audioEl.setAttribute('playsinline','');} try{audioEl.pause();audioEl.currentTime=0;}catch(e){} audioEl.src=url; audioEl.muted=false; audioEl.volume=1; var pr=audioEl.play(); if(pr&&pr.catch)pr.catch(function(){browserSpeak(text);}); })
      .catch(function(){browserSpeak(text);}); return;
    }catch(e){} }
    browserSpeak(text);
  }
  function browserSpeak(text){ try{ if(!('speechSynthesis'in window))return; window.speechSynthesis.cancel(); function go(){var u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=1.02;var vs=window.speechSynthesis.getVoices()||[];var gb=vs.find(function(v){return /en-GB/i.test(v.lang);});if(gb)u.voice=gb;window.speechSynthesis.speak(u);} if((window.speechSynthesis.getVoices()||[]).length)go(); else{window.speechSynthesis.onvoiceschanged=function(){window.speechSynthesis.onvoiceschanged=null;go();};setTimeout(go,250);} }catch(e){} }
  function toggleListen(){
    unlockAudio();
    var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){ addMsg('ace','Voice isn\'t supported in this browser — please type.'); return; }
    if(listening){ try{recog.stop();}catch(e){} listening=false; micBtn(false); return; }
    try{ if(recog){recog.onresult=recog.onend=recog.onerror=recog.onstart=null;recog.abort();} }catch(e){}
    recog=new SR(); recog.lang='en-GB'; recog.interimResults=true; recog.continuous=false; recog.maxAlternatives=1;
    var finalText='';
    recog.onstart=function(){ listening=true; micBtn(true); };
    recog.onresult=function(e){ var t=''; for(var i=0;i<e.results.length;i++){t+=e.results[i][0].transcript; if(e.results[i].isFinal)finalText=t;} if(!finalText)finalText=t; var inp=document.getElementById('aceInput'); if(inp)inp.value=t; };
    recog.onerror=function(ev){ listening=false; micBtn(false); if(ev.error==='not-allowed'||ev.error==='service-not-allowed')addMsg('ace','I need microphone access — allow it in the browser, or type your question.'); };
    recog.onend=function(){ listening=false; micBtn(false); var q=(finalText||'').trim(); if(q)ask(q); };
    try{ recog.start(); }catch(e){ listening=false; micBtn(false); }
  }
  function micBtn(on){ var b=document.getElementById('aceMic'); if(b){ b.style.background=on?'#16a34a':RED; b.innerHTML=on?'<i class="fas fa-ear-listen"></i>':'<i class="fas fa-microphone"></i>'; } }

  /* ---- library (saved answers) ------------------------------------------ */
  function libLoad(){ try{ return JSON.parse(localStorage.getItem('ce_ace_library')||'[]'); }catch(e){ return []; } }
  function libSave(arr){ try{ localStorage.setItem('ce_ace_library',JSON.stringify(arr.slice(0,60))); }catch(e){} }
  window.aceSaveToLibrary=function(btn){ var q=btn.getAttribute('data-q'),a=btn.getAttribute('data-a'); var arr=libLoad(); arr.unshift({q:q,a:a,at:Date.now()}); libSave(arr); btn.outerHTML='<span style="font-size:11px;color:'+TEAL+';font-weight:700">✓ Saved to library</span>'; };
  window.aceOpenLibrary=function(){ var arr=libLoad(); var body=arr.length?arr.map(function(it){ return '<div style="border:1px solid #e4e7ec;border-radius:10px;padding:10px;margin-bottom:8px"><div style="font-size:12px;font-weight:700;color:'+NAVY+'">'+it.q+'</div><div style="font-size:12px;color:#475569;margin-top:3px">'+it.a+'</div></div>'; }).join(''):'<div style="color:#64748b;font-size:13px">Nothing saved yet. When you ask a question, choose <b>Save to library</b> to keep it here.</div>'; addMsg('ace','<div style="font-weight:800;color:'+NAVY+';margin-bottom:8px">📚 Saved library</div>'+body); };

  /* ---- chat state + render ---------------------------------------------- */
  var msgs=[],busy=false;
  function addMsg(role,html){ msgs.push({role:role,html:html}); var box=document.getElementById('aceChat'); if(box){ box.insertAdjacentHTML('beforeend',bubble(role,html)); box.scrollTop=box.scrollHeight; } }
  function bubble(role,html){ return role==='me'
    ? '<div style="display:flex;justify-content:flex-end;margin:8px 0"><div style="background:'+NAVY+';color:#fff;border-radius:14px 14px 4px 14px;padding:9px 12px;font-size:13px;max-width:85%">'+html+'</div></div>'
    : '<div style="display:flex;gap:8px;margin:8px 0"><img src="'+ICON+'" style="width:26px;height:26px;border-radius:50%;flex:none" alt="ACE"><div style="background:#fff;border:1px solid #e4e7ec;border-radius:14px 14px 14px 4px;padding:10px 12px;font-size:13px;max-width:88%">'+html+'</div></div>'; }
  function welcome(){ qDept=null; var box=document.getElementById('aceChat'); if(!box)return;
    box.innerHTML='<div style="background:#fff;border:1px solid #eef1f5;border-radius:14px;padding:14px;font-size:13px;color:#334155">Hi, I\'m ACE 👋 Search a reg or ask about the yard — vehicles, stock, jobs or staff.<div id="acePick">'+pickerHTML()+'</div></div>'; }
  function ask(q){
    if(!q||!q.trim()||busy)return; unlockAudio();
    var inp=document.getElementById('aceInput'); if(inp)inp.value='';
    addMsg('me',q.replace(/</g,'&lt;')); busy=true;
    var box=document.getElementById('aceChat'); var tid='acet'+Date.now();
    if(box){ box.insertAdjacentHTML('beforeend','<div id="'+tid+'" style="display:flex;gap:8px;margin:8px 0"><img src="'+ICON+'" style="width:26px;height:26px;border-radius:50%" alt="ACE"><div style="background:#fff;border:1px solid #e4e7ec;border-radius:14px;padding:12px 14px;display:flex;gap:4px"><span class="aced"></span><span class="aced" style="animation-delay:.2s"></span><span class="aced" style="animation-delay:.4s"></span></div></div>'); box.scrollTop=box.scrollHeight; }
    var started=Date.now();
    setTimeout(function(){
      busy=false; var t=document.getElementById(tid); if(t)t.remove();
      var r=answer(q);
      var saveBtn='<div style="margin-top:8px"><button class="ace-save" data-q="'+String(q).replace(/"/g,'&quot;')+'" data-a="'+String(r.say).replace(/"/g,'&quot;')+'" style="background:#f1f5f9;border:1px solid #e2e8f0;border-radius:8px;padding:6px 10px;font-size:11px;font-weight:700;color:#475569;cursor:pointer">💾 Save to library</button></div>';
      addMsg('ace','<div style="font-weight:600;color:'+NAVY+';margin-bottom:'+(r.html?'8px':'0')+'">'+r.say+'</div>'+(r.html||'')+saveBtn);
      speak(r.say);
    }, Math.max(500,900-(Date.now()-started)));
  }
  window.aceAsk=ask;

  /* ---- mount ------------------------------------------------------------- */
  function mount(){
    if(!amFull()) return;                       // full-access only
    if(document.getElementById('aceLauncher')) return;
    var css=document.createElement('style');
    css.textContent='@keyframes aceblink{0%,80%,100%{opacity:.25}40%{opacity:1}}.aced{width:6px;height:6px;border-radius:50%;background:'+NAVY+';animation:aceblink 1.2s infinite}'+
      '#acePanel{position:fixed;right:22px;bottom:92px;width:370px;max-width:calc(100vw - 30px);height:560px;max-height:calc(100vh - 130px);background:#f8fafc;border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.28);z-index:99998;display:none;flex-direction:column;overflow:hidden}'+
      '#acePanel.open{display:flex}#aceLauncher{position:fixed;right:22px;bottom:22px;z-index:99999}';
    document.head.appendChild(css);

    var launcher=document.createElement('div'); launcher.id='aceLauncher';
    launcher.innerHTML='<button id="aceFab" title="Ask ACE" style="width:62px;height:62px;border-radius:50%;background:linear-gradient(145deg,#0b1b3a,#1e3a73);border:3px solid #fff;box-shadow:0 10px 26px rgba(0,0,0,.3);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0"><img src="'+ICON+'" style="width:44px;height:44px;border-radius:50%" alt="ACE"></button>';
    document.body.appendChild(launcher);

    var panel=document.createElement('div'); panel.id='acePanel';
    panel.innerHTML=''+
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:14px;background:'+NAVY+';color:#fff">'+
        '<div style="display:flex;align-items:center;gap:9px"><img src="'+ICON+'" style="width:34px;height:34px;border-radius:9px" alt="ACE"><div><div style="font-weight:800;font-size:15px">Ask ACE</div><div style="font-size:10px;opacity:.75">Auto Capital Expert</div></div></div>'+
        '<div style="display:flex;gap:5px">'+
          '<button id="aceVoiceBtn" title="Voice reply" style="background:rgba(255,255,255,.12);border:none;width:34px;height:34px;border-radius:9px;color:#fff;cursor:pointer"><i class="fas fa-volume-xmark"></i></button>'+
          '<button onclick="aceOpenLibrary()" title="Saved library" style="background:rgba(255,255,255,.12);border:none;width:34px;height:34px;border-radius:9px;color:#fff;cursor:pointer"><i class="fas fa-book"></i></button>'+
          '<button id="aceClose" style="background:rgba(255,255,255,.12);border:none;width:34px;height:34px;border-radius:9px;color:#fff;cursor:pointer;font-size:18px;line-height:1">&times;</button>'+
        '</div>'+
      '</div>'+
      '<div id="aceChat" style="flex:1;overflow-y:auto;padding:14px"></div>'+
      '<div style="padding:10px 12px;border-top:1px solid #eef1f5;display:flex;gap:7px;align-items:center;background:#fff">'+
        '<button id="aceMic" style="width:42px;height:42px;border-radius:50%;background:'+RED+';color:#fff;border:none;font-size:15px;cursor:pointer;flex:none"><i class="fas fa-microphone"></i></button>'+
        '<input id="aceInput" placeholder="Search a reg or ask…" style="flex:1;padding:11px 13px;border:1px solid #d0d5dd;border-radius:22px;font-size:13px">'+
        '<button id="aceSend" style="width:42px;height:42px;border-radius:50%;background:'+NAVY+';color:#fff;border:none;cursor:pointer;flex:none"><i class="fas fa-arrow-up"></i></button>'+
      '</div>';
    document.body.appendChild(panel);

    function openPanel(){ panel.classList.add('open'); if(!msgs.length)welcome(); setTimeout(function(){var i=document.getElementById('aceInput');if(i)i.focus();},100); }
    function closePanel(){ panel.classList.remove('open'); try{if(recog&&listening)recog.stop();}catch(e){} try{if('speechSynthesis'in window)window.speechSynthesis.cancel();}catch(e){} }
    document.getElementById('aceFab').addEventListener('click',function(){ panel.classList.contains('open')?closePanel():openPanel(); });
    document.getElementById('aceClose').addEventListener('click',closePanel);
    document.getElementById('aceMic').addEventListener('click',toggleListen);
    document.getElementById('aceSend').addEventListener('click',function(){ ask(document.getElementById('aceInput').value); });
    document.getElementById('aceInput').addEventListener('keydown',function(e){ if(e.key==='Enter')ask(this.value); });
    document.getElementById('aceVoiceBtn').addEventListener('click',function(){ voiceOut=!voiceOut; unlockAudio(); this.style.background=voiceOut?'rgba(255,255,255,.3)':'rgba(255,255,255,.12)'; this.innerHTML=voiceOut?'<i class="fas fa-volume-high"></i>':'<i class="fas fa-volume-xmark"></i>'; });
    // delegated clicks for dept chips, questions and save buttons
    panel.addEventListener('click',function(e){
      var d=e.target.closest('.ace-dept'); if(d){ qDept=d.getAttribute('data-dept')||null; var w=document.getElementById('acePick'); if(w)w.innerHTML=pickerHTML(); return; }
      var qb=e.target.closest('.ace-q'); if(qb){ ask(qb.getAttribute('data-q')); return; }
      var sb=e.target.closest('.ace-save'); if(sb){ aceSaveToLibrary(sb); return; }
    });
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ setTimeout(mount,400); });
  else setTimeout(mount,400);
})();
