/* Accounting & Operational Excellence study hub – application logic (no dependencies). */
{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = $("#app");
const DAY = 864e5;
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
const iso = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const fmtDate = t => new Date(t).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pc = x => Math.round(x * 100) + "%";

/* ───────── data indexes ───────── */
const CH = AO.chapters, CHMAP = Object.fromEntries(CH.map(c => [c.id, c]));
const TOP = AO.topics;
const QMAP = Object.fromEntries(AO.questions.map(q => [q.id, q]));
const GMAP = Object.fromEntries(AO.generators.map(g => [g.id, g]));
const chOfTopic = t => TOP[t]?.s;
const isCalc = q => q.type === "num" || !!q.gen;
// flashcards: concept cards + formula cards
const CARDS = [
  ...AO.cards.map((c, i) => ({ id: "c" + i, ch: c[0], t: c[1], front: esc(c[2]), back: esc(c[3]) })),
  ...CH.flatMap(c => c.formulas.map((f, i) => ({ id: "f-" + c.id + "-" + i, ch: c.id, t: Object.keys(TOP).find(k => TOP[k].s === c.id), front: "Formula: " + f[0], back: `<span class="formula" style="display:inline-block">${f[1]}</span>` })))
];

/* ───────── state & persistence ───────── */
const KEY = "aoe-studyguide-v1";
const blank = () => ({ v: 1, updated: 0, attempts: [], mistakes: {}, cards: {}, refl: {}, read: {}, plan: { exam: "", mins: 120, days: null, done: {} }, mocks: [], qnotes: {}, notes: {} });
let S = blank();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); } catch (e) {}
let db = null, docRef = null, saveTimer = null, syncNote = "This browser only";
function save() {
  S.updated = Date.now();
  if (S.attempts.length > 4000) S.attempts = S.attempts.slice(-4000);
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  if (docRef) { clearTimeout(saveTimer); saveTimer = setTimeout(() => docRef.set({ json: JSON.stringify(S), updated: S.updated }).catch(() => {}), 1500); }
  updateBadge();
}
// Optional cloud sync when hosted as a Claude artifact (per-person private doc)
(async () => {
  try {
    if (!window.claude || !window.claude.use) return;
    const [d, u] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
    if (!d || !u) return;
    const id = await u.id(); if (!id) return;
    db = d; docRef = db.collection("data/users/" + id).doc("progress");
    const snap = await docRef.get();
    const remote = snap && (snap.data ? snap.data() : snap);
    if (remote && remote.json && (remote.updated || 0) > (S.updated || 0)) { S = Object.assign(blank(), JSON.parse(remote.json)); try { localStorage.setItem(KEY, remote.json); } catch (e) {} route(); }
    else if (S.updated) docRef.set({ json: JSON.stringify(S), updated: S.updated }).catch(() => {});
    syncNote = "Synced to your Claude account"; updateBadge();
  } catch (e) {}
})();

function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.remove("hide"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.add("hide"), 2200); }

/* ───────── mastery model ───────── */
function topicStats(t) {
  const at = S.attempts.filter(a => a.t === t).slice(-30).reverse();
  let w = 0, s = 0; at.forEach((a, k) => { const wt = (a.m === "card" ? 0.5 : 1) * Math.pow(0.92, k); w += wt; s += wt * a.ok; });
  const n = at.filter(a => a.m !== "card").length;
  return { n, nAll: at.length, m: (s + 1) / (w + 2), raw: w ? s / w : null };
}
function chapterStats(ch) {
  const ts = Object.keys(TOP).filter(t => TOP[t].s === ch).map(topicStats);
  const n = ts.reduce((a, b) => a + b.nAll, 0);
  const m = n ? ts.reduce((a, b) => a + b.m * Math.max(b.nAll, 0.0001), 0) / ts.reduce((a, b) => a + Math.max(b.nAll, 0.0001), 0) : 0.5;
  return { n, m };
}
const level = (st) => st.nAll < 3 ? ["tag", "few data"] : st.m >= 0.75 ? ["tag ok", "strong"] : st.m >= 0.55 ? ["tag warn", "shaky"] : ["tag hot", "weak"];
const barCol = m => m >= 0.75 ? "var(--good)" : m >= 0.55 ? "var(--warn)" : "var(--pink)";

function logAttempt(item, ok, given, mode) {
  S.attempts.push({ id: item.id, t: item.t, ok, ts: Date.now(), m: mode || "practice", c: isCalc(item) ? 1 : 0 });
  const key = item.gen ? item.id + "#" + Date.now() : item.id;
  if (ok < 0.75) {
    const ex = S.mistakes[item.gen ? key : item.id];
    S.mistakes[item.gen ? key : item.id] = { key: item.gen ? key : item.id, id: item.id, t: item.t, inst: item.gen ? item.inst : null, given: String(given ?? "").slice(0, 400), ts: Date.now(), box: 0, due: Date.now(), n: (ex?.n || 0) + 1, note: ex?.note || "", resolved: false };
  }
  save();
}

/* ───────── item helpers ───────── */
function genItem(gid) { const g = GMAP[gid]; const inst = g.gen(); return { id: g.id, t: g.t, type: "num", p: 4, gen: true, src: "Generated: " + g.name, inst, q: inst.q, ans: inst.ans, tol: inst.tol, unit: inst.unit, ex: inst.ex }; }
function itemFromMistake(mk) { if (mk.inst) { const g = GMAP[mk.id]; return { id: mk.id, t: mk.t, type: "num", p: 4, gen: true, src: "Generated: " + (g?.name || ""), inst: mk.inst, q: mk.inst.q, ans: mk.inst.ans, tol: mk.inst.tol, unit: mk.inst.unit, ex: mk.inst.ex }; } return QMAP[mk.id]; }
function parseNum(s) { s = String(s).trim().replace(/[\s€$%]|USD|EUR|pp/gi, "").replace(/−/g, "-"); if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "").replace(",", "."); else if (/,\d+$/.test(s) && !s.includes(".")) s = s.replace(",", "."); else s = s.replace(/,/g, ""); const v = parseFloat(s); return isNaN(v) ? null : v; }
const fmtAns = (q) => { const d = Math.abs(q.ans) >= 1000 ? 2 : q.tol < 0.01 ? 4 : q.tol < 0.1 ? 3 : 2; return (+q.ans.toFixed(d)).toLocaleString("en-US", { maximumFractionDigits: d }) + (q.unit ? " " + q.unit : ""); };
const typeName = { mcq: "Multiple choice", num: "Calculation", tf: "True / False", open: "Case / short answer" };
const TFL = { T: "True", F: "False", U: "Uncertain" };

/* Render one interactive question. opts.onDone(ok, given) */
function renderQuestion(el, q, opts = {}) {
  const head = `<div class="row small muted" style="margin-bottom:6px"><span class="tag">${typeName[q.type]}</span><span class="tag">${esc(TOP[q.t]?.name || "")}</span>${q.p ? `<span class="tag">${q.p} pts</span>` : ""}<span class="sp"></span><span>${esc(q.src || "")}</span></div>`;
  let body = "";
  if (q.type === "mcq") body = `<div class="opts">${q.opts.map((o, i) => `<button class="opt" data-i="${i}">${String.fromCharCode(97 + i)}) ${o}</button>`).join("")}</div>`;
  if (q.type === "num") body = `<div class="row" style="margin-top:12px"><input type="text" inputmode="decimal" class="ans" placeholder="Your answer${q.unit ? " (" + esc(q.unit) + ")" : ""}" style="width:220px"><button class="btn pri chk">Check</button><button class="btn sm reveal">Show solution</button></div>`;
  if (q.type === "tf") body = `<div class="row" style="margin-top:12px"><button class="btn tfb" data-v="T">✔ True</button><button class="btn tfb" data-v="F">✗ False</button></div><textarea class="exp" placeholder="Justify your verdict first (the justification is where the points are)…" style="margin-top:10px;min-height:80px"></textarea>`;
  if (q.type === "open") body = `<textarea class="exp" placeholder="Write your answer as you would in the exam…" style="margin-top:12px"></textarea><div class="row" style="margin-top:8px"><button class="btn pri showm">Show model answer</button></div>`;
  el.innerHTML = head + `<div class="q">${q.q}</div>` + body + `<div class="fbx"></div>`;
  const fbx = $(".fbx", el);
  const done = (ok, given) => { opts.onDone && opts.onDone(ok, given); if (!opts.noTutor) { const d = document.createElement("div"); d.className = "row"; d.style.marginTop = "8px"; d.innerHTML = `<button class="btn sm tutorq">Ask the tutor about this</button>`; fbx.appendChild(d); $(".tutorq", d).onclick = () => Tutor.askAbout(q, given, ok); } };
  const selfRate = (prefix, cb) => {
    const d = document.createElement("div"); d.className = "row"; d.style.marginTop = "10px";
    d.innerHTML = `<span class="small muted">${prefix}</span><button class="btn sm" data-s="1">Fully</button><button class="btn sm" data-s="0.5">Partly</button><button class="btn sm" data-s="0">Missed it</button>`;
    fbx.appendChild(d);
    $$("button", d).forEach(b => b.onclick = () => { $$("button", d).forEach(x => x.disabled = true); b.classList.add("pri"); cb(+b.dataset.s); });
  };
  if (q.type === "mcq") $$(".opt", el).forEach(b => b.onclick = () => {
    const i = +b.dataset.i, ok = i === q.ans ? 1 : 0;
    $$(".opt", el).forEach(x => { x.disabled = true; if (+x.dataset.i === q.ans) x.classList.add("right"); });
    if (!ok) b.classList.add("wrong");
    fbx.innerHTML = `<div class="fb ${ok ? "ok" : "no"}"><b class="v">${ok ? "Correct." : "Not quite."}</b> ${q.ex}</div>`;
    done(ok, q.opts[i]);
  });
  if (q.type === "num") {
    const inp = $(".ans", el); let fin = false;
    const check = (reveal) => {
      if (fin) return; const v = parseNum(inp.value);
      if (!reveal && v === null) { inp.focus(); return; }
      fin = true; inp.disabled = true; $(".chk", el).disabled = true; $(".reveal", el).disabled = true;
      let ok = 0, note = "";
      if (!reveal) { if (Math.abs(v - q.ans) <= q.tol + 1e-9) ok = 1; else if (q.unit === "%" && Math.abs(v * 100 - q.ans) <= q.tol + 1e-9) { ok = 1; note = " (You entered a decimal – the answer is asked in %.)"; } else if (Math.abs(v - q.ans) <= Math.max(q.tol * 5, Math.abs(q.ans) * 0.02)) { ok = 0.5; note = " Close – check rounding."; } }
      fbx.innerHTML = `<div class="fb ${ok === 1 ? "ok" : ok ? "mid" : reveal ? "info" : "no"}"><b class="v">${reveal ? "Solution:" : ok === 1 ? "Correct." : ok ? "Almost." : "Not quite."}</b> Answer: <b>${fmtAns(q)}</b>.${note}<br>${q.ex}</div>`;
      done(ok, reveal ? "(revealed)" : inp.value);
    };
    $(".chk", el).onclick = () => check(false); $(".reveal", el).onclick = () => check(true);
    inp.onkeydown = e => { if (e.key === "Enter") check(false); };
  }
  if (q.type === "tf") $$(".tfb", el).forEach(b => b.onclick = () => {
    const v = b.dataset.v, right = v === q.ans; $$(".tfb", el).forEach(x => { x.disabled = true; if (x.dataset.v === q.ans) x.classList.add("pri"); });
    if (!right) b.classList.add("hot");
    const lbl = { T: "True", F: "False", U: "Uncertain" };
    fbx.innerHTML = `<div class="fb ${right ? "ok" : "no"}"><b class="v">${right ? "Right verdict." : "The verdict is " + lbl[q.ans] + "."}</b> ${q.ex}</div>`;
    const given = lbl[v] + " – " + ($(".exp", el).value || "");
    if (!right) { done(0, given); return; }
    selfRate("Did your explanation contain this reasoning?", s => done(0.5 + 0.5 * s, given));
  });
  if (q.type === "open") $(".showm", el).onclick = () => {
    $(".showm", el).disabled = true; fbx.innerHTML = `<div class="fb info"><b class="v">Model answer:</b> ${q.model}</div>`;
    selfRate("How well did your answer match?", s => done(s, $(".exp", el).value));
  };
}

