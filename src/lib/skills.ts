import { projects, roles } from "@/content/resume";

const norm = (s: string) => s.toLowerCase().replace(/\s+\d+$/, "").trim();

/** Where on the résumé a skill was used: employer names, then project names. */
export function whereUsed(skill: string): string[] {
  const k = norm(skill);
  const hits: string[] = [];
  for (const r of roles) if (r.tech.some((t) => norm(t) === k)) hits.push(r.company);
  for (const p of projects) if (p.tech.some((t) => norm(t) === k)) hits.push(p.name);
  return hits;
}
