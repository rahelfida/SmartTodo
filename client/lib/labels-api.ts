import { LabelWithCount } from "@/types";
import { api } from "./api";

export async function listLabels(): Promise<LabelWithCount[]> {
  const data = await api<{ labels: LabelWithCount[] }>("/labels");
  return data.labels;
}

export async function createLabel(input: { name: string; color?: string }): Promise<LabelWithCount> {
  const data = await api<{ label: LabelWithCount }>("/labels", { method: "POST", body: input });
  return data.label;
}

export async function updateLabel(
  id: string,
  patch: { name?: string; color?: string }
): Promise<LabelWithCount> {
  const data = await api<{ label: LabelWithCount }>(`/labels/${id}`, { method: "PATCH", body: patch });
  return data.label;
}

export async function deleteLabel(id: string): Promise<void> {
  await api<void>(`/labels/${id}`, { method: "DELETE" });
}