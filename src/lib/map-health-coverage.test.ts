import { describe, expect, it } from "vitest";
import { coberturaSaudeMapa, coberturaVigilanciaMapa } from "./map-health-coverage";
import { isInMonth } from "./month-filter";

describe("ouvidorias da Saúde no mapa", () => {
  const base = { id: "3804", lat: NaN, lng: NaN, mapDepartment: "saude" };
  it("conta na unidade visível mesmo sem coordenadas do protocolo", () => {
    const result = coberturaSaudeMapa([{ ...base, local_id: "ubs" }], [{ id: "ubs" }]);
    expect(result.porUnidade).toBe(1);
    expect(result.individuais).toHaveLength(0);
    expect(result.semLocalizacao).toHaveLength(0);
  });
  it("mostra pino próprio quando tem endereço localizado mas não unidade visível", () => {
    const p = { ...base, local_id: "sem-coordenadas", lat: -27.1, lng: -48.9 };
    expect(coberturaSaudeMapa([p], []).individuais).toEqual([p]);
  });
  it("mantém disponível para tratamento a ouvidoria sem unidade e sem coordenadas", () => {
    expect(coberturaSaudeMapa([base], []).semLocalizacao).toEqual([base]);
  });
  it("não duplica ouvidorias que já estão contadas na unidade", () => {
    const p = { ...base, local_id: "ubs", lat: -27.1, lng: -48.9 };
    const result = coberturaSaudeMapa([p], [{ id: "ubs" }]);
    expect(result.porUnidade).toBe(1);
    expect(result.individuais).toHaveLength(0);
  });
  it("conta no badge da unidade um protocolo concluído no período (efeito do acumulado)", () => {
    // Com o mapa acumulado, a lista que alimenta a cobertura inclui os
    // concluídos no mês — e eles continuam contando na unidade visível.
    const p = { ...base, local_id: "ubs", status: "concluido", data_abertura: "2026-10-15", data_conclusao: "2026-11-10" };
    const result = coberturaSaudeMapa([p], [{ id: "ubs" }]);
    expect(result.porUnidade).toBe(1);
    expect(result.individuais).toHaveLength(0);
    expect(result.semLocalizacao).toHaveLength(0);
  });
  it("preserva novembro/2026 pelo mês de abertura e exclui outubro", () => {
    const points = [
      { ...base, id: "3804/2026", data_abertura: "2026-11-01" },
      { ...base, id: "outubro", data_abertura: "2026-10-31" },
    ].filter(p => isInMonth(p.data_abertura, "2026-11"));
    expect(coberturaSaudeMapa(points, []).semLocalizacao.map(p => p.id)).toEqual(["3804/2026"]);
  });
});

describe("ouvidorias da Vigilância no mapa (sem absorção pela unidade)", () => {
  const base = { id: "4161", lat: -27.12, lng: -48.92, local_id: "feaa6f58-4d3e-484f-896e-56790b4807dc" };
  it("dá pino próprio mesmo com o local da Vigilância visível", () => {
    const result = coberturaVigilanciaMapa([base]);
    expect(result.individuais).toEqual([base]);
    expect(result.porUnidade).toBe(0);
    expect(result.semLocalizacao).toHaveLength(0);
  });
  it("mantém sem localização a ouvidoria sem coordenadas", () => {
    const p = { ...base, lat: NaN, lng: NaN };
    const result = coberturaVigilanciaMapa([p]);
    expect(result.individuais).toHaveLength(0);
    expect(result.semLocalizacao).toEqual([p]);
  });
  it("separa localizadas de sem localização no mesmo lote", () => {
    const sem = { ...base, id: "sem-coord", lat: NaN, lng: NaN };
    const result = coberturaVigilanciaMapa([base, sem]);
    expect(result.individuais.map(p => p.id)).toEqual(["4161"]);
    expect(result.semLocalizacao.map(p => p.id)).toEqual(["sem-coord"]);
  });
});