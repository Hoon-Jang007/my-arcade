"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { supabase, type Transaction, type TxType } from "@/lib/supabase";

const CATEGORIES: Record<TxType, string[]> = {
  income: ["급여", "용돈", "부수입", "이자", "기타"],
  expense: ["식비", "교통", "주거", "통신", "쇼핑", "의료", "교육", "문화", "기타"],
};

const QUICK_AMOUNTS = [
  { label: "+1천", value: 1000 },
  { label: "+5천", value: 5000 },
  { label: "+1만", value: 10000 },
  { label: "+5만", value: 50000 },
];

const MAX_AMOUNT_DIGITS = 11;

const won = new Intl.NumberFormat("ko-KR", {
  style: "currency",
  currency: "KRW",
});

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function monthRange(month: string) {
  const [y, m] = month.split("-").map(Number);
  const start = `${y}-${pad(m)}-01`;
  const next = m === 12 ? `${y + 1}-01-01` : `${y}-${pad(m + 1)}-01`;
  return { start, next };
}

function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

function monthLabel(month: string) {
  const [y, m] = month.split("-");
  return `${y}년 ${Number(m)}월`;
}

function dayLabel(date: string) {
  const [, m, d] = date.split("-").map(Number);
  const wd = ["일", "월", "화", "수", "목", "금", "토"][
    new Date(date + "T00:00:00").getDay()
  ];
  return `${m}월 ${d}일 (${wd})`;
}

const noopSubscribe = () => () => {};

// 오늘 날짜는 사용자 기기 시간대 기준이어야 하므로 브라우저에서만 읽습니다.
// 서버 HTML에는 null로 그려져 제목·입력 폼은 JS 없이도 바로 보입니다.
function useToday() {
  return useSyncExternalStore(noopSubscribe, todayStr, () => null);
}

