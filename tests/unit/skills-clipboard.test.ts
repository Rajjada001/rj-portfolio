import { describe, expect, it } from "vitest";
import { whereUsed } from "@/lib/skills";
import { copyEmail } from "@/lib/clipboard";

describe("whereUsed", () => {
  it("finds employers and projects using a skill, case-insensitively", () => {
    const k = whereUsed("kafka");
    expect(k).toContain("Citi");
    expect(k).toContain("StormWatch");
    expect(k).toContain("CDC Lakehouse");
  });
  it("matches versioned names like Java 21 to Java", () => {
    expect(whereUsed("Java")).toEqual(expect.arrayContaining(["Citi", "The Home Depot", "StormWatch"]));
  });
  it("returns [] for unknown skills", () => {
    expect(whereUsed("Nonexistent")).toEqual([]);
  });
});

describe("copyEmail", () => {
  it("copies when the clipboard works", async () => {
    const nav = { clipboard: { writeText: async () => {} } } as unknown as Pick<Navigator, "clipboard">;
    await expect(copyEmail("a@b.c", nav)).resolves.toBe("copied");
  });
  it("falls back when the clipboard rejects or is missing", async () => {
    const bad = { clipboard: { writeText: async () => { throw new Error("denied"); } } } as unknown as Pick<Navigator, "clipboard">;
    await expect(copyEmail("a@b.c", bad)).resolves.toBe("fallback");
    await expect(copyEmail("a@b.c", {} as Pick<Navigator, "clipboard">)).resolves.toBe("fallback");
  });
});
