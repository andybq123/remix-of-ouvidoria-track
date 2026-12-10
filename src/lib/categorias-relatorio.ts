import { CATEGORIAS, categoriaDoProtocolo, categoriaLabel, type CategoriaProtocolo } from "./prazo";

export const CATEGORIAS_RELATORIO = CATEGORIAS
  .filter(({ value }) => value !== "pedido_informacao")
  .map(item => item.value === "esic" ? { ...item, label: "e-SIC" } : item);

export function categoriaRelatorio(tipo?: string | null, categoria?: string | null) {
  const valor = categoriaDoProtocolo(tipo, categoria);
  return valor === "pedido_informacao" ? "esic" : valor;
}

/** Contagem por categoria no padrão dos relatórios: pedido de informação
 * (ouvidoria comum ou e-SIC) conta como e-SIC, então a fatia
 * "Pedido de informação" não aparece separada. */
export function contarPorCategoriaRelatorio(
  protocolos: { tipo?: string | null; categoria?: string | null }[],
): Record<CategoriaProtocolo, number> {
  const counts = {} as Record<CategoriaProtocolo, number>;
  for (const p of protocolos) {
    const c = categoriaRelatorio(p.tipo, p.categoria);
    counts[c] = (counts[c] ?? 0) + 1;
  }
  return counts;
}

export function rotuloCategoriaRelatorio(categoria: CategoriaProtocolo) {
  return categoria === "esic" ? "e-SIC" : categoriaLabel(categoria);
}
