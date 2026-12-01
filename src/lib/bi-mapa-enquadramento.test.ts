import { describe, expect, it } from "vitest";

import { enquadramentoMapa } from "./bi-mapa-enquadramento";

describe("enquadramentoMapa", () => {
  it("sem pontos válidos mantém a visão padrão", () => {
    expect(enquadramentoMapa([])).toEqual({ modo: "padrao" });
    expect(
      enquadramentoMapa([
        { lat: null, lng: -48.9 },
        { lat: -27.1, lng: null },
        { lat: Number.NaN, lng: -48.9 },
      ]),
    ).toEqual({ modo: "padrao" });
  });

  it("um ponto centraliza nele com zoom fixo (sem fitBounds)", () => {
    expect(enquadramentoMapa([{ lat: -27.1, lng: -48.9 }])).toEqual({
      modo: "ponto",
      lng: -48.9,
      lat: -27.1,
    });
  });

  it("dois ou mais pontos enquadram todos", () => {
    expect(
      enquadramentoMapa([
        { lat: -27.1, lng: -48.9 },
        { lat: -27.0, lng: -48.8 },
        { lat: null, lng: null },
      ]),
    ).toEqual({
      modo: "limites",
      pontos: [
        { lng: -48.9, lat: -27.1 },
        { lng: -48.8, lat: -27.0 },
      ],
    });
  });
});
