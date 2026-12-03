export type MapDepartmentScope = "saude" | "obras" | "vigilancia" | "todos";
export type MapDepartment = Exclude<MapDepartmentScope, "todos">;

/** Local da Vigilância Sanitária (Saúde) — filtro do mapa da Vigilância por id, não por nome. */
export const VIGILANCIA_LOCAL_ID = "feaa6f58-4d3e-484f-896e-56790b4807dc";

/** Assuntos que pertencem à Vigilância Sanitária (comparar após normalização). */
export const ASSUNTOS_VIGILANCIA = [
  "Condição sanitária irregular",
  "Foco de dengue",
  "Falta de Higiene",
  "Infestação / Proliferação de animais ou pragas",
] as const;

export type MapDepartmentRecord = {
  nome?: string | null;
  sigla?: string | null;
};

function normalize(text: string | null | undefined): string {
  return (text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

export function mapDepartmentOf(secretaria: MapDepartmentRecord): MapDepartment | null {
  const nome = normalize(secretaria.nome);
  const sigla = normalize(secretaria.sigla);
  const texto = `${nome} ${sigla}`;

  if (
    sigla === "sosu" ||
    /\bsosu\b/.test(nome) ||
    /\bobras?\b/.test(nome) ||
    /servicos urbanos/.test(nome)
  ) {
    return "obras";
  }
  if (/\bsaude\b/.test(nome) || /\bsaude\b/.test(sigla)) {
    return "saude";
  }
  return null;
}

export function matchesMapDepartment(
  secretaria: MapDepartmentRecord,
  scope: MapDepartmentScope,
): boolean {
  return scope === "todos" || mapDepartmentOf(secretaria) === scope;
}

/**
 * Protocolo da Vigilância Sanitária: tem o local da Vigilância ou um dos
 * assuntos da Vigilância. O filtro por assunto cobre o legado (protocolos
 * sem local) e a transição; a longo prazo basta o local_id.
 * Usa "contém" porque o assunto pode vir prefixado (ex.: "Ouvidoria
 * 4.161/2026: Foco de dengue") ou com pequenas variações de grafia.
 */
export function ehVigilancia(protocolo: {
  local_id?: string | null;
  assunto?: string | null;
}): boolean {
  if (protocolo.local_id === VIGILANCIA_LOCAL_ID) return true;
  const assunto = normalize(protocolo.assunto);
  if (!assunto) return false;
  return ASSUNTOS_VIGILANCIA.some((a) => assunto.includes(normalize(a)));
}

/**
 * O protocolo pertence ao mapa do escopo? A Vigilância Sanitária tem mapa
 * próprio: no mapa da Saúde ela não aparece (nem por local nem por
 * assunto) e no mapa da Vigilância só entram os protocolos dela. Nos
 * demais escopos ("obras", "todos") este filtro não exclui nada — a
 * secretaria da Vigilância (SMS) não está nos ids do escopo, então ela
 * não vaza por lá. Sem escopo (null), nada é visível. As demais regras de
 * cada página (secretaria, só atrasadas em Obras) continuam onde estão.
 */
export function protocoloNoEscopoMapa(
  protocolo: { local_id?: string | null; assunto?: string | null },
  scope: MapDepartmentScope | null,
): boolean {
  if (scope === null) return false;
  if (scope === "vigilancia") return ehVigilancia(protocolo);
  if (scope === "saude") return !ehVigilancia(protocolo);
  return true;
}

/**
 * Áreas do mapa que o usuário pode ver, dada sua lista de secretarias
 * vinculadas (user_secretarias). Lista vazia = sem restrição = todas as áreas.
 * Lista com áreas, mas nenhuma de Saúde/Obras/Vigilância = nenhum mapa disponível.
 * A Vigilância é um local dentro da SMS: quem só tem a SMS vê o mapa da Saúde;
 * o mapa da Vigilância aparece para quem não tem restrição de área.
 */
export function escoposMapaPermitidos(areas: MapDepartmentRecord[]): MapDepartment[] {
  if (areas.length === 0) return ["saude", "obras", "vigilancia"];
  const escopos = new Set<MapDepartment>();
  for (const area of areas) {
    const dep = mapDepartmentOf(area);
    if (dep) escopos.add(dep);
  }
  return [...escopos];
}

/** Usuário restrito apenas à Saúde não precisa da página Protocolos (tudo dele fica na aba Saúde). */
export function somenteSaude(areas: MapDepartmentRecord[]): boolean {
  return areas.length > 0 && areas.every((a) => mapDepartmentOf(a) === "saude");
}
