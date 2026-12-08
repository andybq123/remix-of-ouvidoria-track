// Lê o texto da página de uma ouvidoria no 1Doc e encontra baixa e arquivamento.
// Compartilhado pelo agente da VPS e pelos testes do app.

const RE_CARIMBO = /(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?/g;

/** dd/mm/aaaa hh:mm[:ss] (horário de Brasília) -> ISO UTC */
export function dataBrParaIso(d, m, a, h = "00", mi = "00", s = "00") {
  const iso = `${a}-${m}-${d}T${h}:${mi}:${s || "00"}-03:00`;
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? null : t.toISOString();
}

/** Último carimbo "dd/mm/aaaa hh:mm:ss" que aparece antes da posição `pos`. */
function carimboAntes(texto, pos) {
  let ultimo = null;
  RE_CARIMBO.lastIndex = 0;
  let m;
  while ((m = RE_CARIMBO.exec(texto)) !== null) {
    if (m.index >= pos) break;
    ultimo = m;
  }
  return ultimo ? dataBrParaIso(ultimo[1], ultimo[2], ultimo[3], ultimo[4], ultimo[5], ultimo[6]) : null;
}

/**
 * @param {string} texto innerText da página do 1Doc
 * @returns {{situacao: "arquivada"|"baixada"|"em_andamento", baixado_em: string|null, arquivado_em: string|null, setor: string|null}}
 */
export function analisarTexto1doc(texto) {
  const t = String(texto || "").replace(/\r/g, "");
  let baixado_em = null;
  let setor = null;
  const reBaixa = /([^\n]*?)\s*deu baixa[^\n]*?\bem\s+(\d{2})\/(\d{2})\/(\d{4})(?:\s*(?:às|as|-)?\s*(\d{2}):(\d{2})(?::(\d{2}))?)?/gi;
  let m;
  let melhor = null;
  while ((m = reBaixa.exec(t)) !== null) {
    const iso = dataBrParaIso(m[2], m[3], m[4], m[5] || "00", m[6] || "00", m[7] || "00")
      ?? carimboAntes(t, m.index);
    if (iso && (!melhor || iso > melhor)) {
      melhor = iso;
      setor = m[1].replace(/\*+/g, "").trim() || null;
    }
  }
  baixado_em = melhor;

  let arquivado_em = null;
  const reArq = /\barquivou\b/gi;
  while ((m = reArq.exec(t)) !== null) {
    const iso = carimboAntes(t, m.index);
    if (iso && (!arquivado_em || iso > arquivado_em)) arquivado_em = iso;
  }
  const marcador = /arquivado\s*\u2705/i.test(t);

  const situacao = arquivado_em || marcador ? "arquivada" : baixado_em ? "baixada" : "em_andamento";
  const eventos = eventos1doc(t);
  const conteudo = conteudoUltimoDespacho(t, eventos);
  return { situacao, baixado_em, arquivado_em, setor, endereco: extrairEndereco(t), categoria: categoria1doc(t), encaminhamento: detectarEncaminhamentoEventos(eventos), ultimoDespacho: extrairUltimoDespachoEventos(eventos), despachoConteudo: conteudo ? { trecho: String(conteudo.texto || "").replace(/\s+/g, " ").trim().slice(0, 1000), em: conteudo.em ?? null } : null };
}

/** "Endereço: R. João XXIII, Brusque - SC, 88357, Brasil. . CEP: ..." -> "R. João XXIII, Brusque - SC, 88357, Brasil" */
export function extrairEndereco(texto) {
  const m = String(texto || "").match(/Endere[çc]o\s*:\s*([^\n]+)/i);
  if (!m) return null;
  let e = m[1].split(/\.?\s*\.?\s*CEP\s*:/i)[0];
  e = e.replace(/[\s.]+$/g, "").replace(/\s{2,}/g, " ").trim();
  return e.length >= 5 ? e.slice(0, 300) : null;
}

/** Decide o que gravar no protocolo a partir da análise. */
export function atualizacaoProtocolo(protocolo, analise) {
  const upd = {
    onedoc_situacao: analise.situacao,
    onedoc_baixado_em: analise.baixado_em,
    onedoc_arquivado_em: analise.arquivado_em,
    onedoc_verificado_em: new Date().toISOString(),
  };
  if (analise.endereco && analise.endereco !== protocolo.endereco) upd.endereco = analise.endereco;
  if (analise.categoria && analise.categoria !== protocolo.categoria) upd.categoria = analise.categoria;
  // Só conclui com a linha "deu baixa ... em dd/mm/aaaa" lida na página.
  // Sem ela, o protocolo continua aberto (apenas o endereço é atualizado).
  const fim = analise.baixado_em;
  if (protocolo.status !== "concluido" && fim) {
    upd.status = "concluido";
    // data_conclusao é "date": usa o dia em Brasília
    upd.data_conclusao = new Date(new Date(fim).getTime() - 3 * 3600_000).toISOString().slice(0, 10);
  }
  return upd;
}

/** Decide endereco/latitude/longitude do patch da conferência (não sobrescrever).
 * A conferência verifica status, não re-extrai endereço: endereço e coordenadas
 * existentes nunca são sobrescritos; só preenche o que falta.
 * @returns {{ patch: object, geocodificar: string|null }} `patch` traz os campos
 * de endereço a incluir (endereco novo + coordenadas zeradas, quando for o caso);
 * `geocodificar` é o texto a geocodificar para completar as coordenadas (null
 * quando não há o que completar).
 */
// nao-sobrescrever-endereco-2026-12-04
export function enderecoConferencia(protocolo, atualizacao) {
  const temEndereco = Boolean(protocolo.endereco);
  const temCoordenadas = protocolo.latitude != null && protocolo.longitude != null;
  if (temEndereco && temCoordenadas) return { patch: {}, geocodificar: null };
  if (!temEndereco && atualizacao.endereco) {
    return { patch: { endereco: atualizacao.endereco, latitude: null, longitude: null }, geocodificar: atualizacao.endereco };
  }
  if (temEndereco && !temCoordenadas) return { patch: {}, geocodificar: protocolo.endereco };
  return { patch: {}, geocodificar: null };
}

/** Decide se vale chamar a IA (só quando as regras falharam). */
export function precisaIA(texto, analise, protocolo = {}) {
  const t = String(texto || "");
  const encerrada = /deu baixa|arquivou|arquivad|finaliz/i.test(t);
  const semData = encerrada && !analise.baixado_em && !analise.arquivado_em;
  const semEndereco = !analise.endereco
    && /endere[çc]o|\b(rua|r\.|av\.|avenida|travessa|servid[aã]o)\s+\S/i.test(t);
  return semData || semEndereco;
}

/** Aceita só datas ISO plausíveis e endereço de 5 a 300 caracteres. */
export function validarRespostaIA(json, agora = new Date()) {
  const out = { baixado_em: null, arquivado_em: null, endereco: null };
  if (!json || typeof json !== "object") return out;
  const limite = agora.getTime() + 86400_000;
  for (const k of ["baixado_em", "arquivado_em"]) {
    const v = json[k];
    if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(v)) continue;
    const d = new Date(/T/.test(v) ? v : `${v.slice(0, 10)}T12:00:00-03:00`);
    if (!Number.isNaN(d.getTime()) && d.getUTCFullYear() >= 2000 && d.getTime() <= limite) out[k] = d.toISOString();
  }
  if (typeof json.endereco === "string") {
    const e = json.endereco.replace(/\s+/g, " ").trim();
    if (e.length >= 5 && e.length <= 300) out.endereco = e;
  }
  return out;
}

