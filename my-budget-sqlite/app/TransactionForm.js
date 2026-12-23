"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CATEGORIES } from "@/lib/categories";

function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// createAction: 서버 저장판은 서버 액션, 온라인 체험판은 브라우저 저장 함수
export default function TransactionForm({ createAction }) {
  const [state, action, pending] = useActionState(createAction, null);
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const amountRef = useRef(null);
  const memoRef = useRef(null);

  // 날짜 기본값은 브라우저에서 (서버와 시간대 차이 방지)
  useEffect(() => setDate(todayLocal()), []);

  // 저장 성공 시 금액·메모만 비우고 날짜·분류는 유지 → 연속 입력이 편함
  useEffect(() => {
    if (state?.ok) {
      setAmount("");
      if (memoRef.current) memoRef.current.value = "";
      amountRef.current?.focus();
    }
  }, [state]);

  const onAmount = (e) => {
    const digits = e.target.value.replace(/[^\d]/g, "").replace(/^0+/, "").slice(0, 13);
    setAmount(digits ? Number(digits).toLocaleString("ko-KR") : "");
  };

  return (
    <form action={action} className="form">
      <div className="seg" role="radiogroup" aria-label="구분">
        {[
          ["expense", "지출"],
          ["income", "수입"],
        ].map(([v, label]) => (
          <label key={v} className={type === v ? `on ${v}` : ""}>
            <input type="radio" name="type" value={v} checked={type === v} onChange={() => {
                setType(v);
                setCategory(CATEGORIES[v][0]);
              }}
            />
            {label}
          </label>
        ))}
      </div>

      <label className="field">
        <span>금액</span>
        <div className="amount">
          <em>₩</em>
          <input
            ref={amountRef}
            name="amount"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            value={amount}
            onChange={onAmount}
            required
          />
        </div>
      </label>

      <div className="row2">
        <label className="field">
          <span>분류</span>
          <select name="category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES[type].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>날짜</span>
          <input type="date" name="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
      </div>

      <label className="field">
        <span>메모</span>
        <input ref={memoRef} name="memo" maxLength={100} placeholder="예: 점심 김치찌개" autoComplete="off" />
      </label>

      <button type="submit" className={`submit ${type}`} disabled={pending}>
        {pending ? "저장 중…" : type === "income" ? "수입 추가" : "지출 추가"}
      </button>
      {state?.error && <p className="msg err">{state.error}</p>}
      {state?.ok && <p className="msg ok" key={state.savedAt}>저장했습니다.</p>}
    </form>
  );
}