/* ───────── router ───────── */
const routes = {};
function route() {
  const h = (location.hash || "#home").slice(1);
  const [base] = h.split("-");
  let r = routes[h] ? h : routes[base] ? base : "home";
  if (h.startsWith("ch-")) r = "chapter";
  $$("#nav a").forEach(a => a.classList.toggle("on", a.dataset.r === (r === "chapter" ? "chapters" : r)));
  stopTimers();
  routes[r](h);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
let timers = [];
const stopTimers = () => { timers.forEach(clearInterval); timers = []; };
function updateBadge() {
  const n = Object.values(S.mistakes).filter(m => !m.resolved && m.due <= Date.now()).length;
  const b = $("#mBadge"); b.textContent = n; b.classList.toggle("hide", !n);
}

/* ───────── Dashboard ───────── */
routes.home = () => {
  const att = S.attempts.filter(a => a.m !== "card");
  const acc = att.length ? att.slice(-100).reduce((a, b) => a + b.ok, 0) / Math.min(100, att.length) : null;
  const dueM = Object.values(S.mistakes).filter(m => !m.resolved && m.due <= Date.now()).length;
  const dueC = CARDS.filter(c => (S.cards[c.id]?.due || 0) <= Date.now()).length;
  const examT = S.plan.exam ? new Date(S.plan.exam + "T00:00").getTime() : null;
  const daysLeft = examT ? Math.round((examT - today0()) / DAY) : null;
  const weak = Object.keys(TOP).map(t => ({ t, ...topicStats(t) })).filter(x => x.nAll >= 3).sort((a, b) => a.m - b.m).slice(0, 3);
  const todayTasks = (S.plan.days || []).find(d => d.date === iso(today0()));
  const readN = CH.filter(c => S.read[c.id]).length;
  app.innerHTML = `
  <h1>Accounting Information &amp; Operational Excellence – exam prep</h1>
  <p class="muted">EBS · Prof. Dr. Paul Pronobis · IFRS part, Topics 1–5: financial statements, consolidation, non-current assets &amp; leases, debt &amp; equity, KPIs. Practice is built from the slide quizzes, in-class exercises and the case sets – the tutor (bottom right) knows every chapter.</p>
  <div class="grid kgrid" style="margin:18px 0">
    <div class="card kpi"><div class="lab">Exam</div><div class="big">${daysLeft === null ? "–" : daysLeft >= 0 ? daysLeft : "done"}</div><div class="small muted">${daysLeft === null ? `<a href="#plan">Set your exam date</a>` : daysLeft === 0 ? "It's today – good luck!" : "days to go · " + fmtDate(examT)}</div></div>
    <div class="card kpi"><div class="lab">Recent accuracy</div><div class="big">${acc === null ? "–" : pc(acc)}</div><div class="small muted">${att.length} questions answered</div></div>
    <div class="card kpi"><div class="lab">Mistakes to review</div><div class="big" style="color:${dueM ? "var(--pink)" : "inherit"}">${dueM}</div><div class="small muted"><a href="#mistakes">Open mistake memory</a></div></div>
    <div class="card kpi"><div class="lab">Chapters read</div><div class="big">${readN}/${CH.length}</div><div class="small muted">${dueC} flashcards due</div></div>
  </div>
  <div class="grid2">
    <div class="card"><h3>Today</h3>${todayTasks ? taskList(todayTasks) : `<p class="muted">No plan for today yet.</p><a class="btn pri" href="#plan">Build my study plan</a>`}</div>
    <div class="card"><h3>Work on next</h3>${weak.length ? weak.map(w => `<div class="mrow" style="grid-template-columns:minmax(0,1fr) auto"><div>${esc(TOP[w.t].name)} <span class="${level(w)[0]}">${pc(w.m)}</span></div><a class="btn sm" href="#practice-${w.t}">Drill</a></div>`).join("") : `<p class="muted">Answer a few questions and your weakest topics show up here.</p>`}
      <div class="row" style="margin-top:12px"><a class="btn hot" href="#practice">Quick practice</a><a class="btn" href="#mock">Mock exam</a><a class="btn" href="#cards">Flashcards</a><button class="btn" onclick="Tutor.open()">Ask the tutor</button></div></div>
  </div>
  <h2 style="margin-top:12px">Chapters</h2>
  <div class="chgrid">${CH.map(chCard).join("")}</div>`;
  bindTasks();
};
function chCard(c) {
  const st = chapterStats(c.id);
  return `<a class="chcard" href="#ch-${c.id}"><div class="row"><span class="code">${c.code}</span><span class="sp"></span>${S.read[c.id] ? `<span class="tag ok">read</span>` : ""}</div><h4 style="margin:6px 0 10px">${esc(c.title)}</h4><div class="bar"><i style="width:${st.n ? Math.round(st.m * 100) : 0}%;background:${barCol(st.m)}"></i></div><div class="small muted" style="margin-top:6px">${st.n ? "Mastery " + pc(st.m) + " · " + st.n + " answers" : "Not practised yet"}</div></a>`;
}

/* ───────── Chapters ───────── */
routes.chapters = () => {
  app.innerHTML = `<h1>Chapters</h1><p class="muted">Each chapter has a summary with a notes box per topic, key formulas, typical exam traps and review questions with model answers. The tutor can explain any part of it.</p><div class="chgrid">${CH.map(chCard).join("")}</div>`;
};
routes.chapter = (h) => {
  const c = CHMAP[h.slice(3)]; if (!c) return routes.chapters();
  const qs = AO.questions.filter(q => chOfTopic(q.t) === c.id).length;
  const topics = Object.keys(TOP).filter(t => TOP[t].s === c.id);
  app.innerHTML = `
  <p class="small"><a href="#chapters">← All chapters</a></p>
  <div class="row"><span class="code" style="font-size:20px">${c.code}</span><span class="sp"></span><button class="btn sm noprint" id="chTutor">Tutor: summarise this chapter</button><label class="row small"><input type="checkbox" id="readCb" ${S.read[c.id] ? "checked" : ""} style="width:20px;height:20px;accent-color:var(--pink)"> Mark as read</label></div>
  <h1>${esc(c.title)}</h1><p class="muted">${esc(c.reading)}</p>
  <div class="row scroll noprint" style="margin:10px 0 18px;flex-wrap:nowrap"><a class="chip" href="#sum">Summary</a><a class="chip" href="#fx">Formulas</a><a class="chip" href="#tr">Exam traps</a>${c.reflections.length ? `<a class="chip" href="#rf">Review questions</a>` : ""}<a class="chip" href="#practice-${c.id}">Practice ${qs} questions →</a></div>
  <div class="grid2" style="align-items:start">
    <div id="sum">${c.summary.map((s, i) => `<div class="card"><h3>${s.h}</h3>${s.b}<div class="row noprint" style="margin-top:6px"><button class="btn sm" data-ask="${i}">Ask the tutor about this</button></div><details class="notes" ${S.notes[c.id + "-t" + i] ? "open" : ""}><summary>My notes</summary><textarea data-n="${c.id}-t${i}" placeholder="Your own notes, examples, mnemonics… (saved automatically, the tutor can read them)">${esc(S.notes[c.id + "-t" + i] || "")}</textarea></details></div>`).join("")}</div>
    <div>
      <div class="card" id="fx"><h3>Key formulas</h3><table class="mini">${c.formulas.map(f => `<tr><td style="width:38%">${f[0]}</td><td>${f[1]}</td></tr>`).join("")}</table></div>
      <div class="card"><h3>Key takeaways</h3><ul>${c.takeaways.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
      <div class="card" id="tr"><h3>Exam traps</h3><ul>${c.traps.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
      <div class="card"><h3>Your mastery</h3>${topics.map(t => mrow(t)).join("")}</div>
    </div>
  </div>
  ${c.reflections.length ? `<h2 id="rf">Review questions</h2><p class="muted">Try to answer out loud or on paper first, then open the model answer and rate yourself – it feeds your strengths & weaknesses map.</p>${c.reflections.map((r, i) => reflBlock(c, r, i)).join("")}` : ""}`;
  $("#readCb").onchange = e => { S.read[c.id] = e.target.checked; save(); };
  $("#chTutor").onclick = () => Tutor.cmd("summary", c.id);
  $$("[data-ask]").forEach(b => b.onclick = () => { const sct = c.summary[+b.dataset.ask]; Tutor.send(`Explain the topic "${sct.h.replace(/<[^>]+>/g, "")}" for the exam: the core idea, the rule or formula, a short worked example with numbers, and one check question for me.`, "Explain: " + sct.h.replace(/<[^>]+>/g, ""), c.id); });
  $$("[data-n]").forEach(t => t.oninput = () => { S.notes[t.dataset.n] = t.value.slice(0, 5000); clearTimeout(t._t); t._t = setTimeout(save, 600); });
  bindRefl(c);
  $$('a[href^="#sum"],a[href^="#fx"],a[href^="#tr"],a[href^="#rf"]').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.getAttribute("href").slice(1))?.scrollIntoView({ behavior: "smooth" }); });
};
function reflBlock(c, r, i) {
  const k = c.id + "-" + i, v = S.refl[k];
  return `<details class="ref"><summary><span>${esc(r.q)}</span><span class="sp"></span>${v !== undefined ? `<span class="${v >= 1 ? "tag ok" : v > 0 ? "tag warn" : "tag hot"}">${v >= 1 ? "knew it" : v > 0 ? "partly" : "review"}</span>` : ""}</summary>
  <div class="ans">${r.a}<div class="row" style="margin-top:10px" data-k="${k}"><button class="btn sm" data-rt="${i}">Discuss with tutor</button><span class="small muted">How well could you answer it?</span><button class="btn sm" data-s="1">Fully</button><button class="btn sm" data-s="0.5">Partly</button><button class="btn sm" data-s="0">Not yet</button></div></div></details>`;
}
function bindRefl(c) {
  $$("[data-rt]").forEach(b => b.onclick = e => { e.stopPropagation(); const r = c.reflections[+b.dataset.rt]; Tutor.send(`Let me practise this review question: "${r.q}". Don't give me the answer yet – ask me to answer first, then grade my answer against the model answer and fill the gaps.`, "Practise: " + r.q, c.id); });
  $$("[data-k]").forEach(row => $$("button[data-s]", row).forEach(b => b.onclick = () => {
    const k = row.dataset.k, s = +b.dataset.s; S.refl[k] = s;
    const t = Object.keys(TOP).find(t => TOP[t].s === c.id);
    S.attempts.push({ id: "refl-" + k, t, ok: s, ts: Date.now(), m: "refl", c: 0 }); save();
    $$("button[data-s]", row).forEach(x => x.classList.remove("pri")); b.classList.add("pri"); toast("Saved");
  }));
}
function mrow(t) {
  const st = topicStats(t), lv = level(st);
  return `<div class="mrow"><div>${esc(TOP[t].name)}</div><div class="bar"><i style="width:${st.nAll ? Math.round(st.m * 100) : 0}%;background:${barCol(st.m)}"></i></div><div class="num small">${st.nAll ? pc(st.m) : "–"}</div><div><span class="${lv[0]}">${lv[1]}</span></div></div>`;
}

