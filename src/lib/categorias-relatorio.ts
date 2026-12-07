import { CATEGORIAS, categoriaDoProtocolo, categoriaLabel, type CategoriaProtocolo } from "./prazo";

export const CATEGORIAS_RELATORIO = CATEGORIAS
  .filter(({ value }) => value !== "pedido_informacao")
  .map(item => item.value === "esic" ? { ...item, label: "e-SIC" } : item);

export function categoriaRelatorio(tipo?: string | null, categoria?: string | null) {
  const valor = categoriaDoProtocolo(tipo, categoria);
  return valor === "pedido_informacao" ? "esic" : valor;
}

export function rotuloCategoriaRelatorio(categoria: CategoriaProtocolo) {
  return categoria === "esic" ? "e-SIC" : categoriaLabel(categoria);
}
