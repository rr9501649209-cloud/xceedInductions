const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d){ try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const ICONS = {
  home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', book:'<path d="M5 4h14v16H7a2 2 0 010-4h12M5 4v14"/>',
  check:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>', users:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0112 0M16 5a3 3 0 010 6M18 14a5 5 0 013 5"/>',
  chart:'<path d="M5 20v-8M12 20V4M19 20v-5"/>', search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>',
  spark:'<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>', moon:'<path d="M20 14A8 8 0 0110 4a8 8 0 1010 10z"/>',
  bell:'<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>', chev:'<path d="M6 9l6 6 6-6"/>', menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  trophy:'<path d="M8 4h8v6a4 4 0 01-8 0zM8 6H4a4 4 0 004 5M16 6h4a4 4 0 01-4 5M12 14v4M8 20h8"/>',
  copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V4h11"/>', info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h0"/>',
  like:'<path d="M7 11v9H4v-9zM7 11l4-7c2 0 3 1 2 4l-.5 2H19a2 2 0 012 2l-2 7a2 2 0 01-2 1H7"/>', chat:'<path d="M4 5h16v11H9l-5 4z"/>',
  down:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', play:'<path d="M8 5l11 7-11 7z"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

const state = { section:'home', page:'', filter:'all', day:null, open:null, done:store.get('done', []), threads:['How do I find h-parameters quickly?','Is resonance part of the mid-sem?'], play:[] };

const date = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
const dueLabel = n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : date(n).toLocaleDateString('en-IN', {weekday:'short', day:'numeric', month:'short'});
const isDone = id => state.done.includes(id);
const pending = () => TASKS.filter(t => !isDone(t.id));
const initials = n => n.replace('Dr ', 'D ').split(' ').map(w => w[0]).join('').slice(0,2);

function renderNav(){
  const count = id => id === 'assess' && pending().length ? `<span class="count" title="Pending">${pending().length}</span>` : '';
  $('#nav').innerHTML = SECTIONS.map(s => {
    const open = state.open === s.id;
    return `<button class="nav-item ${state.section === s.id ? 'on' : ''}" data-section="${s.id}" ${s.pages.length ? `aria-expanded="${open}"` : ''}>
      ${icon(s.icon)}${s.label}${count(s.id)}${s.pages.length ? `<span class="caret">${icon('chev')}</span>` : ''}</button>
      ${open && s.pages.length ? `<div class="sub">${s.pages.map(([p,l]) => `<button class="${state.page === p ? 'on' : ''}" data-go="${s.id}/${p}">${l}</button>`).join('')}</div>` : ''}`;
  }).join('');
  $('#bottom').innerHTML = SECTIONS.map(s => `<button class="${state.section === s.id ? 'on' : ''}" data-go="${s.id}">${icon(s.icon)}${s.label}</button>`).join('');
  const current = SECTIONS.find(s => s.id === state.section);
  $('#tabs').innerHTML = current.pages.map(([p,l]) => `<button role="tab" aria-selected="${state.page === p}" class="${state.page === p ? 'on' : ''}" data-go="${current.id}/${p}">${l}</button>`).join('');
}

const taskRow = t => `<div class="task ${isDone(t.id) ? 'done' : ''}">
  <input type="checkbox" data-done="${t.id}" ${isDone(t.id) ? 'checked' : ''} aria-label="Mark ${esc(t.title)} as done">
  <button data-task="${t.id}"><b>${esc(t.title)}</b><small>Due ${dueLabel(t.due)}, ${t.info}</small></button></div>`;

const fileBtn = (f, i) => `<button class="file" data-file="${i}"><span class="ft">${f.kind}</span><span><b>${esc(f.name)}</b><small>${f.meta}</small></span>${icon('down')}</button>`;

function postHTML(p){
  return `<article class="box post ${p.pinned ? 'pinned' : ''}">
    <div class="who"><span class="av">${initials(p.who)}</span><div><b>${esc(p.who)}</b> ${p.pinned ? '<span class="tag warn">Pinned</span>' : ''}<small>${p.when}</small></div></div>
    <p>${esc(p.text)}</p>${p.file !== undefined ? fileBtn(FILES[p.file], p.file) : ''}
    <div class="acts"><button class="${p.liked ? 'liked' : ''}" data-like="${p.id}" aria-pressed="${!!p.liked}">${icon('like')}Like ${p.likes || ''}</button>
    <button data-comment="${p.id}">${icon('chat')}Comment ${p.comments.length || ''}</button></div>
    ${p.showComments ? `<div class="comments">${p.comments.map(c => `<div><b>You</b> ${esc(c)}</div>`).join('')}
      <form class="row-form" data-form="comment" data-id="${p.id}"><input name="text" placeholder="Write a comment" aria-label="Comment" required><button class="btn">Post</button></form></div>` : ''}
  </article>`;
}

function weekHTML(){
  const days = [...Array(7).keys()].map(n => {
    const due = pending().filter(t => t.due === n);
    return `<button class="day ${state.day === n ? 'on' : ''}" data-day="${n}" aria-pressed="${state.day === n}" aria-label="${dueLabel(n)}, ${due.length} due">
      <small>${n ? date(n).toLocaleDateString('en-IN',{weekday:'short'}) : 'Today'}</small><b>${date(n).getDate()}</b>
      <span class="dots">${due.map(t => `<u class="${t.type === 'quizzes' ? 'quiz' : ''}"></u>`).join('')}</span></button>`;
  }).join('');
  const picked = state.day === null ? '' : (pending().filter(t => t.due === state.day).map(taskRow).join('') || '<p class="mute" style="padding:8px 0">Nothing due this day.</p>');
  const n = pending().length;
  return `<section class="week"><div class="week-top"><h2>${n ? `${n} ${n === 1 ? 'thing' : 'things'} due this week` : 'All caught up for this week'}</h2>
    <span class="legend"><span><u></u>Work</span><span><u class="quiz"></u>Quiz</span></span>
    <button class="att" data-go="progress/attendance">${icon('chart')}Attendance not recorded yet</button></div>
    <div class="days">${days}</div><div class="day-list">${picked}</div></section>`;
}

function homeHTML(){
  const tests = { all:() => true, announce:p => p.announce, files:p => p.file !== undefined, pinned:p => p.pinned };
  const posts = POSTS.filter(tests[state.filter]);
  const quiz = pending().filter(t => t.type === 'quizzes');
  return `${weekHTML()}<div class="home"><section aria-label="Class stream">
    <div class="title-row"><h2>Class stream</h2></div>
    <div class="chips">${[['all','All'],['announce','Announcements'],['files','Files'],['pinned','Pinned']].map(([k,l]) => `<button class="chip ${state.filter === k ? 'on' : ''}" data-filter="${k}">${l}</button>`).join('')}</div>
    ${posts.map(postHTML).join('')}</section>
    <aside class="rail">
      <section><h2>Pending work</h2>${pending().filter(t => t.type !== 'quizzes').slice(0,3).map(taskRow).join('') || '<p class="mute">Nothing pending.</p>'}<button class="link" data-go="assess/assignments">View all assignments</button></section>
      <section><h2>Upcoming quiz</h2>${quiz.map(taskRow).join('') || '<p class="mute">No quiz scheduled.</p>'}</section>
      <section><h2>Recently added</h2>${FILES.slice(0,2).map(fileBtn).join('')}<button class="link" data-go="learn/material">View all material</button></section>
    </aside></div>`;
}

const titleRow = (t, extra='') => `<div class="title-row"><h2>${t}</h2>${extra}</div>`;
const empty = (t, p) => `<div class="box empty"><h3>${t}</h3><p>${p}</p></div>`;
const taskPage = (type, label) => titleRow(label) + `<div class="box list">${TASKS.filter(t => t.type === type).map(t => `<button data-task="${t.id}"><span class="grow"><b>${t.title}</b><small>${t.info}</small></span>
  <span class="tag ${isDone(t.id) ? 'ok' : t.due < 2 ? 'bad' : 'warn'}">${isDone(t.id) ? 'Done' : 'Due ' + dueLabel(t.due)}</span></button>`).join('')}</div>`;

const VIEWS = {
  material:() => titleRow(`Material <span class="mute">${FILES.length} items</span>`) + `<div class="box list">${FILES.map((f,i) => `<button data-file="${i}"><span class="ft">${f.kind}</span><span class="grow"><b>${f.name}</b><small>${f.meta}</small></span>${icon('down')}</button>`).join('')}</div>`,
  shorts:() => titleRow('Shorts') + `<div class="grid">${['Z-parameters in 60 seconds','Thevenin without tears','What resonance means'].map(t => `<button class="box tile" data-short="${t}"><span class="thumb">${icon('play')}</span><b>${t}</b><span class="mute">1 min</span></button>`).join('')}</div>`,
  tutorials:() => titleRow('Tutorials') + `<div class="box list">${[['Solving two-port networks','4 steps','Pick the parameter set. Open or short one port. Write the circuit equations. Take the ratios.'],['Using superposition','3 steps','Keep one source active. Solve for the response. Add the responses of all sources.']].map(([t,s,d]) => `<button data-tutorial="${t}" data-body="${d}"><span class="grow"><b>${t}</b><small>${s}</small></span><span class="tag acc">Open</span></button>`).join('')}</div>`,
  ai:() => titleRow('AI Playground','<span class="tag">Demo replies only</span>') + `<div class="box play"><div class="chat">${state.play.length ? state.play.map(m => `<div class="msg ${m.me ? 'me' : ''}">${esc(m.text)}</div>`).join('') : '<p class="mute">Try a question about this course.</p>'}</div>
    <form class="row-form" data-form="play"><input name="text" placeholder="Explain Z-parameters" aria-label="Your question" required><button class="btn primary">Ask</button></form></div>`,
  assignments:() => taskPage('assignments','Assignments'), quizzes:() => taskPage('quizzes','Quizzes'), coding:() => taskPage('coding','Coding problems'), forms:() => taskPage('forms','Forms'),
  forum:() => titleRow('Forum') + `<form class="row-form" data-form="thread" style="margin-bottom:12px"><input name="text" placeholder="Ask the class a question" aria-label="New question" required><button class="btn primary">Post question</button></form><div class="box list">${state.threads.map(t => `<div>${icon('chat')}<b class="grow">${esc(t)}</b></div>`).join('')}</div>`,
  feedback:() => titleRow('Anonymous feedback') + `<form class="box form" data-form="feedback"><p class="mute">This prototype sends nothing anywhere. A real version must not store who wrote each message.</p>
    <label>Topic<select name="topic"><option>Teaching pace</option><option>Course material</option><option>Assessments</option><option>Something else</option></select></label>
    <label>Feedback<textarea name="text" rows="5" required></textarea></label><button class="btn primary">Send feedback</button></form>`,
  people:() => titleRow('People', '<input id="peopleQ" placeholder="Filter by name" aria-label="Filter people" style="max-width:220px">') + `<div class="box list">${PEOPLE.map(([n,r]) => `<div data-person="${n.toLowerCase()}"><span class="av">${initials(n)}</span><b class="grow">${n}</b><span class="tag ${r === 'Instructor' ? 'acc' : ''}">${r}</span></div>`).join('')}</div>`,
  grades:() => titleRow('Grades','<span class="tag">Sample marks</span>') + `<div class="box"><table><tr><th>Assessment</th><th>Score</th><th>Status</th></tr><tr><td>Quiz 1</td><td>8 / 10</td><td><span class="tag ok">Graded</span></td></tr><tr><td>Quiz 2</td><td>7 / 10</td><td><span class="tag ok">Graded</span></td></tr><tr><td>Assignment 1</td><td>Not yet marked</td><td><span class="tag warn">In review</span></td></tr></table></div>`,
  attendance:() => titleRow('Attendance') + empty('No attendance recorded yet', 'Your percentage and class-wise record will appear here once your instructor marks the first class.'),
  leaderboard:() => titleRow('Leaderboard','<span class="tag">Sample points</span>') + `<div class="box list">${[['Sara Thomas',240],['Kabir Mehta',215],['Aanya Sharma',190],['Rohan Das',160]].map(([n,p],i) => `<div><b style="width:20px">${i+1}</b><span class="av">${initials(n)}</span><b class="grow">${n}</b>${p} pts</div>`).join('')}</div>`
};

function render(){
  renderNav();
  $('#view').innerHTML = state.section === 'home' ? homeHTML() : VIEWS[state.page]();
}

function go(path){
  const [section, page] = path.split('/');
  const s = SECTIONS.find(x => x.id === section) || SECTIONS[0];
  state.section = s.id;
  state.page = s.pages.some(p => p[0] === page) ? page : (s.pages[0]?.[0] || '');
  state.open = s.id;
  closeAll(); render();
  if (location.hash.slice(1) !== path) history.pushState(null, '', '#' + path);
  window.scrollTo(0, 0);
}

function closeDrops(){
  $$('.drop.open').forEach(d => { d.classList.remove('open'); d.querySelector('[data-act=drop]').setAttribute('aria-expanded','false'); });
}
function closeAll(){
  closeDrops();
  document.body.classList.remove('drawer');
  $('#panel').classList.remove('open'); $('#panel').inert = true;
  if ($('#modal').open) $('#modal').close();
}

let toastTimer;
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200); }
function modal(title, body){ const m = $('#modal'); m.innerHTML = `<div class="title-row"><h2>${title}</h2><button class="btn" data-act="closeModal">Close</button></div>${body}`; if (!m.open) m.showModal(); }