/** Campos que o agente pode gravar. A secretaria/local de REGISTRO nunca
 * mudam; o SETOR ATUAL (secretaria_atual_id/local_atual_id) muda só por
 * despacho do 1Doc (atualizacaoSetorAtual), e resolucao guarda o último
 * despacho lido na página. */
const CAMPOS_AGENTE = ["onedoc_situacao", "onedoc_baixado_em", "onedoc_arquivado_em", "onedoc_verificado_em", "endereco", "latitude", "longitude", "status", "data_conclusao", "assunto", "categoria", "secretaria_atual_id", "local_atual_id", "setor_atual_despacho", "setor_atual_em", "resolucao"];
export function somenteCamposAgente(upd) {
  return Object.fromEntries(Object.entries(upd || {}).filter(([k]) => CAMPOS_AGENTE.includes(k)));
}

/** Confere se a página aberta é mesmo da ouvidoria (o número aparece no texto). */
export function paginaDaOuvidoria(texto, numero) {
  const [n, ano] = String(numero || "").split("/");
  const dig = String(n || "").replace(/\D/g, "").replace(/^0+/, "");
  if (!dig) return false;
  const t = String(texto || "").replace(/(\d)\.(?=\d{3}\b)/g, "$1");
  const re = new RegExp(`(^|\\D)0*${dig}${ano ? `\\s*/\\s*${ano.replace(/\D/g, "")}` : ""}(\\D|$)`);
  return re.test(t);
}

