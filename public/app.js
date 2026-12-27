const $ = (selector, root = document) => root.querySelector(selector);
const main = $('#main');
const header = $('#header');
const APP = document.body.dataset.app;

let me = null;
let settings = null;
let routeToken = 0;

// ---------- Helpers ----------

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function api(path, method = 'GET', body) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Check that it is running and try again.');
  }
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error), { status: res.status, fields: data.fields ?? {} });
  return data;
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const timeFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
// Shortens ranges: "5–6 Jan 2027" instead of repeating the month and year.
const dates = (r) => dateFormat.formatRange(new Date(`${r.start_date}T00:00`), new Date(`${r.end_date}T00:00`));
const plainCost = (units) => (units / 10 ** settings.decimals).toFixed(settings.decimals);
const money = (units) => (units === 0 ? 'Free' : `${settings.currency} ${(units / 10 ** settings.decimals)
  .toLocaleString('en', { minimumFractionDigits: settings.decimals })}`);
const todayIso = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

let toastTimer;
function toast(message) {
  $('#toast').textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 4000);
}

const STATUS = {
  pending_manager: { label: 'Waiting for manager', tone: 'wait', steps: 1 },
  pending_training: { label: 'Waiting for training office', tone: 'wait', steps: 2 },
  approved: { label: 'Approved', tone: 'ok', steps: 3 },
  completed: { label: 'Completed', tone: 'ok', steps: 3 },
  rejected: { label: 'Rejected', tone: 'no', steps: 0 },
  cancelled: { label: 'Cancelled', tone: 'off', steps: 0 },
};
const EVENTS = {
  submitted: ['Request sent', 'ok'], edited: ['Request edited', 'off'],
  manager_approved: ['Manager step approved', 'ok'], training_approved: ['Training office approved', 'ok'],
  rejected: ['Rejected', 'no'], cancelled: ['Cancelled', 'off'], completed: ['Training completed', 'ok'],
};

const statusHtml = ({ status }) => {
  const s = STATUS[status];
  const steps = s.steps ? `<div class="steps" aria-hidden="true">${[1, 2, 3].map((n) => `<i${n <= s.steps ? ' class="on"' : ''}></i>`).join('')}</div>` : '';
  return `<div class="${s.tone}"><span class="status">${s.label}</span>${steps}</div>`;
};

/** A labelled field with its hint and error text connected for screen readers. */
function field(name, label, control, { hint = '', wide = false } = {}) {
  return `<div class="${wide ? 'wide' : ''}">
    <label for="${name}">${label}${hint ? ` <span class="hint">${hint}</span>` : ''}</label>
    ${control.replace(/^<(\w+)/, `<$1 id="${name}" name="${name}" aria-describedby="${name}-error"`)}
    <p class="error" id="${name}-error"></p></div>`;
}
const options = (items, selected) => items.map(([value, label]) =>
  `<option value="${esc(value)}"${String(value) === String(selected ?? '') ? ' selected' : ''}>${esc(label)}</option>`).join('');

function showErrors(form, err) {
  for (const p of form.querySelectorAll('.error')) p.textContent = '';
  for (const el of form.querySelectorAll('[aria-invalid]')) el.removeAttribute('aria-invalid');
  if (!err) return;
  let first;
  for (const [name, message] of Object.entries(err.fields ?? {})) {
    const input = form.elements[name];
    if (!input) continue;
    input.setAttribute('aria-invalid', 'true');
    $(`#${name}-error`, form).textContent = message;
    first ??= input;
  }
  if (first) first.focus();
  else $('.form-error', form).textContent = err.message;
}

/** Runs a form's save once at a time, and keeps what the person typed if it fails. */
function onSubmit(form, save) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const buttons = [...form.querySelectorAll('button')];
    if (buttons.some((b) => b.disabled)) return;
    showErrors(form, null);
    const data = Object.fromEntries(new FormData(form));
    buttons.forEach((b) => { b.disabled = true; });
    try {
      await save(data, event.submitter);
    } catch (err) {
      buttons.forEach((b) => { b.disabled = false; });
      if (err.status === 401 && me) return signedOut();
      showErrors(form, err);
    }
  });
}

function go(hash) {
  if (location.hash === hash) route();
  else location.hash = hash;
}

