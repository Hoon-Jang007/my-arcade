"use client";

// 온라인 체험판(GitHub Pages) 첫 화면: npm run build:pages 때만 쓰입니다.
// 화면은 서버 저장판과 같고, 데이터만 이 브라우저의 localStorage에 저장합니다.
import { Suspense, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { currentMonthKST, isMonth } from "@/lib/month";
import { parseTransaction } from "@/lib/validate";
import * as store from "@/lib/localStore";
import BudgetView from "./BudgetView";

async function createAction(_prev, formData) {
  const { error, value } = parseTransaction(formData);
  if (error) return { error };
  store.addTransaction(value);
  return { ok: true, savedAt: Date.now() };
}

async function deleteAction(formData) {
  const id = Number(formData.get("id"));
  if (Number.isInteger(id)) store.deleteTransaction(id);
}

function LocalBudget() {
  const sp = useSearchParams();
  const month = isMonth(sp.get("month")) ? sp.get("month") : currentMonthKST();
  const all = useSyncExternalStore(store.subscribe, store.getAll, store.getServerSnapshot);

  return (
    <BudgetView
      month={month}
      rows={store.listByMonth(all, month)}
      history={store.monthlyTotals(all, 12)}
      createAction={createAction}
      deleteAction={deleteAction}
      footer={
        <>
          온라인 체험판: 데이터는 이 브라우저에만 저장됩니다. 내 PC 버전은 budget.db(SQLite) 파일에 저장해요.
          <br />
          <a href="/my-arcade/#works">← 포트폴리오로 돌아가기</a>
        </>
      }
    />
  );
}

export default function Page() {
  return (
    <Suspense fallback={<main className="wrap"><p className="empty">불러오는 중…</p></main>}>
      <LocalBudget />
    </Suspense>
  );
}