const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
/** Procura no texto do 1Doc um assunto do catálogo (palavra inteira; o nome mais longo vence). */
export function assuntoDoCatalogo(texto, nomes) {
  // Apenas o campo Assunto; não confundir textos de despachos com a classificação.
  const valor = String(texto || "").match(/(?:^|\n)\s*Assunto\s*\*?\s*:\s*\n?\s*([^\n]+)/i)?.[1];
  if (!valor) return null;
  const t = norm(valor).replace(/[^a-z0-9]+/g, " ").trim();
  let melhor = null;
  for (const nome of nomes || []) {
    const n = norm(nome).replace(/[^a-z0-9]+/g, " ").trim();
    if (n.length < 3 || t !== n) continue;
    if (!melhor || n.length > norm(melhor).length) melhor = nome;
  }
  return melhor;
}

/** Finalidade explícita, sem inferir categoria pelo relato ou pelo assunto. */
export function categoria1doc(texto) {
  const valor = String(texto || "").match(/(?:^|\n)\s*Finalidade\s*\*?\s*:\s*\n?\s*([^\n]+)/i)?.[1];
  const categorias = { reclamacao: "reclamacao", informacao: "pedido_informacao", "pedido de informacao": "pedido_informacao", "pedido informacao": "pedido_informacao", sugestao: "sugestao", elogio: "elogio", solicitacao: "solicitacao", denuncia: "denuncia" };
  return categorias[norm(valor).replace(/[.*]+$/g, "").trim()] ?? null;
}

/** O assunto só pode ser trocado quando hoje está igual ao nome de uma secretaria. */
export function assuntoComNomeDeSecretaria(assunto, secretarias) {
  const a = norm(assunto);
  return !!a && (secretarias || []).some((n) => norm(n) === a);
}

// ---------------------------------------------------------------------------
// Despachos e setor atual (2026-12-07)
// ---------------------------------------------------------------------------
// Formato assumido da página do protocolo no 1Doc (innerText): uma linha do
// tempo com entradas "dd/mm/aaaa hh:mm:ss" seguidas do texto da ação, ex.:
//   17/09/2026 14:16:49
//   **** SETA - OUV deu baixa manualmente no prazo ...
// Um despacho de encaminhamento tem a forma "encaminhou/encaminhado para
// <setor>". Como não há amostra real de despacho de encaminhamento, a
// detecção é conservadora: só o ÚLTIMO encaminhamento conta, e o setor
// destino só é gravado quando casa com UMA secretaria/local do cadastro.
// Em qualquer dúvida (destino ambíguo ou sem match) nada é alterado e a
// dúvida volta em `duvida` para o usuário decidir (WhatsApp).
// Limites conhecidos: despachos sem verbo de encaminhamento ("para análise",
// "aguardando retorno") não são lidos; destino de uma só palavra ("Saúde")
// não casa — precisa do nome completo, da sigla ou do local.