function show(title, html) {
  document.title = `${title} | ${APP}`;
  main.innerHTML = html;
  window.scrollTo(0, 0);
  const heading = $('h1', main);
  if (heading) { heading.tabIndex = -1; heading.focus(); }
}

// ---------- Header and sign in ----------

const canApprove = () => me.is_admin || me.is_manager;

function renderHeader() {
  header.hidden = !me;
  if (!me) { header.innerHTML = ''; return; }
  const page = location.hash.split('/')[1] || '';
  const links = [['', 'My requests']];
  if (canApprove()) links.push(['approvals', 'Approvals'], ['all', me.is_admin ? 'All requests' : 'Team requests']);
  if (me.is_admin) links.push(['people', 'People']);
  header.innerHTML = `<div class="bar">
    <a class="brand" href="#/"><img src="/icon.svg" alt="">${esc(APP)}</a>
    <nav aria-label="Main">${links.map(([key, label]) => `<a href="#/${key}"${key === page ? ' aria-current="page"' : ''}>${label}${
      key === 'approvals' && me.approvals ? `<span class="count">${me.approvals}</span>` : ''}</a>`).join('')}</nav>
    <div class="who"><a href="#/account" aria-label="Account, ${esc(me.name)}"><span class="name">${esc(me.name)}</span><span class="short">Account</span></a>
    <button class="link" id="signout" type="button">Sign out</button></div></div>`;
  $('#signout').onclick = async () => {
    try { await api('/logout', 'POST', {}); } catch (err) { if (err.status !== 401) return toast(err.message); }
    signedOut();
  };
}

async function loadMe() {
  const data = await api('/me');
  me = data.user;
  settings = data.settings;
}

function signedOut() {
  me = null;
  $('#toast').textContent = '';
  routeToken += 1;
  renderHeader();
  loginPage();
}

function loginPage() {
  show('Sign in', `<div class="login">
    <div class="brand"><img src="/icon.svg" alt="">${esc(APP)}</div>
    <form class="panel" novalidate>
      <h1>Sign in</h1>
      ${field('email', 'Email', '<input type="email" autocomplete="username" autocapitalize="none">')}
      ${field('password', 'Password', '<input type="password" autocomplete="current-password">')}
      <p class="error form-error" role="alert"></p>
      <button class="primary">Sign in</button>
    </form></div>`);
  $('#email').focus();
  onSubmit($('form', main), async (data) => {
    await api('/login', 'POST', data);
    await loadMe();
    route();
  });
}

// ---------- Request lists ----------

function requestTable(rows, withPerson) {
  return `<div class="panel table"><table>
    <thead><tr><th>Training</th>${withPerson ? '<th>Requested by</th>' : ''}<th>Dates</th><th class="num">Cost</th><th>Status</th></tr></thead>
    <tbody>${rows.map((r) => `<tr>
      <td><a href="#/request/${r.id}">${esc(r.title)}</a><small>${esc(r.provider)}, ${esc(r.format.toLowerCase())}</small></td>
      ${withPerson ? `<td>${esc(r.requester)}<small>${esc(r.department)}</small></td>` : ''}
      <td>${dates(r)}</td><td class="num">${money(r.cost)}</td><td>${statusHtml(r)}</td></tr>`).join('')}
    </tbody></table></div>`;
}

const empty = (title, message, action = '') =>
  `<div class="panel empty"><h2>${title}</h2><p>${message}</p>${action}</div>`;
const newButton = '<a class="button primary" href="#/new">New request</a>';

async function minePage() {
  const rows = await api('/requests?scope=mine');
  return () => show('My requests', `<div class="head"><h1>My requests</h1>${rows.length ? newButton : ''}</div>
    ${rows.length ? requestTable(rows, false)
      : empty('No requests yet', 'Found a course you want to take? Send a request and follow its approval here.', newButton)}`);
}

async function approvalsPage() {
  const rows = await api('/requests?scope=approvals');
  return () => show('Approvals', `<div class="head"><div><h1>Approvals</h1>
    <p class="muted">Requests waiting for your decision. The earliest start date is first.</p></div></div>
    ${rows.length ? requestTable(rows, true) : empty('Nothing is waiting for you', 'New requests that need your decision will appear here.')}`);
}

