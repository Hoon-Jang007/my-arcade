import { CATEGORIES } from "./categories";

// 입력 폼 값 검사 (서버 저장·브라우저 저장 공용)
export function parseTransaction(formData) {
  const type = formData.get("type");
  const amount = Number(String(formData.get("amount") ?? "").replace(/[^\d]/g, ""));
  const category = String(formData.get("category") ?? "");
  const memo = String(formData.get("memo") ?? "").trim().slice(0, 100);
  const date = String(formData.get("date") ?? "");

  if (type !== "income" && type !== "expense") return { error: "수입/지출을 선택해 주세요." };
  if (!Number.isSafeInteger(amount) || amount <= 0) return { error: "금액을 1원 이상 입력해 주세요." };
  if (!CATEGORIES[type].includes(category)) return { error: "분류를 선택해 주세요." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "날짜를 확인해 주세요." };

  return { value: { type, amount, category, memo, date } };
}
