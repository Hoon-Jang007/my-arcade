// 월·날짜 표시용 도우미 (서버·브라우저 공용)

export function currentMonthKST() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
  }).format(new Date());
  return parts.slice(0, 7); // YYYY-MM
}

export function shiftMonth(month, delta) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(month) {
  const [y, m] = month.split("-");
  return `${y}년 ${Number(m)}월`;
}

export function dayLabel(date) {
  const [y, m, d] = date.split("-").map(Number);
  const wd = "일월화수목금토"[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${m}월 ${d}일 (${wd})`;
}

export const isMonth = (s) => /^\d{4}-\d{2}$/.test(s ?? "");