function renderNotes(){
  const n = NOTES.filter(x => x.unread).length;
  $('#unread').textContent = n || '';
  $('#notes').innerHTML = NOTES.map((x,i) => `<button data-note="${i}"><span class="tag ${x.unread ? 'acc' : ''}">${x.unread ? 'New' : 'Seen'}</span><span><b>${x.title}</b><small>${x.text}</small></span></button>`).join('') + (n ? '<button class="link" data-act="readAll">Mark all as read</button>' : '');
}

function searchIndex(){
  return [
    ...SECTIONS.flatMap(s => s.pages.map(([p,l]) => ({label:l, kind:s.label, go:`${s.id}/${p}`}))),
    ...TASKS.map(t => ({label:t.title, kind:'Task', go:`assess/${t.type}`})),
    ...FILES.map(f => ({label:f.name, kind:'File', go:'learn/material'})),
    ...POSTS.map(p => ({label:p.text, kind:'Post', go:'home'}))
  ];
}
function showHits(q){
  const hits = searchIndex().filter(x => (x.label + ' ' + x.kind).toLowerCase().includes(q.toLowerCase())).slice(0,8);
  $('#hits').innerHTML = hits.map(h => `<button class="hit" data-go="${h.go}"><span>${esc(h.label)}</span><span class="mute">${h.kind}</span></button>`).join('') || '<p class="mute">No matches. Try a file, task or section name.</p>';
}
function openSearch(){ closeAll(); modal('Search this class', '<input id="q" placeholder="Search files, tasks, posts and sections" aria-label="Search" autocomplete="off"><div id="hits" style="margin-top:8px"></div>'); showHits(''); $('#q').focus(); }

