import { describe, expect, it } from "vitest";
import { contact, metrics, projects, roles, skillGroups, profile } from "@/content/resume";

describe("resume content", () => {
  it("uses the resume email and the user's profiles", () => {
    expect(contact.email).toBe("rajjada.m429@gmail.com");
    expect(contact.linkedin).toBe("https://www.linkedin.com/in/nagaraju-jada-897819195/");
    expect(contact.github).toBe("https://github.com/Rajjada001");
  });

  it("never contains the phone number", () => {
    const all = JSON.stringify({ contact, metrics, projects, roles, skillGroups, profile });
    expect(all).not.toMatch(/720/);
    expect(all).not.toMatch(/850-9069/);
  });

  it("has the three projects in order, only PlateWiz linked", () => {
    expect(projects.map((p) => p.id)).toEqual(["platewiz", "stormwatch", "cdc"]);
    expect(projects.filter((p) => p.href).map((p) => p.href)).toEqual(["https://platewiz.app"]);
  });

  it("carries the resume's headline numbers", () => {
    const values = metrics.map((m) => m.value);
    for (const v of [5, 30, 20, 10000]) expect(values).toContain(v);
    expect(metrics.find((m) => m.value === 5)?.suffix).toBe("M+");
  });

  it("stays lean: two highlights and at most five tags per role", () => {
    expect(roles.map((r) => r.company)).toEqual(["Citi", "The Home Depot", "Vonic Edtech"]);
    for (const r of roles) {
      expect(r.highlights.length).toBe(2);
      expect(r.tech.length).toBeLessThanOrEqual(5);
    }
  });
});
