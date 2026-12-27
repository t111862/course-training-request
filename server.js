import http from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import config from './config.js';
import { openDb, transaction, hashPassword, checkPassword } from './db.js';
import { seedIfEmpty } from './seed.js';

const FORMATS = ['In person', 'Online', 'Blended'];
const MAX_FAILED_LOGINS = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

const sha256 = (s) => createHash('sha256').update(s).digest('hex');
const now = () => new Date().toISOString();
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const text = (v) => (typeof v === 'string' ? v.trim() : '');
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s)
  && !Number.isNaN(Date.parse(`${s}T00:00:00Z`))
  && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);

function failIfAny(fields) {
  if (Object.keys(fields).length) throw new HttpError(400, 'Please check the highlighted fields.', fields);
}

/** "285.5" becomes 285500 fils. Returns null when the text is not a valid amount. */
function parseCost(value) {
  const match = new RegExp(`^(\\d{1,7})(?:\\.(\\d{1,${config.currencyDecimals}}))?$`).exec(String(value ?? '').trim());
  if (!match) return null;
  return Number(match[1] + (match[2] ?? '').padEnd(config.currencyDecimals, '0'));
}

function validateRequest(body) {
  const r = {
    title: text(body.title), provider: text(body.provider), format: text(body.format),
    start_date: text(body.start_date), end_date: text(body.end_date),
    cost: parseCost(body.cost), reason: text(body.reason),
  };
  const errors = {};
  if (!r.title) errors.title = 'Enter the course name.';
  else if (r.title.length > 150) errors.title = 'Use 150 characters or fewer.';
  if (!r.provider) errors.provider = 'Enter who runs the training.';
  else if (r.provider.length > 150) errors.provider = 'Use 150 characters or fewer.';
  if (!FORMATS.includes(r.format)) errors.format = 'Choose a format.';
  if (!isDate(r.start_date)) errors.start_date = 'Choose a start date.';
  else if (r.start_date < today()) errors.start_date = 'Choose today or a later date.';
  if (!isDate(r.end_date)) errors.end_date = 'Choose an end date.';
  else if (isDate(r.start_date) && r.end_date < r.start_date) errors.end_date = 'The end date is before the start date.';
  if (r.cost === null) errors.cost = `Enter an amount such as 150 or 99.500. Enter 0 if it is free.`;
  if (!r.reason) errors.reason = 'Explain why you need this training.';
  else if (r.reason.length > 2000) errors.reason = 'Use 2,000 characters or fewer.';
  failIfAny(errors);
  return r;
}

const csvCell = (value) => {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stop spreadsheets from running text as a formula
  return `"${s.replaceAll('"', '""')}"`;
};