/* ───────── Practice ───────── */
let P = { chs: new Set(), topic: "", kind: "all", src: "both", weak: true, pool: [], cur: null, n: 0, ok: 0 };
routes.practice = (h) => {
  const arg = h.split("-").slice(1).join("-");
  if (arg) { P.chs = new Set(); P.topic = ""; if (CHMAP[arg]) P.chs.add(arg); else if (TOP[arg]) P.topic = arg; }
  P.n = 0; P.ok = 0;
  app.innerHTML = `<h1>Practice</h1>
  <div class="card flat noprint">
    <div class="row" id="chChips"><span class="small muted">Chapters:</span>${CH.map(c => `<button class="chip ${P.chs.has(c.id) ? "on" : ""}" data-c="${c.id}">${c.code}</button>`).join("")}</div>
    <div class="row" style="margin-top:10px">
      <label class="f">Topic<select id="pTopic"><option value="">All topics</option>${Object.keys(TOP).map(t => `<option value="${t}" ${P.topic === t ? "selected" : ""}>${TOP[t].s.toUpperCase()} · ${esc(TOP[t].name)}</option>`).join("")}</select></label>
      <label class="f">Kind<select id="pKind"><option value="all">All</option><option value="calc">Calculations</option><option value="concept">Concepts (T/F, MC, cases)</option></select></label>
      <label class="f">Source<select id="pSrc"><option value="both">Bank + generated</option><option value="bank">Quizzes, exercises & cases</option><option value="gen">Generated numbers only</option></select></label>
      <label class="row small" style="margin-top:18px"><input type="checkbox" id="pWeak" ${P.weak ? "checked" : ""} style="width:20px;height:20px;accent-color:var(--pink)"> Weak topics first</label>
    </div>
  </div>
  <div class="row" style="margin:6px 0 12px"><span id="pInfo" class="small muted"></span><span class="sp"></span><span id="pScore" class="small"></span></div>
  <div class="card" id="qbox"></div>
  <div class="row"><button class="btn pri" id="nextQ">Next question →</button><button class="btn" id="skipQ">Skip</button></div>`;
  $("#pKind").value = P.kind; $("#pSrc").value = P.src;
  $$("#chChips .chip").forEach(b => b.onclick = () => { const c = b.dataset.c; P.chs.has(c) ? P.chs.delete(c) : P.chs.add(c); b.classList.toggle("on"); P.topic = ""; $("#pTopic").value = ""; buildPool(); nextQ(); });
  $("#pTopic").onchange = e => { P.topic = e.target.value; buildPool(); nextQ(); };
  $("#pKind").onchange = e => { P.kind = e.target.value; buildPool(); nextQ(); };
  $("#pSrc").onchange = e => { P.src = e.target.value; buildPool(); nextQ(); };
  $("#pWeak").onchange = e => { P.weak = e.target.checked; buildPool(); nextQ(); };
  $("#nextQ").onclick = nextQ; $("#skipQ").onclick = nextQ;
  buildPool(); nextQ();
};
function inScope(t) { if (P.topic) return t === P.topic; return !P.chs.size || P.chs.has(chOfTopic(t)); }
function buildPool() {
  let items = [];
  if (P.src !== "gen" && P.kind !== "calc-only") items.push(...AO.questions.filter(q => inScope(q.t) && (P.kind === "all" || (P.kind === "calc") === isCalc(q))).map(q => ({ kind: "q", id: q.id, t: q.t })));
  if (P.src !== "bank" && P.kind !== "concept") items.push(...AO.generators.filter(g => inScope(g.t)).flatMap(g => [1, 2].map(() => ({ kind: "g", id: g.id, t: g.t }))));
  const seen = new Set(S.attempts.slice(-60).map(a => a.id));
  items = shuffle(items).map(it => { const st = topicStats(it.t); return { ...it, w: (P.weak ? (1 - st.m) * 2 + (st.nAll < 3 ? 0.6 : 0) : 1) + Math.random() * 0.8 - (seen.has(it.id) && it.kind === "q" ? 0.7 : 0) }; });
  items.sort((a, b) => b.w - a.w);
  P.pool = items;
  $("#pInfo").textContent = items.length ? `${AO.questions.filter(q => inScope(q.t)).length} bank questions + ${AO.generators.filter(g => inScope(g.t)).length} calculation generators in scope` : "";
}
function nextQ() {
  const box = $("#qbox"); if (!P.pool.length) { box.innerHTML = `<div class="empty">No questions match these filters.</div>`; return; }
  const it = P.pool.shift(); P.pool.push({ ...it, w: -1 });
  const q = it.kind === "g" ? genItem(it.id) : QMAP[it.id];
  P.cur = q;
  renderQuestion(box, q, { onDone: (ok, given) => { logAttempt(q, ok, given, "practice"); P.n++; P.ok += ok; $("#pScore").textContent = `This session: ${Math.round(P.ok * 10) / 10}/${P.n}`; } });
}

