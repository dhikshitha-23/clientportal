/* ClientPortal - frontend only. Data lives in JS objects, saved to localStorage. */
const $ = s => document.querySelector(s), KEY = 'cp_db';
const today = () => new Date().toISOString().slice(0, 10);
const e = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const inr = n => '₹' + Number(n).toLocaleString('en-IN');
const seed = () => ({
  nid: 50,
  users: [
    {id:1, role:'admin', name:'Admin', email:'admin@portal.com', pass:'Portal#Admin26', phone:'', company:'Portal Team', notify:'Email'},
    {id:2, role:'client', name:'Priya Sharma', email:'client@demo.com', pass:'demo123', phone:'9876543210', company:'Sharma Textiles', notify:'Email'}],
  projects: [{id:1, cid:2, name:'Website Redesign', due:'2027-01-15',
    ms:[{t:'Requirements',d:1},{t:'Design mockups',d:1},{t:'Development',d:0},{t:'Launch',d:0}]}],
  docs: [{id:1, cid:2, name:'Project-Proposal.txt', date:'2026-12-01', data:'data:text/plain;base64,' + btoa('Project proposal for Website Redesign')}],
  tickets: [{id:1, cid:2, subject:'Change logo colour', msg:'Please use the blue logo.', st:'Open', date:'2026-12-03'}],
  invoices: [{id:1, cid:2, desc:'Design phase', amt:25000, due:'2026-12-20', st:'Paid'}, {id:2, cid:2, desc:'Development phase', amt:40000, due:'2027-01-05', st:'Unpaid'}],
  msgs: [{id:1, cid:2, from:'admin', text:'Welcome! Your project has started.', date:'2026-12-01'}]
});
let db = JSON.parse(localStorage.getItem(KEY) || 'null') || seed(), page = 'dashboard', thread = null;
const save = () => localStorage.setItem(KEY, JSON.stringify(db));
const adm = db.users.find(u => u.id == 1 && u.role == 'admin'); if (adm && adm.pass == 'admin123') { adm.pass = 'Portal#Admin26'; save(); } /* updates old saved data */
const me = () => db.users.find(u => u.id == sessionStorage.getItem('cp_uid'));
const A = () => me().role == 'admin';
const clients = () => db.users.filter(u => u.role == 'client');
const cname = id => (db.users.find(u => u.id == id) || {name:'(removed)'}).name;
const sc = a => A() ? a : a.filter(x => x.cid == me().id);
const csel = () => A() ? `<select id="fc">${clients().map(c => `<option value="${c.id}">${e(c.name)}</option>`).join('')}</select>` : '';
const fcid = () => A() ? +$('#fc').value : me().id;
const val = id => $('#' + id).value.trim();
const pr = p => Math.round(p.ms.filter(m => m.d).length / p.ms.length * 100);
const pst = p => pr(p) == 0 ? ['Planning','yellow'] : pr(p) == 100 ? ['Completed','green'] : ['In Progress','blue'];
const stat = (n, l) => `<div class="stat"><b>${n}</b><small>${l}</small></div>`;
const bar = (l, n, t) => `<div class="row"><span style="width:130px">${e(l)}</span><div class="bar grow"><i style="width:${t ? n / t * 100 : 0}%"></i></div><b>${n}</b></div>`;
const tbl = (h, rows) => `<div class="tw card"><table><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${rows.join('') || `<tr><td colspan="${h.length}">Nothing here yet.</td></tr>`}</table></div>`;
const cc = h => A() ? [h[0], 'Client'].concat(h.slice(1)) : h;
const cell = id => A() ? `<td>${e(cname(id))}</td>` : '';

const NAV = {
  client: [['dashboard','🏠','Dashboard'],['profile','👤','Profile'],['projects','📁','Projects'],['documents','📄','Documents'],['tickets','🎫','Support'],['invoices','💳','Invoices'],['messages','💬','Messages']],
  admin: [['dashboard','📊','Analytics'],['clients','👥','Clients'],['projects','📁','Projects'],['documents','📄','Documents'],['tickets','🎫','Tickets'],['invoices','💳','Invoices'],['messages','💬','Messages']]
};

