/* eslint-disable @typescript-eslint/no-require-imports */
const http = require('http');
const fs = require('fs');

const info = JSON.parse(fs.readFileSync('.impeccable/live/server.json', 'utf-8'));
const base = 'http://127.0.0.1:' + info.port;
const token = info.token;

function pollEvent() {
  return new Promise((resolve) => {
    http.get(base + '/poll?token=' + token + '&timeout=10000', (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve(JSON.parse(d)));
    });
  });
}

function reply(id, type, data) {
  return new Promise((resolve) => {
    const body = JSON.stringify({ token, id, type, data });
    const req = http.request(base + '/poll', { method: 'POST', headers: { 'Content-Type': 'application/json' } }, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve(JSON.parse(d)));
    });
    req.write(body);
    req.end();
  });
}

async function main() {
  console.log('[1] polling...');
  const event = await pollEvent();
  console.log('[2] event:', event.type, event.id);

  if (event.type !== 'generate') {
    console.log('No generate event, exiting');
    process.exit(0);
  }

  // Fake variants for testing the pipeline
  const variants = [
    '<button style={{ padding: "12px 24px", borderRadius: "8px", background: "linear-gradient(135deg, #667eea, #764ba2)", color: "white", fontWeight: 600, fontSize: "14px", border: "none", cursor: "pointer", boxShadow: "0 4px 15px rgba(102,126,234,0.4)" }}>\n  Click Me\n</button>',
    '<button style={{ padding: "10px 20px", borderRadius: "999px", background: "#1a1a2e", color: "#e94560", fontWeight: 700, fontSize: "13px", border: "2px solid #e94560", cursor: "pointer", letterSpacing: "1px", textTransform: "uppercase" }}>\n  Click Me\n</button>',
    '<button style={{ padding: "14px 28px", borderRadius: "4px", background: "transparent", color: "#0f3460", fontWeight: 500, fontSize: "15px", border: "none", cursor: "pointer", position: "relative", overflow: "hidden" }}>\n  <span style={{ position: "absolute", inset: 0, background: "#e94560", transform: "scaleX(0)", transformOrigin: "left", transition: "transform 0.3s" }} />\n  Click Me\n</button>',
  ];

  console.log('[3] replying with', variants.length, 'variants...');
  const result = await reply(event.id, 'complete', {
    variants,
    count: 3,
  });
  console.log('[4] reply:', JSON.stringify(result));
}

main().catch(e => { console.error('Error:', e.message); process.exit(1); });