async function allPage() {
  const rows = await api('/requests?scope=all');
  const title = me.is_admin ? 'All requests' : 'Team requests';
  return () => {
    show(title, `<div class="head"><h1>${title}</h1>
      ${me.is_admin ? '<a class="button" href="/api/export.csv" download>Export all to CSV</a>' : ''}</div>
      <div class="filters">
        <input type="search" id="q" placeholder="Search person, training or provider" aria-label="Search person, training or provider">
        <select id="status" aria-label="Status">${options([['', 'Any status'], ...Object.entries(STATUS).map(([k, s]) => [k, s.label])])}</select>
        <p id="summary" role="status"></p>
      </div><div id="results"></div>`);
    const update = () => {
      const q = $('#q').value.trim().toLowerCase();
      const status = $('#status').value;
      const found = rows.filter((r) => (!status || r.status === status)
        && `${r.requester} ${r.department} ${r.title} ${r.provider}`.toLowerCase().includes(q));
      const approved = found.filter((r) => r.status === 'approved' || r.status === 'completed').reduce((sum, r) => sum + r.cost, 0);
      $('#summary').textContent = `${found.length} ${found.length === 1 ? 'request' : 'requests'}, ${settings.currency} ${
        (approved / 10 ** settings.decimals).toLocaleString('en', { minimumFractionDigits: settings.decimals })} approved`;
      $('#results').innerHTML = found.length ? requestTable(found, true)
        : empty('No requests found', rows.length ? 'Try a different search or status.' : 'Requests will appear here once people send them.');
    };
    $('#q').oninput = update;
    $('#status').onchange = update;
    update();
  };
}

// ---------- Request form and detail ----------

async function formPage(id, copy) {
  const r = id ? await api(`/requests/${id}`) : null;
  const editing = r && !copy;
  if (editing && !r.can.edit) { return () => go(`#/request/${id}`); }
  const next = me.has_manager ? 'your manager, then to the training office' : 'the training office';
  return () => {
    show(editing ? 'Edit request' : 'New request', `<div class="head"><div><h1>${editing ? 'Edit request' : 'New training request'}</h1>
      <p class="muted">${editing ? 'You can edit until someone makes a decision.' : `Your request goes to ${next}.`}</p></div></div>
      <form class="panel form" novalidate>
        ${field('title', 'Course or event name', `<input maxlength="150" value="${esc(r?.title)}">`, { wide: true })}
        ${field('provider', 'Provider', `<input maxlength="150" value="${esc(r?.provider)}">`)}
        ${field('format', 'Format', `<select>${options(settings.formats.map((f) => [f, f]), r?.format)}</select>`)}
        ${field('start_date', 'Start date', `<input type="date" min="${todayIso()}" value="${copy ? '' : esc(r?.start_date)}">`)}
        ${field('end_date', 'End date', `<input type="date" min="${todayIso()}" value="${copy ? '' : esc(r?.end_date)}">`)}
        ${field('cost', `Total cost in ${esc(settings.currency)}`, `<input inputmode="decimal" autocomplete="off" value="${r ? plainCost(r.cost) : ''}">`, { hint: '(0 if free)' })}
        ${field('reason', 'Why do you need this training?', `<textarea maxlength="2000">${esc(r?.reason)}</textarea>`, { wide: true })}
        <p class="error form-error wide" role="alert"></p>
        <div class="actions wide"><button class="primary">${editing ? 'Save changes' : 'Send request'}</button>
          <a class="button" href="${r ? `#/request/${r.id}` : '#/'}">Cancel</a></div>
      </form>`);
    const form = $('form', main);
    form.elements.start_date.onchange = () => {
      const { start_date: start, end_date: end } = form.elements;
      end.min = start.value || todayIso();
      if (!end.value) end.value = start.value;
    };
    onSubmit(form, async (data) => {
      const saved = editing ? await api(`/requests/${id}`, 'PUT', { ...data, rev: r.rev }) : await api('/requests', 'POST', data);
      toast(editing ? 'Changes saved' : 'Request sent');
      go(`#/request/${saved.id}`);
    });
  };
}

