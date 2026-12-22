/* ===========================================================================
   CapEye Auto Capital — Daily Management Report emailer (Cloud Function)
   ---------------------------------------------------------------------------
   Runs every morning, reads the live Firestore data, builds the "Daily
   Business Overview" and emails it to management. Sender shows as
   "Daily Business Overview - Auto Capital".

   This mirrors the Brandon Hall HOD daily-email pattern: a scheduled
   (pub/sub) Cloud Function + nodemailer over SMTP. Plug in the SAME SMTP
   credentials you use for Brandon Hall (see README in this folder).
   =========================================================================== */
const functions = require('firebase-functions');
const admin = require('firebase-admin');
const nodemailer = require('nodemailer');

admin.initializeApp();
const db = admin.firestore();

/* ── CONFIG ───────────────────────────────────────────────────────────────
   Set these once with the Firebase CLI (never hard-code secrets):

     firebase functions:config:set \
       smtp.host="smtp.yourprovider.com" smtp.port="587" \
       smtp.user="YOUR_SMTP_USERNAME" smtp.pass="YOUR_SMTP_PASSWORD" \
       smtp.from="Daily Business Overview - Auto Capital <reports@autocapital.co.uk>" \
       report.to="ajaykawa71@gmail.com"

   (Or reuse the exact values from your Brandon Hall emailer.)
--------------------------------------------------------------------------- */
function cfg(){
  var c = (functions.config() || {});
  var smtp = c.smtp || {};
  var report = c.report || {};
  return {
    host: smtp.host || process.env.SMTP_HOST,
    port: parseInt(smtp.port || process.env.SMTP_PORT || '587', 10),
    user: smtp.user || process.env.SMTP_USER,
    pass: smtp.pass || process.env.SMTP_PASS,
    from: smtp.from || process.env.SMTP_FROM || 'Daily Business Overview - Auto Capital <reports@autocapital.co.uk>',
    to:   report.to || process.env.REPORT_TO || 'ajaykawa71@gmail.com',
    appUrl: report.appurl || process.env.APP_URL || 'https://www.capeye.co.uk'
  };
}