/* ───────── Mock exam ───────── */
let M = null;
routes.mock = () => {
  if (M && M.state !== "setup") return renderMock();
  const last = S.mocks.slice(-5).reverse();
  app.innerHTML = `<h1>Mock exam</h1>
  <p class="muted">Three parts: Part 1 true/false with justification (like the slide quizzes, 4 pts each), Part 2 multiple choice (3 pts), Part 3 case questions and calculations (consolidation, impairment, leases, bonds, ROCE/EVA/FCF). Questions come from the quizzes, in-class exercises and case sets plus freshly generated numbers. This is practice in the course's style – not a copy of the official exam format.</p>
  <div class="card"><div class="row">
    <label class="f">Format<select id="mFmt"><option value="full">Long – 90 min, ~90 pts</option><option value="half">Medium – 45 min, ~45 pts</option><option value="sprint">Sprint – 20 min, ~20 pts</option></select></label>
    <label class="f">Focus<select id="mFocus"><option value="all">All chapters</option><option value="weak">My weak topics</option>${CH.map(c => `<option value="${c.id}">${c.code} only</option>`).join("")}</select></label>
  </div><div class="row" style="margin-top:14px"><button class="btn hot" id="mStart">Start mock exam</button></div></div>
  <div class="card"><h3>Previous mocks</h3>${last.length ? `<table><tr><th>Date</th><th>Format</th><th class="num">Score</th><th class="num">%</th></tr>${last.map(m => `<tr><td>${fmtDate(m.ts)}</td><td>${esc(m.fmt)}</td><td class="num">${m.score.toFixed(1)}/${m.max}</td><td class="num">${pc(m.score / m.max)}</td></tr>`).join("")}</table>` : `<p class="muted">No mock exams yet.</p>`}</div>`;
  $("#mStart").onclick = () => startMock($("#mFmt").value, $("#mFocus").value, true);
};
function startMock(fmt, focus, extra) {
  const cfg = { full: { tf: 8, mc: 6, short: 40, min: 90 }, half: { tf: 4, mc: 3, short: 20, min: 45 }, sprint: { tf: 2, mc: 1, short: 8, min: 20 } }[fmt];
  const weakT = new Set(Object.keys(TOP).map(t => ({ t, ...topicStats(t) })).sort((a, b) => a.m - b.m).slice(0, 8).map(x => x.t));
  const ok = q => (extra || chOfTopic(q.t) !== "x") && (focus === "all" ? true : focus === "weak" ? weakT.has(q.t) || Math.random() < 0.25 : chOfTopic(q.t) === focus);
  const pick = (arr, n) => { const out = [], used = new Set(); for (const q of shuffle(arr)) { if (out.length >= n) break; const key = q.t; if (used.has(key) && arr.length > n * 2) continue; used.add(key); out.push(q); } return out; };
  const tf = pick(AO.questions.filter(q => q.type === "tf" && ok(q)), cfg.tf).map(q => ({ ...q, p: 4 }));
  const mc = pick(AO.questions.filter(q => q.type === "mcq" && ok(q)), cfg.mc).map(q => ({ ...q, p: 3 }));
  const short = []; let pts = 0;
  const bankShort = shuffle(AO.questions.filter(q => (q.type === "num" || q.type === "open") && ok(q)));
  const gens = shuffle(AO.generators.filter(g => (focus === "all" || focus === "weak" ? true : chOfTopic(g.t) === focus)));
  let gi = 0;
  for (const q of bankShort) { if (pts >= cfg.short) break; const p = Math.min(q.p || 5, 10); if (pts + p > cfg.short + 3) continue; short.push({ ...q, p }); pts += p; if (gens[gi] && Math.random() < 0.35 && pts < cfg.short - 4) { short.push({ ...genItem(gens[gi++].id), p: 4 }); pts += 4; } }
  while (pts < cfg.short && gens.length) { short.push({ ...genItem(gens[gi++ % gens.length].id), p: 4 }); pts += 4; }
  const items = [...tf.map(q => ({ part: 1, q })), ...mc.map(q => ({ part: 2, q })), ...short.map(q => ({ part: 3, q }))];
  M = { state: "run", fmt: { full: "Full", half: "Half", sprint: "Sprint" }[fmt], items, answers: {}, end: Date.now() + cfg.min * 6e4, min: cfg.min, self: {} };
  renderMock();
}
function renderMock() {
  const parts = { 1: "Part 1 – True / False: state the verdict and justify it", 2: "Part 2 – Multiple choice: mark the best answer", 3: "Part 3 – Cases & calculations" };
  const max = M.items.reduce((a, b) => a + b.q.p, 0);
  if (M.state === "run") {
    app.innerHTML = `<div class="card sticky row"><b>Mock exam · ${M.fmt}</b><span class="sp"></span><span class="timer" id="tmr"></span><button class="btn hot" id="mSubmit">Submit</button><button class="btn sm" id="mQuit">Abandon</button></div>
    <div class="card">${M.items.map((it, i) => (i === 0 || M.items[i - 1].part !== it.part ? `<h3 style="margin-top:${i ? 26 : 0}px">${parts[it.part]}</h3>` : "") + mockQ(it, i)).join("")}</div>
    <div class="row"><button class="btn hot" id="mSubmit2">Submit exam</button><span class="muted small">${max} points total</span></div>`;
    $$("[data-mi]").forEach(el => { el.oninput = el.onchange = () => { M.answers[el.dataset.mi + (el.dataset.sub || "")] = el.type === "radio" ? el.value : el.value; }; });
    const tick = () => { const left = Math.max(0, M.end - Date.now()); const t = $("#tmr"); if (!t) return; t.textContent = Math.floor(left / 6e4) + ":" + String(Math.floor(left / 1e3) % 60).padStart(2, "0"); t.style.color = left < 5 * 6e4 ? "var(--pink)" : ""; if (!left) { toast("Time's up!"); submitMock(); } };
    tick(); timers.push(setInterval(tick, 1000));
    $("#mSubmit").onclick = $("#mSubmit2").onclick = submitMock;
    $("#mQuit").onclick = () => { M = null; routes.mock(); };
    return;
  }
  // review
  const auto = mockScore();
  app.innerHTML = `<div class="card sticky row"><b>Results · ${M.fmt} mock</b><span class="sp"></span><span class="timer">${auto.score.toFixed(1)} / ${max}</span><button class="btn pri" id="mSave" ${M.saved ? "disabled" : ""}>${M.saved ? "Saved" : "Save to my progress"}</button><button class="btn sm" id="mNew">New mock</button></div>
  <p class="muted">Multiple choice and calculations are graded automatically. For true/false and case answers, compare with the model answer and award yourself points – be strict, like the examiner. Unsure? Use "Ask the tutor" on any question.</p>
  <div class="card">${M.items.map((it, i) => (i === 0 || M.items[i - 1].part !== it.part ? `<h3 style="margin-top:${i ? 26 : 0}px">${parts[it.part]}</h3>` : "") + mockReview(it, i)).join("")}</div>`;
  $$("[data-self]").forEach(b => b.onclick = () => { M.self[b.dataset.self] = +b.dataset.v; renderMock(); });
  $$("[data-mt]").forEach(b => b.onclick = () => { const i = +b.dataset.mt, q = M.items[i].q, a = M.answers[i]; Tutor.askAbout(q, q.type === "mcq" && a !== undefined ? q.opts[+a] : (TFL[a] || a || "(no answer)") + (M.answers[i + "e"] ? " – " + M.answers[i + "e"] : ""), mockItemScore(M.items[i], i)); });
  $("#mSave").onclick = saveMock; $("#mNew").onclick = () => { M = null; routes.mock(); };
}
function mockQ(it, i) {
  const q = it.q; let inp = "";
  if (q.type === "mcq") inp = `<div class="opts">${q.opts.map((o, k) => `<label class="opt row" style="flex-wrap:nowrap"><input type="radio" name="m${i}" value="${k}" data-mi="${i}" style="width:20px;height:20px;flex:none"> <span>${String.fromCharCode(97 + k)}) ${o}</span></label>`).join("")}</div>`;
  if (q.type === "num") inp = `<input type="text" inputmode="decimal" data-mi="${i}" placeholder="Answer${q.unit ? " (" + esc(q.unit) + ")" : ""}" style="margin-top:10px;width:220px">`;
  if (q.type === "tf") inp = `<div class="row" style="margin:10px 0">${["T", "F"].map(v => `<label class="chip row"><input type="radio" name="m${i}" value="${v}" data-mi="${i}" style="width:18px;height:18px"> ${TFL[v]}</label>`).join("")}</div><textarea data-mi="${i}" data-sub="e" placeholder="Justification…" style="min-height:80px"></textarea>`;
  if (q.type === "open") inp = `<textarea data-mi="${i}" placeholder="Your answer…" style="margin-top:10px"></textarea>`;
  return `<div class="mockq"><span class="tag pts">${q.p} pts</span><b>Question ${i + 1}.</b> <span class="q">${q.q}</span>${inp}</div>`;
}
function mockItemScore(it, i) {
  const q = it.q, a = M.answers[i];
  if (q.type === "mcq") return a !== undefined && +a === q.ans ? 1 : 0;
  if (q.type === "num") { const v = parseNum(a ?? ""); if (v === null) return 0; if (Math.abs(v - q.ans) <= q.tol + 1e-9 || (q.unit === "%" && Math.abs(v * 100 - q.ans) <= q.tol)) return 1; return Math.abs(v - q.ans) <= Math.max(q.tol * 5, Math.abs(q.ans) * 0.02) ? 0.5 : 0; }
  if (q.type === "tf") return a === q.ans ? 0.5 + 0.5 * (M.self[i] ?? 0) : 0;
  if (q.type === "open") return M.self[i] ?? 0;
}
function mockScore() { let score = 0; M.items.forEach((it, i) => score += mockItemScore(it, i) * it.q.p); return { score }; }
function mockReview(it, i) {
  const q = it.q, a = M.answers[i], s = mockItemScore(it, i), lbl = { T: "True", F: "False", U: "Uncertain" };
  let yours = "", model = "", selfUI = "";
  if (q.type === "mcq") { yours = a !== undefined ? q.opts[+a] : "–"; model = `Correct: ${String.fromCharCode(97 + q.ans)}) ${q.opts[q.ans]}. ${q.ex}`; }
  if (q.type === "num") { yours = esc(a || "–"); model = `Answer: <b>${fmtAns(q)}</b>. ${q.ex}`; }
  if (q.type === "tf") { yours = (lbl[a] || "–") + (M.answers[i + "e"] ? " – " + esc(M.answers[i + "e"]) : ""); model = /^(True|False|Uncertain)/.test(q.ex) ? q.ex : `Verdict: <b>${lbl[q.ans]}</b>. ${q.ex}`; if (a === q.ans) selfUI = selfBtns(i, "Explanation quality:"); }
  if (q.type === "open") { yours = esc(a || "–"); model = q.model; selfUI = selfBtns(i, "Your score:"); }
  const cls = s >= 1 ? "ok" : s > 0 ? "mid" : "no";
  return `<div class="mockq"><span class="tag pts">${(s * q.p).toFixed(1)} / ${q.p}</span><b>Question ${i + 1}.</b> <span class="q">${q.q}</span>
    <div class="small" style="margin-top:8px"><b>Your answer:</b> ${yours}</div><div class="fb ${cls}">${model}</div>${selfUI}<div class="row" style="margin-top:6px"><button class="btn sm" data-mt="${i}">Ask the tutor</button></div></div>`;
}
const selfBtns = (i, l) => `<div class="row" style="margin-top:8px"><span class="small muted">${l}</span>${[[1, "Full"], [0.5, "Half"], [0, "None"]].map(([v, t]) => `<button class="btn sm ${M.self[i] === v ? "pri" : ""}" data-self="${i}" data-v="${v}">${t}</button>`).join("")}</div>`;
function submitMock() { stopTimers(); M.state = "review"; renderMock(); window.scrollTo(0, 0); }
function saveMock() {
  const max = M.items.reduce((a, b) => a + b.q.p, 0), { score } = mockScore();
  M.items.forEach((it, i) => { const q = it.q; const given = q.type === "mcq" && M.answers[i] !== undefined ? q.opts[+M.answers[i]] : (M.answers[i] || "") + (M.answers[i + "e"] ? " – " + M.answers[i + "e"] : ""); if (M.answers[i] === undefined || M.answers[i] === "") return; logAttempt(q, mockItemScore(it, i), given, "mock"); });
  S.mocks.push({ ts: Date.now(), fmt: M.fmt, score, max }); M.saved = true; save(); toast("Mock saved – wrong answers went to your mistake memory (unanswered ones are skipped)"); renderMock();
}

/* ───────── Mistake memory ───────── */
const BOX_DAYS = [0, 1, 3, 7, 14];
let mFilter = "due";
routes.mistakes = () => {
  const all = Object.values(S.mistakes);
  const list = all.filter(m => mFilter === "due" ? !m.resolved && m.due <= Date.now() : mFilter === "open" ? !m.resolved : m.resolved).sort((a, b) => a.due - b.due);
  const byTopic = {}; all.filter(m => !m.resolved).forEach(m => byTopic[m.t] = (byTopic[m.t] || 0) + 1);
  app.innerHTML = `<h1>Mistake memory</h1>
  <p class="muted">Every question you get wrong lands here and comes back on a spaced schedule (now → 1 → 3 → 7 → 14 days). Answer it correctly four times in a row and it's marked as mastered. Add a note on <i>why</i> you got it wrong – that's what sticks.</p>
  <div class="row" style="margin-bottom:12px">${[["due", "Due now"], ["open", "All open"], ["done", "Mastered"]].map(([k, l]) => `<button class="chip ${mFilter === k ? "on" : ""}" data-f="${k}">${l} (${k === "due" ? all.filter(m => !m.resolved && m.due <= Date.now()).length : k === "open" ? all.filter(m => !m.resolved).length : all.filter(m => m.resolved).length})</button>`).join("")}</div>
  ${Object.keys(byTopic).length ? `<div class="card flat small"><b>Where your open mistakes cluster:</b> ${Object.entries(byTopic).sort((a, b) => b[1] - a[1]).map(([t, n]) => `<span class="tag hot">${esc(TOP[t]?.name)} · ${n}</span>`).join(" ")}</div>` : ""}
  <div id="mList">${list.length ? list.map(mistakeCard).join("") : `<div class="card empty">${mFilter === "due" ? "Nothing due right now. Nice." : "Nothing here yet."}</div>`}</div>`;
  $$("[data-f]").forEach(b => b.onclick = () => { mFilter = b.dataset.f; routes.mistakes(); });
  $$("[data-retry]").forEach(b => b.onclick = () => retryMistake(b.dataset.retry, b.dataset.fresh === "1"));
  $$("[data-note]").forEach(t => t.onchange = () => { S.mistakes[t.dataset.note].note = t.value.slice(0, 1000); save(); toast("Note saved"); });
  $$("[data-del]").forEach(b => b.onclick = () => { delete S.mistakes[b.dataset.del]; save(); routes.mistakes(); });
  $$("[data-mtut]").forEach(b => b.onclick = () => { const m = S.mistakes[b.dataset.mtut], q = itemFromMistake(m); if (q) Tutor.askAbout(q, m.given, 0, m.note); });
};
function mistakeCard(m) {
  const q = itemFromMistake(m); if (!q) return "";
  const k = esc(m.key);
  return `<div class="card" id="mk-${k}"><div class="row small"><span class="tag">${esc(TOP[m.t]?.name)}</span><span class="tag">${typeName[q.type]}</span>${m.n > 1 ? `<span class="tag hot">missed ${m.n}×</span>` : ""}<span class="tag">${m.resolved ? "mastered" : "step " + m.box + "/4"}</span><span class="sp"></span><span class="muted">${m.due > Date.now() ? "next review " + fmtDate(m.due) : "due now"}</span></div>
  <div class="q" style="margin:10px 0">${q.q}</div>
  <div class="small"><b>You answered:</b> ${esc(m.given || "–")}</div>
  <details style="margin-top:6px"><summary class="small" style="cursor:pointer">Show correct answer</summary><div class="fb info small">${q.type === "num" ? "Answer: <b>" + fmtAns(q) + "</b>. " + q.ex : q.type === "mcq" ? q.opts[q.ans] + ". " + q.ex : q.type === "tf" ? "Verdict: " + TFL[q.ans] + ". " + q.ex : q.model}</div></details>
  <textarea data-note="${k}" placeholder="Why did I get this wrong? (e.g. used book value instead of fair value, forgot the payment at commencement)" style="min-height:60px;margin-top:10px">${esc(m.note)}</textarea>
  <div class="row" style="margin-top:8px"><button class="btn pri sm" data-retry="${k}">Retry</button>${m.inst ? `<button class="btn sm" data-retry="${k}" data-fresh="1">Retry with new numbers</button>` : ""}<button class="btn sm" data-mtut="${k}">Ask the tutor why</button><span class="sp"></span><button class="btn sm" data-del="${k}">Remove</button></div>
  <div class="retry"></div></div>`;
}
function retryMistake(key, fresh) {
  const m = S.mistakes[key], card = document.getElementById("mk-" + key), box = $(".retry", card);
  const q = fresh ? genItem(m.id) : itemFromMistake(m);
  box.className = "retry card flat"; box.style.marginTop = "12px";
  renderQuestion(box, q, { onDone: (ok) => {
    S.attempts.push({ id: q.id, t: q.t, ok, ts: Date.now(), m: "review", c: isCalc(q) ? 1 : 0 });
    if (ok >= 0.75) { m.box++; if (m.box >= 4) { m.resolved = true; toast("Mastered – moved out of your queue"); } else toast("Correct – next review in " + BOX_DAYS[m.box] + " day(s)"); m.due = today0() + BOX_DAYS[Math.min(m.box, 4)] * DAY; }
    else { m.box = 0; m.n++; m.due = Date.now() + 6e5; toast("Back to step 0 – it'll come again soon"); }
    save();
  } });
}

