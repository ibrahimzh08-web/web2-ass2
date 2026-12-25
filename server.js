const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { calculateCampaignProgress } = require('./lib/calculator');
const { validateInput } = require('./lib/validate');
const { appendRecord, getHistory, clearHistory } = require('./lib/storage');
const { sendHtml, sendJson, escapeHtml, parseQuery, readBody } = require('./lib/http-utils');

const PORT = Number(process.env.PORT) || 3000;
const INDEX_PATH = path.join(__dirname, 'public', 'index.html');
const CSS_PATH = path.join(__dirname, 'public', 'style.css');
const STUDENT_NAME = 'Ibrahim Zhumagali';
const STUDENT_ID = '253194';

async function renderFormPage(rawValues = {}, errors = {}) {
  let html = await fs.readFile(INDEX_PATH, 'utf8');
  const today = new Date().toISOString().slice(0, 10);
  const fields = ['goalAmount', 'collectedAmount', 'startDate', 'endDate', 'todayDate'];

  for (const field of fields) {
    const fallback = field === 'todayDate' && rawValues[field] === undefined ? today : '';
    const value = rawValues[field] !== undefined ? rawValues[field] : fallback;
    html = html.replaceAll(`{{${field}}}`, escapeHtml(value));
    const errMsg = errors[field]
      ? `<span class="field-error">${escapeHtml(errors[field])}</span>`
      : '';
    html = html.replaceAll(`{{ERROR_${field}}}`, errMsg);
  }

  const errorSummary = Object.keys(errors).length
    ? `<div class="error-box"><strong>Please fix the following errors:</strong><ul>${Object.values(errors)
        .map((m) => `<li>${escapeHtml(m)}</li>`)
        .join('')}</ul></div>`
    : '';
  html = html.replaceAll('{{ERROR_SUMMARY}}', errorSummary);
  return html;
}

