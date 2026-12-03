import { describe, expect, it } from "vitest";
import { currentMonthValue, monthOptionsContinuous } from "./month-filter";

describe("monthOptionsContinuous", () => {
  it("preenche os meses sem abertura entre a primeira e o mês atual", () => {
    const opts = monthOptionsContinuous(["2026-08-10", "2026-11-02"]);
    const values = opts.map((o) => o.value);
    // Ordem decrescente, sem buracos: ...-11, ...-10, ...-09, ...-08.
    expect(values[0]).toBe(currentMonthValue());
    expect(values).toContain("2026-11");
    expect(values).toContain("2026-10");
    expect(values).toContain("2026-09");
    expect(values).toContain("2026-08");
    expect(values.indexOf("2026-11")).toBeLessThan(values.indexOf("2026-10"));
    expect(values.indexOf("2026-10")).toBeLessThan(values.indexOf("2026-09"));
    expect(values.indexOf("2026-09")).toBeLessThan(values.indexOf("2026-08"));
  });

  it("sem datas, devolve só o mês atual", () => {
    const opts = monthOptionsContinuous([]);
    expect(opts).toHaveLength(1);
    expect(opts[0].value).toBe(currentMonthValue());
  });

  it("rotula os meses em português", () => {
    const opts = monthOptionsContinuous(["2026-11-02"]);
    expect(opts.find((o) => o.value === "2026-11")?.label).toBe("Novembro/2026");
  });
});