/* ───────── Strengths & weaknesses ───────── */
routes.insights = () => {
  const att = S.attempts.filter(a => a.m !== "card" && a.m !== "refl");
  const calc = att.filter(a => a.c), conc = att.filter(a => !a.c);
  const avg = a => a.length ? a.reduce((x, y) => x + y.ok, 0) / a.length : null;
  const tops = Object.keys(TOP).map(t => ({ t, ...topicStats(t) }));
  const known = tops.filter(x => x.nAll >= 3).sort((a, b) => b.m - a.m);
  const refl = CH.flatMap(c => c.reflections.map((r, i) => S.refl[c.id + "-" + i])), rDone = refl.filter(v => v !== undefined);
  app.innerHTML = `<h1>Strengths & weaknesses</h1>
  <p class="muted">Mastery blends your recent answers per topic (newer answers count more; flashcards and reflection self-ratings count less) and starts at a neutral 50%. Topics need 3+ answers before they're rated.</p>
  <div class="grid kgrid" style="margin-bottom:16px">
    <div class="card kpi"><div class="lab">Calculations</div><div class="big">${avg(calc) === null ? "–" : pc(avg(calc))}</div><div class="small muted">${calc.length} answered</div></div>
    <div class="card kpi"><div class="lab">Concepts (T/F, MC, cases)</div><div class="big">${avg(conc) === null ? "–" : pc(avg(conc))}</div><div class="small muted">${conc.length} answered</div></div>
    <div class="card kpi"><div class="lab">Review questions</div><div class="big">${rDone.length}/${refl.length}</div><div class="small muted">${rDone.filter(v => v >= 1).length} answered fully</div></div>
    <div class="card kpi"><div class="lab">Mock exams</div><div class="big">${S.mocks.length ? pc(S.mocks[S.mocks.length - 1].score / S.mocks[S.mocks.length - 1].max) : "–"}</div><div class="small muted">${S.mocks.length ? "latest of " + S.mocks.length : "none yet"}</div></div>
  </div>
  <div class="grid2">
    <div class="card"><h3>Strongest</h3>${known.filter(x => x.m >= 0.6).slice(0, 4).map(x => `<div class="mrow" style="grid-template-columns:minmax(0,1fr) auto"><span>${esc(TOP[x.t].name)}</span><span class="tag ok">${pc(x.m)}</span></div>`).join("") || `<p class="muted">Not enough data yet.</p>`}</div>
    <div class="card"><h3>Needs work</h3>${known.filter(x => x.m < 0.6).slice(-4).reverse().map(x => `<div class="mrow" style="grid-template-columns:minmax(0,1fr) auto auto"><span>${esc(TOP[x.t].name)}</span><span class="${level(x)[0]}">${pc(x.m)}</span><a class="btn sm" href="#practice-${x.t}">Drill</a></div>`).join("") || `<p class="muted">Nothing weak yet – or not enough data.</p>`}</div>
  </div>
  <div class="card"><h3>Accuracy over time</h3><div class="fig" style="min-height:220px"><svg id="trend"></svg></div></div>
  <div class="card"><h3>Mastery map by topic</h3>${CH.map(c => `<h4 style="margin-top:14px"><span class="code">${c.code}</span> ${esc(c.title)}</h4>${Object.keys(TOP).filter(t => TOP[t].s === c.id).map(mrow).join("")}`).join("")}</div>`;
  const svg = $("#trend"); const ro = new ResizeObserver(() => draw());
  const draw = () => {
    if (!svg.isConnected) { ro.disconnect(); return; }
    const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
    const days = {}; att.forEach(a => { const d = iso(a.ts); (days[d] = days[d] || []).push(a.ok); });
    const pts = Object.entries(days).sort().slice(-30).map(([d, v]) => [d, v.reduce((x, y) => x + y, 0) / v.length, v.length]);
    if (pts.length < 2) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="currentColor" opacity=".6" font-size="14">Practise on two different days to see your trend</text>`; return; }
    const L = 36, R = 10, T = 10, B = 26, x = i => L + i * (W - L - R) / (pts.length - 1), y = v => T + (1 - v) * (H - T - B);
    svg.innerHTML = [0, 0.5, 1].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" opacity=".15"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${v * 100}%</text>`).join("")
      + `<polyline fill="none" stroke="var(--pink)" stroke-width="2.5" points="${pts.map((p, i) => x(i) + "," + y(p[1])).join(" ")}"/>`
      + pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p[1])}" r="4" fill="var(--pink)"><title>${p[0]}: ${pc(p[1])} of ${p[2]}</title></circle>`).join("")
      + (W > 520 ? `<text x="${L}" y="${H - 6}" font-size="11" fill="currentColor" opacity=".6">${pts[0][0]}</text><text x="${W - R}" y="${H - 6}" font-size="11" text-anchor="end" fill="currentColor" opacity=".6">${pts[pts.length - 1][0]}</text>` : "");
  };
  ro.observe(svg);
};

/* ───────── Study plan ───────── */
routes.plan = () => {
  const p = S.plan;
  app.innerHTML = `<h1>Study plan</h1>
  <p class="muted">The plan adapts to you: chapters you haven't read come first, weak topics get extra drills, mistakes and flashcards are reviewed regularly, and the final days are for mock exams. Rebuild it any time – ticks on past days are kept.</p>
  <div class="card"><div class="row">
    <label class="f">Exam date<input type="date" id="pExam" value="${p.exam}"></label>
    <label class="f">Study time per day<select id="pMins">${[45, 60, 90, 120, 180, 240].map(m => `<option value="${m}" ${+p.mins === m ? "selected" : ""}>${m >= 60 ? m / 60 + " h" : m + " min"}</option>`).join("")}</select></label>
    <button class="btn hot" id="pBuild" style="margin-top:18px">${p.days ? "Rebuild plan" : "Build plan"}</button>
  </div></div>
  <div id="planOut"></div>`;
  $("#pBuild").onclick = () => { const e = $("#pExam").value; if (!e) { toast("Pick your exam date first"); return; } S.plan.exam = e; S.plan.mins = +$("#pMins").value; buildPlan(); save(); renderPlan(); };
  renderPlan();
};
function buildPlan() {
  const start = today0(), exam = new Date(S.plan.exam + "T00:00").getTime();
  const nDays = Math.max(1, Math.round((exam - start) / DAY));
  const budget = S.plan.mins;
  const chs = CH.map(c => ({ c, st: chapterStats(c.id) }));
  const learn = []; chs.filter(x => !S.read[x.c.id]).forEach(x => { learn.push({ l: `Read ${x.c.code} summary, formulas & traps`, m: 30, h: "#ch-" + x.c.id }); if (x.c.reflections.length) learn.push({ l: `Answer ${x.c.code} review questions (rate yourself)`, m: 25, h: "#ch-" + x.c.id }); learn.push({ l: `Practise 10 ${x.c.code} questions`, m: 30, h: "#practice-" + x.c.id }); });
  const weakTopics = Object.keys(TOP).map(t => ({ t, ...topicStats(t) })).sort((a, b) => (a.nAll < 3 ? 0.5 : a.m) - (b.nAll < 3 ? 0.5 : b.m));
  const nMocks = nDays >= 10 ? 3 : nDays >= 5 ? 2 : nDays >= 2 ? 1 : 0;
  const finalStart = nDays - Math.max(nMocks * 2 - 1, Math.round(nDays * 0.25));
  const days = []; let li = 0, wi = 0, mockN = 0;
  for (let d = 0; d < nDays; d++) {
    const date = iso(start + d * DAY), tasks = []; let used = 0;
    const add = (l, m, h) => { tasks.push({ id: date + "|" + l, l, m, h }); used += m; };
    const last = d === nDays - 1;
    if (last && nDays > 1) { add("Light review: formula sheet + flashcards, no new topics", Math.min(60, budget), "#formulas"); add("Re-read your mistake notes", 20, "#mistakes"); days.push({ date, tasks }); continue; }
    if (d >= finalStart && mockN < nMocks && (d - finalStart) % 2 === 0) { add(`Mock exam #${mockN + 1} (90 min, timed)`, 90, "#mock"); add("Review mock & fix mistakes", 30, "#mistakes"); mockN++; }
    if (d > 0) add("Review due mistakes", 15, "#mistakes");
    if (d === finalStart && nDays > 3) add("Write your own one-page formula sheet by hand", 40, "#formulas");
    while (used < budget - 20 && li < learn.length) { const t = learn[li++]; add(t.l, t.m, t.h); }
    let guard = 0;
    while (used < budget - 20 && guard++ < 4) { const w = weakTopics[wi++ % weakTopics.length]; add(`Drill: ${TOP[w.t].name} (8 questions)`, 25, "#practice-" + w.t); }
    if (used < budget - 10) add("Flashcards (due cards)", 15, "#cards");
    days.push({ date, tasks });
  }
  S.plan.days = days;
}
function taskList(day) { return day.tasks.map(t => `<label class="task ${S.plan.done[t.id] ? "done" : ""}"><input type="checkbox" data-task="${esc(t.id)}" ${S.plan.done[t.id] ? "checked" : ""}><span class="tl">${esc(t.l)} <span class="muted small">· ${t.m} min</span> <a class="small" href="${t.h}">open</a></span></label>`).join(""); }
function bindTasks() { $$("[data-task]").forEach(cb => cb.onchange = () => { S.plan.done[cb.dataset.task] = cb.checked; cb.closest(".task").classList.toggle("done", cb.checked); save(); }); }
function renderPlan() {
  const out = $("#planOut"); const days = S.plan.days;
  if (!days) { out.innerHTML = `<div class="card empty">Set your exam date and build the plan.</div>`; return; }
  const all = days.flatMap(d => d.tasks), done = all.filter(t => S.plan.done[t.id]).length, td = iso(today0());
  out.innerHTML = `<div class="card flat row"><b>${done}/${all.length} tasks done</b><div class="bar sp"><i style="width:${all.length ? done / all.length * 100 : 0}%;background:var(--pink)"></i></div><span class="small muted">Exam ${fmtDate(new Date(S.plan.exam + "T00:00"))}</span></div>
  ${days.map(d => `<div class="card day ${d.date === td ? "today" : ""}" ${d.date < td ? 'style="opacity:.7"' : ""}><h4>${fmtDate(new Date(d.date + "T00:00"))}${d.date === td ? ` <span class="tag hot">today</span>` : ""}<span class="small muted">${d.tasks.reduce((a, b) => a + b.m, 0)} min</span></h4>${taskList(d)}</div>`).join("")}`;
  bindTasks();
}

