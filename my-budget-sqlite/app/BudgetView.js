import Link from "next/link";
import { won, CATEGORY_COLORS } from "@/lib/categories";
import { currentMonthKST, shiftMonth, monthLabel, dayLabel } from "@/lib/month";
import TransactionForm from "./TransactionForm";
import DeleteButton from "./DeleteButton";
import ExpensePie from "./ExpensePie";

// 가계부 화면 (서버 저장판 page.js와 온라인 체험판 page.pages.js가 함께 사용)
// rows: 이번 달 내역, history: 최근 월별 합계, createAction·deleteAction: 저장·삭제 함수
export default function BudgetView({ month, rows, history, createAction, deleteAction, footer }) {
  const income = rows.filter((r) => r.type === "income").reduce((s, r) => s + r.amount, 0);
  const expense = rows.filter((r) => r.type === "expense").reduce((s, r) => s + r.amount, 0);
  const balance = income - expense;

  const byCategory = Object.entries(
    rows
      .filter((r) => r.type === "expense")
      .reduce((acc, r) => ((acc[r.category] = (acc[r.category] ?? 0) + r.amount), acc), {})
  ).sort((a, b) => b[1] - a[1]);

  // 원형 차트: 색이 있는 분류 중 상위 5개 + 나머지는 '기타'로 묶어 최대 6조각
  const named = byCategory.filter(([c]) => CATEGORY_COLORS[c]).slice(0, 5);
  const rest = byCategory.filter(([c]) => !named.some(([n]) => n === c));
  const slices = named.map(([name, amount]) => ({ name, amount }));
  if (rest.length) {
    slices.push({
      name: "기타",
      amount: rest.reduce((s, [, a]) => s + a, 0),
      isOther: true,
      members: rest.length > 1 || rest[0][0] !== "기타" ? rest.map(([c]) => c) : undefined,
    });
  }

  // 날짜별로 묶기
  const groups = [];
  for (const r of rows) {
    const last = groups[groups.length - 1];
    if (last && last.date === r.date) last.items.push(r);
    else groups.push({ date: r.date, items: [r] });
  }

  const maxHistory = Math.max(1, ...history.map((h) => Math.max(h.income, h.expense)));

  return (
    <main className="wrap">
      <header className="top">
        <h1>나의 가계부</h1>
        <nav className="month-nav" aria-label="월 이동">
          <Link href={`/?month=${shiftMonth(month, -1)}`} aria-label="이전 달">‹</Link>
          <strong>{monthLabel(month)}</strong>
          <Link href={`/?month=${shiftMonth(month, 1)}`} aria-label="다음 달">›</Link>
          {month !== currentMonthKST() && (
            <Link href="/" className="today-link">이번 달</Link>
          )}
        </nav>
      </header>

      <section className="summary">
        <div className="card">
          <span>수입</span>
          <b className="income">{won(income)}</b>
        </div>
        <div className="card">
          <span>지출</span>
          <b className="expense">{won(expense)}</b>
        </div>
        <div className="card">
          <span>잔액</span>
          <b className={balance < 0 ? "expense" : ""}>
            {balance < 0 ? "−" : ""}
            {won(Math.abs(balance))}
          </b>
        </div>
      </section>

      <div className="grid">
        <section className="panel">
          <h2>새 내역 입력</h2>
          <TransactionForm createAction={createAction} />
        </section>

        <section className="panel">
          <h2>{monthLabel(month)} 지출 분류</h2>
          {byCategory.length === 0 ? (
            <p className="empty">이번 달 지출이 없습니다.</p>
          ) : (
            <ul className="cats">
              {byCategory.map(([cat, amt]) => (
                <li key={cat}>
                  <div className="cat-row">
                    <span>{cat}</span>
                    <span>
                      {won(amt)} <em>{Math.round((amt / expense) * 100)}%</em>
                    </span>
                  </div>
                  <div className="bar">
                    <i style={{ width: `${(amt / byCategory[0][1]) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="panel">
        <h2>{monthLabel(month)} 카테고리별 지출 비율</h2>
        {expense === 0 ? (
          <p className="empty">이번 달 지출이 없어 차트를 표시할 수 없습니다.</p>
        ) : (
          <ExpensePie slices={slices} total={expense} />
        )}
      </section>

      <section className="panel">
        <h2>
          {monthLabel(month)} 내역 <small>{rows.length}건</small>
        </h2>
        {groups.length === 0 ? (
          <p className="empty">기록된 내역이 없습니다. 위에서 첫 내역을 입력해 보세요.</p>
        ) : (
          groups.map((g) => (
            <div key={g.date} className="day">
              <h3>{dayLabel(g.date)}</h3>
              <ul className="list">
                {g.items.map((r) => (
                  <li key={r.id}>
                    <span className={`tag ${r.type}`}>{r.category}</span>
                    <span className="memo">{r.memo || <i>메모 없음</i>}</span>
                    <b className={r.type}>
                      {r.type === "income" ? "+" : "−"}
                      {won(r.amount)}
                    </b>
                    <DeleteButton id={r.id} label={`${r.category} ${won(r.amount)}`} action={deleteAction} />
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      <section className="panel">
        <h2>월별 요약</h2>
        {history.length === 0 ? (
          <p className="empty">아직 데이터가 없습니다.</p>
        ) : (
          <table className="history">
            <thead>
              <tr>
                <th>월</th>
                <th>수입</th>
                <th>지출</th>
                <th>잔액</th>
                <th className="hide-sm">비교</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => {
                const b = h.income - h.expense;
                return (
                  <tr key={h.month} className={h.month === month ? "current" : ""}>
                    <td>
                      <Link href={`/?month=${h.month}`}>{monthLabel(h.month)}</Link>
                    </td>
                    <td className="income">{won(h.income)}</td>
                    <td className="expense">{won(h.expense)}</td>
                    <td className={b < 0 ? "expense" : ""}>
                      {b < 0 ? "−" : ""}
                      {won(Math.abs(b))}
                    </td>
                    <td className="hide-sm">
                      <div className="mini">
                        <i className="bg-income" style={{ width: `${(h.income / maxHistory) * 100}%` }} />
                        <i className="bg-expense" style={{ width: `${(h.expense / maxHistory) * 100}%` }} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      <footer className="foot">{footer}</footer>
    </main>
  );
}