const RE_CARIMBO_LOCAL = /(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?/g;
const RE_ENCAMINHAMENTO = /\b(encaminhad[oa]s?|encaminhou|encaminhar|remetid[oa]s?|remeteu|remeter|redirecionad[oa]s?|transferid[oa]s?|transferiu|transferir|enviad[oa]s?|enviou|enviar|direcionad[oa]s?)\b[^.\n]{0,160}?\b(?:para|ao|à|aos|às)\s+([^\n,;]{3,120})/i;
/** Palavras que indicam referência a um setor (para não tratar "encaminhado
 * para análise" como encaminhamento). */
const CUES_SETOR = ["secretaria", "setor", "departamento", "coordenadoria", "coordenacao", "divisao", "vigilancia", "ubs", "farmacia", "fundacao", "autarquia", "prefeitura", "defesa civil"];

/** Divide o texto da página em eventos da linha do tempo (um por carimbo). */
export function eventos1doc(texto) {
  const t = String(texto || "").replace(/\r/g, "");
  const marcas = [...t.matchAll(RE_CARIMBO_LOCAL)];
  if (!marcas.length) return t.trim() ? [{ em: null, texto: t.trim() }] : [];
  const eventos = [];
  for (let i = 0; i < marcas.length; i++) {
    const m = marcas[i];
    const inicio = m.index + m[0].length;
    const fim = i + 1 < marcas.length ? marcas[i + 1].index : t.length;
    const corpo = t.slice(inicio, fim).replace(/^[*\s]+/, "").replace(/\s+$/g, "").trim();
    if (!corpo) continue;
    eventos.push({ em: dataBrParaIso(m[1], m[2], m[3], m[4], m[5], m[6]), texto: corpo });
  }
  return eventos;
}

/** Último evento que parece despacho (menciona "despacho" ou encaminha). */
export function extrairUltimoDespachoEventos(eventos) {
  let ultimo = null;
  for (const ev of eventos || []) {
    const texto = String(ev.texto || "");
    if (texto.length < 20) continue;
    if (/despacho/i.test(texto) || RE_ENCAMINHAMENTO.test(texto)) {
      ultimo = texto.replace(/\s+/g, " ").trim().slice(0, 2000);
    }
  }
  return ultimo;
}

/** Último encaminhamento da linha do tempo, ou null quando não há nenhum. */
export function detectarEncaminhamentoEventos(eventos) {
  let ultimo = null;
  for (const ev of eventos || []) {
    const m = String(ev.texto || "").match(RE_ENCAMINHAMENTO);
    if (!m) continue;
    const destino = m[2].replace(/\s+/g, " ").trim();
    if (destino.length < 3) continue;
    ultimo = { trecho: String(ev.texto || "").replace(/\s+/g, " ").trim().slice(0, 1000), destino, em: ev.em ?? null };
  }
  return ultimo;
}

/** Conteúdo do último despacho: o evento que começa no carimbo do
 * cabeçalho "Despacho N - ... Respondido/Encaminhado DD/MM/AAAA HH:MM".
 * O cabeçalho fica ANTES do carimbo no texto da página, então o evento
 * do despacho não contém a palavra "despacho" — e o evento anterior
 * carrega a cauda "Despacho N+1" (ex.: o evento do despacho 7 contém
 * "Despacho 8"), o que fazia o últimoEventoDespacho pegar o evento
 * errado, com as tags erradas (caso 3.462/2026). Sem cabeçalho com
 * carimbo, volta para o últimoEventoDespacho. */
export function conteudoUltimoDespacho(texto, eventos) {
  const t = String(texto || "");
  const re = /Despacho\s+\d+\s*-\s*[\d./]+\s*(?:Respondido|Encaminhado)\s+(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?/gi;
  let m;
  let ultimo = null;
  while ((m = re.exec(t)) !== null) ultimo = m;
  if (ultimo) {
    const iso = dataBrParaIso(ultimo[1], ultimo[2], ultimo[3], ultimo[4], ultimo[5], ultimo[6]);
    const ev = (eventos || []).find((e) => e.em === iso);
    if (ev) return ev;
  }
  return ultimoEventoDespacho(eventos);
}

/** Último evento com conteúdo de despacho (menciona "despacho" ou encaminha),
 * ignorando os eventos de status ("arquivou", "deu baixa"), que só dizem
 * quem ficou com o protocolo por último, não o que o despacho decidiu. */
export function ultimoEventoDespacho(eventos) {
  let ultimo = null;
  for (const ev of eventos || []) {
    const texto = String(ev.texto || "");
    if (texto.length < 20) continue;
    if (/arquivou|deu baixa|arquivad/i.test(texto)) continue;
    if (/despacho/i.test(texto) || RE_ENCAMINHAMENTO.test(texto)) ultimo = ev;
  }
  return ultimo;
}

// Tag de setor do 1Doc ("FUNDEMA - OUV", "SOSU - ENG", "SMS - VIGILÂNCIA
// SANITÁRIA"): sigla em maiúsculas + unidade. A tag pode ter mais segmentos
// ("FUNDEMA - OUV - MA"); só os dois primeiros contam.
const RE_TAG_SETOR_G = /\b([A-ZÀ-Ú]{2,10})\s*-\s*([A-ZÀ-Ú0-9]{2,}(?:\s+[A-ZÀ-Ú0-9]{2,})*)/g;
/** Todas as tags de setor de um texto, sem repetir, na ordem em que aparecem. */
export function tagsSetorEvento(texto) {
  const out = [];
  for (const m of String(texto || "").matchAll(RE_TAG_SETOR_G)) {
    const tag = `${m[1]} - ${m[2].replace(/\s+/g, " ").trim()}`;
    if (!out.includes(tag)) out.push(tag);
  }
  return out;
}
/** Primeira tag de setor de um texto, ou null quando não há nenhuma. */
export function extrairTagSetor(texto) {
  return tagsSetorEvento(texto)[0] ?? null;
}

// Destino truncado da linha "Destino:" do 1Doc ("SOSU - Secretari..."):
// a sigla em maiúsculas antes do traço + uma palavra começando com
// maiúscula seguida de minúsculas e "...". A tag completa não casa —
// "SMS - OUV - VGS ..." tem outro " - " entre o traço e as reticências.
// Retorna a sigla ou null.
const RE_DESTINO_TRUNCADO_G = /\b([A-ZÀ-Ú]{2,10})\s*-\s*([A-ZÀ-Ú][a-zà-ú]+)\.\.\./g;
/** Sigla do destino truncado de um despacho, ou null quando não há nenhum. */
export function destinoTruncado(trecho) {
  for (const m of String(trecho || "").matchAll(RE_DESTINO_TRUNCADO_G)) {
    const aposTraco = String(m[0]).split(/-/).slice(1).join("-");
    if (aposTraco.includes(" - ")) continue;
    return m[1];
  }
  return null;
}

/**
 * Casa uma tag de setor ("SOSU - ENG", "SMS - VIGILÂNCIA SANITÁRIA") com o
 * cadastro: a sigla (primeiro segmento) identifica a secretaria; a unidade
 * (segundo segmento) tenta casar com um local dessa secretaria. Só vale
 * quando a sigla casa com UMA secretaria.
 * @returns {{tipo:"secretaria"|"local",secretaria_id,local_id,nome,secretaria_nome,local_nome}|{tipo:"sem_match",tag}}
 */
export function casaTagSetor(tag, secretarias, locais) {
  const partes = String(tag || "").split(/\s*-\s*/).map((s) => s.trim()).filter(Boolean);
  if (!partes.length) return { tipo: "sem_match", tag };
  const sigla = norm(partes[0]);
  const secs = (secretarias || []).filter((s) => {
    const sSigla = norm(s.sigla || String(s.nome || "").split(/\s*-\s*/)[0]);
    return sSigla && sSigla === sigla;
  });
  if (secs.length !== 1) return { tipo: "sem_match", tag };
  const sec = secs[0];
  const unidade = partes[1] ? norm(partes[1]) : null;
  if (unidade) {
    const locs = (locais || []).filter(
      (l) => l.secretaria_id === sec.id && (norm(l.nome).includes(unidade) || unidade.includes(norm(l.nome))),
    );
    if (locs.length === 1) {
      return { tipo: "local", secretaria_id: sec.id, local_id: locs[0].id, nome: locs[0].nome, secretaria_nome: sec.nome ?? null, local_nome: locs[0].nome };
    }
  }
  return { tipo: "secretaria", secretaria_id: sec.id, local_id: null, nome: sec.nome ?? null, secretaria_nome: sec.nome ?? null, local_nome: null };
}

/** Nome curto do setor para a Resolução ("SOSU - OBRAS", "SMS - SAÚDE"):
 * a sigla + o núcleo do nome cadastrado, até o primeiro " e " — sem o
 * sub-setor do despacho (ENG, LCT). Um local com nome próprio curto
 * ("Vigilância Sanitária") vai como está. */
export function nomeCurtoSetor(casa, secretarias) {
  const sec = (secretarias || []).find((s) => s.id === casa.secretaria_id);
  const sigla = sec?.sigla || String(sec?.nome || "").split(/\s*-\s*/)[0] || "";
  const base = casa.tipo === "local" && casa.local_nome ? String(casa.local_nome) : String(casa.nome ?? "");
  const esc = sigla.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const semSigla = sigla ? base.replace(new RegExp(`^${esc}\\s*-\\s*`, "i"), "").trim() : base;
  const nucleo = semSigla
    .replace(/^(secretaria|fundacao|fundação|departamento|coordenadoria|coordenacao|divisao|divisão)(\s+municipal)?(\s+de|\s+do|\s+da)?\s+/i, "")
    .split(/\s+e\s+/i)[0]
    .trim();
  const curto = nucleo || semSigla;
  if (sigla && norm(curto) === norm(sigla)) return sigla;
  return sigla ? `${sigla} - ${curto}` : curto;
}

const palavras = (s) => norm(s).replace(/[^a-z0-9 ]+/g, " ").split(" ").filter(Boolean);
const ARTIGOS_INICIAIS = new Set(["a", "o", "as", "os", "ao", "aos", "a", "as", "para", "do", "da", "dos", "das", "de", "setor", "setores"]);
function palavrasDestino(destino) {
  const w = palavras(destino);
  while (w.length > 1 && ARTIGOS_INICIAIS.has(w[0])) w.shift();
  return w;
}
/** true se `agulha` aparece contígua em `palheiro` (arrays de palavras). */
function sequenciaContigua(agulha, palheiro) {
  if (!agulha.length || agulha.length > palheiro.length) return false;
  for (let i = 0; i <= palheiro.length - agulha.length; i++) {
    let ok = true;
    for (let j = 0; j < agulha.length; j++) if (palheiro[i + j] !== agulha[j]) { ok = false; break; }
    if (ok) return true;
  }
  return false;
}
/** true se `agulha` aparece em ordem (não necessariamente contígua) em `palheiro`. */
function subsequenciaOrdenada(agulha, palheiro) {
  let j = 0;
  for (const p of palheiro) {
    if (j < agulha.length && p === agulha[j]) j++;
  }
  return j === agulha.length;
}

function aliasesSecretaria(sec) {
  const nome = String(sec.nome || "");
  const out = [];
  const n = palavras(nome);
  if (n.length) out.push({ palavras: n, tipo: "nome" });
  const partes = nome.split(/\s+-\s+/);
  if (partes.length > 1) {
    const semSigla = palavras(partes.slice(1).join(" - "));
    if (semSigla.length) out.push({ palavras: semSigla, tipo: "nome" });
  }
  const sigla = norm(sec.sigla || (partes.length > 1 ? partes[0] : ""));
  if (/^[a-z]{2,}$/.test(sigla)) out.push({ palavras: [sigla], tipo: "sigla" });
  return out;
}

function casaAlias(alias, dw) {
  if (alias.tipo === "sigla") return dw.includes(alias.palavras[0]);
  if (sequenciaContigua(alias.palavras, dw)) return true;
  // Nome abreviado no despacho ("Secretaria de Obras" para o nome completo
  // "Secretaria de Obras e Serviços Urbanos"; "Secretaria de Saúde" para
  // "Secretaria Municipal de Saúde"): alguma janela contígua de 2+ palavras
  // do destino aparece em ordem no nome completo — mas a janela precisa
  // ter ao menos uma palavra distintiva, senão "Secretaria de" casaria
  // com qualquer secretaria.
  const GENERICAS = new Set(["secretaria", "municipal", "de", "do", "da", "dos", "das", "e", "setor", "departamento", "divisao", "coordenadoria", "coordenacao", "servicos", "servico"]);
  for (let len = dw.length; len >= 2; len--) {
    for (let i = 0; i + len <= dw.length; i++) {
      const janela = dw.slice(i, i + len);
      if (!janela.some((w) => !GENERICAS.has(w))) continue;
      if (subsequenciaOrdenada(janela, alias.palavras)) return true;
    }
  }
  return false;
}

/**
 * Casa o destino de um encaminhamento com o cadastro.
 * @returns {{tipo:"secretaria",secretaria_id,local_id:null,nome,secretaria_nome,local_nome:null}}
 *   | {{tipo:"local",secretaria_id,local_id,nome,secretaria_nome,local_nome}}
 *   | {{tipo:"ambiguo",destino,candidatos:string[]}}
 *   | {{tipo:"sem_match",destino}}
 */
export function casarSetorDestino(destino, secretarias, locais) {
  const dw = palavrasDestino(destino);
  if (!dw.length) return { tipo: "sem_match", destino };
  const achados = [];
  for (const sec of secretarias || []) {
    if (aliasesSecretaria(sec).some((al) => casaAlias(al, dw))) {
      achados.push({ kind: "secretaria", id: sec.id, secretaria_id: sec.id, nome: sec.nome });
    }
  }
  for (const loc of locais || []) {
    const al = { palavras: palavras(loc.nome), tipo: "nome" };
    if (casaAlias(al, dw)) achados.push({ kind: "local", id: loc.id, secretaria_id: loc.secretaria_id, nome: loc.nome });
  }
  if (!achados.length) {
    // Sem match: só vira dúvida quando o destino parece mesmo um setor
    // ("encaminhado para análise" não é encaminhamento). O teste usa o
    // destino cru (antes de cortar artigos), para "setor de Obras" contar.
    const temCue = CUES_SETOR.some((c) => palavras(destino).join(" ").includes(c));
    if (!temCue) return { tipo: "sem_setor", destino };
    return { tipo: "sem_match", destino };
  }
  const setores = [...new Set(achados.map((a) => a.secretaria_id))];
  if (setores.length > 1) {
    return { tipo: "ambiguo", destino, candidatos: [...new Set(achados.map((a) => a.nome))].slice(0, 3) };
  }
  const secretariaId = setores[0];
  const local = achados.find((a) => a.kind === "local");
  const secretaria = (secretarias || []).find((s) => s.id === secretariaId);
  if (local) {
    return { tipo: "local", secretaria_id: secretariaId, local_id: local.id, nome: local.nome, secretaria_nome: secretaria?.nome ?? null, local_nome: local.nome };
  }
  return { tipo: "secretaria", secretaria_id: secretariaId, local_id: null, nome: secretaria?.nome ?? achados[0].nome, secretaria_nome: secretaria?.nome ?? null, local_nome: null };
}

/**
 * Decide o patch de setor atual a partir da análise da página.
 * Nunca altera o setor de registro; só grava o setor atual quando o
 * despacho encaminha para outro setor com match confiante. Em dúvida
 * (ambíguo ou sem match) não altera nada e devolve `duvida`.
 * A Resolução passa a registrar a transição no formato "ORIGEM → DESTINO"
 * (2026-12-08): a origem é a tag de quem assinou o último despacho e o
 * destino é o nome curto da secretaria cadastrada ("SOSU - OBRAS"), sem o
 * sub-setor do despacho. Só compõe quando o destino é outra secretaria;
 * dentro da mesma secretaria mantém o texto do último despacho.
 * @returns {{patch: object, duvida: string|null, nome: string|null}}
 */
export function atualizacaoSetorAtual(protocolo, analise, secretarias, locais, agora = new Date()) {
  const patch = {};
  let duvida = null;
  let nome = null;
  let destinoTag = null;
  let destinoSecId = null;
  let encAmbiguo = false;
  const enc = analise?.encaminhamento;
  if (enc) {
    const casa = casarSetorDestino(enc.destino, secretarias, locais);
    if (casa.tipo === "secretaria" || casa.tipo === "local") {
      const secAtual = protocolo.secretaria_atual_id ?? protocolo.secretaria_id ?? null;
      const locAtual = protocolo.local_atual_id ?? protocolo.local_id ?? null;
      const novaSec = casa.secretaria_id;
      const novoLoc = casa.tipo === "local" ? casa.local_id : null;
      if (novaSec !== secAtual || novoLoc !== locAtual) {
        patch.secretaria_atual_id = novaSec;
        patch.local_atual_id = novoLoc;
        patch.setor_atual_despacho = enc.trecho.slice(0, 1000);
        patch.setor_atual_em = enc.em ?? agora.toISOString();
        nome = casa.nome;
      }
      destinoTag = nomeCurtoSetor(casa, secretarias);
      destinoSecId = casa.secretaria_id;
    } else if (casa.tipo === "ambiguo") {
      encAmbiguo = true;
      duvida = `Despacho ambíguo: destino "${enc.destino}" pode ser ${casa.candidatos.join(" ou ")} — setor atual não alterado.`;
    } else if (casa.tipo === "sem_match") {
      duvida = `Despacho sem setor certo: destino "${enc.destino}" não casou com nenhuma secretaria ou local — setor atual não alterado.`;
    }
    // "sem_setor" (ex.: "encaminhado para análise") não é encaminhamento: ignora.
  }
  // Destino truncado (caso 3.191/2026): a linha "Destino:" do 1Doc vem
  // cortada no innerText ("SOSU - Secretari...") e não casa com a tag de
  // setor — mas a sigla antes do traço identifica a secretaria. Roda
  // ANTES do fallback pela tag do autor, porque aqui o destino EXISTE
  // (só está truncado); o autor é o remetente, não o destino. Só vale
  // quando a sigla casa com UMA secretaria; sem match ou ambíguo, cai
  // no fallback pela tag do autor.
  // Fallback pela tag das pessoas do último despacho (regra do usuário,
  // 2026-12-08, caso 3.462/2026): quando o destino do encaminhamento é
  // genérico ("setor competente", "setor responsável") ou não há
  // encaminhamento, o setor das pessoas que aparecem no despacho é o
  // destino — mas só quando TODAS as tags do despacho são de UMA
  // secretaria. Com remetente e destinatário distintos, ou com destino
  // ambíguo entre dois setores, a dúvida continua valendo.
  let origemDoConteudo = false;
  if (!destinoTag && !encAmbiguo) {
    const conteudo = analise?.despachoConteudo;
    if (conteudo?.trecho) {
      const siglaTruncada = destinoTruncado(conteudo.trecho);
      if (siglaTruncada) {
        const secsDestino = (secretarias || []).filter((s) => {
          const sSigla = norm(s.sigla || String(s.nome || "").split(/\s*-\s*/)[0]);
          return sSigla && sSigla === norm(siglaTruncada);
        });
        if (secsDestino.length === 1) {
          const sec = secsDestino[0];
          const casa = { tipo: "secretaria", secretaria_id: sec.id, local_id: null, nome: sec.nome ?? null, secretaria_nome: sec.nome ?? null, local_nome: null };
          const secAtual = protocolo.secretaria_atual_id ?? protocolo.secretaria_id ?? null;
          const locAtual = protocolo.local_atual_id ?? protocolo.local_id ?? null;
          if (sec.id !== secAtual || null !== locAtual) {
            patch.secretaria_atual_id = sec.id;
            patch.local_atual_id = null;
            patch.setor_atual_despacho = conteudo.trecho.slice(0, 1000);
            patch.setor_atual_em = conteudo.em ?? agora.toISOString();
            nome = casa.nome;
          }
          destinoTag = nomeCurtoSetor(casa, secretarias);
          destinoSecId = sec.id;
          origemDoConteudo = true;
          duvida = null;
        }
      }
      if (!destinoTag) {
        const tags = tagsSetorEvento(conteudo.trecho);
        const casas = tags.map((t) => casaTagSetor(t, secretarias, locais));
        const validas = casas.filter((c) => c.tipo === "secretaria" || c.tipo === "local");
        const secs = [...new Set(validas.map((c) => c.secretaria_id))];
        if (tags.length && validas.length === tags.length && secs.length === 1) {
          const casa = validas.find((c) => c.tipo === "local") ?? validas[0];
          const secAtual = protocolo.secretaria_atual_id ?? protocolo.secretaria_id ?? null;
          const locAtual = protocolo.local_atual_id ?? protocolo.local_id ?? null;
          const novaSec = casa.secretaria_id;
          const novoLoc = casa.tipo === "local" ? casa.local_id : null;
          if (novaSec !== secAtual || novoLoc !== locAtual) {
            patch.secretaria_atual_id = novaSec;
            patch.local_atual_id = novoLoc;
            patch.setor_atual_despacho = conteudo.trecho.slice(0, 1000);
            patch.setor_atual_em = conteudo.em ?? agora.toISOString();
            nome = casa.nome;
          }
          destinoTag = nomeCurtoSetor(casa, secretarias);
          destinoSecId = casa.secretaria_id;
          duvida = null;
        }
      }
    }
  }
  // Resolução no formato "ORIGEM → DESTINO" (2026-12-08): a origem é a tag
  // de quem assinou o último despacho; o destino é o nome curto da
  // secretaria cadastrada ("SOSU - OBRAS"), sem o sub-setor do despacho.
  // Só compõe quando o destino é outra secretaria — dentro da mesma
  // secretaria basta saber que está nela, e a Resolução mantém o texto.
  // Quando o destino veio do parse truncado, a origem é a primeira tag do
  // conteúdo do despacho (a tag de quem assinou): o
  // extrairUltimoDespachoEventos pega o despacho anterior, porque o texto
  // do evento do último não contém a palavra "despacho" nem verbo listado
  // (caso 3.191/2026: "SETA - OUV" do Despacho 1 em vez de "SMS - OUV").
  // Em nenhum outro caminho a origem muda.
  let origemTag = extrairTagSetor(analise?.ultimoDespacho);
  if (origemDoConteudo && analise?.despachoConteudo?.trecho) {
    origemTag = extrairTagSetor(analise.despachoConteudo.trecho) ?? origemTag;
  }
  const origemSigla = origemTag ? norm(origemTag.split(/\s*-\s*/)[0]) : null;
  const destinoSec = destinoSecId ? (secretarias || []).find((s) => s.id === destinoSecId) : null;
  const destinoSigla = destinoSec ? norm(destinoSec.sigla || String(destinoSec.nome || "").split(/\s*-\s*/)[0]) : null;
  if (destinoTag && origemTag && origemSigla && destinoSigla && origemSigla !== destinoSigla) {
    const dePara = `${origemTag} → ${destinoTag}`;
    if (dePara !== (protocolo.resolucao ?? null)) patch.resolucao = dePara;
  } else if (analise?.ultimoDespacho && analise.ultimoDespacho !== (protocolo.resolucao ?? null)) {
    patch.resolucao = analise.ultimoDespacho;
  }
  return { patch, duvida: duvida ? duvida.slice(0, 300) : null, nome };
}