/* ───────── Flashcards ───────── */
let F = { deck: "due", list: [], i: 0, flipped: false };
routes.cards = () => {
  const due = CARDS.filter(c => (S.cards[c.id]?.due || 0) <= Date.now()).length;
  app.innerHTML = `<h1>Flashcards</h1><p class="muted">Concepts and every formula from the chapters. Tap the card to flip, then rate yourself – cards you know come back less often.</p>
  <div class="row" style="margin-bottom:12px"><button class="chip ${F.deck === "due" ? "on" : ""}" data-d="due">Due (${due})</button><button class="chip ${F.deck === "all" ? "on" : ""}" data-d="all">All (${CARDS.length})</button>${CH.map(c => `<button class="chip ${F.deck === c.id ? "on" : ""}" data-d="${c.id}">${c.code}</button>`).join("")}</div>
  <div class="card flash" id="fc"></div>
  <div class="row" id="fcBtns" style="justify-content:center"></div>`;
  $$("[data-d]").forEach(b => b.onclick = () => { F.deck = b.dataset.d; routes.cards(); });
  F.list = shuffle(CARDS.filter(c => F.deck === "due" ? (S.cards[c.id]?.due || 0) <= Date.now() : F.deck === "all" ? true : c.ch === F.deck)); F.i = 0; showCard();
};
function showCard() {
  const fc = $("#fc"), btns = $("#fcBtns"); F.flipped = false;
  if (F.i >= F.list.length) { fc.innerHTML = `<div class="muted">No cards left in this deck${F.deck === "due" ? " – everything's reviewed" : ""}.</div>`; btns.innerHTML = ""; return; }
  const c = F.list[F.i];
  fc.innerHTML = `<div class="small muted">${CHMAP[c.ch]?.code} · ${F.i + 1}/${F.list.length}</div><div style="margin-top:10px;font-weight:600">${c.front}</div><div class="back hide">${c.back}</div><div class="small muted" style="margin-top:14px">tap to flip</div>`;
  btns.innerHTML = `<button class="btn" id="flipB">Show answer</button>`;
  const flip = () => { if (F.flipped) return; F.flipped = true; $(".back", fc).classList.remove("hide"); btns.innerHTML = `<button class="btn" data-r="0">Didn't know</button><button class="btn" data-r="1">Knew it</button><button class="btn pri" data-r="2">Easy</button>`; $$("[data-r]", btns).forEach(b => b.onclick = () => rateCard(c, +b.dataset.r)); };
  fc.onclick = flip; $("#flipB").onclick = flip;
}
function rateCard(c, r) {
  const st = S.cards[c.id] || { box: 0 };
  st.box = r === 0 ? 0 : Math.min(5, st.box + r); st.due = today0() + [0, 1, 3, 7, 14, 30][st.box] * DAY + (r === 0 ? Date.now() - today0() + 3e5 : 0);
  S.cards[c.id] = st; if (c.t) S.attempts.push({ id: c.id, t: c.t, ok: r ? 1 : 0, ts: Date.now(), m: "card", c: 0 }); save();
  F.i++; showCard();
}

/* ───────── Formula sheet ───────── */
routes.formulas = () => {
  app.innerHTML = `<div class="row"><h1 class="sp">Formula sheet</h1><button class="btn noprint" id="prB">Print</button></div>
  <p class="muted noprint">Tip: writing these out by hand is itself one of the best revision exercises. Discount factors: AF(r, n) = [1 − (1+r)<sup>−n</sup>]/r.</p>
  <div class="grid2" style="align-items:start">${CH.map(c => `<div class="card"><h3><span class="code">${c.code}</span> ${esc(c.title)}</h3><table class="mini">${c.formulas.map(f => `<tr><td style="width:40%">${f[0]}</td><td>${f[1]}</td></tr>`).join("")}</table></div>`).join("")}</div>`;
  $("#prB").onclick = () => { try { window.print(); } catch (e) { toast("Use your browser's print command"); } };
};

/* ───────── Labs ───────── */
routes.labs = () => {
  const inp = (id, l, v, w = 120, step = "any") => `<label class="f">${l}<input type="number" step="${step}" id="${id}" value="${v}" style="width:${w}px"></label>`;
  app.innerHTML = `<h1>Labs</h1><p class="muted">Calculators for the case types – change the inputs to build intuition and to check your own exam workings step by step.</p>
  <div class="card"><h3>Impairment test (IAS 36)</h3>
    <div class="row">${inp("Ica", "Carrying amount", 200000, 130)}${inp("Icf", "Cash flow p.a.", 40000, 120)}${inp("In", "Years", 5, 80, 1)}${inp("Ir", "Pre-tax rate %", 8, 100)}${inp("Itv", "Terminal growth % (blank = none)", "", 150)}${inp("Ifv", "Fair value", 150000, 130)}${inp("Ics", "Costs to sell", 0, 110)}</div>
    <table class="mini" style="margin-top:12px" id="Iout"></table></div>
  <div class="card"><h3>Lease (IFRS 16, lessee)</h3>
    <div class="row">${inp("Lp", "Payment p.a.", 9968, 110)}${inp("Ln", "Number of payments", 5, 90, 1)}${inp("Lr", "Rate %", 10, 80)}<label class="f">Timing<select id="Lt"><option value="adv">First payment at commencement</option><option value="arr">All at year end</option></select></label>${inp("Lidc", "Initial direct costs", 0, 110)}${inp("Linc", "Incentives received", 0, 110)}${inp("Llife", "Useful life (years)", 6, 90, 1)}</div>
    <div id="Lout" style="margin-top:12px"></div></div>
  <div class="grid2" style="align-items:start">
    <div class="card"><h3>Bond at amortised cost</h3>
      <div class="row">${inp("Bf", "Face value", 1000, 110)}${inp("Bc", "Coupon %", 5, 80)}${inp("Bn", "Years", 5, 70, 1)}${inp("Bp", "Net proceeds", 918, 110)}</div>
      <div id="Bout" style="margin-top:12px"></div></div>
    <div class="card"><h3>Purchase price allocation & NCI</h3>
      <div class="row">${inp("Gp", "Price paid", 190, 100)}${inp("Gpct", "% acquired", 100, 80)}${inp("Gbv", "Book value of net assets", 150, 120)}${inp("Gfv", "Fair-value step-ups", 30, 120)}</div>
      <table class="mini" style="margin-top:12px" id="Gout"></table>
      <h3 style="margin-top:18px">Equity method</h3>
      <div class="row">${inp("Ec", "Cost of investment", 60, 100)}${inp("Epct", "% held", 40, 70)}${inp("Ee0", "Associate equity at acquisition", 150, 120)}${inp("Ee1", "Associate equity now", 170, 120)}</div>
      <table class="mini" style="margin-top:12px" id="Eout"></table></div>
  </div>
  <div class="card"><h3>ROCE · DuPont · EVA</h3>
    <div class="row">${inp("Rs", "Sales", 206237, 120)}${inp("Rebit", "EBIT", 13230, 110)}${inp("Rt", "Tax rate %", 22.47, 90)}${inp("Rce", "Capital employed (avg.)", 91637.5, 130)}${inp("Rw", "WACC %", 6.2, 80)}</div>
    <table class="mini" style="margin-top:12px" id="Rout"></table></div>`;
  const v = id => { const x = $("#" + id).value; return x === "" ? NaN : +x; };
  const n0 = (x, d = 0) => isFinite(x) ? (+x).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–";
  const AF = (i, n) => i ? (1 - Math.pow(1 + i, -n)) / i : n;
  const tr = rows => rows.map(r => `<tr><td>${r[0]}</td><td class="num">${r[1]}</td></tr>`).join("");
  const calc = () => {
    // impairment
    { const ca = v("Ica"), cf = v("Icf"), n = Math.max(1, Math.round(v("In"))), i = v("Ir") / 100, g = v("Itv") / 100, fv = v("Ifv"), cs = v("Ics") || 0;
      let viu = cf * AF(i, n), tv = 0; if (isFinite(g) && i > g) { tv = cf * (1 + g) / (i - g) * Math.pow(1 + i, -n); viu += tv; }
      const fl = isFinite(fv) ? fv - cs : NaN, ra = Math.max(viu, isFinite(fl) ? fl : -Infinity), loss = Math.max(0, ca - ra);
      $("#Iout").innerHTML = tr([["Annuity factor AF(r, n)", AF(i, n).toFixed(4)], ["Value in use" + (tv ? " (incl. terminal value " + n0(tv) + ")" : ""), n0(viu)], ["Fair value less costs to sell", n0(fl)], ["Recoverable amount = max", "<b>" + n0(ra) + "</b>"], ["Impairment loss", loss ? `<b style="color:var(--pink)">${n0(loss)}</b>` : "none"], ["New annual depreciation (straight-line over " + n + " y)", n0(Math.min(ca, ra) / n)]]); }
    // lease
    { const p = v("Lp"), n = Math.max(1, Math.round(v("Ln"))), i = v("Lr") / 100, adv = $("#Lt").value === "adv", idc = v("Lidc") || 0, inc = v("Linc") || 0, life = v("Llife") || n;
      const nf = adv ? n - 1 : n, liab = p * AF(i, nf), rou = liab + (adv ? p : 0) + idc - inc, term = adv ? n - 1 || 1 : n, depY = Math.min(term, life), dep = rou / depY;
      let L = liab, rows = "", sumExp = 0;
      for (let y = 1; y <= nf; y++) { const it = L * i, cl = L + it - p; const d = y <= depY ? dep : 0; sumExp += it + d; rows += `<tr><td>${y}</td><td class="num">${n0(L)}</td><td class="num">${n0(it)}</td><td class="num">${n0(p)}</td><td class="num">${n0(Math.max(0, cl))}</td><td class="num">${n0(d)}</td><td class="num"><b>${n0(it + d)}</b></td></tr>`; L = cl; }
      $("#Lout").innerHTML = `<table class="mini">${tr([["Lease liability (PV of " + nf + " future payments)", "<b>" + n0(liab) + "</b>"], ["Right-of-use asset", "<b>" + n0(rou) + "</b>" + ` <span class="small muted">= ${n0(liab)}${adv ? " + " + n0(p) : ""}${idc ? " + " + n0(idc) : ""}${inc ? " − " + n0(inc) : ""}</span>`], ["Depreciation p.a. (over " + depY + " years = min(lease term, life))", n0(dep)]])}</table>
        <div class="scroll" style="margin-top:10px"><table class="mini"><tr><th>Year</th><th class="num">Opening liability</th><th class="num">Interest</th><th class="num">Payment</th><th class="num">Closing liability</th><th class="num">Depreciation</th><th class="num">P&L total</th></tr>${rows}</table></div>
        <p class="small muted">The P&L charge is highest in year 1 and falls over time (interest shrinks) – lease cost is front-loaded, and EBITDA no longer contains it.</p>`; }
    // bond
    { const F = v("Bf"), c = v("Bc") / 100, n = Math.max(1, Math.round(v("Bn"))), P = v("Bp");
      const pv = r => F * c * AF(r, n) + F * Math.pow(1 + r, -n); let lo = -0.5, hi = 1; for (let k = 0; k < 100; k++) { const m = (lo + hi) / 2; pv(m) > P ? lo = m : hi = m; } const e = lo;
      let ca = P, rows = ""; for (let y = 1; y <= n; y++) { const it = ca * e, cl = ca + it - F * c; rows += `<tr><td>${y}</td><td class="num">${n0(ca, 2)}</td><td class="num">${n0(it, 2)}</td><td class="num">${n0(F * c, 2)}</td><td class="num">${n0(cl, 2)}</td></tr>`; ca = cl; }
      $("#Bout").innerHTML = `<p>Effective interest rate: <b>${(e * 100).toFixed(4)}%</b> <span class="small muted">(coupon ${(c * 100).toFixed(2)}%)</span></p><div class="scroll"><table class="mini"><tr><th>Year</th><th class="num">Opening CA</th><th class="num">Interest expense</th><th class="num">Coupon paid</th><th class="num">Closing CA</th></tr>${rows}</table></div><p class="small muted">At maturity the carrying amount reaches the redemption amount (${n0(F)}), which is then repaid.</p>`; }
    // PPA
    { const P = v("Gp"), pct = v("Gpct") / 100, bv = v("Gbv"), fd = v("Gfv"), fv = bv + fd, gw = P - pct * fv;
      $("#Gout").innerHTML = tr([["Fair value of identifiable net assets", n0(fv, 1)], ["Share acquired × FV", n0(pct * fv, 1)], [gw >= 0 ? "Goodwill" : "Bargain purchase gain (P&L)", "<b>" + n0(Math.abs(gw), 1) + "</b>"], ["NCI (share of FV net assets)", n0((1 - pct) * fv, 1)], ["Excess of price over book value, split", n0(P - pct * bv, 1) + " = " + n0(pct * fd, 1) + " valuation diff. + " + n0(gw, 1) + " GW"]]); }
    // equity method
    { const c = v("Ec"), pct = v("Epct") / 100, e0 = v("Ee0"), e1 = v("Ee1"), ca = c + pct * (e1 - e0);
      $("#Eout").innerHTML = tr([["Implicit goodwill in the investment", n0(c - pct * e0, 1)], ["Share of equity change since acquisition", n0(pct * (e1 - e0), 1)], ["Carrying amount (investment in associates)", "<b>" + n0(ca, 1) + "</b>"]]) + `<tr><td colspan="2" class="small muted">The associate's equity already reflects its profits, OCI and dividends paid – so your share of the change is the whole adjustment.</td></tr>`; }
    // ROCE
    { const s = v("Rs"), eb = v("Rebit"), t = v("Rt") / 100, ce = v("Rce"), w = v("Rw") / 100, nop = eb * (1 - t), roce = nop / ce;
      $("#Rout").innerHTML = tr([["NOPAT = EBIT × (1 − t)", n0(nop, 1)], ["NOPAT margin", (nop / s * 100).toFixed(2) + "%"], ["CE turnover (sales / CE)", (s / ce).toFixed(3) + "×"], ["ROCE = margin × turnover", "<b>" + (roce * 100).toFixed(2) + "%</b>"], ["Spread ROCE − WACC", ((roce - w) * 100).toFixed(2) + " pp"], ["EVA = (ROCE − WACC) × CE", `<b style="color:${roce >= w ? "var(--good)" : "var(--pink)"}">${n0((roce - w) * ce, 1)}</b>`]]); }
  };
  $$("#app input, #app select").forEach(i => i.addEventListener("input", calc));
  calc();
};

