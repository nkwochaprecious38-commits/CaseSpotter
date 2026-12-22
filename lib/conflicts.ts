const SUFFIX = /\b(inc|incorporated|llc|llp|ltd|limited|corp|corporation|co|company|plc|group|holdings)\b/g;
export const normalize = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(SUFFIX, " ").replace(/\s+/g, " ").trim();

// Flags parties whose name matches, contains or is contained by the defendant (whole words only).
export function findConflicts<T extends { name: string }>(defendant: string, parties: T[]): T[] {
  const d = ` ${normalize(defendant)} `;
  if (d.trim().length < 2) return [];
  return parties.filter((p) => {
    const n = ` ${normalize(p.name)} `;
    return n.trim().length >= 2 && (d.includes(n) || n.includes(d));
  });
}
