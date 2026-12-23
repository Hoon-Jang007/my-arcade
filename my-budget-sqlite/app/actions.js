"use server";

import { revalidatePath } from "next/cache";
import { addTransaction, deleteTransaction } from "@/lib/db";
import { parseTransaction } from "@/lib/validate";

export async function createTransaction(_prev, formData) {
  const { error, value } = parseTransaction(formData);
  if (error) return { error };

  addTransaction(value);
  revalidatePath("/");
  return { ok: true, savedAt: Date.now() };
}

export async function removeTransaction(formData) {
  const id = Number(formData.get("id"));
  if (Number.isInteger(id)) deleteTransaction(id);
  revalidatePath("/");
}