/* ───────── Search ───────── */
routes.search = () => {
  const term = (decodeURIComponent((location.hash.split("search-")[1] || "")).toLowerCase()).trim();
  const strip = h => h.replace(/<[^>]+>/g, " ");
  const hits = [];
  if (term.length > 1) {
    CH.forEach(c => { c.summary.forEach(s => { if (strip(s.h + s.b).toLowerCase().includes(term)) hits.push({ h: "#ch-" + c.id, l: `${c.code} · ${strip(s.h)}`, k: "Summary" }); }); c.formulas.forEach(f => { if (strip(f[0] + f[1]).toLowerCase().includes(term)) hits.push({ h: "#ch-" + c.id, l: `${c.code} · ${f[0]}`, k: "Formula" }); }); c.reflections.forEach(r => { if (strip(r.q + r.a).toLowerCase().includes(term)) hits.push({ h: "#ch-" + c.id, l: `${c.code} · ${r.q}`, k: "Review question" }); }); });
    AO.questions.forEach(q => { if (strip(q.q + " " + (q.ex || q.model || "")).toLowerCase().includes(term)) hits.push({ h: "#practice-" + q.t, l: strip(q.q).slice(0, 140), k: "Question · " + (TOP[q.t]?.name || "") }); });
  }
  app.innerHTML = `<h1>Search: “${esc(term)}”</h1>${hits.length ? hits.slice(0, 60).map(x => `<a class="card" style="display:block;text-decoration:none;color:inherit" href="${x.h}"><span class="tag">${esc(x.k)}</span> ${esc(x.l)}</a>`).join("") : `<div class="card empty">No matches.</div>`}`;
};
$("#searchForm").onsubmit = e => { e.preventDefault(); const v = $("#searchIn").value.trim(); if (v) location.hash = "search-" + encodeURIComponent(v); };

/* ───────── Progress data ───────── */
routes.data = () => {
  app.innerHTML = `<h1>Progress data</h1>
  <div class="card"><p><b>Where your progress is stored:</b> ${esc(syncNote)}. ${docRef ? "Your answers, mistakes and plan follow you across devices when you open this page in Claude." : "Progress lives in this browser. Use the backup below to move it to another device or browser."}</p>
  <p class="small muted">${S.attempts.length} answers · ${Object.keys(S.mistakes).length} mistakes · ${S.mocks.length} mocks · ${Object.keys(S.cards).length} flashcards reviewed</p></div>
  <div class="card"><h3>Backup / move to another device</h3><p class="small muted">Copy the code, then paste it into this page on the other device and press Import.</p>
  <textarea id="dataTx" style="min-height:140px;font-family:monospace;font-size:12px"></textarea>
  <div class="row" style="margin-top:8px"><button class="btn" id="dExp">Show backup code</button><button class="btn" id="dCopy">Copy</button><button class="btn pri" id="dImp">Import pasted code</button><span class="sp"></span><button class="btn" id="dReset">Reset all progress…</button></div>
  <div id="dConf" class="fb no hide">This deletes all answers, mistakes, plan and flashcard progress. <button class="btn sm hot" id="dReset2">Yes, reset</button> <button class="btn sm" id="dCancel">Cancel</button></div></div>
  <div class="card"><h3>My chapter notes</h3><p class="small muted">${Object.values(S.notes).filter(x => x && x.trim()).length} notes written. The tutor reads the notes of the chapter you're asking about.</p><button class="btn" id="dNotes">Copy all my notes</button></div>
  <div class="card small muted"><b>About the content.</b> Built from the IFRS slide decks Topics 1–5 (Fall 2024), the slide quizzes and in-class exercises, the case sets for Topics 1–5 (incl. the official Topic 1 solutions) and figures from the L'Oréal 2021 URD and the Volkswagen 2021 statements used in the cases. Answers to cases without an official solution were worked out for this hub – check the stated assumptions (e.g. the SEAT terminal value). Topic 6 (sustainability reporting) is not included because no material was provided. Not an official course document.</div>`;
  $("#dExp").onclick = () => { $("#dataTx").value = JSON.stringify(S); };
  $("#dNotes").onclick = async () => { const out = CH.map(c => { const rows = Object.entries(S.notes).filter(([k, v]) => k.startsWith(c.id + "-") && v.trim()); return rows.length ? `== ${c.code} ${c.title} ==\n` + rows.map(([k, v]) => { const sct = c.summary[+k.split("-t")[1]]; return (sct ? sct.h.replace(/<[^>]+>/g, "") + ":\n" : "") + v.trim(); }).join("\n\n") : ""; }).filter(Boolean).join("\n\n"); try { await navigator.clipboard.writeText(out || "(no notes yet)"); toast("Notes copied"); } catch (e) { $("#dataTx").value = out; toast("Copy blocked – notes are in the box above"); } };
  $("#dCopy").onclick = async () => { if (!$("#dataTx").value) $("#dataTx").value = JSON.stringify(S); try { await navigator.clipboard.writeText($("#dataTx").value); toast("Copied"); } catch (e) { $("#dataTx").select(); toast("Select & copy manually"); } };
  $("#dImp").onclick = () => { try { const o = JSON.parse($("#dataTx").value); if (!o || !Array.isArray(o.attempts)) throw 0; S = Object.assign(blank(), o); save(); toast("Imported"); routes.data(); } catch (e) { toast("That doesn't look like a valid backup"); } };
  $("#dReset").onclick = () => $("#dConf").classList.remove("hide");
  $("#dCancel").onclick = () => $("#dConf").classList.add("hide");
  $("#dReset2").onclick = () => { S = blank(); save(); toast("Progress reset"); routes.data(); };
};

