import "server-only";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";

// 이 폴더의 budget.db 파일에 저장합니다 (Node 내장 SQLite 사용).
const DB_PATH = path.join(process.cwd(), "budget.db");

function open() {
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS transactions (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      type       TEXT    NOT NULL CHECK (type IN ('income', 'expense')),
      amount     INTEGER NOT NULL CHECK (amount > 0),
      category   TEXT    NOT NULL,
      memo       TEXT    NOT NULL DEFAULT '',
      date       TEXT    NOT NULL,              -- YYYY-MM-DD
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_tx_date ON transactions(date);
  `);
  return db;
}

// 개발 서버의 핫 리로드 때 연결이 여러 개 생기지 않도록 재사용
const db = globalThis.__budgetDb ?? (globalThis.__budgetDb = open());

export function listByMonth(month) {
  return db
    .prepare(
      `SELECT id, type, amount, category, memo, date
         FROM transactions
        WHERE substr(date, 1, 7) = ?
        ORDER BY date DESC, id DESC`
    )
    .all(month);
}

export function monthlyTotals(limit = 12) {
  return db
    .prepare(
      `SELECT substr(date, 1, 7) AS month,
              SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS income,
              SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense,
              COUNT(*) AS count
         FROM transactions
        GROUP BY month
        ORDER BY month DESC
        LIMIT ?`
    )
    .all(limit);
}

export function addTransaction({ type, amount, category, memo, date }) {
  db.prepare(
    `INSERT INTO transactions (type, amount, category, memo, date)
     VALUES (?, ?, ?, ?, ?)`
  ).run(type, amount, category, memo, date);
}

export function deleteTransaction(id) {
  db.prepare(`DELETE FROM transactions WHERE id = ?`).run(id);
}
