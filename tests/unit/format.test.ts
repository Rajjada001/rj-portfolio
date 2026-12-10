import { describe, expect, it } from "vitest";
import { countUpValue, formatMetric, monthsBetween, formatTenure } from "@/lib/format";
import { shouldRun } from "@/lib/gate";

describe("countUpValue", () => {
  it("starts at 0, ends at target, clamps past 1", () => {
    expect(countUpValue(0, 100)).toBe(0);
    expect(countUpValue(1, 100)).toBe(100);
    expect(countUpValue(1.5, 100)).toBe(100);
    expect(countUpValue(-1, 100)).toBe(0);
  });
  it("eases out (past halfway at half time) and stays an integer", () => {
    const v = countUpValue(0.5, 100);
    expect(v).toBeGreaterThan(50);
    expect(Number.isInteger(v)).toBe(true);
  });
});

describe("formatMetric", () => {
  it("formats with prefix, separators and suffix", () => {
    expect(formatMetric({ value: 10000, suffix: "+", label: "", source: "" }, 10000)).toBe("10,000+");
    expect(formatMetric({ value: 30, prefix: "−", suffix: "%", label: "", source: "" }, 30)).toBe("−30%");
    expect(formatMetric({ value: 5, suffix: "M+", label: "", source: "" }, 5)).toBe("5M+");
  });
});

describe("tenure", () => {
  it("counts months inclusively", () => {
    expect(monthsBetween("May 2023", "Mar 2025")).toBe(23);
    expect(monthsBetween("May 2019", "Jul 2022")).toBe(39);
    expect(monthsBetween("Apr 2025", "Present", new Date(2026, 11, 9))).toBe(21);
  });
  it("formats years and months", () => {
    expect(formatTenure(23)).toBe("1 yr 11 mo");
    expect(formatTenure(24)).toBe("2 yr");
    expect(formatTenure(5)).toBe("5 mo");
  });
});

describe("shouldRun", () => {
  it("only runs visible, on-screen, motion-allowed loops", () => {
    expect(shouldRun(false, true, false)).toBe(false);
    expect(shouldRun(true, false, false)).toBe(false);
    expect(shouldRun(true, true, true)).toBe(false);
    expect(shouldRun(true, true, false)).toBe(true);
  });
});
