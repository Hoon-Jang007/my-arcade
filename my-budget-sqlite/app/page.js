import { listByMonth, monthlyTotals } from "@/lib/db";
import { currentMonthKST, isMonth } from "@/lib/month";
import { createTransaction, removeTransaction } from "./actions";
import BudgetView from "./BudgetView";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }) {
  const sp = await searchParams;
  const month = isMonth(sp?.month) ? sp.month : currentMonthKST();

  return (
    <BudgetView
      month={month}
      rows={listByMonth(month)}
      history={monthlyTotals(12)}
      createAction={createTransaction}
      deleteAction={removeTransaction}
      footer="데이터는 이 폴더의 budget.db 파일에만 저장됩니다."
    />
  );
}
