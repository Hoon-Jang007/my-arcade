// 온라인 체험판(GitHub Pages)용 저장소: SQLite 대신 이 브라우저의 localStorage에 저장.
// lib/db.js와 같은 모양의 데이터를 돌려줍니다.

const KEY = "my-budget-sqlite:transactions";
const EMPTY = [];
const listeners = new Set();
let cache = null;

function read() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list : EMPTY;
  } catch {
    return EMPTY;
  }
}

function write(list) {
  cache = list;
  localStorage.setItem(KEY, JSON.stringify(list));
  listeners.forEach((f) => f());
}

export function getAll() {
  if (cache === null) cache = read();
  return cache;
}

export const getServerSnapshot = () => EMPTY;

export function subscribe(fn) {
  listeners.add(fn);
  // 다른 탭에서 바꾼 내용도 반영
  const onStorage = (e) => {
    if (e.key === KEY) {
      cache = null;
      fn();
    }
  };
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    removeEventListener("storage", onStorage);
  };
}

export function listByMonth(list, month) {
  return list
    .filter((r) => r.date.slice(0, 7) === month)
    .sort((a, b) => (a.date === b.date ? b.id - a.id : a.date < b.date ? 1 : -1));
}

export function monthlyTotals(list, limit = 12) {
  const map = new Map();
  for (const r of list) {
    const month = r.date.slice(0, 7);
    const m = map.get(month) ?? { month, income: 0, expense: 0, count: 0 };
    m[r.type] += r.amount;
    m.count += 1;
    map.set(month, m);
  }
  return [...map.values()].sort((a, b) => (a.month < b.month ? 1 : -1)).slice(0, limit);
}

export function addTransaction(tx) {
  const list = getAll();
  const id = list.reduce((max, r) => Math.max(max, r.id), 0) + 1;
  write([...list, { id, ...tx }]);
}

export function deleteTransaction(id) {
  write(getAll().filter((r) => r.id !== id));
}