export function createApp(db) {
  const failedLogins = new Map();
  const dummyHash = hashPassword(randomBytes(16).toString('hex'));

  const html = readFileSync(join(import.meta.dirname, 'public/index.html'), 'utf8')
    .replaceAll('{{APP_NAME}}', config.appName)
    .replaceAll('{{VERSION}}', config.versionLabel);
  const asset = (name, type) => ({ type, body: readFileSync(join(import.meta.dirname, 'public', name)) });
  const files = {
    '/': { type: 'text/html; charset=utf-8', body: html },
    '/app.js': asset('app.js', 'text/javascript; charset=utf-8'),
    '/style.css': asset('style.css', 'text/css; charset=utf-8'),
    '/icon.svg': asset('icon.svg', 'image/svg+xml'),
  };

  // ---------- Queries and rules ----------

  const REQUEST_SQL = `
    SELECT r.*, u.name AS requester, u.department, u.manager_id,
           m.name AS manager_name, COALESCE(m.active, 0) AS manager_active
    FROM requests r JOIN users u ON u.id = r.user_id LEFT JOIN users m ON m.id = u.manager_id`;

  const addEvent = (requestId, userId, action, note = '') =>
    db.prepare('INSERT INTO events (request_id, user_id, action, note, created_at) VALUES (?,?,?,?,?)')
      .run(requestId, userId, action, note, now());

  const canView = (me, r) => r.user_id === me.id || Boolean(me.is_admin) || r.manager_id === me.id;

  /** Nobody decides on their own request. Admins cover the manager step if there is no active manager. */
  function canDecide(me, r) {
    if (r.user_id === me.id) return false;
    if (r.status === 'pending_manager') return r.manager_active ? r.manager_id === me.id : Boolean(me.is_admin);
    if (r.status === 'pending_training') return Boolean(me.is_admin);
    return false;
  }

  const isDecided = (id) => Boolean(db.prepare(
    "SELECT 1 FROM events WHERE request_id = ? AND action IN ('manager_approved','training_approved','rejected')").get(id));

  const isPending = (r) => r.status === 'pending_manager' || r.status === 'pending_training';

  function allowedActions(me, r) {
    const mine = r.user_id === me.id;
    return {
      decide: canDecide(me, r),
      edit: mine && isPending(r) && !isDecided(r.id),
      cancel: mine && (isPending(r) || (r.status === 'approved' && r.start_date > today())),
      complete: r.status === 'approved' && r.end_date <= today() && (mine || Boolean(me.is_admin)),
    };
  }

  function getRequest(me, id) {
    const r = db.prepare(`${REQUEST_SQL} WHERE r.id = ?`).get(id);
    if (!r || !canView(me, r)) throw new HttpError(404, 'This request does not exist, or you do not have access to it.');
    return r;
  }

  const requestDetail = (me, id) => {
    const r = getRequest(me, id);
    const events = db.prepare(`SELECT e.action, e.note, e.created_at, u.name FROM events e
      JOIN users u ON u.id = e.user_id WHERE e.request_id = ? ORDER BY e.id`).all(id);
    return { ...r, events, can: allowedActions(me, r) };
  };

  function listRequests(me, scope) {
    const order = 'ORDER BY r.id DESC';
    if (scope === 'mine') return db.prepare(`${REQUEST_SQL} WHERE r.user_id = ? ${order}`).all(me.id);
    if (scope === 'approvals') {
      return db.prepare(`${REQUEST_SQL} WHERE r.status IN ('pending_manager','pending_training') ORDER BY r.start_date, r.id`)
        .all().filter((r) => canDecide(me, r));
    }
    if (scope === 'all') {
      return me.is_admin
        ? db.prepare(`${REQUEST_SQL} ${order}`).all()
        : db.prepare(`${REQUEST_SQL} WHERE u.manager_id = ? ${order}`).all(me.id);
    }
    throw new HttpError(400, 'Unknown list.');
  }

  const publicUser = (me) => ({
    id: me.id, name: me.name, email: me.email, department: me.department,
    is_admin: Boolean(me.is_admin),
    is_manager: Boolean(db.prepare('SELECT 1 FROM users WHERE manager_id = ?').get(me.id)),
    has_manager: Boolean(db.prepare('SELECT 1 FROM users WHERE id = ? AND active = 1').get(me.manager_id)),
    approvals: listRequests(me, 'approvals').length,
  });

  function checkRev(r, body) {
    if (body.rev !== r.rev) {
      throw new HttpError(409, 'This request changed after you opened it. Reload the page and check it again.');
    }
  }

  function setStatus(r, status) {
    db.prepare('UPDATE requests SET status = ?, rev = rev + 1 WHERE id = ?').run(status, r.id);
  }

  const actions = {
    approve(me, r, note) {
      if (!canDecide(me, r)) throw new HttpError(403, 'You cannot decide on this request.');
      const managerStep = r.status === 'pending_manager';
      setStatus(r, managerStep ? 'pending_training' : 'approved');
      addEvent(r.id, me.id, managerStep ? 'manager_approved' : 'training_approved', note);
    },
    reject(me, r, note) {
      if (!canDecide(me, r)) throw new HttpError(403, 'You cannot decide on this request.');
      if (!note) throw new HttpError(400, 'Write a note so the requester knows why.', { note: 'Write a note so the requester knows why.' });
      setStatus(r, 'rejected');
      addEvent(r.id, me.id, 'rejected', note);
    },
    cancel(me, r, note) {
      if (!allowedActions(me, r).cancel) throw new HttpError(403, 'This request can no longer be cancelled.');
      setStatus(r, 'cancelled');
      addEvent(r.id, me.id, 'cancelled', note);
    },
    complete(me, r, note) {
      if (!allowedActions(me, r).complete) throw new HttpError(403, 'This request cannot be marked as completed yet.');
      setStatus(r, 'completed');
      addEvent(r.id, me.id, 'completed', note);
    },
  };

  const listUsers = () => db.prepare(`SELECT u.id, u.name, u.email, u.department, u.is_admin, u.manager_id, u.active,
    m.name AS manager_name FROM users u LEFT JOIN users m ON m.id = u.manager_id ORDER BY u.active DESC, u.name`).all();

  function validateUser(body, existing) {
    const u = {
      name: text(body.name), email: text(body.email).toLowerCase(), department: text(body.department),
      is_admin: body.is_admin ? 1 : 0, active: body.active === false ? 0 : 1,
      manager_id: body.manager_id ? Number(body.manager_id) : null,
      password: typeof body.password === 'string' ? body.password : '',
    };
    const errors = {};
    if (!u.name || u.name.length > 100) errors.name = 'Enter a name of up to 100 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u.email) || u.email.length > 200) errors.email = 'Enter a valid email address.';
    else if (db.prepare('SELECT 1 FROM users WHERE email = ? AND id <> ?').get(u.email, existing?.id ?? 0)) {
      errors.email = 'Another person already uses this email.';
    }
    if (!u.department || u.department.length > 100) errors.department = 'Enter a department of up to 100 characters.';
    if (u.manager_id !== null) {
      if (u.manager_id === existing?.id) errors.manager_id = 'A person cannot be their own manager.';
      else if (!Number.isInteger(u.manager_id) || !db.prepare('SELECT 1 FROM users WHERE id = ?').get(u.manager_id)) {
        errors.manager_id = 'Choose a manager from the list.';
      }
    }
    if ((!existing || u.password) && (u.password.length < 10 || u.password.length > 200)) {
      errors.password = 'Use at least 10 characters.';
    }
    failIfAny(errors);
    return u;
  }

  // ---------- Routes ----------

  const needAdmin = (me) => { if (!me.is_admin) throw new HttpError(403, 'Only the training office can do this.'); };
  const endSessions = (userId, exceptHash = '') =>
    db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?').run(userId, exceptHash);

  const routes = [
    ['GET', /^\/api\/me$/, ({ me }) => ({
      user: publicUser(me),
      settings: { currency: config.currency, decimals: config.currencyDecimals, formats: FORMATS },
    })],
    ['POST', /^\/api\/logout$/, ({ tokenHash, res }) => {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
      res.setHeader('Set-Cookie', 'session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
      return { ok: true };
    }],
    ['POST', /^\/api\/password$/, ({ me, body, tokenHash }) => {
      const errors = {};
      if (!checkPassword(String(body.current ?? ''), me.password_hash)) errors.current = 'This is not your current password.';
      const next = String(body.password ?? '');
      if (next.length < 10 || next.length > 200) errors.password = 'Use at least 10 characters.';
      failIfAny(errors);
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(next), me.id);
      endSessions(me.id, tokenHash);
      return { ok: true };
    }],
    ['GET', /^\/api\/requests$/, ({ me, url }) => listRequests(me, url.searchParams.get('scope') ?? 'mine')],
    ['POST', /^\/api\/requests$/, ({ me, body }) => {
      const r = validateRequest(body);
      const status = publicUser(me).has_manager ? 'pending_manager' : 'pending_training';
      const id = transaction(db, () => {
        const { lastInsertRowid } = db.prepare(`INSERT INTO requests
          (user_id, title, provider, format, start_date, end_date, cost, reason, status, created_at)
          VALUES (?,?,?,?,?,?,?,?,?,?)`)
          .run(me.id, r.title, r.provider, r.format, r.start_date, r.end_date, r.cost, r.reason, status, now());
        addEvent(lastInsertRowid, me.id, 'submitted');
        return lastInsertRowid;
      });
      return requestDetail(me, id);
    }],
    ['GET', /^\/api\/requests\/(\d+)$/, ({ me, params }) => requestDetail(me, Number(params[0]))],
    ['PUT', /^\/api\/requests\/(\d+)$/, ({ me, params, body }) => {
      const current = getRequest(me, Number(params[0]));
      if (!allowedActions(me, current).edit) throw new HttpError(403, 'This request can no longer be edited.');
      checkRev(current, body);
      const r = validateRequest(body);
      transaction(db, () => {
        db.prepare(`UPDATE requests SET title=?, provider=?, format=?, start_date=?, end_date=?, cost=?, reason=?,
          rev = rev + 1 WHERE id = ?`)
          .run(r.title, r.provider, r.format, r.start_date, r.end_date, r.cost, r.reason, current.id);
        addEvent(current.id, me.id, 'edited');
      });
      return requestDetail(me, current.id);
    }],
    ['POST', /^\/api\/requests\/(\d+)\/(approve|reject|cancel|complete)$/, ({ me, params, body }) => {
      const r = getRequest(me, Number(params[0]));
      checkRev(r, body);
      const note = text(body.note);
      if (note.length > 1000) throw new HttpError(400, 'Use 1,000 characters or fewer.', { note: 'Use 1,000 characters or fewer.' });
      transaction(db, () => actions[params[1]](me, r, note));
      return requestDetail(me, r.id);
    }],
    ['GET', /^\/api\/export\.csv$/, ({ me, res }) => {
      needAdmin(me);
      const head = ['No.', 'Requester', 'Department', 'Training', 'Provider', 'Format', 'Start', 'End',
        `Cost (${config.currency})`, 'Status', 'Submitted', 'Reason'];
      const rows = listRequests(me, 'all').map((r) => [r.id, r.requester, r.department, r.title, r.provider, r.format,
        r.start_date, r.end_date, (r.cost / 10 ** config.currencyDecimals).toFixed(config.currencyDecimals),
        r.status, r.created_at.slice(0, 10), r.reason]);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="training-requests.csv"');
      res.end('\ufeff' + [head, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n'));
    }],
    ['GET', /^\/api\/users$/, ({ me }) => { needAdmin(me); return listUsers(); }],
    ['POST', /^\/api\/users$/, ({ me, body }) => {
      needAdmin(me);
      const u = validateUser(body);
      db.prepare('INSERT INTO users (name, email, password_hash, department, is_admin, manager_id) VALUES (?,?,?,?,?,?)')
        .run(u.name, u.email, hashPassword(u.password), u.department, u.is_admin, u.manager_id);
      return listUsers();
    }],
    ['PUT', /^\/api\/users\/(\d+)$/, ({ me, params, body }) => {
      needAdmin(me);
      const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(params[0]));
      if (!existing) throw new HttpError(404, 'This person does not exist.');
      const u = validateUser(body, existing);
      if (existing.id === me.id && (!u.is_admin || !u.active)) {
        throw new HttpError(400, 'You cannot remove your own access. Ask another training office member.');
      }
      transaction(db, () => {
        db.prepare('UPDATE users SET name=?, email=?, department=?, is_admin=?, manager_id=?, active=? WHERE id=?')
          .run(u.name, u.email, u.department, u.is_admin, u.manager_id, u.active, existing.id);
        if (u.password) db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(hashPassword(u.password), existing.id);
        if (!u.active || (u.password && existing.id !== me.id)) endSessions(existing.id);
      });
      return listUsers();
    }],
  ];

  function login(body, req, res) {
    const email = text(body.email).toLowerCase();
    const key = `${req.socket.remoteAddress}|${email}`;
    const attempts = failedLogins.get(key);
    const recent = attempts && attempts.until > Date.now() ? attempts : { count: 0, until: Date.now() + LOGIN_WINDOW_MS };
    if (recent.count >= MAX_FAILED_LOGINS) throw new HttpError(429, 'Too many attempts. Try again in 15 minutes.');

    const user = db.prepare('SELECT * FROM users WHERE email = ? AND active = 1').get(email);
    // Always do the hash work, so response time does not reveal which emails exist.
    const ok = checkPassword(String(body.password ?? ''), user?.password_hash ?? dummyHash);
    if (!user || !ok) {
      if (failedLogins.size > 10000) failedLogins.clear();
      failedLogins.set(key, { count: recent.count + 1, until: recent.until });
      throw new HttpError(401, 'The email or password is incorrect.');
    }
    failedLogins.delete(key);
    const token = randomBytes(32).toString('hex');
    const maxAge = config.sessionDays * 86400;
    db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
    db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?,?,?)')
      .run(sha256(token), user.id, Date.now() + maxAge * 1000);
    res.setHeader('Set-Cookie',
      `session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${config.secureCookies ? '; Secure' : ''}`);
    return { ok: true };
  }

  async function readJson(req) {
    // Requiring JSON also blocks plain HTML forms on other sites from posting here.
    if (!(req.headers['content-type'] ?? '').startsWith('application/json')) throw new HttpError(415, 'Send JSON.');
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 100_000) throw new HttpError(413, 'Too much data.');
      chunks.push(chunk);
    }
    let body;
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { throw new HttpError(400, 'Invalid JSON.'); }
    if (body === null || typeof body !== 'object') throw new HttpError(400, 'Invalid JSON.');
    return body;
  }

  async function handle(req, res) {
    const url = new URL(req.url, 'http://localhost');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy',
      "default-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'");
    res.setHeader('Referrer-Policy', 'same-origin');

    if (!url.pathname.startsWith('/api/')) {
      const file = Object.hasOwn(files, url.pathname) ? files[url.pathname] : null;
      if (!file || !['GET', 'HEAD'].includes(req.method)) throw new HttpError(404, 'Not found.');
      res.setHeader('Content-Type', file.type);
      res.setHeader('Cache-Control', 'no-cache');
      return res.end(file.body);
    }

    res.setHeader('Cache-Control', 'no-store');
    const body = ['POST', 'PUT'].includes(req.method) ? await readJson(req) : {};
    const send = (data) => {
      if (res.writableEnded) return;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(data));
    };
    if (req.method === 'POST' && url.pathname === '/api/login') return send(login(body, req, res));

    const token = /(?:^|;\s*)session=([a-f0-9]{64})/.exec(req.headers.cookie ?? '')?.[1];
    const tokenHash = token ? sha256(token) : '';
    const me = token && db.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > ? AND u.active = 1`).get(tokenHash, Date.now());
    if (!me) throw new HttpError(401, 'Please sign in.');

    for (const [method, pattern, handler] of routes) {
      const match = method === req.method && pattern.exec(url.pathname);
      if (match) return send(handler({ me, body, url, res, tokenHash, params: match.slice(1) }));
    }
    throw new HttpError(404, 'Not found.');
  }

  return http.createServer((req, res) => {
    handle(req, res).catch((err) => {
      if (!(err instanceof HttpError)) console.error(err);
      if (res.headersSent) return res.end();
      res.statusCode = err.status ?? 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({
        error: err instanceof HttpError ? err.message : 'Something went wrong on the server.',
        fields: err.fields,
      }));
    });
  });
}

if (import.meta.main) {
  const db = openDb(config.dbFile);
  seedIfEmpty(db);
  createApp(db).listen(config.port, config.host, () => {
    console.log(`${config.appName} (${config.versionLabel}) is running at http://localhost:${config.port}`);
  });
}