function trail(r) {
  const items = r.events.map((e) => {
    const [label, tone] = EVENTS[e.action];
    return `<li class="${tone}"><b>${label}</b><span>${esc(e.name)}, ${timeFormat.format(new Date(e.created_at))}</span>${
      e.note ? `<q>${esc(e.note)}</q>` : ''}</li>`;
  });
  if (r.status === 'pending_manager') {
    items.push(`<li class="wait next"><b>Waiting for manager</b><span>${r.manager_active ? esc(r.manager_name) : 'The training office will decide, because there is no active manager'}</span></li>`);
  }
  if (r.status === 'pending_manager' || r.status === 'pending_training') {
    items.push(`<li class="${r.status === 'pending_training' ? 'wait' : 'off'} next"><b>${r.status === 'pending_training' ? 'Waiting for training office' : 'Training office'}</b><span>Final decision</span></li>`);
  }
  return `<ol class="trail">${items.join('')}</ol>`;
}

async function requestPage(id) {
  const r = await api(`/requests/${id}`);
  return () => {
    const mine = r.user_id === me.id;
    const buttons = [
      r.can.complete && '<button class="primary" data-action="complete">Mark as completed</button>',
      r.can.edit && `<a class="button" href="#/edit/${r.id}">Edit</a>`,
      mine && `<a class="button" href="#/copy/${r.id}">Copy to new request</a>`,
      r.can.cancel && '<button class="danger" data-action="cancel">Cancel request</button>',
    ].filter(Boolean).join('');
    show(r.title, `<a class="back" href="${mine ? '#/' : r.can.decide ? '#/approvals' : '#/all'}">${mine ? 'My requests' : r.can.decide ? 'Approvals' : me.is_admin ? 'All requests' : 'Team requests'}</a>
      <div class="head"><div><h1>${esc(r.title)}</h1><p class="muted">Request ${r.id} from ${esc(r.requester)}</p></div>${statusHtml(r)}</div>
      <div class="detail"><div class="stack">
        <section class="panel"><dl class="facts">
          <div><dt>Requested by</dt><dd>${esc(r.requester)}, ${esc(r.department)}</dd></div>
          <div><dt>Provider</dt><dd>${esc(r.provider)}</dd></div>
          <div><dt>Dates</dt><dd>${dates(r)}</dd></div>
          <div><dt>Format</dt><dd>${esc(r.format)}</dd></div>
          <div><dt>Total cost</dt><dd>${money(r.cost)}</dd></div>
          <div class="wide"><dt>Reason</dt><dd class="prose">${esc(r.reason)}</dd></div>
        </dl></section>
        ${r.can.decide ? `<form class="panel decide" novalidate><h2>Your decision</h2>
          ${field('note', 'Note', '<textarea maxlength="1000"></textarea>', { hint: '(required if you reject)' })}
          <p class="error form-error" role="alert"></p>
          <div class="actions"><button class="primary" value="approve">Approve</button><button class="danger" value="reject">Reject</button></div></form>` : ''}
        ${buttons ? `<div class="actions">${buttons}</div>` : ''}
      </div><aside class="panel"><h2>Approval progress</h2>${trail(r)}</aside></div>`);

    if (r.can.decide) {
      onSubmit($('.decide'), async (data, button) => {
        const action = button?.value ?? 'approve';
        await api(`/requests/${id}/${action}`, 'POST', { note: data.note, rev: r.rev });
        toast(action === 'approve' ? 'Request approved' : 'Request rejected');
        go('#/approvals');
      });
    }
    for (const button of main.querySelectorAll('[data-action]')) {
      button.onclick = async () => {
        const { action } = button.dataset;
        if (action === 'cancel' && !confirm('Cancel this request? You cannot undo this.')) return;
        button.disabled = true;
        try {
          await api(`/requests/${id}/${action}`, 'POST', { rev: r.rev });
          toast(action === 'cancel' ? 'Request cancelled' : 'Training marked as completed');
          route();
        } catch (err) {
          button.disabled = false;
          if (err.status === 401) signedOut(); else toast(err.message);
        }
      };
    }
  };
}

// ---------- People and account ----------

async function peoplePage() {
  const users = await api('/users');
  return () => show('People', `<div class="head"><h1>People</h1><a class="button primary" href="#/people/new">Add person</a></div>
    <div class="panel table"><table><thead><tr><th>Name</th><th>Department</th><th>Manager</th><th>Access</th></tr></thead><tbody>
    ${users.map((u) => `<tr><td><a href="#/people/${u.id}">${esc(u.name)}</a><small>${esc(u.email)}</small></td>
      <td>${esc(u.department)}</td><td>${u.manager_name ? esc(u.manager_name) : '<span class="muted">No manager</span>'}</td>
      <td>${u.active ? (u.is_admin ? 'Training office' : users.some((x) => x.manager_id === u.id) ? 'Manager' : 'Employee') : '<span class="muted">Deactivated</span>'}</td></tr>`).join('')}
    </tbody></table></div>`);
}

