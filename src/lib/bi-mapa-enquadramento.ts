/** Enquadramento do mapa do BI: decide como a câmera deve se posicionar
 *  a partir dos pontos válidos, sem depender do estado interno do Mapbox.
 *
 *  - nenhum ponto válido: mantém a visão padrão (Brusque, zoom inicial);
 *  - um ponto: centraliza nele com zoom fixo (fitBounds com um só ponto
 *    tem área zero e o mapa pode abrir totalmente afastado);
 *  - dois ou mais: enquadra todos os pontos.
 *  Pontos sem coordenadas válidas são ignorados, nunca enquadrados. */
export type EnquadramentoMapa =
  | { modo: "padrao" }
  | { modo: "ponto"; lng: number; lat: number }
  | { modo: "limites"; pontos: { lng: number; lat: number }[] };

export function enquadramentoMapa(
  pontos: { lat: number | null | undefined; lng: number | null | undefined }[],
): EnquadramentoMapa {
  const validos = pontos.filter(
    (p): p is { lat: number; lng: number } =>
      Number.isFinite(p.lat) && Number.isFinite(p.lng),
  );
  if (validos.length === 0) return { modo: "padrao" };
  if (validos.length === 1)
    return { modo: "ponto", lng: validos[0].lng, lat: validos[0].lat };
  return {
    modo: "limites",
    pontos: validos.map((p) => ({ lng: p.lng, lat: p.lat })),
  };
}
