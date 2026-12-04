/* ───────────────────────────────────────────────────────────────────────────
   CapEYE — DVLA Vehicle Enquiry proxy (Cloudflare Worker)
   ---------------------------------------------------------------------------
   WHY THIS EXISTS
   DVLA's free "Vehicle Enquiry Service" (VES) API cannot be called directly
   from a browser: it has no CORS support and the API key must stay secret on a
   server. This tiny Worker sits in the middle — the CapEYE app POSTs a reg to
   the Worker, the Worker calls DVLA with the key, and returns the result with
   CORS headers so the app can read it.

   WHAT DVLA RETURNS (free VES): make, colour, fuelType, yearOfManufacture,
   engineCapacity, co2Emissions, taxStatus, taxDueDate, motStatus,
   motExpiryDate, wheelplan, typeApproval, markedForExport, monthOfFirstReg.
   It does NOT return model, mileage or VIN.

   ───────────────────────────────────────────────────────────────────────────
   HOW TO DEPLOY (about 5 minutes, free)
   1. Go to https://dash.cloudflare.com  →  Workers & Pages  →  Create  →
      Create Worker. Give it a name, e.g. "capeye-dvla". Deploy the default.
   2. Click "Edit code", delete the sample, paste THIS whole file, and Deploy.
   3. Settings → Variables and Secrets → add a SECRET named  DVLA_API_KEY
      with the value of your DVLA key, then Deploy again.
         Your key (from DVLA):  9bALFh3BlQTGnRLqhdmTWU9TdHkfvZ69MZ223AdM
   4. Copy the Worker's URL (looks like
         https://capeye-dvla.<your-subdomain>.workers.dev )
      and paste it into CE_DVLA_PROXY in BOTH:
         • staff-app.html   (var CE_DVLA_PROXY = ...)
         • price-check.html (var CE_DVLA_PROXY = ...)
   5. (Recommended) Lock it down — see ALLOWED_ORIGINS below — so only
      capeye.co.uk can use your Worker.

   Test it from a terminal:
     curl -X POST https://capeye-dvla.<subdomain>.workers.dev \
       -H "Content-Type: application/json" \
       -d '{"registrationNumber":"GJ75RRV"}'
   ─────────────────────────────────────────────────────────────────────────── */

const DVLA_URL = 'https://driver-vehicle-licensing.api.gov.uk/vehicle-enquiry/v1/vehicles';

// Only let your own sites call this Worker. Add/remove origins as needed.
// Set to ['*'] to allow any origin (fine for testing, looser for production).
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

    // Pre-flight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }
    if (request.method !== 'POST') {
      return json({ message: 'POST a {"registrationNumber":"AB12CDE"} body.' }, 405, cors);
    }

    let reg = '';
    try {
      const body = await request.json();
      reg = String(body.registrationNumber || body.reg || '').toUpperCase().replace(/\s+/g, '');
    } catch (e) {
      return json({ message: 'Invalid JSON body.' }, 400, cors);
    }
    if (!reg) return json({ message: 'No registrationNumber supplied.' }, 400, cors);

    const key = env.DVLA_API_KEY;
    if (!key) return json({ message: 'Worker missing DVLA_API_KEY secret.' }, 500, cors);

    try {
      const r = await fetch(DVLA_URL, {
        method: 'POST',
        headers: { 'x-api-key': key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationNumber: reg })
      });
      const data = await r.json();
      // Pass DVLA's status through (404 = not found, 400 = bad reg, etc.)
      return json(data, r.status, cors);
    } catch (e) {
      return json({ message: 'DVLA request failed.' }, 502, cors);
    }
  }
};

function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json' }, cors)
  });
}