async function personPage(id) {
  const users = await api('/users');
  const u = id === 'new' ? null : users.find((x) => x.id === Number(id));
  if (id !== 'new' && !u) throw new Error('This person does not exist.');
  const managers = users.filter((x) => x.id !== u?.id && (x.active || x.id === u?.manager_id));
  return () => {
    show(u ? u.name : 'Add person', `<a class="back" href="#/people">People</a>
      <div class="head"><h1>${u ? esc(u.name) : 'Add person'}</h1></div>
      <form class="panel form" novalidate>
        ${field('name', 'Full name', `<input maxlength="100" autocomplete="off" value="${esc(u?.name)}">`)}
        ${field('email', 'Email', `<input type="email" autocomplete="off" value="${esc(u?.email)}">`)}
        ${field('department', 'Department', `<input maxlength="100" value="${esc(u?.department)}">`)}
        ${field('manager_id', 'Manager', `<select>${options([['', 'No manager'], ...managers.map((x) => [x.id, x.name])], u?.manager_id)}</select>`)}
        ${field('password', u ? 'New password' : 'First password', '<input type="password" autocomplete="new-password">', { wide: true, hint: u ? '(leave empty to keep the current one)' : '(at least 10 characters)' })}
        <label class="check wide"><input type="checkbox" name="is_admin"${u?.is_admin ? ' checked' : ''}><span><b>Training office access</b><br><span class="muted">Gives final approval, sees all requests and manages people.</span></span></label>
        ${u ? `<label class="check wide"><input type="checkbox" name="active"${u.active ? ' checked' : ''}><span><b>Active</b><br><span class="muted">People who are not active cannot sign in. Their requests are kept.</span></span></label>` : ''}
        <p class="error form-error wide" role="alert"></p>
        <div class="actions wide"><button class="primary">${u ? 'Save changes' : 'Add person'}</button><a class="button" href="#/people">Cancel</a></div>
      </form>`);
    onSubmit($('form', main), async (data) => {
      const body = { ...data, is_admin: Boolean(data.is_admin), active: u ? Boolean(data.active) : true };
      await api(u ? `/users/${u.id}` : '/users', u ? 'PUT' : 'POST', body);
      toast(u ? 'Changes saved' : 'Person added');
      go('#/people');
    });
  };
}

async function accountPage() {
  return () => {
    show('Account', `<div class="head"><div><h1>Account</h1><p class="muted">${esc(me.name)}, ${esc(me.email)}</p></div></div>
      <form class="panel form" novalidate><h2 class="wide">Change password</h2>
        ${field('current', 'Current password', '<input type="password" autocomplete="current-password">', { wide: true })}
        ${field('password', 'New password', '<input type="password" autocomplete="new-password">', { wide: true, hint: '(at least 10 characters)' })}
        <p class="error form-error wide" role="alert"></p>
        <div class="wide"><button class="primary">Change password</button></div></form>`);
    onSubmit($('form', main), async (data) => {
      await api('/password', 'POST', data);
      toast('Password changed');
      route();
    });
  };
}

// ---------- Router ----------

async function route() {
  const token = ++routeToken;
  const [page = '', id] = location.hash.replace(/^#\/?/, '').split('/');
  const pages = {
    '': minePage, new: () => formPage(), edit: () => formPage(id), copy: () => formPage(id, true),
    request: () => requestPage(id), approvals: approvalsPage, all: allPage,
    people: () => (id ? personPage(id) : peoplePage()), account: accountPage,
  };
  try {
    await loadMe();
    const render = await (Object.hasOwn(pages, page) ? pages[page] : minePage)();
    if (token !== routeToken) return; // the person has already moved to another page
    renderHeader();
    render();
  } catch (err) {
    if (token !== routeToken) return;
    if (err.status === 401) return signedOut();
    renderHeader();
    show('Problem', `<div class="panel empty"><h1>This page could not be opened</h1><p>${esc(err.message)}</p><a class="button" href="#/">Go to my requests</a></div>`);
  }
}

$('#skip').onclick = (event) => { event.preventDefault(); main.focus(); };
window.addEventListener('hashchange', route);
route();