function renderLayout(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="site-header">
    <h1>Charity Campaign Progress Calculator</h1>
    <nav>
      <a href="/">Calculator</a>
      <a href="/about">About</a>
    </nav>
  </header>
  <main class="container">${bodyHtml}</main>
  <footer class="site-footer">${STUDENT_NAME} &middot; Student ID: ${STUDENT_ID}</footer>
</body>
</html>`;
}

function renderResultPage(record, recentHistory) {
  const { input, result } = record;
  const statusClass = `status-${result.status.replaceAll(' ', '-')}`;
  const rows = recentHistory
    .map(
      (item) => `<tr>
        <td>${escapeHtml(item.input.goalAmount)} KZT</td>
        <td>${escapeHtml(item.input.collectedAmount)} KZT</td>
        <td>${escapeHtml(item.result.progressPercent)}%</td>
        <td><span class="badge status-${escapeHtml(item.result.status.replaceAll(' ', '-'))}">${escapeHtml(item.result.status)}</span></td>
      </tr>`
    )
    .join('');

  return renderLayout(
    'Calculation Result',
    `<section class="card">
      <h2>Campaign Result</h2>
      <p><strong>Status:</strong> <span class="badge ${statusClass}">${escapeHtml(result.status)}</span></p>
      <table>
        <tr><th>Goal</th><td>${escapeHtml(input.goalAmount)} KZT</td></tr>
        <tr><th>Collected</th><td>${escapeHtml(input.collectedAmount)} KZT</td></tr>
        <tr><th>Progress</th><td>${escapeHtml(result.progressPercent)}%</td></tr>
        <tr><th>Days Left</th><td>${escapeHtml(result.daysLeft)} (of ${escapeHtml(result.totalDays)})</td></tr>
        <tr><th>Remaining Amount</th><td>${escapeHtml(result.remainingAmount)} KZT</td></tr>
        <tr><th>Required Daily Amount</th><td>${escapeHtml(result.requiredDailyAmount)} KZT/day</td></tr>
      </table>
      <p style="margin-top: 1rem;">
        <a href="/" class="btn">Calculate again</a>
        <a href="/api/history.csv" class="btn btn-secondary">Download CSV</a>
      </p>
    </section>
    <section class="card">
      <h3>Last 10 Calculations</h3>
      <table>
        <thead><tr><th>Goal</th><th>Collected</th><th>Progress</th><th>Status</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="4">No history yet</td></tr>'}</tbody>
      </table>
    </section>`
  );
}

const routes = new Map([
  ['GET /', async (_req, res) => {
    const html = await renderFormPage();
    sendHtml(res, 200, html);
  }],

  ['GET /style.css', async (_req, res) => {
    const css = await fs.readFile(CSS_PATH, 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
    res.end(css);
  }],

  ['GET /about', async (_req, res) => {
    const html = renderLayout(
      'About',
      `<section class="card">
        <h2>About This Project</h2>
        <p><strong>Student:</strong> ${STUDENT_NAME}</p>
        <p><strong>Student ID:</strong> ${STUDENT_ID}</p>
        <p><strong>Variant:</strong> 23 — Charity Campaigns and Volunteering</p>
        <p><strong>Assignment:</strong> A1 — Server-Side Programming Fundamentals with Node.js (no Express).</p>
      </section>`
    );
    sendHtml(res, 200, html);
  }],

  ['POST /calculate', async (req, res) => {
    const body = await readBody(req);
    const validation = validateInput(body);
    if (!validation.ok) {
      const html = await renderFormPage(body, validation.errors);
      return sendHtml(res, 400, html);
    }
    const result = calculateCampaignProgress(validation.values);
    const record = await appendRecord(validation.values, result);
    const recent = await getHistory(10);
    sendHtml(res, 200, renderResultPage(record, recent));
  }],

  ['GET /api/calculate', async (_req, res, urlObj) => {
    const query = parseQuery(urlObj);
    const validation = validateInput(query);
    if (!validation.ok) {
      return sendJson(res, 400, { error: 'ValidationError', details: validation.errors });
    }
    const result = calculateCampaignProgress(validation.values);
    const record = await appendRecord(validation.values, result);
    sendJson(res, 200, {
      input: record.input,
      result: record.result,
      calculatedAt: record.createdAt
    });
  }],

  ['GET /api/history', async (_req, res, urlObj) => {
    const rawLimit = urlObj.searchParams.get('limit');
    let limit = 20;
    if (rawLimit !== null) {
      const num = Number(rawLimit);
      if (!Number.isInteger(num) || num < 1 || num > 100) {
        return sendJson(res, 400, {
          error: 'ValidationError',
          details: { limit: 'limit must be an integer between 1 and 100' }
        });
      }
      limit = num;
    }
    const history = await getHistory(limit);
    sendJson(res, 200, history);
  }],

  ['DELETE /api/history', async (_req, res) => {
    await clearHistory();
    res.writeHead(204);
    res.end();
  }],

  ['GET /api/history.csv', async (_req, res) => {
    const history = await getHistory(100);
    const header = 'id,goalAmount,collectedAmount,startDate,endDate,todayDate,progressPercent,daysLeft,requiredDailyAmount,status,createdAt';
    const lines = history.map((r) => [
      r.id, r.input.goalAmount, r.input.collectedAmount, r.input.startDate,
      r.input.endDate, r.input.todayDate, r.result.progressPercent,
      r.result.daysLeft, r.result.requiredDailyAmount, r.result.status, r.createdAt
    ].join(','));
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="history.csv"'
    });
    res.end([header, ...lines].join('\n'));
  }]
]);

function getAllowedMethods(pathname) {
  const allowed = [];
  for (const key of routes.keys()) {
    const [method, routePath] = key.split(' ');
    if (routePath === pathname) allowed.push(method);
  }
  return allowed;
}

const server = http.createServer(async (req, res) => {
  const start = process.hrtime.bigint();
  const urlObj = new URL(req.url, 'http://localhost');
  const { pathname } = urlObj;

  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`${new Date().toISOString()} ${req.method} ${pathname} ${res.statusCode} ${ms.toFixed(1)}ms`);
  });

  try {
    const handler = routes.get(`${req.method} ${pathname}`);
    if (handler) {
      await handler(req, res, urlObj);
      return;
    }

    const allowed = getAllowedMethods(pathname);
    if (allowed.length > 0) {
      res.setHeader('Allow', allowed.join(', '));
      if (pathname.startsWith('/api/')) {
        return sendJson(res, 405, { error: 'MethodNotAllowed', message: `Allowed: ${allowed.join(', ')}` });
      }
      return sendHtml(res, 405, renderLayout('405 Method Not Allowed', `<section class="card"><h2>405 Method Not Allowed</h2><p>Allowed: ${allowed.join(', ')}</p></section>`));
    }

    if (pathname.startsWith('/api/')) {
      return sendJson(res, 404, { error: 'NotFound', message: 'Route not found' });
    }
    return sendHtml(res, 404, renderLayout('404 Not Found', '<section class="card"><h2>404 Not Found</h2><p>Page does not exist.</p><a href="/" class="btn">Go Home</a></section>'));
  } catch (err) {
    if (err.statusCode === 413) {
      if (pathname.startsWith('/api/')) {
        return sendJson(res, 413, { error: 'PayloadTooLarge', message: 'Body exceeds 10 KB limit' });
      }
      return sendHtml(res, 413, renderLayout('413 Payload Too Large', '<section class="card"><h2>413 Payload Too Large</h2><p>Request body must not exceed 10 KB.</p></section>'));
    }
    console.error(err);
    if (pathname.startsWith('/api/')) {
      return sendJson(res, 500, { error: 'InternalServerError', message: 'An unexpected error occurred' });
    }
    return sendHtml(res, 500, renderLayout('500 Server Error', '<section class="card"><h2>500 Internal Server Error</h2><p>Something went wrong.</p></section>'));
  }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