/* ── workflow stage model (mirror of ac-data.js) ── */
const STAGES = [
  {id:1,name:'Intake',color:'#6366f1'},{id:2,name:'Bodywork',color:'#f97316'},
  {id:3,name:'Dent Repair',color:'#fb923c'},{id:4,name:'Mechanical',color:'#ef4444'},
  {id:5,name:'External Work',color:'#dc2626'},{id:6,name:'Valeting',color:'#10b981'},
  {id:7,name:'Prep for Sale',color:'#8b5cf6'},{id:8,name:'Sold',color:'#64748b'}
];
function stageColor(nm){ var s=STAGES.find(function(x){return x.name===nm;}); return s?s.color:'#64748b'; }
function esc(s){ return String(s==null?'':s).replace(/[<>&]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;'}[c];}); }

/* ── read all the data we need ── */
async function loadData(){
  const [vSnap, wSnap, jSnap] = await Promise.all([
    db.collection('vehicles').get(),
    db.collection('workflows').get(),
    db.collection('staff_jobs').get()
  ]);
  const vehicles = []; vSnap.forEach(d=>vehicles.push(d.data()));
  const workflows = {}; wSnap.forEach(d=>workflows[d.id]=d.data());
  const jobs = []; jSnap.forEach(d=>jobs.push(d.data()));
  return { vehicles, workflows, jobs };
}

function stageOf(v, wf){
  var w = wf[String(v.stockNo)] || {};
  if (w[8] && w[8].completed) return 'Sold';
  if (w[7] && w[7].completed) return 'Ready for Sale';
  if (w.currentStage) return w.currentStage;
  var done = Object.keys(w).map(Number).filter(n=>w[n]&&w[n].completed);
  if (done.length){ var mx=Math.max.apply(null,done); var nx=STAGES.find(s=>s.id===mx+1); return nx?nx.name:'Ready for Sale'; }
  return v.workflowStage || 'Intake';
}
function hoursInStage(v, wf){
  var w = wf[String(v.stockNo)] || {};
  var t = w.currentStageAt || (w[1]&&w[1].inspectedAt) || null;
  if (t){ var d=new Date(t); if(!isNaN(d)) return (Date.now()-d.getTime())/3600000; }
  return null;
}

/* ── compute the summary ── */
function summarise(data){
  const { vehicles, workflows, jobs } = data;
  const t0 = new Date(); t0.setHours(0,0,0,0); const todayMs = t0.getTime();

  const inStock = vehicles.filter(v=>{ var s=stageOf(v,workflows); return s!=='Sold' && !/archived/i.test(v.status||''); });

  let arrivedToday=0, soldToday=0, stageMovesToday=0;
  vehicles.forEach(v=>{ var w=workflows[String(v.stockNo)]||{};
    if (w[1] && (w[1].inspectedAt||w[1].at) && (w[1].inspectedAt||w[1].at)>=todayMs) arrivedToday++;
    if (w[8] && w[8].completedAt && w[8].completedAt>=todayMs) soldToday++;
    Object.keys(w).forEach(k=>{ var st=w[k]; if(st&&st.completedAt&&st.completedAt>=todayMs) stageMovesToday++; });
  });

  const assignedToday = jobs.filter(j=>j.assignedAt&&j.assignedAt>=todayMs).length;
  const completedToday = jobs.filter(j=>j.completedAt&&j.completedAt>=todayMs).length;
  const openJobs = jobs.filter(j=>!j.completedAt && j.status!=='done' && j.status!=='Done');

  const people = {};
  jobs.forEach(j=>{ var who=j.assignedTo||'Unassigned'; if(!people[who])people[who]={open:0,doneToday:0};
    if (j.completedAt){ if(j.completedAt>=todayMs)people[who].doneToday++; }
    else if (j.status!=='done'&&j.status!=='Done') people[who].open++; });
  const peopleRows = Object.keys(people).map(n=>({name:n,open:people[n].open,doneToday:people[n].doneToday}))
    .filter(p=>p.name!=='Management'&&p.name!=='Unassigned')
    .sort((a,b)=>(b.open+b.doneToday)-(a.open+a.doneToday));

  const byStage = {}; STAGES.forEach(s=>byStage[s.name]=0);
  inStock.forEach(v=>{ var s=stageOf(v,workflows); if(byStage[s]==null)byStage[s]=0; byStage[s]++; });

  const stuck = inStock.map(v=>({v,h:hoursInStage(v,workflows),s:stageOf(v,workflows)}))
    .filter(x=>x.h!=null && x.h>=48 && x.s!=='Ready for Sale' && x.s!=='Sold')
    .sort((a,b)=>b.h-a.h);

  const readyCount = inStock.filter(v=>stageOf(v,workflows)==='Ready for Sale').length;
  const reservedCount = vehicles.filter(v=>/reserved/i.test(v.status||'')).length;

  return { inStock:inStock.length, arrivedToday, soldToday, stageMovesToday,
    assignedToday, completedToday, openJobs:openJobs.length, peopleRows,
    byStage, stuck, readyCount, reservedCount };
}

/* ── render the branded HTML email ── */
function renderEmail(S, appUrl){
  const date = new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const maxStage = Math.max(1, ...STAGES.map(s=>S.byStage[s.name]||0));
  function kpi(n,l){ return `<td style="padding:6px"><div style="background:#fff;border:1px solid #e4e7ec;border-radius:12px;padding:14px;text-align:center"><div style="font-size:28px;font-weight:800;color:#001a4d;line-height:1">${n}</div><div style="font-size:10px;color:#64748b;font-weight:700;text-transform:uppercase;margin-top:5px">${l}</div></div></td>`; }
  const kpiRow = `<table width="100%" cellpadding="0" cellspacing="0"><tr>${kpi(S.inStock,'In stock')}${kpi(S.arrivedToday,'Arrived')}${kpi(S.stageMovesToday,'Stage moves')}</tr><tr>${kpi(S.soldToday,'Sold today')}${kpi(S.readyCount,'Ready')}${kpi(S.stuck.length,'Stuck 48h+')}</tr></table>`;

  const staffRows = S.peopleRows.length
    ? S.peopleRows.slice(0,12).map(p=>`<tr><td style="padding:7px 8px;border-bottom:1px solid #f1f5f9;font-weight:600">${esc(p.name)}</td><td style="padding:7px 8px;border-bottom:1px solid #f1f5f9;text-align:center"><span style="background:#dcfce7;color:#166534;font-size:11px;font-weight:700;padding:2px 9px;border-radius:12px">${p.doneToday}</span></td><td style="padding:7px 8px;border-bottom:1px solid #f1f5f9;text-align:center"><span style="background:${p.open>3?'#fee2e2;color:#991b1b':'#eef2ff;color:#3730a3'};font-size:11px;font-weight:700;padding:2px 9px;border-radius:12px">${p.open}</span></td></tr>`).join('')
    : `<tr><td colspan="3" style="padding:10px;color:#64748b;font-style:italic">No job activity recorded yet.</td></tr>`;

  const stageBars = STAGES.filter(s=>s.name!=='Sold').map(s=>{ var n=S.byStage[s.name]||0; var pct=Math.round((n/maxStage)*100);
    return `<tr><td style="padding:4px 8px;font-size:12px;font-weight:600;width:120px">${esc(s.name)}</td><td style="padding:4px 8px"><div style="background:#eef1f6;border-radius:6px;height:18px"><div style="width:${pct}%;height:18px;background:${s.color};border-radius:6px"></div></div></td><td style="padding:4px 8px;text-align:right;font-weight:700;width:34px">${n}</td></tr>`; }).join('');

  const stuckRows = S.stuck.length
    ? S.stuck.slice(0,20).map(x=>{ var days=Math.floor(x.h/24), hrs=Math.round(x.h%24);
        return `<tr><td style="padding:7px 8px;border-bottom:1px solid #fde8d5"><span style="font-family:'Courier New',monospace;font-weight:700;background:#f5c518;color:#000;padding:2px 7px;border-radius:4px;font-size:12px">${esc(x.v.registration)}</span></td><td style="padding:7px 8px;border-bottom:1px solid #fde8d5">${esc(x.v.make||'')} ${esc(x.v.model||'')}</td><td style="padding:7px 8px;border-bottom:1px solid #fde8d5"><span style="background:${stageColor(x.s)}1a;color:${stageColor(x.s)};font-size:11px;font-weight:700;padding:2px 9px;border-radius:12px">${esc(x.s)}</span></td><td style="padding:7px 8px;border-bottom:1px solid #fde8d5;text-align:right;font-weight:700;color:#9a3412">${days?days+'d ':''}${hrs}h</td></tr>`; }).join('')
    : `<tr><td colspan="4" style="padding:10px;color:#166534;font-style:italic">👍 Nothing stuck — every vehicle has moved within 48 hours.</td></tr>`;

  return `<!doctype html><html><body style="margin:0;background:#eef1f6;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
  <div style="max-width:640px;margin:0 auto;padding:0 12px 40px">
    <div style="background:#001a4d;color:#fff;padding:22px 20px;border-radius:0 0 18px 18px;margin-bottom:14px">
      <table width="100%"><tr>
        <td><div style="font-size:20px;font-weight:800">Daily Business Overview</div><div style="font-size:11px;opacity:.75;text-transform:uppercase;letter-spacing:.5px">Auto Capital · Management Report</div></td>
        <td style="text-align:right;font-size:12px;font-weight:700">${date}</td>
      </tr></table>
    </div>
    ${kpiRow}
    <div style="background:#fff;border:1px solid #e4e7ec;border-radius:16px;padding:16px;margin-top:14px">
      <div style="font-size:15px;font-weight:800;color:#001a4d;margin-bottom:10px">🔁 Movement &amp; productivity today</div>
      <table width="100%"><tr>
        ${['Jobs assigned',S.assignedToday,'Jobs completed',S.completedToday].reduce((h,_,i,a)=> i%2? h : h+`<td style="padding:5px"><div style="background:#eef1f6;border-radius:10px;padding:10px;text-align:center"><div style="font-size:22px;font-weight:800;color:#001a4d">${a[i+1]}</div><div style="font-size:10px;color:#64748b;font-weight:700">${a[i]}</div></div></td>`,'')}
        <td style="padding:5px"><div style="background:#eef1f6;border-radius:10px;padding:10px;text-align:center"><div style="font-size:22px;font-weight:800;color:#001a4d">${S.openJobs}</div><div style="font-size:10px;color:#64748b;font-weight:700">Open jobs</div></div></td>
        <td style="padding:5px"><div style="background:#eef1f6;border-radius:10px;padding:10px;text-align:center"><div style="font-size:22px;font-weight:800;color:#001a4d">${S.reservedCount}</div><div style="font-size:10px;color:#64748b;font-weight:700">Reserved</div></div></td>
      </tr></table>
    </div>
    <div style="background:#fff;border:1px solid #e4e7ec;border-radius:16px;padding:16px;margin-top:14px">
      <div style="font-size:15px;font-weight:800;color:#001a4d;margin-bottom:10px">👥 Staff productivity</div>
      <table width="100%" cellspacing="0"><tr><th style="text-align:left;font-size:10px;color:#64748b;padding:6px 8px;border-bottom:2px solid #e4e7ec">Team member</th><th style="font-size:10px;color:#64748b;padding:6px 8px;border-bottom:2px solid #e4e7ec">Done today</th><th style="font-size:10px;color:#64748b;padding:6px 8px;border-bottom:2px solid #e4e7ec">Open</th></tr>${staffRows}</table>
    </div>
    <div style="background:#fff;border:1px solid #e4e7ec;border-radius:16px;padding:16px;margin-top:14px">
      <div style="font-size:15px;font-weight:800;color:#001a4d;margin-bottom:10px">📊 Stock position by stage</div>
      <table width="100%" cellspacing="0">${stageBars}</table>
    </div>
    <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:16px;padding:16px;margin-top:14px">
      <div style="font-size:15px;font-weight:800;color:#9a3412;margin-bottom:10px">⏳ Vehicles stuck 48 hours+ in a stage</div>
      <table width="100%" cellspacing="0">${S.stuck.length?`<tr><th style="text-align:left;font-size:10px;color:#9a3412;padding:6px 8px">Reg</th><th style="text-align:left;font-size:10px;color:#9a3412;padding:6px 8px">Vehicle</th><th style="text-align:left;font-size:10px;color:#9a3412;padding:6px 8px">Stage</th><th style="text-align:right;font-size:10px;color:#9a3412;padding:6px 8px">In stage</th></tr>`:''}${stuckRows}</table>
    </div>
    <div style="text-align:center;margin-top:18px">
      <a href="${appUrl}/index.html" style="display:inline-block;background:#001a4d;color:#fff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:10px">Open the live Dashboard →</a>
      <div style="margin-top:8px"><a href="${appUrl}/management-report.html" style="color:#0d9488;font-size:12px;font-weight:700;text-decoration:none">View the interactive report</a></div>
    </div>
    <div style="text-align:center;color:#94a3b8;font-size:11px;margin-top:20px;line-height:1.6">Daily Business Overview — Auto Capital · generated automatically by CapEye<br>${date}</div>
  </div></body></html>`;
}

async function buildAndSend(){
  const c = cfg();
  const data = await loadData();
  const S = summarise(data);
  const html = renderEmail(S, c.appUrl);

  const transporter = nodemailer.createTransport({
    host: c.host, port: c.port, secure: c.port===465,
    auth: (c.user && c.pass) ? { user:c.user, pass:c.pass } : undefined
  });
  const subject = `Daily Business Overview — Auto Capital · ${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short'})}`;
  await transporter.sendMail({ from:c.from, to:c.to, subject, html });
  return { to:c.to, stock:S.inStock, stuck:S.stuck.length };
}

/* ── Scheduled: every day at 07:30 London time ── */
exports.dailyManagementReport = functions
  .region('europe-west2')
  .pubsub.schedule('30 7 * * *')
  .timeZone('Europe/London')
  .onRun(async () => {
    try { const r = await buildAndSend(); console.log('[CapEye] Daily report sent', r); }
    catch (e) { console.error('[CapEye] Daily report failed', e); }
    return null;
  });

/* ── Manual trigger for testing (HTTP): open the function URL to send now ── */
exports.sendReportNow = functions
  .region('europe-west2')
  .https.onRequest(async (req, res) => {
    try { const r = await buildAndSend(); res.status(200).send('Report sent: '+JSON.stringify(r)); }
    catch (e) { console.error(e); res.status(500).send('Failed: '+e.message); }
  });
