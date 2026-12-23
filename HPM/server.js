// HPM 캐비닛 3D + 정비이력 로컬 서버
// 실행: node server.js  (또는 start.bat)  →  http://localhost:8080
// 정비이력은 data/hpm_history.db (SQLite) 에 저장되고,
// 바뀔 때마다 data/HPM_정비이력.xlsx 엑셀 파일도 자동으로 갱신됩니다.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const XLSX = require('xlsx');

const PORT = Number(process.env.PORT) || 8080;
const DIR = __dirname;
const DATA = path.join(DIR, 'data');
fs.mkdirSync(DATA, { recursive: true });
const DB_FILE = path.join(DATA, 'hpm_history.db');
const XLSX_FILE = path.join(DATA, 'HPM_정비이력.xlsx');

const TIER_ROLE = { '1단': 'A (Primary)', '2단': 'B (Redundant)', '3단': '단독 (Non-redundant)' };

const db = new DatabaseSync(DB_FILE);
db.exec(`CREATE TABLE IF NOT EXISTS history (
  id TEXT PRIMARY KEY,
  ci INTEGER NOT NULL, ti INTEGER NOT NULL, s INTEGER NOT NULL,
  key TEXT NOT NULL, cab TEXT, tier TEXT, type TEXT,
  date TEXT, kind TEXT, worker TEXT, content TEXT NOT NULL, at INTEGER
)`);
const qAll = db.prepare('SELECT * FROM history ORDER BY ci, ti, s, date DESC, at DESC');
const qIns = db.prepare(`INSERT OR IGNORE INTO history (id,ci,ti,s,key,cab,tier,type,date,kind,worker,content,at)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
const qDel = db.prepare('DELETE FROM history WHERE id = ?');

const toEntry = r => ({ id: r.id, ci: r.ci, ti: r.ti, s: r.s, key: r.key, cab: r.cab, tier: r.tier, type: r.type,
  date: r.date, kind: r.kind, worker: r.worker, desc: r.content, at: r.at });
const all = () => qAll.all().map(toEntry);

function clean(e) {
  const str = (v, n) => String(v ?? '').trim().slice(0, n);
  const ci = Number(e.ci), ti = Number(e.ti), s = Number(e.s);
  if (!(ci >= 0 && ci <= 4 && ti >= 0 && ti <= 2 && s >= 1 && s <= 15)) throw new Error('슬롯 정보가 올바르지 않습니다');
  const desc = str(e.desc, 2000);
  if (!desc) throw new Error('내용이 비어 있습니다');
  return [str(e.id, 64) || Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    ci, ti, s, `${ci}-${ti}-${s}`, str(e.cab, 40), str(e.tier, 10), str(e.type, 10),
    str(e.date, 10), str(e.kind, 20), str(e.worker, 40), desc, Number(e.at) || Date.now()];
}

function workbook(list) {
  const rows = list.map(e => ({ '캐비닛': e.cab, '단': e.tier, '슬롯': e.s, '모듈': e.type, '이중화': TIER_ROLE[e.tier] || '',
    '작업일': e.date, '구분': e.kind, '작업자': e.worker, '내용': e.desc,
    '등록시각': e.at ? new Date(e.at).toLocaleString('ko-KR') : '' }));
  const ws = XLSX.utils.json_to_sheet(rows, { header: ['캐비닛', '단', '슬롯', '모듈', '이중화', '작업일', '구분', '작업자', '내용', '등록시각'] });
  ws['!cols'] = [12, 6, 6, 8, 18, 12, 10, 12, 60, 22].map(wch => ({ wch }));
  if (ws['!ref']) ws['!autofilter'] = { ref: ws['!ref'] };
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '정비이력');
  return wb;
}
// DB가 바뀔 때마다 엑셀 파일도 갱신 (Excel에서 열려 있으면 잠겨서 실패할 수 있음)
function syncExcel() {
  try { fs.writeFileSync(XLSX_FILE, XLSX.write(workbook(all()), { bookType: 'xlsx', type: 'buffer' })); return null; }
  catch (err) { console.warn('[엑셀 갱신 실패]', err.message); return err.message; }
}
const state = excelError => ({ entries: all(), dbFile: DB_FILE, xlsxFile: XLSX_FILE, excelError });

function send(res, code, body, type = 'application/json; charset=utf-8', extra = {}) {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', ...extra });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
function readBody(req) {
  return new Promise((ok, fail) => {
    let n = 0; const chunks = [];
    req.on('data', c => { n += c.length; if (n > 5e6) { fail(new Error('요청이 너무 큽니다')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null')); } catch { fail(new Error('JSON 형식 오류')); } });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/' || url.pathname === '/index.html')
      return send(res, 200, fs.readFileSync(path.join(DIR, 'index.html')), 'text/html; charset=utf-8');

    if (url.pathname === '/api/history' && req.method === 'GET') return send(res, 200, state(null));

    if (url.pathname === '/api/history' && req.method === 'POST') {
      qIns.run(...clean(await readBody(req)));
      return send(res, 200, state(syncExcel()));
    }
    if (url.pathname === '/api/import' && req.method === 'POST') {
      const list = await readBody(req);
      if (!Array.isArray(list)) throw new Error('배열이 필요합니다');
      db.exec('BEGIN');
      try { for (const e of list) qIns.run(...clean(e)); db.exec('COMMIT'); } catch (err) { db.exec('ROLLBACK'); throw err; }
      return send(res, 200, state(syncExcel()));
    }
    const m = url.pathname.match(/^\/api\/history\/([^/]+)$/);
    if (m && req.method === 'DELETE') {
      qDel.run(decodeURIComponent(m[1]));
      return send(res, 200, state(syncExcel()));
    }
    if (url.pathname === '/api/export.xlsx' && req.method === 'GET') {
      const key = url.searchParams.get('key');
      const list = all().filter(e => !key || e.key === key);
      const name = (url.searchParams.get('name') || 'HPM_정비이력.xlsx').replace(/[\\/:*?"<>|\r\n]/g, '_');
      return send(res, 200, XLSX.write(workbook(list), { bookType: 'xlsx', type: 'buffer' }),
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        { 'Content-Disposition': `attachment; filename="export.xlsx"; filename*=UTF-8''${encodeURIComponent(name)}` });
    }
    send(res, 404, { error: 'not found' });
  } catch (err) {
    send(res, 400, { error: err.message });
  }
});

syncExcel();
server.listen(PORT, '127.0.0.1', () => {
  console.log(`HPM 캐비닛 서버: http://localhost:${PORT}`);
  console.log(`DB   : ${DB_FILE}`);
  console.log(`엑셀 : ${XLSX_FILE}`);
});
