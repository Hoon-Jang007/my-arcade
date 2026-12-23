const KEY = 'portfolio-guestbook';
const form = document.getElementById('gbForm');
const nameEl = document.getElementById('gbName');
const msgEl = document.getElementById('gbMsg');
const list = document.getElementById('gbList');

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}
function save(entries) { localStorage.setItem(KEY, JSON.stringify(entries)); }

function fmt(ts) {
  const d = new Date(ts);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function render() {
  const entries = load();
  list.innerHTML = '';
  if (!entries.length) {
    list.innerHTML = '<li class="empty">아직 남겨진 글이 없어요. 첫 번째 방문자가 되어 주세요!</li>';
    return;
  }
  entries.forEach(e => {
    const li = document.createElement('li');
    li.className = 'entry';
    const head = document.createElement('div');
    head.className = 'entry-head';
    const who = document.createElement('strong');
    who.textContent = e.name;
    const when = document.createElement('time');
    when.textContent = fmt(e.ts);
    const del = document.createElement('button');
    del.textContent = '삭제';
    del.onclick = () => {
      if (confirm('이 글을 삭제할까요?')) {
        save(load().filter(x => x.ts !== e.ts));
        render();
      }
    };
    head.append(who, when, del);
    const msg = document.createElement('p');
    msg.textContent = e.msg;   // textContent로 넣어 HTML이 실행되지 않게 함
    li.append(head, msg);
    list.append(li);
  });
}

form.addEventListener('submit', ev => {
  ev.preventDefault();
  const name = nameEl.value.trim();
  const msg = msgEl.value.trim();
  if (!name || !msg) return;
  const entries = load();
  entries.unshift({ name, msg, ts: Date.now() });
  save(entries);
  msgEl.value = '';
  render();
});

msgEl.addEventListener('keydown', ev => {
  if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) form.requestSubmit();
});

render();
