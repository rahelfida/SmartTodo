// "@Work stuff" -> "Work-stuff": matches the rules the server enforces
export function normalizeLabelName(name: string): string {
  return name.trim().replace(/^@+/, "").replace(/\s+/g, "-");
}