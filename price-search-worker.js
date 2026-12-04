/* ───────────────────────────────────────────────────────────────────────────
   CapEYE — Market Price search proxy (Cloudflare Worker)
   ---------------------------------------------------------------------------
   WHAT IT DOES
   The CapEYE app / Price Check sends a vehicle's details (make, model, year,
   fuel, mileage, postcode) to this Worker. The Worker asks Google Gemini — with
   Google Search grounding turned ON — to find current ADVERTISED prices for
   that vehicle for sale in the UK, near the postcode, and return them as JSON.
   The Worker passes that list back to the app, which shows a grid of prices
   plus the cheapest / average / how our price compares.

   IMPORTANT — these are INDICATIVE market prices Gemini finds with a live web
   search, not a guaranteed-complete scrape of every listing on every site.
   Treat them as a market read, not a live feed. Prices and links can be
   approximate or go stale.

   ───────────────────────────────────────────────────────────────────────────
   DEPLOY (same as the DVLA worker, ~5 min, free tier)
   1. dash.cloudflare.com → Workers & Pages → Create → Workers → Start with
      Hello World. Name it "capeye-price". Deploy.
   2. Edit code → paste THIS whole file → Deploy.
   3. Settings → Variables and Secrets → add a SECRET named GEMINI_API_KEY
      with your Gemini key (the one already baked into the app:
      AQ.Ab8RN6JKxj4jqDCD0sOgs4k52y5Mez4sobLyGNChZognlDqHyQ). Deploy again.
      NOTE: the key must have the Generative Language API enabled AND allow the
      google_search grounding tool. Grounded search has a small per-query cost.
   4. Copy the Worker URL (https://capeye-price.<subdomain>.workers.dev) and
      paste it into CE_PRICE_PROXY in BOTH staff-app.html and price-check.html.
   5. (Recommended) keep ALLOWED_ORIGINS locked to capeye.co.uk.

   Test:
     curl -X POST https://capeye-price.<subdomain>.workers.dev \
       -H "Content-Type: application/json" \
       -d '{"make":"Ford","model":"Transit","year":2021,"fuel":"Diesel","mileage":45000,"postcode":"HA7 1LE"}'
   ─────────────────────────────────────────────────────────────────────────── */

// Candidate models, tried in order. If none work, the Worker asks Google which
// models the key actually supports and picks a Flash one automatically.
const MODELS = [
  'gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-pro-latest'
];

// Ask Google which models this key can use for generateContent, newest Flash first.
async function discoverModels(key) {
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
      headers: { 'x-goog-api-key': key }
    });
    const j = await r.json();
    const all = (j.models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map(m => (m.name || '').replace(/^models\//, ''))
      .filter(Boolean);
    // Prefer flash models, newest version numbers first.
    const flash = all.filter(n => /flash/i.test(n)).sort().reverse();
    const pro = all.filter(n => /pro/i.test(n) && !/vision/i.test(n)).sort().reverse();
    return flash.concat(pro).slice(0, 4);
  } catch (e) { return []; }
}

const ALLOWED_ORIGINS = [
  'https://www.capeye.co.uk',
  'https://capeye.co.uk'
];

function corsHeaders(origin) {
  const allow = (ALLOWED_ORIGINS.includes('*') || ALLOWED_ORIGINS.includes(origin))
    ? (origin || '*') : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400'
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const cors = corsHeaders(origin);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return json({ message: 'POST vehicle details.' }, 405, cors);

    let v = {};
    try { v = await request.json(); } catch (e) { return json({ message: 'Invalid JSON.' }, 400, cors); }

    const key = env.GEMINI_API_KEY;
    if (!key) return json({ message: 'Worker missing GEMINI_API_KEY secret.' }, 500, cors);

    const desc = [v.year, v.make, v.model, v.variant, v.fuel].filter(Boolean).join(' ');
    if (!desc.trim()) return json({ message: 'No vehicle details supplied.' }, 400, cors);
    const miles = v.mileage ? `, around ${Number(v.mileage).toLocaleString()} miles` : '';
    const pc = v.postcode || 'HA7 1LE';

    const prompt =
      `Search the web right now for USED ${desc}${miles} FOR SALE in the UK, near postcode ${pc}. ` +
      `Find real current ADVERTISED retail prices from sites such as Auto Trader, Motors.co.uk, CarGurus, eBay Motors and dealer websites. ` +
      `Return ONLY a JSON object, no prose, in exactly this shape: ` +
      `{"listings":[{"price":<number GBP, no symbols>,"source":"<site or dealer>","title":"<short advert title>","url":"<listing url or empty>","location":"<town if known>","mileage":<number or null>}],"note":"<one short caveat>"}. ` +
      `Give 4 to 10 of the closest matches by spec and mileage. Prices are GBP whole pounds. If you cannot find real listings, return {"listings":[],"note":"no live listings found"}.`;

    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 1200 }
    };

    // Try one model: returns the parsed result, or null (and records lastErr).
    const state = { lastErr: 'lookup failed' };
    async function tryModel(model) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
        const r = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify(body)
        });
        const j = await r.json();
        if (j && j.error) {
          state.lastErr = j.error.message || 'api error';
          if (/not found|not supported|404/i.test(state.lastErr)) return null;   // try next model
          // If grounding tool isn't allowed, retry once WITHOUT it.
          if (/tool|google_search|grounding/i.test(state.lastErr)) {
            const r2 = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
              body: JSON.stringify({ contents: body.contents, generationConfig: body.generationConfig })
            });
            return parseOut(await r2.json());
          }
          return null;
        }
        return parseOut(j);
      } catch (e) { state.lastErr = 'request failed'; return null; }
    }

    // 1) try the known-good list; 2) if none worked, ask Google what this key
    // supports and try those — so a model rename never breaks it.
    for (const model of MODELS) {
      const out = await tryModel(model);
      if (out) return json(out, 200, cors);
    }
    const discovered = await discoverModels(key);
    for (const model of discovered) {
      if (MODELS.includes(model)) continue;
      const out = await tryModel(model);
      if (out) return json(out, 200, cors);
    }
    return json({ listings: [], note: state.lastErr }, 200, cors);
  }
};

function parseOut(j) {
  try {
    const txt = j.candidates[0].content.parts.map(p => p.text || '').join('');
    const m = txt.match(/\{[\s\S]*\}/);
    if (!m) return null;
    const obj = JSON.parse(m[0]);
    if (!obj || !Array.isArray(obj.listings)) return null;
    // Keep only sane numeric prices.
    obj.listings = obj.listings
      .filter(l => l && Number(l.price) > 200 && Number(l.price) < 500000)
      .map(l => ({
        price: Math.round(Number(l.price)),
        source: String(l.source || '').slice(0, 60),
        title: String(l.title || '').slice(0, 120),
        url: /^https?:\/\//.test(l.url || '') ? l.url : '',
        location: String(l.location || '').slice(0, 60),
        mileage: (l.mileage != null && Number(l.mileage) > 0) ? Math.round(Number(l.mileage)) : null
      }))
      .sort((a, b) => a.price - b.price);
    return obj;
  } catch (e) { return null; }
}

function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json' }, cors)
  });
}
