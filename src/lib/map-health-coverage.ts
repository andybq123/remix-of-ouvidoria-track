type HealthPoint = {
  id: string;
  lat: number;
  lng: number;
  local_id?: string | null;
  mapDepartment?: string | null;
};

/**
 * Cobertura do mapa da Saúde: a ouvidoria pertence à unidade do seu local.
 * Decisão do usuário (2026-12-03): protocolos com local de UBS/unidade da
 * Saúde não ganham pino individual — contam na unidade, mesmo quando a
 * unidade não tem coordenadas no cadastro e por isso não aparece como
 * marcador no mapa. Só ganha pino próprio a ouvidoria SEM local (sem
 * unidade para representá-la) que tenha coordenadas próprias. Sem local e
 * sem coordenadas, fica disponível na lista de sem localização.
 */
export function coberturaSaudeMapa<T extends HealthPoint>(points: T[]) {
  const individuais: T[] = [];
  const semLocalizacao: T[] = [];
  let porUnidade = 0;
  for (const p of points) {
    if (p.mapDepartment !== "saude") continue;
    if (p.local_id) {
      // Tem unidade (visível ou não): a unidade é dona da contagem. Antes,
      // só contava quando o local estava na lista de visíveis — e os
      // protocolos de UBS sem coordenadas no cadastro viravam pinos
      // individuais no mapa da Saúde.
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
 * coordenadas próprias ganha pino individual na ocorrência. A unidade NÃO
 * aparece no mapa (decisão do usuário 2026-12-04: fim do pino agregado);
 * sem coordenadas, o protocolo só aparece na lista de sem localização do
 * rodapé do dashboard.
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