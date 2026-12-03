import { describe, expect, it } from "vitest";
import { esteveAbertoNoPeriodo, type ProtocoloPeriodoInput } from "./prazo";

// Novembro/2026: início 01/11, fim 30/11 23:59:59.
const inicioNov = "2026-11-01";
const fimNov = new Date(2026, 10, 30, 23, 59, 59, 999);
const inicioDez = "2026-12-01";
const fimDez = new Date(2026, 11, 31, 23, 59, 59, 999);

const p = (over: Partial<ProtocoloPeriodoInput>): ProtocoloPeriodoInput => ({
  data_abertura: "2026-10-15",
  status: "em_andamento",
  ...over,
});

describe("esteveAbertoNoPeriodo (acumulado do mês)", () => {
  it("reproduz o exemplo do usuário: outubro 100, 40 resolvidas até 01/11 → novembro mostra 60 + as novas", () => {
    // 40 concluídas até 01/11 (data_conclusao 31/10): fora de novembro.
    const resolvidas = Array.from({ length: 40 }, () =>
      p({ data_abertura: "2026-10-05", status: "concluido", data_conclusao: "2026-10-31" }),
    );
    // 60 restantes, ainda abertas: dentro de novembro.
    const restantes = Array.from({ length: 60 }, () =>
      p({ data_abertura: "2026-10-05", status: "em_andamento" }),
    );
    // Novas de novembro: dentro.
    const novas = Array.from({ length: 12 }, () =>
      p({ data_abertura: "2026-11-10", status: "aberto" }),
    );
    const emNovembro = [...resolvidas, ...restantes, ...novas].filter((x) =>
      esteveAbertoNoPeriodo(x, inicioNov, fimNov),
    );
    expect(emNovembro).toHaveLength(72);
  });

  it("conta quem foi concluído no dia 1º do mês (estava aberto nesse dia)", () => {
    expect(
      esteveAbertoNoPeriodo(
        p({ data_abertura: "2026-10-20", status: "concluido", data_conclusao: "2026-11-01" }),
        inicioNov,
        fimNov,
      ),
    ).toBe(true);
  });

  it("aberto e concluído no mesmo mês entra naquele mês e some no seguinte", () => {
    const x = p({ data_abertura: "2026-11-10", status: "concluido", data_conclusao: "2026-11-20" });
    expect(esteveAbertoNoPeriodo(x, inicioNov, fimNov)).toBe(true);
    expect(esteveAbertoNoPeriodo(x, inicioDez, fimDez)).toBe(false);
  });

  it("aberto antes do período e ainda aberto entra em todos os meses até ser concluído", () => {
    const x = p({ data_abertura: "2026-10-05", status: "em_andamento" });
    expect(esteveAbertoNoPeriodo(x, inicioNov, fimNov)).toBe(true);
    expect(esteveAbertoNoPeriodo(x, inicioDez, fimDez)).toBe(true);
  });

  it("aberto depois do período fica fora", () => {
    expect(
      esteveAbertoNoPeriodo(p({ data_abertura: "2026-12-02", status: "aberto" }), inicioNov, fimNov),
    ).toBe(false);
  });

  it("concluído sem data_conclusao conta só no mês da abertura", () => {
    const x = p({ data_abertura: "2026-11-05", status: "concluido", data_conclusao: null });
    expect(esteveAbertoNoPeriodo(x, inicioNov, fimNov)).toBe(true);
    expect(esteveAbertoNoPeriodo(x, inicioDez, fimDez)).toBe(false);
  });

  it("ignora protocolo sem data de abertura", () => {
    expect(esteveAbertoNoPeriodo(p({ data_abertura: "" }), inicioNov, fimNov)).toBe(false);
  });
});