/* ───────── Tutor (chatbot) ───────── */
const Tutor = (() => {
  const KEYK = "aoe-tutor-key", MODK = "aoe-tutor-model", DEFAULT_MODEL = "claude-sonnet-5-5";
  const conv = {}; let ctx = "all", busy = false, ctrl = null, sample;
  const plain = html => { const d = document.createElement("div"); d.innerHTML = html; return d.textContent.replace(/\s+/g, " ").trim(); };
  const lsGet = k => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const lsSet = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} };
  const curChapter = () => { const h = (location.hash || "").slice(1); if (h.startsWith("ch-") && CHMAP[h.slice(3)]) return h.slice(3); const a = h.split("-")[1]; if (h.startsWith("practice-")) { if (CHMAP[a]) return a; if (TOP[a]) return TOP[a].s; } return null; };

  function context(id) {
    if (id === "all") return "COURSE OVERVIEW (all chapters)\n" + CH.map(c => `## ${c.code} ${c.title}\nTopics: ${c.summary.map(s => plain(s.h)).join("; ")}\nFormulas: ${c.formulas.map(f => plain(f[0]) + ": " + plain(f[1])).join(" | ")}\nTakeaways: ${c.takeaways.join(" | ")}\nTraps: ${c.traps.join(" | ")}`).join("\n\n");
    const c = CHMAP[id], parts = [`CHAPTER ${c.code}: ${c.title} (reading: ${c.reading})`];
    c.summary.forEach(s => parts.push(`## ${plain(s.h)}\n${plain(s.b)}`));
    parts.push("FORMULAS:\n" + c.formulas.map(f => `${plain(f[0])}: ${plain(f[1])}`).join("\n"));
    parts.push("TAKEAWAYS: " + c.takeaways.join(" | "));
    parts.push("EXAM TRAPS: " + c.traps.join(" | "));
    parts.push("REVIEW QUESTIONS WITH MODEL ANSWERS:\n" + c.reflections.map(r => `- ${plain(r.q)} → ${plain(r.a)}`).join("\n"));
    const qs = AO.questions.filter(q => chOfTopic(q.t) === id && (q.type === "num" || q.type === "open"));
    parts.push("CASES & EXERCISES FROM THE COURSE (with answer keys):\n" + qs.map(q => `- [${q.src}] ${plain(q.q)} → ${q.type === "num" ? "Answer " + q.ans + (q.unit ? " " + q.unit : "") + ". " + plain(q.ex) : plain(q.model)}`).join("\n"));
    return parts.join("\n\n");
  }
  function myNotes(id) {
    return Object.entries(S.notes || {}).filter(([k, v]) => (id === "all" || k.startsWith(id + "-")) && v && v.trim()).map(([k, v]) => { const c = CHMAP[k.split("-")[0]], sct = c && c.summary[+k.split("-t")[1]]; return `(${c ? c.code : ""}${sct ? " · " + plain(sct.h) : ""}) ${v.trim()}`; }).join("\n");
  }
  function weakInfo() {
    const w = Object.keys(TOP).map(t => ({ t, ...topicStats(t) })).filter(x => x.nAll >= 3 && x.m < 0.6).map(x => TOP[x.t].name);
    return w.length ? "\nThe student's weakest topics so far (from the practice data): " + w.join(", ") + "." : "";
  }
  function system(id) {
    const n = $("#tuNotes") && $("#tuNotes").checked ? myNotes(id) : "";
    return `You are a patient exam tutor for Carl's EBS course "Accounting Information & Operational Excellence" (IFRS part, Prof. Dr. Paul Pronobis, Topics 1–5). Ground your answers in the course material below and standard IFRS consistent with it; use the course's terms (ROU asset, CGU, recoverable amount, NCI, PPA, NOPAT, capital employed). Be concise. Show calculations step by step with the numbers plugged in, and journal entries or balance-sheet/P&L impacts where useful. For true/false statements give the verdict first, then the justification. When quizzing, ask ONE question at a time, wait for the answer, then grade it and give the model answer. If something is not covered by the material or depends on an assumption, say so. Answer in the language the student writes in. Plain text only: **bold** sparingly, short lines, '- ' for lists, no tables, no LaTeX.${weakInfo()}\n\n=== COURSE MATERIAL ===\n${context(id)}` + (n ? `\n\n=== CARL'S OWN NOTES ===\n${n}` : "");
  }
  const fmt = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
  const CMDS = {
    summary: ["Summarise", "Summarise this chapter for exam revision: the 6–8 points I must know, the key formulas, and the two traps that cost the most points."],
    quiz: ["Quiz me", "Quiz me on this chapter: one exam-style question at a time (mix true/false with justification, multiple choice and short calculations). Wait for my answer before the next one."],
    tf: ["True/False drill", "Give me one true/false statement in the style of the slide quizzes for this chapter. Wait for my verdict and justification, then grade it out of 4 points."],
    calc: ["New case", "Create a new case exercise like the course's cases for this chapter, with fresh numbers. Wait for my answer, then show the full worked solution (with the balance sheet / P&L impact)."],
    explain: ["Explain simply", "Explain the hardest idea of this chapter simply, with one intuitive example, then ask me one quick check question."],
    cheat: ["Cheat sheet", "Write the most compact cheat-sheet version of this chapter (formulas + one-line rules + journal entries), short enough to copy by hand."]
  };

  async function backend() {
    if (sample === undefined) { sample = null; try { if (window.claude && window.claude.use) sample = (await window.claude.use("sample")) || null; } catch (e) { sample = null; } }
    if (sample) return { kind: "claude" };
    if (lsGet(KEYK)) return { kind: "api" };
    return null;
  }
  async function callApi(sys, msgs, onText, signal) {
    const res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal,
      headers: { "content-type": "application/json", "x-api-key": lsGet(KEYK), "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
      body: JSON.stringify({ model: lsGet(MODK) || DEFAULT_MODEL, max_tokens: 2000, system: sys, messages: msgs, stream: true }) });
    if (!res.ok) { let m = "HTTP " + res.status; try { const j = await res.json(); m = (j.error && j.error.message) || m; } catch (e) {} throw { text: "API error: " + m + (res.status === 401 ? " – check your API key in the tutor settings." : res.status === 404 ? " – check the model name in the tutor settings." : "") }; }
    const rd = res.body.getReader(), dec = new TextDecoder(); let buf = "", text = "";
    for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let k;
      while ((k = buf.indexOf("\n")) >= 0) { const line = buf.slice(0, k).trim(); buf = buf.slice(k + 1); if (!line.startsWith("data:")) continue;
        try { const ev = JSON.parse(line.slice(5)); if (ev.type === "content_block_delta" && ev.delta && ev.delta.text) { text += ev.delta.text; onText(text); } if (ev.type === "error") throw { text: "API error: " + (ev.error && ev.error.message) }; } catch (e) { if (e && e.text) throw e; } } }
    return text;
  }

  function render() {
    const d = $("#tutor"); if (!d) return;
    $("#tuCtx").innerHTML = `<option value="all">All chapters</option>` + CH.map(c => `<option value="${c.id}">${c.code} · ${esc(c.title)}</option>`).join("");
    $("#tuCtx").value = ctx;
    const list = conv[ctx] || [], log = $("#tuLog");
    if (!list.length) log.innerHTML = `<p class="muted small">${ctx === "all" ? "Ask anything about the course, or pick a chapter above for focused help." : "Pick a command or ask your own question. The tutor knows this chapter's summary, formulas, traps, review questions and cases – and your notes."}</p>`;
    else log.innerHTML = list.map(m => `<div class="msg ${m.role === "user" ? "u" : "a"}${m.err ? " err" : ""}">${m.role === "user" ? esc(m.show || m.content) : fmt(m.content)}</div>`).join("");
    log.scrollTop = log.scrollHeight;
  }
  function settings(show) {
    const box = $("#tuSet"); box.classList.toggle("hide", !show); if (!show) return;
    const inClaude = !!sample;
    box.innerHTML = `<div class="small">${inClaude ? `<b>Connected through Claude</b> – the tutor uses your Claude account, nothing to set up.` : `<b>Connect the tutor.</b> Opened as a Claude artifact, the tutor works automatically. On GitHub Pages or locally, paste an Anthropic API key (console.anthropic.com) – it is stored only in this browser and sent only to api.anthropic.com.`}</div>
      ${inClaude ? "" : `<label class="f" style="margin-top:8px">API key<input type="password" id="tuKey" placeholder="sk-ant-…" value="${esc(lsGet(KEYK))}" autocomplete="off"></label>
      <label class="f" style="margin-top:6px">Model<input type="text" id="tuModel" value="${esc(lsGet(MODK) || DEFAULT_MODEL)}"></label>
      <div class="row" style="margin-top:8px"><button class="btn sm pri" id="tuSave">Save</button><button class="btn sm" id="tuForget">Remove key</button></div>`}`;
    if (!inClaude) {
      $("#tuSave").onclick = () => { lsSet(KEYK, $("#tuKey").value.trim()); lsSet(MODK, $("#tuModel").value.trim()); settings(false); toast("Tutor connected"); };
      $("#tuForget").onclick = () => { lsSet(KEYK, ""); $("#tuKey").value = ""; toast("Key removed from this browser"); };
    }
  }
  function build() {
    if ($("#tutor")) return;
    const fab = document.createElement("button"); fab.id = "tuFab"; fab.className = "tufab noprint"; fab.innerHTML = `<i></i>Tutor`; fab.onclick = () => open(); document.body.appendChild(fab);
    const d = document.createElement("aside"); d.id = "tutor"; d.className = "tutor hide noprint"; d.setAttribute("aria-label", "Study tutor");
    d.innerHTML = `<header><div class="row" style="flex-wrap:nowrap"><b style="font-family:'Space Grotesk',sans-serif;font-size:18px">Tutor</b><select id="tuCtx" aria-label="Chapter" style="min-height:36px;padding:4px 8px;font-size:14px;flex:1"></select><button class="btn sm" id="tuGear" title="Settings" aria-label="Tutor settings">⚙</button><button class="btn sm" id="tuClose" aria-label="Close tutor">✕</button></div>
      <div id="tuSet" class="card flat hide" style="margin:10px 0 0;padding:12px"></div>
      <div class="tucmds" id="tuCmds">${Object.entries(CMDS).map(([k, v]) => `<button type="button" data-tc="${k}">${v[0]}</button>`).join("")}<button type="button" data-tc="clear">Clear</button></div></header>
      <div class="tulog" id="tuLog" aria-live="polite"></div>
      <label class="row small muted" style="padding:0 14px 6px;gap:6px"><input type="checkbox" id="tuNotes" checked style="width:18px;height:18px;accent-color:var(--pink)"> Include my notes</label>
      <form id="tuForm"><textarea id="tuIn" placeholder="Ask a question or paste a case…" aria-label="Message"></textarea><button class="btn hot" id="tuSend">Send</button></form>`;
    document.body.appendChild(d);
    $("#tuClose").onclick = close;
    $("#tuGear").onclick = async () => { await backend(); settings($("#tuSet").classList.contains("hide")); };
    $("#tuCtx").onchange = e => { ctx = e.target.value; render(); };
    $$("[data-tc]", d).forEach(b => b.onclick = () => b.dataset.tc === "clear" ? (conv[ctx] = [], ctrl && ctrl.abort(), render()) : cmd(b.dataset.tc));
    $("#tuForm").onsubmit = e => { e.preventDefault(); const v = $("#tuIn").value; $("#tuIn").value = ""; send(v); };
    $("#tuIn").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#tuForm").requestSubmit(); } };
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !d.classList.contains("hide")) close(); });
  }
  function open(id) {
    build(); const c = id || curChapter(); if (c) ctx = c;
    $("#tutor").classList.remove("hide"); document.body.classList.add("tu-open"); render(); setTimeout(() => $("#tuIn").focus(), 50);
  }
  function close() { $("#tutor").classList.add("hide"); document.body.classList.remove("tu-open"); }
  async function send(text, show, id) {
    text = (text || "").trim(); if (!text) return;
    open(id); if (busy) { toast("The tutor is still answering…"); return; }
    const chap = ctx, list = conv[chap] = conv[chap] || [];
    list.push({ role: "user", content: text, show });
    const be = await backend();
    if (!be) { list.push({ role: "assistant", content: "The tutor isn't connected yet. Open this hub as a Claude artifact (works automatically) or add your Anthropic API key under ⚙ settings.", err: true }); render(); settings(true); return; }
    const reply = { role: "assistant", content: "Thinking…" }; list.push(reply); render();
    busy = true; $("#tuSend").disabled = true;
    const msgs = list.filter(m => !m.err && m !== reply).map(m => ({ role: m.role, content: m.content }));
    const sys = system(chap); ctrl = new AbortController();
    const onText = t => { reply.content = t; if (chap === ctx) render(); };
    try {
      if (be.kind === "claude") { const m2 = msgs.map(x => ({ ...x })); m2[0] = { role: "user", content: sys + "\n\n=== STUDENT ===\n" + m2[0].content }; const r = await sample(m2, { cache: false, signal: ctrl.signal, onText: ({ text }) => onText(text) }); reply.content = (r && r.text) || reply.content; }
      else reply.content = await callApi(sys, msgs, onText, ctrl.signal) || reply.content;
    } catch (e) {
      reply.err = true;
      reply.content = e && e.name === "AbortError" ? "Stopped." : e && e.code === "not_granted" ? "The tutor needs your permission to ask Claude – allow it and try again." : e && e.code === "rate_limited" ? "Too many requests right now – wait a minute and try again." : (e && e.text) || "Something went wrong – check your connection and try again.";
    }
    busy = false; $("#tuSend").disabled = false; if (chap === ctx) render();
  }
  function cmd(k, id) { const c = CMDS[k]; if (c) send(c[1], c[0], id); }
  function askAbout(q, given, ok, note) {
    const ans = q.type === "num" ? fmtAns(q) + ". " + plain(q.ex) : q.type === "mcq" ? plain(q.opts[q.ans]) + ". " + plain(q.ex) : q.type === "tf" ? TFL[q.ans] + ". " + plain(q.ex) : plain(q.model);
    const t = `I just worked on this question${q.src ? " (" + q.src + ")" : ""}:\n"${plain(q.q)}"\nMy answer: ${given ? String(given).slice(0, 800) : "(none)"}${ok !== undefined ? " (scored " + Math.round((ok || 0) * 100) + "%)" : ""}\nAnswer key: ${ans}${note ? "\nMy note on why I got it wrong: " + note : ""}\n\nExplain where my reasoning goes wrong (or confirm it's right), walk me through the solution step by step, and give me one similar question with new numbers to check I've got it.`;
    send(t, "Help with: " + plain(q.q).slice(0, 90) + (plain(q.q).length > 90 ? "…" : ""), TOP[q.t] ? TOP[q.t].s : undefined);
  }
  return { open, close, send, cmd, askAbout, init: build };
})();
window.Tutor = Tutor;
Tutor.init();
updateBadge();
route();
}