const tuffyChat = [{text:'Hi! Ask me about this class. This is a demo, so my replies are fixed.'}];
function renderPanel(){
  $('#panel').innerHTML = `<div class="title-row"><h2>Learn with Tuffy</h2><button class="btn" data-act="closeAll">Close</button></div>
    <div class="chat">${tuffyChat.map(m => `<div class="msg ${m.me ? 'me' : ''}">${esc(m.text)}</div>`).join('')}</div>
    <form class="row-form" data-form="tuffy"><input name="text" placeholder="Ask a doubt" aria-label="Ask Tuffy" required><button class="btn primary">Send</button></form>`;
}
const reply = 'Demo reply: connect this box to your AI service to get a real answer. For now, check the Material section.';

document.addEventListener('click', e => {
  const el = e.target.closest('[data-go],[data-act],[data-section],[data-like],[data-comment],[data-filter],[data-day],[data-task],[data-file],[data-short],[data-tutorial],[data-note],[data-submit]');
  if (!e.target.closest('.drop')) closeDrops();
  if (!el) return;
  const d = el.dataset;
  if (d.go) return go(d.go);
  if (d.section) {
    const s = SECTIONS.find(x => x.id === d.section);
    if (!s.pages.length) return go(s.id);
    if (state.section === s.id) { state.open = state.open === s.id ? null : s.id; return renderNav(); }
    const drawer = document.body.classList.contains('drawer');
    go(s.id); if (drawer) document.body.classList.add('drawer'); return;
  }
  if (d.like) { const p = POSTS.find(x => x.id == d.like); p.liked = !p.liked; p.likes += p.liked ? 1 : -1; return render(); }
  if (d.comment) { const p = POSTS.find(x => x.id == d.comment); p.showComments = !p.showComments; return render(); }
  if (d.filter) { state.filter = d.filter; return render(); }
  if (d.day) { state.day = state.day === +d.day ? null : +d.day; return render(); }
  if (d.task) { const t = TASKS.find(x => x.id === d.task); return modal(t.title, `<p>${t.info}. Due ${dueLabel(t.due)}.</p><p style="margin:14px 0 0"><button class="btn primary" data-submit="${t.id}" ${isDone(t.id) ? 'disabled' : ''}>${isDone(t.id) ? 'Done' : 'Mark as done'}</button></p>`); }
  if (d.submit) { toggleDone(d.submit, true); $('#modal').close(); return toast('Marked as done'); }
  if (d.file) return modal(FILES[d.file].name, `<p class="mute">${FILES[d.file].meta}. This prototype has no file server, so there is nothing to download.</p>`);
  if (d.short) return modal(d.short, '<p class="mute">The video player goes here once videos are uploaded.</p>');
  if (d.tutorial) return modal(d.tutorial, `<p>${d.body}</p>`);
  if (d.note) { const n = NOTES[d.note]; n.unread = false; renderNotes(); return go(n.go); }

  switch (d.act) {
    case 'drop': { const box = el.closest('.drop'), was = box.classList.contains('open'); closeDrops(); box.classList.toggle('open', !was); el.setAttribute('aria-expanded', !was); break; }
    case 'drawer': document.body.classList.add('drawer'); break;
    case 'closeAll': closeAll(); break;
    case 'closeModal': $('#modal').close(); break;
    case 'search': openSearch(); break;
    case 'tuffy': closeAll(); renderPanel(); $('#panel').inert = false; $('#panel').classList.add('open'); $('#panel input').focus(); break;
    case 'theme': { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; store.set('theme', t); break; }
    case 'copy': (navigator.clipboard?.writeText('CY-202') ?? Promise.reject()).then(() => toast('Copied CY-202'), () => toast('Subject code is CY-202')); closeAll(); break;
    case 'details': closeAll(); modal('Class details', '<p>Semester B.Tech BT+MCE, Section A5<br>Subject: RCA (DC-I), CY-202<br>Instructor: Dr Harimurugan</p>'); break;
    case 'readAll': e.stopPropagation(); NOTES.forEach(n => n.unread = false); renderNotes(); break;
  }
});