/* ---------- Pages ---------- */
const R = {
dashboard() {
  const u = me(), P = sc(db.projects), T = sc(db.tickets), I = sc(db.invoices);
  const open = T.filter(t => t.st != 'Resolved').length, unpaid = I.filter(i => i.st == 'Unpaid'), due = unpaid.reduce((s, i) => s + i.amt, 0);
  if (A()) return `<h2>Admin analytics</h2><div class="stats">${stat(clients().length,'Clients')}${stat(P.length,'Projects')}${stat(open,'Open tickets')}
    ${stat(inr(I.filter(i => i.st == 'Paid').reduce((s, i) => s + i.amt, 0)),'Revenue received')}${stat(inr(due),'Outstanding')}${stat(db.docs.length,'Documents')}</div>
    <div class="card"><b>Tickets by status</b>${['Open','In Progress','Resolved'].map(s => bar(s, T.filter(t => t.st == s).length, T.length)).join('')}</div>
    <div class="card"><b>Projects per client</b>${clients().map(c => bar(c.name, P.filter(p => p.cid == c.id).length, P.length)).join('') || 'No clients yet.'}</div>`;
  const act = [].concat(db.msgs.filter(m => m.cid == u.id).map(m => [m.date, '💬 ' + (m.from == 'admin' ? 'Admin: ' : 'You: ') + m.text]),
    T.map(t => [t.date, `🎫 Ticket "${t.subject}" is ${t.st}`]), sc(db.docs).map(d => [d.date, '📄 Document added: ' + d.name])).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 5);
  return `<h2>Welcome, ${e(u.name)}</h2><div class="stats">${stat(P.filter(p => pr(p) < 100).length,'Active projects')}${stat(open,'Open tickets')}${stat(inr(due),'Amount due')}${stat(db.msgs.filter(m => m.cid == u.id && m.from == 'admin').length,'Messages from admin')}</div>
  <div class="card"><b>Notifications</b>${unpaid.map(i => `<p>💳 ${e(i.desc)}: ${inr(i.amt)} is due on ${i.due}.</p>`).join('')}${open ? `<p>🎫 You have ${open} open support ticket(s).</p>` : ''}${!unpaid.length && !open ? '<p>You are all caught up.</p>' : ''}</div>
  <div class="card"><b>Quick actions</b><div class="row" style="margin-top:.6rem"><button onclick="go('tickets')">New support ticket</button><button class="alt" onclick="go('documents')">Upload a document</button><button class="alt" onclick="go('messages')">Message your manager</button></div></div>
  <div class="card"><b>Recent activity</b>${act.map(a => `<p>${a[0]} - ${e(a[1])}</p>`).join('') || '<p>No activity yet.</p>'}</div>`;
},
profile() {
  const u = me();
  return `<h2>My profile</h2><form class="card grid" onsubmit="saveProfile(event)">
    <label>Name<input id="pn" required value="${e(u.name)}"></label><label>Email<input value="${e(u.email)}" disabled></label>
    <label>Phone<input id="pp" value="${e(u.phone)}"></label><label>Company<input id="pc" value="${e(u.company)}"></label>
    <label>Notifications<select id="pf">${['Email','SMS','None'].map(o => `<option ${u.notify == o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
    <button>Save profile</button></form>`;
},
clients() {
  return `<h2>Client management</h2>${tbl(['Name','Email','Company','Phone','Projects','Action'], clients().map(c => `<tr><td>${e(c.name)}</td><td>${e(c.email)}</td><td>${e(c.company)}</td><td>${e(c.phone)}</td>
    <td>${db.projects.filter(p => p.cid == c.id).length}</td><td><button class="sm del" onclick="delClient(${c.id})">Delete</button></td></tr>`))}<small>New clients register themselves from the login page.</small>`;
},
projects() {
  const form = A() ? `<form class="card grid" onsubmit="addProject(event)">${csel()}<input id="jn" placeholder="Project name" required><input id="jd" type="date" required><button>Add project</button></form>` : '';
  return `<h2>Project tracking</h2>${form}${sc(db.projects).map(p => { const [s, c] = pst(p); return `<div class="card"><div class="row"><b>${e(p.name)}</b>${A() ? `<span>(${e(cname(p.cid))})</span>` : ''}<span class="b ${c}">${s}</span><span class="grow"></span><small>Due ${p.due}</small>${A() ? `<button class="sm del" onclick="delItem('projects',${p.id})">Delete</button>` : ''}</div>
    <div class="row"><div class="bar grow"><i style="width:${pr(p)}%"></i></div><b>${pr(p)}%</b></div>
    ${p.ms.map((m, i) => `<label class="ms"><input type="checkbox" ${m.d ? 'checked' : ''} ${A() ? `onchange="toggleMs(${p.id},${i})"` : 'disabled'}> ${e(m.t)} (deliverable)</label>`).join('')}</div>`; }).join('') || '<div class="card">No projects yet.</div>'}`;
},
documents() {
  return `<h2>Document center</h2><form class="card grid" onsubmit="addDoc(event)">${csel()}<input id="df" type="file" required><button>Upload document</button></form><small>Files up to 400 KB (they are saved in your browser).</small>
  ${tbl(cc(['Name','Date','Actions']), sc(db.docs).map(d => `<tr><td>${e(d.name)}</td>${cell(d.cid)}<td>${d.date}</td><td><a class="btn sm" download="${e(d.name)}" href="${d.data}">Download</a> <button class="sm del" onclick="delItem('docs',${d.id})">Delete</button></td></tr>`))}`;
},
tickets() {
  const form = A() ? '' : `<form class="card grid" onsubmit="addTicket(event)"><input id="ts" placeholder="Subject" required><input id="tm" placeholder="Describe the issue" required><button>Submit ticket</button></form>`;
  return `<h2>Support / helpdesk</h2>${form}${tbl(cc(['#','Subject','Details','Date','Status']), sc(db.tickets).map(t => `<tr><td>${t.id}</td>${cell(t.cid)}<td>${e(t.subject)}</td><td>${e(t.msg)}</td><td>${t.date}</td>
    <td>${A() ? `<select onchange="setTicket(${t.id},this.value)">${['Open','In Progress','Resolved'].map(s => `<option ${t.st == s ? 'selected' : ''}>${s}</option>`).join('')}</select>` : `<span class="b ${t.st == 'Resolved' ? 'green' : t.st == 'Open' ? 'red' : 'yellow'}">${t.st}</span>`}</td></tr>`))}`;
},
invoices() {
  const I = sc(db.invoices), form = A() ? `<form class="card grid" onsubmit="addInvoice(event)">${csel()}<input id="vd" placeholder="Description" required><input id="va" type="number" min="1" placeholder="Amount (₹)" required><input id="vu" type="date" required><button>Generate invoice</button></form>` : '';
  const row = i => `<tr><td>INV-${i.id}</td>${cell(i.cid)}<td>${e(i.desc)}</td><td>${inr(i.amt)}</td><td>${i.due}</td><td><span class="b ${i.st == 'Paid' ? 'green' : 'red'}">${i.st}</span></td>
    <td>${i.st == 'Unpaid' ? `<button class="sm" onclick="payInv(${i.id})">${A() ? 'Mark paid' : 'Pay now (demo)'}</button>` : 'Done'}</td></tr>`;
  return `<h2>Invoices & billing</h2>${form}${tbl(cc(['No.','Description','Amount','Due','Status','Action']), I.map(row))}
  <h2>Payment history</h2>${tbl(cc(['No.','Description','Amount','Due','Status','Action']), I.filter(i => i.st == 'Paid').map(row))}`;
},
messages() {
  if (A() && !thread) thread = (clients()[0] || {}).id;
  const cid = A() ? thread : me().id, list = db.msgs.filter(m => m.cid == cid), mine = A() ? 'admin' : 'client';
  return `<h2>Messages</h2><div class="card">${A() ? `<select onchange="thread=+this.value;go('messages')" style="margin-bottom:.8rem">${clients().map(c => `<option value="${c.id}" ${c.id == cid ? 'selected' : ''}>${e(c.name)}</option>`).join('')}</select>` : '<p>Chat with your account manager.</p>'}
  <div class="chat">${list.map(m => `<div class="msg ${m.from == mine ? 'me' : ''}">${e(m.text)}<small>${m.from == 'admin' ? 'Admin' : e(cname(m.cid))} · ${m.date}</small></div>`).join('') || 'No messages yet. Say hello below.'}</div>
  <form class="row" onsubmit="sendMsg(event)"><input id="mt" class="grow" placeholder="Type a message" required style="flex:1"><button>Send</button></form></div>`;
}};

/* ---------- Actions ---------- */
const cur = document.body.dataset.page || '';
function go(p) { if (p != cur) { location.href = p + '.html'; return; } page = p; $('#view').innerHTML = R[p](); document.body.classList.remove('open'); }
function shell() {
  const u = me(), n = NAV[u.role];
  $('#who').textContent = (u.role == 'admin' ? (sessionStorage.getItem('cp_aname') || u.name) + ' (Admin)' : u.name);
  $('#title').textContent = n.find(x => x[0] == cur)[2];
  $('#nav').innerHTML = n.map(x => `<a class="${x[0] == cur ? 'on' : ''}" href="${x[0]}.html">${x[1]} ${x[2]}</a>`).join('');
  go(cur);
}
function saveProfile(ev) { ev.preventDefault(); Object.assign(me(), {name:val('pn'), phone:val('pp'), company:val('pc'), notify:val('pf')}); save(); $('#who').textContent = me().name; go('profile'); alert('Profile saved.'); }
function delClient(id) { if (confirm('Delete this client and all their data?')) { db.users = db.users.filter(u => u.id != id); ['projects','docs','tickets','invoices','msgs'].forEach(k => db[k] = db[k].filter(x => x.cid != id)); thread = null; save(); go('clients'); } }
function delItem(k, id) { if (confirm('Delete this item?')) { db[k] = db[k].filter(x => x.id != id); save(); go(page); } }
function addProject(ev) { ev.preventDefault(); db.projects.push({id:db.nid++, cid:fcid(), name:val('jn'), due:val('jd'), ms:['Kick-off','Design','Development','Delivery'].map(t => ({t, d:0}))}); save(); go('projects'); }
function toggleMs(id, i) { const m = db.projects.find(p => p.id == id).ms[i]; m.d = m.d ? 0 : 1; save(); go('projects'); }
function addDoc(ev) {
  ev.preventDefault(); const f = $('#df').files[0];
  if (f.size > 400000) return alert('This file is larger than 400 KB. Choose a smaller file.');
  const cid = fcid(), r = new FileReader();
  r.onload = () => { db.docs.push({id:db.nid++, cid, name:f.name, date:today(), data:r.result}); save(); go('documents'); };
  r.readAsDataURL(f);
}
function addTicket(ev) { ev.preventDefault(); db.tickets.push({id:db.nid++, cid:me().id, subject:val('ts'), msg:val('tm'), st:'Open', date:today()}); save(); go('tickets'); }
function setTicket(id, s) { db.tickets.find(t => t.id == id).st = s; save(); }
function addInvoice(ev) { ev.preventDefault(); db.invoices.push({id:db.nid++, cid:fcid(), desc:val('vd'), amt:+val('va'), due:val('vu'), st:'Unpaid'}); save(); go('invoices'); }
function payInv(id) { db.invoices.find(i => i.id == id).st = 'Paid'; save(); go('invoices'); }
function sendMsg(ev) { ev.preventDefault(); const cid = A() ? thread : me().id; if (!cid) return alert('No client to message yet.'); db.msgs.push({id:db.nid++, cid, from:A() ? 'admin' : 'client', text:val('mt'), date:today()}); save(); go('messages'); }
function dark() { document.body.classList.toggle('dark'); localStorage.setItem('cp_dark', document.body.classList.contains('dark') ? 1 : ''); }
if (localStorage.getItem('cp_dark')) document.body.classList.add('dark');

/* ---------- Login / Register ---------- */
function enter(u) { sessionStorage.setItem('cp_uid', u.id); location.href = 'dashboard.html'; }
function login(ev) {
  ev.preventDefault();
  const u = db.users.find(x => x.email == val('aEmail').toLowerCase() && x.pass == val('aPass'));
  if (!u) return $('#aMsg').textContent = 'Wrong email or password. New here? Choose Create client account.';
  if (u.role == 'admin') {
    const nm = val('aName');
    if (!nm) return $('#aMsg').textContent = 'Admin login: please enter your full name in the name box.';
    sessionStorage.setItem('cp_aname', nm);
  }
  enter(u);
}
function register() {
  const em = val('aEmail').toLowerCase(), pw = val('aPass'), nm = val('aName');
  if (!nm || !em || pw.length < 4) return $('#aMsg').textContent = 'Enter your name, an email and a password of at least 4 characters.';
  if (db.users.some(x => x.email == em)) return $('#aMsg').textContent = 'This email already has an account. Log in instead.';
  const u = {id:db.nid++, role:'client', name:nm, email:em, pass:pw, phone:'', company:'', notify:'Email'}; db.users.push(u); save(); enter(u);
}
function logout() { sessionStorage.removeItem('cp_uid'); location.href = 'index.html'; }

/* ---------- Start: each page file has <body data-page="name">; index.html is the login page ---------- */
if (cur) {
  if (!me()) location.href = 'index.html';
  else if (!NAV[me().role].some(x => x[0] == cur)) location.href = 'dashboard.html';
  else shell();
} else if (me()) location.href = 'dashboard.html';
