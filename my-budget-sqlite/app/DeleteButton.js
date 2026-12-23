"use client";

import { useFormStatus } from "react-dom";

function Btn() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="del" disabled={pending} aria-label="삭제" title="삭제">
      {pending ? "…" : "✕"}
    </button>
  );
}

// action: 서버 저장판은 서버 액션, 온라인 체험판은 브라우저 저장 함수
export default function DeleteButton({ id, label, action }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`'${label}' 내역을 삭제할까요?`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Btn />
    </form>
  );
}
