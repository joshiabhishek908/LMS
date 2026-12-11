const fs = require('node:fs');
const path = require('node:path');

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  try {
    const report = JSON.parse(input);
    if (!Array.isArray(report.findings) || !Array.isArray(report.scope) || !Array.isArray(report.checks)) throw new Error('scope, checks, and findings must be arrays');
    for (const f of report.findings) if (!f.severity || !f.title || !f.location || !f.detail || !f.suggestion) throw new Error('Every finding needs severity, title, location, detail, and suggestion');
    const list = items => items.length ? `<ul>${items.map(i => `<li>${escape(i)}</li>`).join('')}</ul>` : '<p>None recorded.</p>';
    const findings = report.findings.length ? report.findings.map(f => `<article><div class="finding-head"><h3>${escape(f.title)}</h3><span class="badge">${escape(f.severity)}</span></div><p class="location">${escape(f.location)}</p><p>${escape(f.detail)}</p><p><strong>Suggested improvement:</strong> ${escape(f.suggestion)}</p></article>`).join('') : '<p>No actionable findings were identified in the reviewed scope.</p>';
    const now = new Date();
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(report.title || 'Code Review')}</title><style>
:root{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#17243a;background:#f3f6fa;line-height:1.6}*{box-sizing:border-box}body{margin:0}header{background:#142a48;color:#fff;padding:2.5rem 1.25rem}header div,main{max-width:960px;margin:auto}h1{margin:0;font-size:clamp(1.8rem,4vw,2.6rem);line-height:1.2}header p{color:#d3dfed;margin-bottom:0}main{padding:1.5rem 1.25rem 3rem}section{background:#fff;border:1px solid #dce4ee;border-radius:10px;padding:1.3rem 1.5rem;margin-bottom:1rem;box-shadow:0 2px 10px #1834520a}h2{font-size:1.2rem;margin-top:0}h3{font-size:1.05rem;margin:0}article{border-top:1px solid #dce4ee;padding:1rem 0 0;margin-top:1rem}.finding-head{display:flex;align-items:start;justify-content:space-between;gap:1rem;flex-wrap:wrap}.badge{background:#e6eef9;color:#183e70;border-radius:999px;padding:.15rem .7rem;font-size:.8rem;font-weight:700}.location{font-family:ui-monospace,monospace;overflow-wrap:anywhere;color:#405773;font-size:.9rem}ul{padding-left:1.3rem}li{overflow-wrap:anywhere}@media(max-width:480px){section{padding:1rem}header{padding:2rem 1rem}main{padding:1rem}}
</style></head><body><header><div><h1>${escape(report.title || 'Code Review')}</h1><p>Generated ${escape(now.toISOString())}</p></div></header><main><section><h2>Summary</h2><p>${escape(report.summary || 'Review completed.')}</p></section><section><h2>Reviewed scope</h2>${list(report.scope)}</section><section><h2>Checks and limitations</h2>${list(report.checks)}</section><section><h2>Findings (${report.findings.length})</h2>${findings}</section></main></body></html>`;
    const root = path.resolve('code-reviews');
    fs.mkdirSync(root, {recursive:true});
    const dir = fs.mkdtempSync(path.join(root, now.toISOString().replace(/[:.]/g, '-') + '-'));
    const output = path.join(dir, 'CodeReview.html');
    fs.writeFileSync(output, html, {encoding:'utf8', flag:'wx'});
    console.log(output);
  } catch (error) { console.error(`Could not create report: ${error.message}`); process.exitCode = 1; }
});
