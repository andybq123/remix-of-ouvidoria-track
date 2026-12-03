type HealthPoint = {
  id: string;
  lat: number;
  lng: number;
  local_id?: string | null;
  mapDepartment?: string | null;
};

/** Health protocols are represented by a visible unit or, failing that, their own coordinates. */
export function coberturaSaudeMapa<T extends HealthPoint>(points: T[], locais: { id: string }[]) {
  const ids = new Set(locais.map(l => l.id));
  const individuais: T[] = [];
  const semLocalizacao: T[] = [];
  let porUnidade = 0;
  for (const p of points) {
    if (p.mapDepartment !== "saude") continue;
    if (p.local_id && ids.has(p.local_id)) {
      porUnidade++;
    } else if (Number.isFinite(p.lat) && Number.isFinite(p.lng)) {
      individuais.push(p);
    } else {
      semLocalizacao.push(p);
    }
  }
  return { individuais, semLocalizacao, porUnidade };
}

/**
 * Vigilância Sanitária: sem absorção pela unidade — todo protocolo com
 * coordenadas próprias ganha pino individual na ocorrência. A unidade
 * continua existindo no mapa com seu badge, mas não "engole" os pinos.
 * Sem coordenadas, o protocolo só aparece na lista da unidade.
 */
export function coberturaVigilanciaMapa<T extends HealthPoint>(points: T[]) {
  const individuais: T[] = [];
  const semLocalizacao: T[] = [];
  for (const p of points) {
    if (Number.isFinite(p.lat) && Number.isFinite(p.lng)) {
      individuais.push(p);
    } else {
      semLocalizacao.push(p);
    }
  }
  return { individuais, semLocalizacao, porUnidade: 0 };
}