function toggleDone(id, done){
  state.done = state.done.filter(x => x !== id);
  if (done) state.done.push(id);
  store.set('done', state.done); render();
}
document.addEventListener('change', e => { if (e.target.dataset.done) toggleDone(e.target.dataset.done, e.target.checked); });
document.addEventListener('input', e => {
  if (e.target.id === 'q') showHits(e.target.value);
  if (e.target.id === 'peopleQ') $$('[data-person]').forEach(r => r.style.display = r.dataset.person.includes(e.target.value.toLowerCase()) ? '' : 'none');
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, text = f.elements.text.value.trim();
  if (!text) return;
  switch (f.dataset.form) {
    case 'comment': POSTS.find(p => p.id == f.dataset.id).comments.push(text); render(); break;
    case 'thread': state.threads.unshift(text); render(); toast('Question posted'); break;
    case 'feedback': f.reset(); toast('Feedback sent (demo)'); break;
    case 'play': state.play.push({me:true, text}, {text:reply}); render(); $('#view [name=text]').focus(); break;
    case 'tuffy': tuffyChat.push({me:true, text}, {text:reply}); renderPanel(); $('#panel input').focus(); break;
  }
});
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  if (e.key === 'Escape') closeAll();
});
window.addEventListener('popstate', () => go(location.hash.slice(1) || 'home'));

document.documentElement.dataset.theme = store.get('theme', 'light');
$$('[data-i]').forEach(i => i.innerHTML = icon(i.dataset.i));
$('.menu').innerHTML = icon('menu');
renderNotes();
go(location.hash.slice(1) || 'home');