export default function Budget() {
  const today = useToday();
  const [monthOverride, setMonth] = useState<string | null>(null);
  const month = monthOverride ?? today?.slice(0, 7) ?? null;

  const [items, setItems] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 입력 폼 상태
  const [type, setType] = useState<TxType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const [memo, setMemo] = useState("");
  const [dateOverride, setDate] = useState<string | null>(null);
  const date = dateOverride ?? today ?? "";
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (m: string) => {
    setLoading(true);
    setError(null);
    const { start, next } = monthRange(m);
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .gte("occurred_on", start)
      .lt("occurred_on", next)
      .order("occurred_on", { ascending: false })
      .order("id", { ascending: false });
    if (error) setError(`불러오기 실패: ${error.message}`);
    else setItems(data as Transaction[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 월 변경 시 데이터 다시 불러오기
    if (month) load(month);
  }, [month, load]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    const byCategory = new Map<string, number>();
    for (const t of items) {
      if (t.type === "income") income += t.amount;
      else {
        expense += t.amount;
        byCategory.set(t.category, (byCategory.get(t.category) ?? 0) + t.amount);
      }
    }
    const categories = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);
    return { income, expense, balance: income - expense, categories };
  }, [items]);

  const grouped = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const t of items) {
      const list = map.get(t.occurred_on) ?? [];
      list.push(t);
      map.set(t.occurred_on, list);
    }
    return [...map.entries()];
  }, [items]);

  function changeType(t: TxType) {
    setType(t);
    setCategory(CATEGORIES[t][0]);
  }

  function addAmount(v: number) {
    setAmount((prev) => String(Math.min(Number(prev || 0) + v, 10 ** MAX_AMOUNT_DIGITS - 1)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(amount.replace(/[^0-9]/g, ""));
    if (!value || value <= 0) {
      setError("금액을 1원 이상 입력하세요.");
      return;
    }
    if (!date) return;
    setSaving(true);
    setError(null);
    const { error } = await supabase.from("transactions").insert({
      type,
      amount: value,
      category,
      memo: memo.trim() || null,
      occurred_on: date,
    });
    setSaving(false);
    if (error) {
      setError(`저장 실패: ${error.message}`);
      return;
    }
    setAmount("");
    setMemo("");
    const savedMonth = date.slice(0, 7);
    if (savedMonth !== month) setMonth(savedMonth);
    else load(savedMonth);
  }

  async function handleDelete(t: Transaction) {
    const label = `${t.category} ${won.format(t.amount)}`;
    if (!confirm(`'${label}' 내역을 삭제할까요?`)) return;
    const { error } = await supabase.from("transactions").delete().eq("id", t.id);
    if (error) {
      setError(`삭제 실패: ${error.message}`);
      return;
    }
    setItems((prev) => prev.filter((x) => x.id !== t.id));
  }

  const amountDisplay = amount ? Number(amount).toLocaleString("ko-KR") : "";
  const isIncome = type === "income";
  const showData = !loading && month !== null;

  const fieldBase =
    "w-full rounded-xl border border-line bg-paper text-ink placeholder:text-faint outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";
  // 16px 이상이어야 iOS에서 입력 시 화면이 확대되지 않음
  const inputClass = `${fieldBase} h-11 px-3 text-base`;

  return (
    <div className="min-h-full pb-[calc(env(safe-area-inset-bottom)+2rem)]">
      {/* 상단 바: 스크롤해도 달 이동은 항상 보이게 고정 */}
      <header className="sticky top-0 z-10 border-b border-line/70 bg-cream/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between gap-2 px-[max(1rem,env(safe-area-inset-left))]">
          <h1 className="flex min-w-0 items-center gap-2 font-title text-lg font-normal sm:text-2xl">
            <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand" />
            <span className="truncate">클라우드 가계부</span>
          </h1>
          <nav
            aria-label="월 선택"
            className="flex shrink-0 items-center rounded-xl border border-line bg-paper"
          >
            <button
              type="button"
              disabled={!month}
              onClick={() => month && setMonth(shiftMonth(month, -1))}
              className="flex h-11 w-11 items-center justify-center rounded-l-xl text-xl text-brand-dark transition hover:bg-brand-tint active:bg-sand disabled:opacity-40"
              aria-label="이전 달"
            >
              ‹
            </button>
            <span className="min-w-[5.25rem] whitespace-nowrap text-center text-sm font-semibold sm:min-w-[6.5rem] sm:text-base">
              {month ? monthLabel(month) : <span className="skeleton inline-block h-4 w-20 align-middle" />}
            </span>
            <button
              type="button"
              disabled={!month}
              onClick={() => month && setMonth(shiftMonth(month, 1))}
              className="flex h-11 w-11 items-center justify-center rounded-r-xl text-xl text-brand-dark transition hover:bg-brand-tint active:bg-sand disabled:opacity-40"
              aria-label="다음 달"
            >
              ›
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl space-y-5 px-[max(1rem,env(safe-area-inset-left))] pt-5">
        {/* 월별 요약: 잔액을 크게, 수입·지출은 아래 두 칸 */}
        <section aria-label="월별 요약" className="rounded-2xl border border-line bg-paper p-4 shadow-sm shadow-brand/5 sm:p-5">
          <div className="text-sm text-muted">{month ? `${monthLabel(month)} 잔액` : "잔액"}</div>
          <div className="tabular mt-1 flex min-h-9 items-center text-3xl font-bold tracking-tight">
            {showData ? (
              <span className={summary.balance < 0 ? "text-expense" : "text-ink"}>
                {won.format(summary.balance)}
              </span>
            ) : (
              <span className="skeleton inline-block h-7 w-40" />
            )}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-income-tint px-3 py-2.5">
              <div className="text-xs font-medium text-income">수입</div>
              <div className="tabular mt-0.5 flex min-h-6 items-center break-all text-base font-bold text-income sm:text-lg">
                {showData ? won.format(summary.income) : <span className="skeleton inline-block h-4 w-24" />}
              </div>
            </div>
            <div className="rounded-xl bg-expense-tint px-3 py-2.5">
              <div className="text-xs font-medium text-expense">지출</div>
              <div className="tabular mt-0.5 flex min-h-6 items-center break-all text-base font-bold text-expense sm:text-lg">
                {showData ? won.format(summary.expense) : <span className="skeleton inline-block h-4 w-24" />}
              </div>
            </div>
          </div>
        </section>

        {/* 입력 폼 */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-line bg-paper p-4 shadow-sm shadow-brand/5 sm:p-5"
        >
          <div role="tablist" aria-label="구분" className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-sand p-1">
            {(["expense", "income"] as const).map((t) => {
              const active = type === t;
              return (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => changeType(t)}
                  className={`min-h-11 rounded-lg text-sm font-semibold transition ${
                    active
                      ? `bg-paper shadow-sm ${t === "income" ? "text-income" : "text-expense"}`
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {t === "income" ? "수입" : "지출"}
                </button>
              );
            })}
          </div>

          <label htmlFor="amount" className="mb-1 block text-sm font-medium text-muted">
            금액
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-faint">
              ₩
            </span>
            <input
              id="amount"
              name="amount"
              inputMode="numeric"
              enterKeyHint="next"
              autoComplete="off"
              required
              value={amountDisplay}
              onChange={(e) =>
                setAmount(e.target.value.replace(/[^0-9]/g, "").slice(0, MAX_AMOUNT_DIGITS))
              }
              placeholder="0"
              className={`${fieldBase} tabular h-14 pl-9 pr-3 text-right text-2xl font-bold`}
            />
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {QUICK_AMOUNTS.map((q) => (
              <button
                key={q.value}
                type="button"
                onClick={() => addAmount(q.value)}
                className="min-h-11 rounded-lg border border-line bg-cream text-sm font-medium text-ink transition hover:border-brand/40 hover:bg-brand-tint active:bg-sand"
              >
                {q.label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className="mb-1 block text-sm font-medium text-muted">
                카테고리
              </label>
              <select
                id="category"
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                {CATEGORIES[type].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="occurred_on" className="mb-1 block text-sm font-medium text-muted">
                날짜
              </label>
              <input
                id="occurred_on"
                name="occurred_on"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="memo" className="mb-1 block text-sm font-medium text-muted">
                메모 <span className="font-normal text-faint">(선택)</span>
              </label>
              <input
                id="memo"
                name="memo"
                value={memo}
                maxLength={200}
                enterKeyHint="done"
                autoComplete="off"
                onChange={(e) => setMemo(e.target.value)}
                placeholder="예: 점심 김밥"
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || !date}
            className={`mt-5 h-12 w-full rounded-xl text-base font-semibold text-white shadow-sm transition active:scale-[0.99] disabled:opacity-50 ${
              isIncome ? "bg-income hover:bg-income-dark" : "bg-expense hover:bg-expense-dark"
            }`}
          >
            {saving ? "저장 중…" : `${isIncome ? "수입" : "지출"} 추가`}
          </button>
        </form>

        {error && (
          <p role="alert" className="rounded-xl border border-expense/20 bg-expense-tint px-4 py-3 text-sm text-expense">
            {error}
          </p>
        )}

        {/* 카테고리별 지출 */}
        <section aria-label="카테고리별 지출" className="rounded-2xl border border-line bg-paper p-4 shadow-sm shadow-brand/5 sm:p-5">
          <h2 className="mb-3 font-title text-sm font-normal text-muted">카테고리별 지출</h2>
          {!showData ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i}>
                  <div className="skeleton mb-1.5 h-4 w-full" />
                  <div className="skeleton h-2" />
                </div>
              ))}
            </div>
          ) : summary.categories.length === 0 ? (
            <p className="py-2 text-sm text-muted">이 달의 지출이 없어요.</p>
          ) : (
            <ul className="space-y-3">
              {summary.categories.map(([cat, sum]) => {
                const pct = summary.expense ? (sum / summary.expense) * 100 : 0;
                return (
                  <li key={cat} className="text-sm">
                    <div className="mb-1 flex justify-between gap-2">
                      <span className="font-medium">{cat}</span>
                      <span className="tabular text-muted">
                        {won.format(sum)} · {pct.toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-sand">
                      <div className="h-2 rounded-full bg-expense-bar" style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* 내역 목록 */}
        <section aria-label="내역">
          <h2 className="mb-2 px-1 font-title text-sm font-normal text-muted">
            {month ? `${monthLabel(month)} 내역` : "내역"}
            {showData && items.length > 0 && ` · ${items.length}건`}
          </h2>
          {!showData ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="skeleton h-14 rounded-xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line py-10 text-center text-sm text-muted">
              이 달의 내역이 없습니다.
            </p>
          ) : (
            <div className="space-y-4">
              {grouped.map(([day, list]) => (
                <div key={day}>
                  <h3 className="mb-1.5 px-1 text-xs font-medium text-muted">{dayLabel(day)}</h3>
                  <ul className="divide-y divide-line/70 overflow-hidden rounded-2xl border border-line bg-paper">
                    {list.map((t) => (
                      <li key={t.id} className="flex items-center gap-3 py-2 pl-4 pr-2">
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold ${
                            t.type === "income"
                              ? "bg-income-tint text-income"
                              : "bg-expense-tint text-expense"
                          }`}
                        >
                          {t.category}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm text-muted">
                          {t.memo ?? ""}
                        </span>
                        <span
                          className={`tabular shrink-0 font-semibold ${
                            t.type === "income" ? "text-income" : "text-ink"
                          }`}
                        >
                          {t.type === "income" ? "+" : "−"}
                          {won.format(t.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(t)}
                          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg px-2 text-xs text-muted transition hover:bg-expense-tint hover:text-expense active:bg-expense-tint"
                          aria-label={`${t.category} ${won.format(t.amount)} 삭제`}
                        >
                          삭제
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
