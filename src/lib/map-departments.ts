import { type StatusProtocolo, type TipoProtocolo } from "./prazo";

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
 * assuntos da Vigilância E é da Saúde (SMS). A perna por assunto só vale
 * para a Saúde: a triagem pode legitimamente colocar um protocolo com
 * assunto da Vigilância em outra secretaria (foco central da reclamação
 * quando o 1Doc encaminha para 2+ setores), e o assunto não pode puxá-lo
 * para o mapa da Vigilância. O filtro por assunto cobre o legado (protocolos
 * sem local) e a transição; a longo prazo basta o local_id.
 * Usa "contém" porque o assunto pode vir prefixado (ex.: "Ouvidoria
 * 4.161/2026: Foco de dengue") ou com pequenas variações de grafia.
 * A perna por local não olha a secretaria: o local da Vigilância só
 * existe dentro da SMS.
 */
export function ehVigilancia(protocolo: {
  local_id?: string | null;
  assunto?: string | null;
  secretarias?: MapDepartmentRecord | null;
}): boolean {
  if (protocolo.local_id === VIGILANCIA_LOCAL_ID) return true;
  if (mapDepartmentOf(protocolo.secretarias ?? {}) !== "saude") return false;
  const assunto = normalize(protocolo.assunto);
  if (!assunto) return false;
  return ASSUNTOS_VIGILANCIA.some((a) => assunto.includes(normalize(a)));
}

/**
 * O protocolo pertence ao mapa do escopo? A Vigilância Sanitária tem mapa
 * próprio: no mapa da Saúde ela não aparece (nem por local nem por
 * assunto) e no mapa da Vigilância só entram os protocolos dela — pelo
 * local da Vigilância ou, quando é da Saúde, por um dos assuntos da
 * Vigilância. Nos demais escopos ("obras", "todos") este filtro não
 * exclui nada — a secretaria da Vigilância (SMS) não está nos ids do
 * escopo, então ela não vaza por lá. Sem escopo (null), nada é visível.
 * As demais regras de cada página (secretaria, só atrasadas em Obras)
 * continuam onde estão.
 */
export function protocoloNoEscopoMapa(
  protocolo: {
    local_id?: string | null;
    assunto?: string | null;
    secretarias?: MapDepartmentRecord | null;
  },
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

/** Protocolo mínimo que o filtro do mapa do dashboard precisa enxergar. */
export type ProtocoloMapa = {
  id: string;
  local_id?: string | null;
  assunto?: string | null;
  secretaria_id?: string | null;
  secretarias?: MapDepartmentRecord | null;
  tipo: TipoProtocolo;
  data_abertura: string;
  prorrogado: boolean;
  status: StatusProtocolo;
  data_conclusao?: string | null;
  latitude?: number | null;
  longitude?: number | null;
};

/**
 * Filtro da lista de protocolos do mapa do dashboard (base acumulada).
 * Concluídos nunca entram no mapa do dashboard (decisão do usuário
 * 2026-12-04): nem pinos, nem selos, nem contadores do rodapé. A página
 * /mapa mantém seu próprio filtro de status e não usa esta função.
 * A Vigilância não passa pelo filtro de secretaria: nesse escopo
 * mapSecretarias é [] de propósito (sem marcador da secretaria SMS), então
 * o conjunto de ids está vazio e a checagem excluiria tudo — foi o que a
 * PR #47 fez sem querer ao trocar o early-return por protocoloNoEscopoMapa
 * sem manter o curto-circuito. Obras: todas as em andamento (em aberto
 * inclui atrasadas). Nos demais escopos, a secretaria precisa estar no conjunto.
 */
export function filtrarProtocolosMapa(
  protocolos: ProtocoloMapa[],
  scope: MapDepartmentScope,
  departmentIds: Set<string>,
): ProtocoloMapa[] {
  return protocolos.filter((p) => {
    if (p.status === "concluido") return false;
    if (!protocoloNoEscopoMapa(p, scope)) return false;
    if (scope === "vigilancia") return true;
    if (p.secretaria_id == null || !departmentIds.has(p.secretaria_id)) return false;
    return true;
  });
}
