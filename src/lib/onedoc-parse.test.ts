import { describe, it, expect } from "vitest";
// @ts-expect-error módulo JS compartilhado com o agente da VPS
import { analisarTexto1doc, atualizacaoProtocolo, enderecoConferencia, extrairEndereco, enderecosEquivalentes, precisaIA, validarRespostaIA, eventos1doc, detectarEncaminhamentoEventos, extrairUltimoDespachoEventos, casarSetorDestino, atualizacaoSetorAtual, extrairTagSetor, tagsSetorEvento, casaTagSetor, nomeCurtoSetor, destinoTruncado, extrairCaminhosSiglas, casarDestinoOrganograma, destinoOrganogramaTrecho, destinoNoOrganograma, destinoCabecalhoDespacho, encaminhamentoCabecalho, motivoDestinoCabecalhoIgnorado } from "../../local-docker/agente-1doc/parse.mjs";

const EXEMPLO = `17/09/2026 14:16:49

**************************** SETA - OUV deu baixa manualmente no prazo Resposta final em 17/09/2026 às 14:09:49.

17/09/2026 14:16:55

**************************** SETA - OUV arquivou.`;

describe("agente 1Doc", () => {
  it("lê a baixa com data e hora do texto", () => {
    const a = analisarTexto1doc(EXEMPLO);
    expect(a.baixado_em).toBe("2026-09-17T17:09:49.000Z");
    expect(a.setor).toBe("SETA - OUV");
  });
  it("lê o arquivamento pelo carimbo anterior", () => {
    const a = analisarTexto1doc(EXEMPLO);
    expect(a.arquivado_em).toBe("2026-09-17T17:16:55.000Z");
    expect(a.situacao).toBe("arquivada");
  });
  it("sem baixa nem arquivamento fica em andamento", () => {
    expect(analisarTexto1doc("17/09/2026 10:00:00 Encaminhou para Obras").situacao).toBe("em_andamento");
  });
  it("conclui com a data da baixa", () => {
    const u = atualizacaoProtocolo({ status: "em_andamento" }, analisarTexto1doc(EXEMPLO));
    expect(u.status).toBe("concluido");
    expect(u.data_conclusao).toBe("2026-09-17");
  });
  it("sem a linha 'deu baixa' continua aberto e só atualiza o endereço", () => {
    const u = atualizacaoProtocolo({ status: "aberto", endereco: "" }, analisarTexto1doc("20/09/2026 08:00:00 SETA arquivou.\nEndereço: R. João XXIII, Brusque - SC. CEP: 88357"));
    expect(u.status).toBeUndefined();
    expect(u.data_conclusao).toBeUndefined();
    expect(u.endereco).toBe("R. João XXIII, Brusque - SC");
  });
  it("não sobrescreve protocolo já concluído", () => {
    const u = atualizacaoProtocolo({ status: "concluido" }, analisarTexto1doc(EXEMPLO));
    expect(u.status).toBeUndefined();
    expect(u.data_conclusao).toBeUndefined();
  });
  it("coleta o endereço sem a parte do CEP", () => {
    const a = analisarTexto1doc("Endereço: R. João XXIII, Brusque - SC, 88357, Brasil. . CEP: 88357 / Cidade: Brusque, Santa Catarina");
    expect(a.endereco).toBe("R. João XXIII, Brusque - SC, 88357, Brasil");
  });
  it("substitui endereço existente pelo endereço do 1Doc", () => {
    const a = analisarTexto1doc("Endereço: Rua Azambuja, Brusque - SC");
    expect(atualizacaoProtocolo({ status: "aberto", endereco: "" }, a).endereco).toBe("Rua Azambuja, Brusque - SC");
    expect(atualizacaoProtocolo({ status: "aberto", endereco: "Rua X" }, a).endereco).toBe("Rua Azambuja, Brusque - SC");
  });
  it("IA quando encerrada sem data", () => {
    const tx = "SETA deu baixa na solicitação";
    expect(precisaIA(tx, analisarTexto1doc(tx), { endereco: "Rua X" })).toBe(true);
  });
  it("sem IA quando a regra leu a data", () => {
    expect(precisaIA(EXEMPLO, analisarTexto1doc(EXEMPLO), { endereco: "Rua X" })).toBe(false);
  });
  it("IA pode ler endereço mesmo quando já preenchido", () => {
    const tx = "Local: Rua Azambuja 100";
    expect(precisaIA(tx, analisarTexto1doc(tx), { endereco: "Rua X" })).toBe(true);
    expect(precisaIA(tx, analisarTexto1doc(tx), { endereco: "" })).toBe(true);
  });
  it("descarta data inválida da IA", () => {
    const v = validarRespostaIA({ baixado_em: "ontem", arquivado_em: "2099-01-01", endereco: "Rua Azambuja, 100" }, new Date("2026-10-19"));
    expect(v.baixado_em).toBeNull();
    expect(v.arquivado_em).toBeNull();
    expect(v.endereco).toBe("Rua Azambuja, 100");
  });
});

// @ts-expect-error módulo JS compartilhado com o agente da VPS
import { somenteCamposAgente, paginaDaOuvidoria, assuntoDoCatalogo, assuntoComNomeDeSecretaria } from "../../local-docker/agente-1doc/parse.mjs";
describe("agente 1Doc protege a ouvidoria", () => {
  it("nunca grava secretaria", () => {
    const u = somenteCamposAgente({ secretaria_id: "x", endereco: "Rua A", status: "concluido" });
    expect(u).toEqual({ endereco: "Rua A", status: "concluido" });
  });
  it("grava setor atual por despacho, mas nunca a secretaria de registro", () => {
    const u = somenteCamposAgente({ secretaria_id: "x", secretaria_atual_id: "y", local_atual_id: "z", setor_atual_despacho: "encaminhado", setor_atual_em: "2026-12-05T12:00:00.000Z", resolucao: "último despacho" });
    expect(u).toEqual({ secretaria_atual_id: "y", local_atual_id: "z", setor_atual_despacho: "encaminhado", setor_atual_em: "2026-12-05T12:00:00.000Z", resolucao: "último despacho" });
  });
  it("lê o assunto pelo catálogo, o nome mais longo vence", () => {
    const cat = ["Buraco", "Buraco na via", "Iluminação pública"];
    expect(assuntoDoCatalogo("Assunto: BURACO NA VIA", cat)).toBe("Buraco na via");
    expect(assuntoDoCatalogo("Assunto: iluminacao publica", cat)).toBe("Iluminação pública");
  });
  it("sem assunto do catálogo na página não troca", () => {
    expect(assuntoDoCatalogo("Página não encontrada", ["Buraco"])).toBeNull();
    expect(assuntoDoCatalogo("Buracos diversos", ["Buraco"])).toBeNull();
    expect(assuntoDoCatalogo("Assunto: Não catalogado\nDespacho: Buraco", ["Buraco"])).toBeNull();
  });
  it("usa o assunto do catálogo mesmo com assunto normal existente", () => {
    expect(assuntoDoCatalogo("Assunto: Demora em marcar consulta / procedimento", ["Buraco", "Demora em marcar consulta / procedimento"])).toBe("Demora em marcar consulta / procedimento");
  });
  it.each([["Reclamação", "reclamacao"], ["Informação", "pedido_informacao"], ["Sugestão", "sugestao"], ["Elogio", "elogio"], ["Solicitação", "solicitacao"], ["Denúncia", "denuncia"]])("mapeia Finalidade %s e substitui categoria existente", (finalidade, categoria) => {
    const a = analisarTexto1doc(`Finalidade*: ${finalidade}`);
    expect(atualizacaoProtocolo({ categoria: "outros" }, a).categoria).toBe(categoria);
  });
  it("não infere Finalidade ausente ou desconhecida", () => {
    expect(analisarTexto1doc("Relato: reclamação").categoria).toBeNull();
    expect(analisarTexto1doc("Finalidade: desconhecida").categoria).toBeNull();
  });
  it("lê endereço e baixa fornecidos pelo usuário", () => {
    const a = analisarTexto1doc("Endereço: R. Pedro Gracher - São Luiz, Brusque - SC, 88351-470, Brasil. . CEP: 88351-470 / Cidade: Brusque, Santa Catarina\nSETA - OUV deu baixa manualmente no prazo Resposta final em 03/08/2026 às 17:08:41.");
    expect(a.endereco).toBe("R. Pedro Gracher - São Luiz, Brusque - SC, 88351-470, Brasil");
    expect(atualizacaoProtocolo({ status: "aberto" }, a).data_conclusao).toBe("2026-08-03");
  });
  it("reconhece a página da própria ouvidoria", () => {
    expect(paginaDaOuvidoria("Ouvidoria 2.240/2026 - Buraco", "2240/2026")).toBe(true);
    expect(paginaDaOuvidoria("Ouvidoria 2240/2026", "2.240/2026")).toBe(true);
  });
  it("recusa link quebrado ou de outra ouvidoria", () => {
    expect(paginaDaOuvidoria("Página não encontrada", "2240/2026")).toBe(false);
    expect(paginaDaOuvidoria("Ouvidoria 1.999/2026", "2240/2026")).toBe(false);
  });
  it("só troca assunto que está com nome de secretaria", () => {
    const sec = ["Secretaria de Obras"];
    expect(assuntoComNomeDeSecretaria("secretaria de obras", sec)).toBe(true);
    expect(assuntoComNomeDeSecretaria("Buraco", sec)).toBe(false);
    expect(assuntoComNomeDeSecretaria("", sec)).toBe(false);
  });
});

describe("conferência não sobrescreve endereço com coordenadas boas", () => {
  const completo = { endereco: "R. Gen. Osório, 348 - Guarani, Brusque - SC", latitude: -27.1, longitude: -48.9 };
  const cru = { endereco: "R. Gen. Osório, 348 - Guarani, Brusque - SC, Brasil. nº 348. . Cidade: Brusque, Santa Catarina" };
  it("protocolo com endereco+coords não tem nada de endereço no patch (regressão 03/12)", () => {
    expect(enderecoConferencia(completo, cru)).toEqual({ patch: {}, geocodificar: null });
    expect(enderecoConferencia(completo, { endereco: completo.endereco })).toEqual({ patch: {}, geocodificar: null });
  });
  it("protocolo com endereco+coords não tem o texto sobrescrito mesmo quando o fresco difere muito", () => {
    expect(enderecoConferencia(completo, { endereco: "Av. Outra, 999 - Outro Bairro, Brusque - SC" })).toEqual({ patch: {}, geocodificar: null });
  });
  it("sem endereço preenche com o extraído e zera as coordenadas", () => {
    expect(enderecoConferencia({ endereco: null, latitude: null, longitude: null }, cru)).toEqual({
      patch: { endereco: cru.endereco, latitude: null, longitude: null }, geocodificar: cru.endereco,
    });
    expect(enderecoConferencia({ endereco: "", latitude: null, longitude: null }, cru).patch.endereco).toBe(cru.endereco);
  });
  it("com endereço mas sem coordenadas corrige o texto com o fresco e geocodifica o fresco (caso 3.054/2026)", () => {
    expect(enderecoConferencia({ endereco: "R. X, 10 - Centro, Brusque - SC", latitude: null, longitude: null }, cru)).toEqual({
      patch: { endereco: cru.endereco, latitude: null, longitude: null }, geocodificar: cru.endereco,
    });
    expect(enderecoConferencia({ ...completo, longitude: null }, cru)).toEqual({
      patch: { endereco: cru.endereco, latitude: null, longitude: null }, geocodificar: cru.endereco,
    });
  });
  it("com endereço mas sem coordenadas e sem fresco, geocodifica o existente", () => {
    expect(enderecoConferencia({ endereco: "R. X, 10 - Centro, Brusque - SC", latitude: null, longitude: null }, {})).toEqual({
      patch: {}, geocodificar: "R. X, 10 - Centro, Brusque - SC",
    });
  });
  it("sem endereço e sem extraído não mexe em nada", () => {
    expect(enderecoConferencia({ endereco: null, latitude: null, longitude: null }, {})).toEqual({ patch: {}, geocodificar: null });
  });
});

describe("conferência confere o endereço contra o 1Doc (caso 3.054/2026)", () => {
  const BLOCO_3054 = "Endereço: Av. Arno Carlos Gracher - Centro 1, Brusque - SC, 88350-310, Brasil. 1751 . CEP: 88350-310 / Cidade: Brusque, Santa Catarina";
  const GRAVADO_3054 = "Av. Arno Carlos Gracher - Centro 1, Brusque - SC, 88350-310, Brasil. 1751";
  const NORMALIZADO_3054 = "Av. Arno Carlos Gracher, 1751 - Centro 1, Brusque - SC, 88350-310";
  it("extrai o endereço do bloco com o número depois de 'Brasil.' no lugar certo", () => {
    expect(extrairEndereco(BLOCO_3054)).toBe(NORMALIZADO_3054);
  });
  it("não duplica o número quando o logradouro já traz ele", () => {
    expect(extrairEndereco("Endereço: R. Gen. Osório, 348 - Guarani, Brusque - SC, Brasil. nº 348. . CEP: 88351-470 / Cidade: Brusque, Santa Catarina")).toBe("R. Gen. Osório, 348 - Guarani, Brusque - SC");
  });
  it("move o número mesmo sem bairro no bloco", () => {
    expect(extrairEndereco("Endereço: Rua das Flores, Brusque - SC, 88350-000, Brasil. 42 . CEP: 88350-000 / Cidade: Brusque, Santa Catarina")).toBe("Rua das Flores, 42, Brusque - SC, 88350-000");
  });
  it("mantém ', Brasil' quando não há número depois dele", () => {
    expect(extrairEndereco("Endereço: R. João XXIII, Brusque - SC, 88357, Brasil. . CEP: 88357 / Cidade: Brusque, Santa Catarina")).toBe("R. João XXIII, Brusque - SC, 88357, Brasil");
  });
  it("'mais ou menos bate': texto embaralhado e normalizado são o mesmo endereço", () => {
    expect(enderecosEquivalentes(GRAVADO_3054, NORMALIZADO_3054)).toBe(true);
    expect(enderecosEquivalentes(NORMALIZADO_3054, "Av. Arno Carlos Gracher, 1751 - Centro 1, Brusque - SC")).toBe(true);
    expect(enderecosEquivalentes(NORMALIZADO_3054, "Av. Arno Carlos Gracher, 1752 - Centro 1, Brusque - SC, 88350-310")).toBe(false);
    expect(enderecosEquivalentes(NORMALIZADO_3054, "R. Outra, 10 - Centro, Brusque - SC")).toBe(false);
    expect(enderecosEquivalentes("", NORMALIZADO_3054)).toBe(false);
    expect(enderecosEquivalentes("Brusque", "Brusque - SC")).toBe(false);
  });
  it("fluxo completo da 3.054: texto gravado embaralhado + sem coords vira texto corrigido + geocodificação do fresco", () => {
    const protocolo = { endereco: GRAVADO_3054, latitude: null, longitude: null, status: "em_andamento" };
    const analise = analisarTexto1doc(BLOCO_3054);
    expect(analise.endereco).toBe(NORMALIZADO_3054);
    const upd = atualizacaoProtocolo(protocolo, analise);
    expect(upd.endereco).toBe(NORMALIZADO_3054);
    expect(enderecoConferencia(protocolo, upd)).toEqual({
      patch: { endereco: NORMALIZADO_3054, latitude: null, longitude: null }, geocodificar: NORMALIZADO_3054,
    });
  });
  it("texto já normalizado e sem coords, com fresco igual, só geocodifica o existente", () => {
    const protocolo = { endereco: NORMALIZADO_3054, latitude: null, longitude: null };
    expect(enderecoConferencia(protocolo, { endereco: NORMALIZADO_3054 })).toEqual({ patch: {}, geocodificar: NORMALIZADO_3054 });
  });
});

describe("despacho de encaminhamento e setor atual", () => {
  const SECRETARIAS = [
    { id: "sec-sosu", nome: "SOSU - SECRETARIA DE OBRAS E SERVIÇOS URBANOS", sigla: "SOSU" },
    { id: "sec-sms", nome: "SMS - SECRETARIA MUNICIPAL DE SAÚDE", sigla: "SMS" },
    { id: "sec-seplan", nome: "SEPLAN - SECRETARIA DE PLANEJAMENTO URBANO", sigla: "SEPLAN" },
    { id: "sec-seta", nome: "SETA - SECRETARIA DE TRANSPARÊNCIA E ACCOUNTABILITY", sigla: "SETA" },
    { id: "sec-setram", nome: "SETRAM - SECRETARIA DE TRÂNSITO E MOBILIDADE", sigla: "SETRAM" },
    { id: "sec-sds", nome: "SDS - SECRETARIA DE DESENVOLVIMENTO SOCIAL", sigla: "SDS" },
  ];
  const LOCAIS = [
    { id: "loc-vig", nome: "Vigilância Sanitária", secretaria_id: "sec-sms" },
    { id: "loc-ubs-centro", nome: "UBS Centro", secretaria_id: "sec-sms" },
    { id: "loc-seplan", nome: "SEPLAN - SECRETARIA DE PLANEJAMENTO URBANO", secretaria_id: "sec-seplan" },
  ];
  // Caso do usuário (07/12/2026): aberta na Vigilância, despacho constata
  // problema de tubulação e encaminha para Obras.
  const PAGINA_DESPACHO = `Ouvidoria 4.100/2026
Assunto: Condição sanitária irregular
Finalidade: Reclamação
Endereço: R. Teste, 100 - Centro, Brusque - SC, 88350-000, Brasil. . CEP: 88350-000
05/12/2026 09:12:00

**************************** SMS - VIGILÂNCIA SANITÁRIA encaminhou para a Secretaria de Obras e Serviços Urbanos, pois o problema é de tubulação.`;
  const VIGILANCIA = { secretaria_id: "sec-sms", local_id: "loc-vig", secretaria_atual_id: null, local_atual_id: null, resolucao: null };

  it("divide a página em eventos da linha do tempo", () => {
    const ev = eventos1doc(PAGINA_DESPACHO);
    expect(ev).toHaveLength(1);
    expect(ev[0].em).toBe("2026-12-05T12:12:00.000Z");
    expect(ev[0].texto).toContain("tubulação");
  });
  it("detecta o último encaminhamento e o destino", () => {
    const enc = detectarEncaminhamentoEventos(eventos1doc(PAGINA_DESPACHO));
    expect(enc?.destino).toBe("a Secretaria de Obras e Serviços Urbanos");
    expect(enc?.em).toBe("2026-12-05T12:12:00.000Z");
    expect(enc?.trecho).toContain("tubulação");
  });
  it("extrai o último despacho para a Resolução", () => {
    expect(extrairUltimoDespachoEventos(eventos1doc(PAGINA_DESPACHO))).toContain("encaminhou para a Secretaria de Obras");
    expect(extrairUltimoDespachoEventos(eventos1doc("17/09/2026 14:16:49\n\n**** SETA - OUV deu baixa."))).toBeNull();
  });
  it("casa o destino com a secretaria pelo nome completo, abreviado e pela sigla", () => {
    expect(casarSetorDestino("a Secretaria de Obras e Serviços Urbanos", SECRETARIAS, LOCAIS)).toMatchObject({ tipo: "secretaria", secretaria_id: "sec-sosu" });
    expect(casarSetorDestino("Secretaria de Obras", SECRETARIAS, LOCAIS)).toMatchObject({ tipo: "secretaria", secretaria_id: "sec-sosu" });
    expect(casarSetorDestino("SOSU", SECRETARIAS, LOCAIS)).toMatchObject({ tipo: "secretaria", secretaria_id: "sec-sosu" });
    expect(casarSetorDestino("Secretaria de Saúde", SECRETARIAS, LOCAIS)).toMatchObject({ tipo: "secretaria", secretaria_id: "sec-sms" });
  });
  it("casa o destino com o local e deriva a secretaria dele", () => {
    expect(casarSetorDestino("Vigilância Sanitária", SECRETARIAS, LOCAIS)).toMatchObject({ tipo: "local", local_id: "loc-vig", secretaria_id: "sec-sms" });
  });
  it("dois setores no destino é ambíguo", () => {
    const casa = casarSetorDestino("Secretaria de Obras e Secretaria de Trânsito e Mobilidade", SECRETARIAS, LOCAIS);
    expect(casa.tipo).toBe("ambiguo");
    expect((casa as any).candidatos).toHaveLength(2);
  });
  it("destino sem setor certo vira dúvida, e 'para análise' nem é encaminhamento", () => {
    expect(casarSetorDestino("Secretaria de Coisas", SECRETARIAS, LOCAIS).tipo).toBe("sem_match");
    expect(casarSetorDestino("análise", SECRETARIAS, LOCAIS).tipo).toBe("sem_setor");
  });
  it("Vigilância -> Obras grava o setor atual sem apagar o de registro", () => {
    const analise = analisarTexto1doc(PAGINA_DESPACHO);
    const r = atualizacaoSetorAtual(VIGILANCIA, analise, SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.nome).toBe("SOSU - SECRETARIA DE OBRAS E SERVIÇOS URBANOS");
    expect(r.patch).toMatchObject({
      secretaria_atual_id: "sec-sosu",
      local_atual_id: null,
      setor_atual_em: "2026-12-05T12:12:00.000Z",
    });
    expect(r.patch.setor_atual_despacho).toContain("tubulação");
    expect(r.patch.resolucao).toBe("SMS - VIGILÂNCIA SANITÁRIA → SOSU - OBRAS");
  });
  it("nome curto da secretaria cadastrada: só o núcleo, sem o sub-setor", () => {
    expect(nomeCurtoSetor({ tipo: "secretaria", secretaria_id: "sec-sosu", nome: "SOSU - SECRETARIA DE OBRAS E SERVIÇOS URBANOS" }, SECRETARIAS)).toBe("SOSU - OBRAS");
    expect(nomeCurtoSetor({ tipo: "secretaria", secretaria_id: "sec-sms", nome: "SMS - SECRETARIA MUNICIPAL DE SAÚDE" }, SECRETARIAS)).toBe("SMS - SAÚDE");
    expect(nomeCurtoSetor({ tipo: "secretaria", secretaria_id: "sec-sds", nome: "SDS - SECRETARIA DE DESENVOLVIMENTO SOCIAL" }, SECRETARIAS)).toBe("SDS - DESENVOLVIMENTO SOCIAL");
    expect(nomeCurtoSetor({ tipo: "local", secretaria_id: "sec-sms", local_id: "loc-vig", nome: "Vigilância Sanitária", local_nome: "Vigilância Sanitária" }, SECRETARIAS)).toBe("SMS - Vigilância Sanitária");
  });
  it("encaminhamento para o mesmo setor não grava nada", () => {
    const analise = analisarTexto1doc(PAGINA_DESPACHO.replace("Secretaria de Obras e Serviços Urbanos", "Vigilância Sanitária"));
    const r = atualizacaoSetorAtual(VIGILANCIA, analise, SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch.secretaria_atual_id).toBeUndefined();
    expect(r.patch.local_atual_id).toBeUndefined();
  });
  it("destino ambíguo não altera o setor e devolve a dúvida", () => {
    const texto = PAGINA_DESPACHO.replace("a Secretaria de Obras e Serviços Urbanos", "a Secretaria de Obras e a Secretaria de Trânsito e Mobilidade");
    const r = atualizacaoSetorAtual(VIGILANCIA, analisarTexto1doc(texto), SECRETARIAS, LOCAIS);
    expect(r.patch.secretaria_atual_id).toBeUndefined();
    expect(r.duvida).toContain("ambíguo");
  });
  it("'encaminhado para análise' não gera patch nem dúvida", () => {
    const texto = PAGINA_DESPACHO.replace("encaminhou para a Secretaria de Obras e Serviços Urbanos, pois o problema é de tubulação.", "encaminhou para análise.");
    const r = atualizacaoSetorAtual(VIGILANCIA, analisarTexto1doc(texto), SECRETARIAS, LOCAIS);
    expect(r.patch.secretaria_atual_id).toBeUndefined();
    expect(r.duvida).toBeNull();
  });
  it("segundo encaminhamento vence o primeiro (setor atual é o último)", () => {
    const texto = `${PAGINA_DESPACHO}
06/12/2026 08:00:00

**************************** SOSU encaminhou para Vigilância Sanitária.`;
    const r = atualizacaoSetorAtual({ secretaria_id: "sec-sosu", local_id: null, secretaria_atual_id: null, local_atual_id: null, resolucao: null }, analisarTexto1doc(texto), SECRETARIAS, LOCAIS);
    expect(r.patch).toMatchObject({ secretaria_atual_id: "sec-sms", local_atual_id: "loc-vig" });
  });
  it("extrai a tag de setor do despacho (só os dois primeiros segmentos)", () => {
    expect(extrairTagSetor("Maristela Batschauer Pazzini FUNDEMA - OUV - MA arquivou.")).toBe("FUNDEMA - OUV");
    expect(extrairTagSetor("Amanda Elisa Fuzon Visconti - SOSU - ENG")).toBe("SOSU - ENG");
    expect(extrairTagSetor("SMS - VIGILÂNCIA SANITÁRIA encaminhou para a Secretaria de Obras")).toBe("SMS - VIGILÂNCIA SANITÁRIA");
    expect(extrairTagSetor("sem tag aqui")).toBeNull();
    expect(extrairTagSetor("R. Pedro Cardeal - Azambuja, Brusque - SC, 88354-145")).toBeNull();
    expect(tagsSetorEvento("Ivan SOSU - OUV - CU e Amanda SOSU - ENG")).toEqual(["SOSU - OUV", "SOSU - ENG"]);
  });
  it("caso 3.462/2026: destino genérico resolve pela tag das pessoas do despacho e a Resolução vira de→para", () => {
    // Estrutura real da página: o cabeçalho "Despacho N" fica ANTES do
    // carimbo, então o evento do despacho 9 não contém a palavra
    // "despacho"; e o evento do despacho 7 carrega a cauda "Despacho 8"
    // (armadilha: tags SETA + SOSU). O conteúdo tem que vir do evento
    // que começa no carimbo do cabeçalho do despacho 9.
    const texto = `Ouvidoria 3.462/2026
Assunto: Esgoto
Finalidade: Reclamação
Despacho 6 - 3.462/2026
Respondido 19/10/2026 14:02
Maristela P. — FUNDEMA - OUV - MA — Chefe de Fiscalização
Boa tarde! Informamos que a FUNDEMA não é responsável pela elaboração de projetos de encanamento ou fechamento de tubulações de esgoto. A competência para esse tipo de demanda é da Secretaria de Obras e Serviços Urbanos (SOSU).
Dessa forma, solicitamos que a demanda seja direcionada ao setor responsável pela elaboração e execução da solução proposta, para as devidas providências.
19/10/2026 14:17:58
Maristela Batschauer Pazzini — FUNDEMA - OUV - MA
arquivou.
Despacho 7 - 3.462/2026
Encaminhado 20/10/2026 08:23
Claudio O. — SETA - OUV — Ouvidor Geral
Destino: SOSU - OUV - CU
Bom dia, o encaminhamento à Secretaria de Obras e Serviços Urbanos encontra respaldo no art. 28 da Lei Complementar Municipal nº 427/2025.
Despacho 8 - 3.462/2026
Encaminhado 20/10/2026 08:25
Ivan F. — SOSU - OUV - CU — Secretário
Destino: SOSU - LCT
20/10/2026 09:19:40
Maristela Batschauer Pazzini — FUNDEMA - OUV - MA
arquivou.
Despacho 9 - 3.462/2026
Respondido 21/10/2026 06:23
Marcelo K. — SOSU - LCT — Responsável Tubulação
Envolvidos internos acompanhando
Amanda Elisa Fuzon Visconti - SOSU - ENG
Conversado com Ivan e o mesmo solicitou para fazer um estudo e um projeto para futuramente colocar umas tampas para fechar a vala.
21/10/2026 06:24:03
Marcelo Maicon Kesseler — SOSU - LCT
arquivou.
21/10/2026 08:40:43
Maristela Batschauer Pazzini — FUNDEMA - OUV - MA
arquivou. Despacho 9 - 3.462/2026 Respondido`;
    const r = atualizacaoSetorAtual(VIGILANCIA, analisarTexto1doc(texto), SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch).toMatchObject({ secretaria_atual_id: "sec-sosu" });
    expect(r.patch.resolucao).toBe("FUNDEMA - OUV → SOSU - OBRAS");
  });
  it("caso 3.191/2026: destino truncado 'SOSU - Secretari...' resolve para SOSU e a origem é a tag de quem assinou", () => {
    // Estrutura real da página (leitura do navegador, 08/12/2026): o
    // cabeçalho "Despacho N" fica ANTES do carimbo, o Despacho 2
    // ("Segue para seguimento e recolha dos entulhos") não tem verbo de
    // encaminhamento listado e a linha "Destino:" vem cortada — sem o
    // parse truncado o agente gravava SMS (a remetente) com Resolução
    // "SETA - OUV → SMS - SAÚDE".
    const texto = `Ouvidoria 3.191/2026
Assunto: Condição sanitária irregular
Finalidade: Reclamação
Endereço: Brusque, SC, Brasil. 129 .
Cidade: Brusque, Santa Catarina
Data/hora : 15/09/2026 14:08:00
Munícipe relata a ocorrência de descarte irregular de móveis na Rua NB 011, nº 129. Segundo o relato Informa que a situação vem ocasionando mau cheiro no local, além da formação de poças de água parada Diante do exposto, solicita fiscalização no local e a adoção das providências cabíveis.
Despacho 1 - 3.191/2026
Encaminhado 15/09/2026 14:11
Anderson R. — SETA - OUV — Agente Administrativo
Destino: SMS - OUV - VGS ...
Prezados,
Reforçamos que o cumprimento dos prazos estabelecidos é essencial para garantir a transparência, a eficiência administrativa e o direito do cidadão à resposta tempestiva, conforme previsto na Lei nº 13.460/2017.
Após a resposta, solicitamos que faça o arquivamento da manifestação contribuindo para a melhoria dos indicadores de resolutividade.
atenciosamente,
Ouvidoria Municipal
Anderson Duarte Lemmermeier da Rosa
Agente Administrativo
Despacho 2 - 3.191/2026
Encaminhado 15/09/2026 15:17
Caroline M. — SMS - OUV - VGS — Diretora de Vigilância em Saúde
Destino: SOSU - Secretari...
Prezados,
Segue para seguimento e recolha dos entulhos.
att,
_
Caroline Maçaneiro
Diretora da Vigilância em Saúde
09/10/2026 09:07:42
Caroline Macaneiro — SMS - OUV - VGS
arquivou.
09/10/2026 09:07:42
Caroline Macaneiro — SMS - OUV - VGS
parou de acompanhar.`;
    const analise = analisarTexto1doc(texto);
    expect(analise.despachoConteudo.trecho).toContain("recolha dos entulhos");
    const r = atualizacaoSetorAtual(VIGILANCIA, analise, SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.nome).toBe("SOSU - SECRETARIA DE OBRAS E SERVIÇOS URBANOS");
    expect(r.patch).toMatchObject({ secretaria_atual_id: "sec-sosu", local_atual_id: null });
    expect(r.patch.setor_atual_despacho).toContain("recolha dos entulhos");
    expect(r.patch.resolucao).toBe("SMS - OUV → SOSU - OBRAS");
  });
  it("destino truncado: 'SOSU - Secretari...' resolve a sigla; tag completa e tag de autor não casam", () => {
    expect(destinoTruncado("Caroline M. SMS - OUV - VGS Diretora de Vigilância em Saúde SOSU - Secretari... Prezados, Segue para seguimento e recolha dos entulhos.")).toBe("SOSU");
    expect(destinoTruncado("Destino: SMS - OUV - VGS ...")).toBeNull();
    expect(destinoTruncado("Amanda Elisa Fuzon Visconti - SOSU - ENG")).toBeNull();
    expect(destinoTruncado("sem destino aqui")).toBeNull();
    expect(destinoTruncado("Destino: SMS - Vigilância...")).toBe("SMS");
    expect(destinoTruncado("SOSU - Secretari... e SMS - Secretari...")).toBe("SOSU");
  });
  it("destino truncado com sigla desconhecida cai no fallback pela tag do autor", () => {
    const texto = `Ouvidoria 3.191/2026
Assunto: Condição sanitária irregular
Finalidade: Reclamação
Despacho 1 - 3.191/2026
Encaminhado 15/09/2026 14:11
Anderson R. — SETA - OUV — Agente Administrativo
Destino: SMS - OUV - VGS ...
Prezados, Reforçamos o cumprimento dos prazos.
Despacho 2 - 3.191/2026
Encaminhado 15/09/2026 15:17
Caroline M. — SMS - OUV - VGS — Diretora de Vigilância em Saúde
Destino: XYZ - Secretari...
Prezados,
Segue para seguimento e recolha dos entulhos.
att,
_
Caroline Maçaneiro
Diretora da Vigilância em Saúde
09/10/2026 09:07:42
Caroline Macaneiro — SMS - OUV - VGS
arquivou.`;
    const r = atualizacaoSetorAtual(VIGILANCIA, analisarTexto1doc(texto), SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch).toMatchObject({ secretaria_atual_id: "sec-sms" });
  });
  it("conteúdo do último despacho vem do evento do carimbo do cabeçalho, não do evento que cita 'Despacho N' na cauda", () => {
    const texto = `Ouvidoria 3.462/2026
Despacho 7 - 3.462/2026
Encaminhado 20/10/2026 08:23
Claudio O. — SETA - OUV — Ouvidor Geral
Destino: SOSU - OUV - CU
Bom dia, o encaminhamento encontra respaldo na lei.
Despacho 8 - 3.462/2026
Encaminhado 20/10/2026 08:25
Ivan F. — SOSU - OUV - CU — Secretário
Destino: SOSU - LCT
Despacho 9 - 3.462/2026
Respondido 21/10/2026 06:23
Marcelo K. — SOSU - LCT — Responsável Tubulação
Amanda Elisa Fuzon Visconti - SOSU - ENG
Conversado com Ivan e o mesmo solicitou um estudo.`;
    const analise = analisarTexto1doc(texto);
    expect(analise.despachoConteudo.trecho).toContain("SOSU - ENG");
    expect(analise.despachoConteudo.trecho).not.toContain("SETA");
  });
  it("despacho-resposta sem encaminhamento resolve pelo setor de quem respondeu (caso 4.201/2026)", () => {
    const texto = `Ouvidoria 4.201/2026
Assunto: Cadastro Único
Finalidade: Solicitação
07/12/2026 11:47:00

Joelma Sidnéia Zaclikewicz Redel SDS - CAD Despacho 4 Respondido: benefícios do CadÚnico e Bolsa Família.`;
    const r = atualizacaoSetorAtual(VIGILANCIA, analisarTexto1doc(texto), SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch).toMatchObject({ secretaria_atual_id: "sec-sds" });
    // Origem e destino são o mesmo setor: sem de→para, mantém o texto.
    expect(r.patch.resolucao).toContain("CadÚnico");
  });
  it("despacho com remetente e destinatário distintos não resolve pelo fallback e mantém a dúvida", () => {
    const texto = `Ouvidoria 3.667/2026
Assunto: Saúde
Finalidade: Reclamação
07/12/2026 09:46:00

Ivan Bruns Filho SOSU - OUV - CU encaminhou para o setor competente.
Copiar SMS - OUV - VGS para ciência.`;
    const r = atualizacaoSetorAtual(VIGILANCIA, analisarTexto1doc(texto), SECRETARIAS, LOCAIS);
    expect(r.patch.secretaria_atual_id).toBeUndefined();
    expect(r.duvida).toContain("sem setor certo");
  });
  // Caso 3.807/2026 (09/12/2026): o despacho 2 encaminha da Vigilância
  // para a Comissão de Fiscalização de Obras e Posturas (SEPLAN), mas o
  // texto só diz "Encaminho para verificação do setor." — o destino só
  // existe no cabeçalho, no chip abaixo da seta. Sem ler o cabeçalho o
  // agente não detectava encaminhamento nenhum (nem gerava dúvida).
  const PAGINA_3807 = `Ouvidoria 3.807/2026
Assunto: Condição sanitária irregular
Finalidade: Reclamação
Endereço: R. Dom Afonso - Santa Terezinha, Brusque - SC, 88352-420, Brasil
Despacho 1 - 3.807/2026
Encaminhado 03/11/2026 10:55
Anderson R. — SETA - OUV — Agente Administrativo
Destino: SMS - OUV - VGS ...
Prezados,
Reforçamos que o cumprimento dos prazos estabelecidos é essencial para garantir a transparência, a eficiência administrativa e o direito do cidadão à resposta tempestiva, conforme previsto na Lei nº 13.460/2017.
Após a resposta, solicitamos que faça o arquivamento da manifestação contribuindo para a melhoria dos indicadores de resolutividade.
atenciosamente,
Ouvidoria Municipal
Anderson Duarte Lemmermeier da Rosa
Agente Administrativo
Despacho 2 - 3.807/2026
Encaminhado 06/11/2026 09:00
Caroline M.
SMS - OUV - VGS
Diretora de Vigilância em Saúde
↓
SEPLAN - ADM - C... ✓
Comissão Permanente de Fiscalização de Obras e Posturas
Prezados,
Encaminho para verificação do setor.
att,
_
Caroline Maçaneiro
Diretora da Vigilância em Saúde
06/11/2026 09:17:35
Cleber Arlindo Pereira — SEPLAN - ADM - CPFISC
arquivou.`;
  it("caso 3.807/2026: destino do cabeçalho (chip SEPLAN) vale mesmo sem destino no texto", () => {
    const analise = analisarTexto1doc(PAGINA_3807);
    expect(analise.encaminhamento?.origem).toBe("cabecalho");
    expect(analise.encaminhamento?.destino).toContain("SEPLAN - ADM - C...");
    expect(analise.encaminhamento?.destino).toContain("Comissão Permanente de Fiscalização de Obras e Posturas");
    const r = atualizacaoSetorAtual(VIGILANCIA, analise, SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.nome).toBe("SEPLAN - SECRETARIA DE PLANEJAMENTO URBANO");
    expect(r.patch).toMatchObject({ secretaria_atual_id: "sec-seplan", local_atual_id: null, setor_atual_em: "2026-11-06T12:00:00.000Z" });
    expect(r.patch.setor_atual_despacho).toContain("Encaminho para verificação do setor");
    expect(r.patch.resolucao).toBe("SMS - OUV → SEPLAN - PLANEJAMENTO URBANO");
  });
  it("caso 3.807/2026: sem a seta no innerText, o chip truncado no cabeçalho também resolve", () => {
    const analise = analisarTexto1doc(PAGINA_3807.replace("↓\n", ""));
    expect(analise.encaminhamento?.origem).toBe("cabecalho");
    const r = atualizacaoSetorAtual(VIGILANCIA, analise, SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch).toMatchObject({ secretaria_atual_id: "sec-seplan" });
  });
  it("caso 3.807/2026: cabeçalho vale com prioridade sobre o texto quando discordam", () => {
    const texto = PAGINA_3807.replace("Encaminho para verificação do setor.", "Prezados, encaminhou para a Secretaria de Saúde para ciência.");
    const r = atualizacaoSetorAtual(VIGILANCIA, analisarTexto1doc(texto), SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch).toMatchObject({ secretaria_atual_id: "sec-seplan" });
  });
  it("caso 3.807/2026: protocolo já movido à mão para o SEPLAN não perde o local", () => {
    const jaNoSeplan = { secretaria_id: "sec-sms", local_id: "loc-vig", secretaria_atual_id: "sec-seplan", local_atual_id: "loc-seplan", resolucao: "SMS - OUV → SEPLAN - PLANEJAMENTO URBANO" };
    const r = atualizacaoSetorAtual(jaNoSeplan, analisarTexto1doc(PAGINA_3807), SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch.secretaria_atual_id).toBeUndefined();
    expect(r.patch.local_atual_id).toBeUndefined();
    expect(r.patch.resolucao).toBeUndefined();
  });
  it("despacho Respondido com chip não usa o cabeçalho (resposta não encaminha)", () => {
    const texto = `Ouvidoria 3.807/2026
Assunto: Condição sanitária irregular
Finalidade: Reclamação
Despacho 2 - 3.807/2026
Respondido 06/11/2026 09:00
Caroline M.
SMS - OUV - VGS
Diretora de Vigilância em Saúde
↓
SEPLAN - ADM - C... ✓
Comissão Permanente de Fiscalização de Obras e Posturas
Prezados,
Obrigado pelo retorno, arquivando.`;
    const analise = analisarTexto1doc(texto);
    expect(analise.encaminhamento).toBeNull();
    const r = atualizacaoSetorAtual(VIGILANCIA, analise, SECRETARIAS, LOCAIS);
    expect(r.patch.secretaria_atual_id).toBeUndefined();
  });
  it("lê o destino do cabeçalho do despacho (chip abaixo da seta)", () => {
    expect(destinoCabecalhoDespacho("Caroline M.\nSMS - OUV - VGS\nDiretora de Vigilância em Saúde\n↓\nSEPLAN - ADM - C... ✓\nComissão Permanente de Fiscalização de Obras e Posturas\nPrezados,\nEncaminho para verificação do setor.")).toBe("SEPLAN - ADM - C... Comissão Permanente de Fiscalização de Obras e Posturas");
    expect(destinoCabecalhoDespacho("Caroline M. — SMS - OUV - VGS — Diretora de Vigilância em Saúde\nSEPLAN - ADM - C... ✓\nComissão Permanente de Fiscalização de Obras e Posturas\nPrezados,\nEncaminho para verificação do setor.")).toBe("SEPLAN - ADM - C... Comissão Permanente de Fiscalização de Obras e Posturas");
    expect(destinoCabecalhoDespacho("Caroline M.\nSMS - OUV - VGS\nDiretora de Vigilância em Saúde\n↓\nSEPLAN - ADM - CPFISC ✓\nPrezados,\nSegue.")).toBe("SEPLAN - ADM - CPFISC");
    expect(destinoCabecalhoDespacho("Caroline M. — SMS - OUV - VGS — Diretora de Vigilância em Saúde\nDestino: SOSU - Secretari...\nPrezados,\nSegue para seguimento.")).toBeNull();
    expect(destinoCabecalhoDespacho("Caroline M. — SMS - OUV - VGS — Diretora de Vigilância em Saúde\nPrezados,\nEncaminho para verificação do setor.")).toBeNull();
    expect(destinoCabecalhoDespacho("sem autor nem chip")).toBeNull();
  });
  // Cabeçalho ignorado (regra do usuário, 2026-12-09): "Requer agente
  // anônimo" e "Envolvidos internos acompanhando" não são setor — nunca
  // mudam o setor e nunca geram dúvida. "Requer agente anônimo" significa
  // que o protocolo já foi resolvido e encaminhado ao cidadão, e será
  // encerrado depois — mas não é "deu baixa" por si só, então o protocolo
  // continua em andamento.
  it("cabeçalho 'Requer agente anônimo' não muda o setor nem gera dúvida (e não é baixa)", () => {
    const texto = `Ouvidoria 4.300/2026
Assunto: Buraco na via
Finalidade: Solicitação
Despacho 1 - 4.300/2026
Encaminhado 09/12/2026 10:00
Anderson R. — SETA - OUV — Agente Administrativo
↓
Requer agente anônimo
Prezados,
Segue a resposta ao requerente.`;
    const analise = analisarTexto1doc(texto);
    expect(analise.situacao).toBe("em_andamento");
    expect(analise.encaminhamento).toBeNull();
    expect(analise.cabecalhoIgnorado).toMatchObject({ motivo: "requerente-anonimo" });
    const r = atualizacaoSetorAtual(VIGILANCIA, analise, SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch.secretaria_atual_id).toBeUndefined();
    expect(r.patch.local_atual_id).toBeUndefined();
  });
  it("cabeçalho 'Requerente anônimo' (variante) também é ignorado", () => {
    const texto = `Ouvidoria 4.300/2026
Assunto: Buraco na via
Finalidade: Solicitação
Despacho 1 - 4.300/2026
Encaminhado 09/12/2026 10:00
Anderson R. — SETA - OUV — Agente Administrativo
↓
Requerente anônimo
Prezados,
Segue a resposta ao requerente.`;
    const analise = analisarTexto1doc(texto);
    expect(analise.situacao).toBe("em_andamento");
    expect(analise.cabecalhoIgnorado).toMatchObject({ motivo: "requerente-anonimo" });
    const r = atualizacaoSetorAtual(VIGILANCIA, analise, SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch.secretaria_atual_id).toBeUndefined();
  });
  it("cabeçalho 'Envolvidos internos acompanhando' não muda o setor nem gera dúvida", () => {
    const texto = `Ouvidoria 4.301/2026
Assunto: Iluminação pública
Finalidade: Solicitação
Despacho 1 - 4.301/2026
Encaminhado 09/12/2026 11:00
Fabiana M.
SMS - OUV - AB
Diretora de Atenção Básica
↓
Envolvidos internos acompanhando
Prezados,
Segue para acompanhamento interno.`;
    const analise = analisarTexto1doc(texto);
    expect(analise.encaminhamento).toBeNull();
    expect(analise.cabecalhoIgnorado).toMatchObject({ motivo: "envolvidos-internos" });
    const SOSU = { secretaria_id: "sec-sosu", local_id: null, secretaria_atual_id: null, local_atual_id: null, resolucao: null };
    const r = atualizacaoSetorAtual(SOSU, analise, SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch.secretaria_atual_id).toBeUndefined();
    expect(r.patch.local_atual_id).toBeUndefined();
  });
  it("despacho ignorado no cabeçalho não apaga encaminhamento anterior", () => {
    const texto = `Ouvidoria 4.302/2026
Assunto: Buraco na via
Finalidade: Reclamação
Despacho 1 - 4.302/2026
Encaminhado 09/12/2026 09:00
Anderson R. — SETA - OUV — Agente Administrativo
Prezados, encaminhou para a Secretaria de Obras e Serviços Urbanos para os reparos.
Despacho 2 - 4.302/2026
Encaminhado 09/12/2026 11:00
Fabiana M.
SMS - OUV - AB
Diretora de Atenção Básica
↓
Envolvidos internos acompanhando
Prezados,
Segue para acompanhamento interno.`;
    const analise = analisarTexto1doc(texto);
    expect(analise.cabecalhoIgnorado).toMatchObject({ motivo: "envolvidos-internos" });
    const r = atualizacaoSetorAtual(VIGILANCIA, analise, SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch).toMatchObject({ secretaria_atual_id: "sec-sosu" });
  });
  it("identifica destino ignorado no cabeçalho do despacho", () => {
    expect(motivoDestinoCabecalhoIgnorado("Anderson R. — SETA - OUV — Agente Administrativo\n↓\nRequer agente anônimo\nPrezados,\nSegue a resposta.")).toBe("requerente-anonimo");
    expect(motivoDestinoCabecalhoIgnorado("Anderson R. — SETA - OUV — Agente Administrativo\nRequerente anônimo\nPrezados,\nSegue a resposta.")).toBe("requerente-anonimo");
    expect(motivoDestinoCabecalhoIgnorado("Fabiana M.\nSMS - OUV - AB\nDiretora de Atenção Básica\n↓\nEnvolvidos internos acompanhando\nPrezados,\nSegue.")).toBe("envolvidos-internos");
    expect(motivoDestinoCabecalhoIgnorado("Caroline M.\nSMS - OUV - VGS\nDiretora de Vigilância em Saúde\n↓\nSEPLAN - ADM - C... ✓\nComissão Permanente de Fiscalização de Obras e Posturas\nPrezados,\nEncaminho para verificação do setor.")).toBeNull();
    expect(motivoDestinoCabecalhoIgnorado("sem autor nem destino")).toBeNull();
  });
  // "Repassar" no texto (2026-12-09): a 3.571/2026 foi para Obras com base
  // em "os dados já foram repassados à Secretaria de Obras...". O \b antes
  // da preposição não casa "à" (JS: \b é ASCII) — a fronteira é explícita,
  // senão o destino virava "a adoção das medidas cabíveis" e o protocolo
  // ia para o setor do autor. Só move quando o texto identifica o setor.
  it("caso 3.571/2026: 'repassados à Secretaria de Obras' move para Obras", () => {
    const texto = `Ouvidoria 3.571/2026
Assunto: Buraco na via
Finalidade: Reclamação
Despacho 1 - 3.571/2026
Encaminhado 09/12/2026 09:00
Anderson R. — SETA - OUV — Agente Administrativo
Prezados, os dados já foram repassados à Secretaria de Obras para a adoção das medidas cabíveis.`;
    const analise = analisarTexto1doc(texto);
    expect(analise.encaminhamento?.origem).toBe("texto");
    expect(analise.encaminhamento?.destino).toContain("Secretaria de Obras");
    const r = atualizacaoSetorAtual(VIGILANCIA, analise, SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch).toMatchObject({ secretaria_atual_id: "sec-sosu", local_atual_id: null });
    expect(r.patch.resolucao).toBe("SETA - OUV → SOSU - OBRAS");
  });
  it("caso 3.054/2026: 'repassado para o responsável do calçamento' não move nada", () => {
    const texto = `Ouvidoria 3.054/2026
Assunto: Calçamento
Finalidade: Reclamação
Despacho 1 - 3.054/2026
Encaminhado 09/12/2026 09:00
Ivan Bruns Filho — SOSU - OUV - CU
Prezados, o caso foi repassado para o responsável do calçamento para as providências.`;
    const analise = analisarTexto1doc(texto);
    expect(analise.encaminhamento?.destino).toContain("responsável do calçamento");
    const SOSU = { secretaria_id: "sec-sosu", local_id: null, secretaria_atual_id: null, local_atual_id: null, resolucao: null };
    const r = atualizacaoSetorAtual(SOSU, analise, SECRETARIAS, LOCAIS);
    expect(r.patch.secretaria_atual_id).toBeUndefined();
    expect(r.patch.local_atual_id).toBeUndefined();
    // O fragmento sozinho não gera dúvida (destino sem referência a setor
    // é "sem_setor", ignorado em silêncio); a dúvida vista na 3.054 real
    // vem de outro conteúdo da página, fora deste fragmento.
  });
  it("detecção por texto casa 'à' como preposição e não casa 'aos' dentro de palavra", () => {
    const enc = detectarEncaminhamentoEventos(eventos1doc(`09/12/2026 09:00\nAnderson R. — SETA - OUV\nPrezados, os dados já foram repassados à Secretaria de Obras para a adoção das medidas cabíveis.`));
    expect(enc?.destino).toContain("Secretaria de Obras");
    const caos = detectarEncaminhamentoEventos(eventos1doc(`09/12/2026 09:00\nAnderson R. — SETA - OUV\nPrezados, encaminhou o caos instalado para análise.`));
    expect(caos?.destino).toBe("análise.");
  });
});

// Organograma da PMB (organograma-pmb.mjs, gerado de ~/workspace/organograma-pmb.md)
// como base de reconhecimento do setor de destino nos despachos.
describe("organograma da PMB no reconhecimento do destino", () => {
  const SECRETARIAS = [
    { id: "sec-sosu", nome: "SOSU - SECRETARIA DE OBRAS E SERVIÇOS URBANOS", sigla: "SOSU" },
    { id: "sec-sms", nome: "SMS - SECRETARIA MUNICIPAL DE SAÚDE", sigla: "SMS" },
    { id: "sec-seplan", nome: "SEPLAN - SECRETARIA DE PLANEJAMENTO URBANO", sigla: "SEPLAN" },
    { id: "sec-sage", nome: "SAGE - SECRETARIA DE ADMINISTRAÇÃO E GESTÃO ESTRATÉGICA", sigla: "SAGE" },
    { id: "sec-sedu", nome: "SEDU - SECRETARIA DE EDUCAÇÃO", sigla: "SEDU" },
  ];
  const LOCAIS = [
    { id: "loc-vig", nome: "Vigilância Sanitária", secretaria_id: "sec-sms" },
    { id: "loc-ubs-centro", nome: "UBS Centro", secretaria_id: "sec-sms" },
  ];
  const SETA = { secretaria_id: "sec-seta", local_id: null, secretaria_atual_id: null, local_atual_id: null, resolucao: null };

  it("extrai caminhos de siglas do texto, sem engolir o nome nem letra solta", () => {
    expect(extrairCaminhosSiglas("Destino: SOSU - OUV - CU - SubOuvidoria - Conservação Urbana")).toEqual([["SOSU", "OUV", "CU"]]);
    expect(extrairCaminhosSiglas("SMS - DVS - VGS - Vigilância Sanitária")).toEqual([["SMS", "DVS", "VGS"]]);
    expect(extrairCaminhosSiglas("SEPLAN - DAF - DCU - QAC - CP - Comunicação Prévia")).toEqual([["SEPLAN", "DAF", "DCU", "QAC", "CP"]]);
    expect(extrairCaminhosSiglas("SAGE - DGGE/DGA - Diretoria-Geral de Gestão")).toEqual([["SAGE", "DGGE/DGA"]]);
    expect(extrairCaminhosSiglas("Destino: SOSU - Secretari...")).toEqual([]);
    expect(extrairCaminhosSiglas("sem caminho aqui")).toEqual([]);
  });
  it("caminho completo resolve o local (SMS - DVS - VGS -> Vigilância Sanitária)", () => {
    expect(casarDestinoOrganograma("SMS - DVS - VGS - Vigilância Sanitária", SECRETARIAS, LOCAIS)).toMatchObject({ tipo: "local", secretaria_id: "sec-sms", local_id: "loc-vig" });
  });
  it("caminho de diretoria resolve só a secretaria, nunca o local filho", () => {
    expect(casarDestinoOrganograma("SMS - DVS - Diretoria de Vigilância em Saúde", SECRETARIAS, LOCAIS)).toMatchObject({ tipo: "secretaria", secretaria_id: "sec-sms", local_id: null });
    expect(casarDestinoOrganograma("SMS - DVS", SECRETARIAS, LOCAIS)).toMatchObject({ tipo: "secretaria", secretaria_id: "sec-sms", local_id: null });
  });
  it("nome de diretoria resolve a secretaria; sigla de sub-setor resolve só a secretaria", () => {
    expect(casarDestinoOrganograma("a Diretoria de Vigilância em Saúde", SECRETARIAS, LOCAIS)).toMatchObject({ tipo: "secretaria", secretaria_id: "sec-sms" });
    expect(casarDestinoOrganograma("SEPLAN - DAF - DCU - Diretoria de Controle Urbanístico", SECRETARIAS, LOCAIS)).toMatchObject({ tipo: "secretaria", secretaria_id: "sec-seplan" });
    expect(casarDestinoOrganograma("SOSU - ENG - Engenharia", SECRETARIAS, LOCAIS)).toMatchObject({ tipo: "secretaria", secretaria_id: "sec-sosu" });
  });
  it("nome ambíguo entre secretarias vira ambíguo (Tecnologia da Informação: SAGE, SEDU, SMS)", () => {
    const casa = casarDestinoOrganograma("Tecnologia da Informação", SECRETARIAS, LOCAIS);
    expect(casa.tipo).toBe("ambiguo");
    expect(casarSetorDestino("Tecnologia da Informação", SECRETARIAS, LOCAIS).tipo).toBe("ambiguo");
  });
  it("topo fora do cadastro não resolve, mas não é ignorado em silêncio (SAMAE)", () => {
    expect(casarDestinoOrganograma("SAMAE - DGO - Diretoria Geral de Operações de Agua", SECRETARIAS, LOCAIS)).toBeNull();
    expect(destinoNoOrganograma("SAMAE - DGO - Diretoria Geral de Operações de Agua")).toBe(true);
    expect(casarSetorDestino("SAMAE - DGO - Diretoria Geral de Operações de Agua", SECRETARIAS, LOCAIS).tipo).toBe("sem_match");
  });
  it("nome de uma só palavra não casa no organograma", () => {
    expect(casarDestinoOrganograma("Saúde", SECRETARIAS, LOCAIS)).toBeNull();
    expect(destinoNoOrganograma("Saúde")).toBe(false);
    expect(casarSetorDestino("Saúde", SECRETARIAS, LOCAIS).tipo).toBe("sem_setor");
  });
  it("linha 'Destino:' com caminho completo resolve no fallback (antes da tag do autor)", () => {
    expect(destinoOrganogramaTrecho("Claudio O. — SETA - OUV\nDestino: SOSU - OUV - CU\nBom dia", SECRETARIAS, LOCAIS)).toMatchObject({ tipo: "secretaria", secretaria_id: "sec-sosu" });
    expect(destinoOrganogramaTrecho("Destino: SMS - DVS - VGS - Vigilância Sanitária", SECRETARIAS, LOCAIS)).toMatchObject({ tipo: "local", local_id: "loc-vig" });
    expect(destinoOrganogramaTrecho("sem linha de destino", SECRETARIAS, LOCAIS)).toBeNull();
  });
  it("SETA -> SMS - DVS - VGS grava secretaria e local com Resolução de→para", () => {
    const texto = `Ouvidoria 4.200/2026
Assunto: Condição sanitária irregular
Finalidade: Reclamação
10/12/2026 09:00:00

**************************** SETA - OUV encaminhou para SMS - DVS - VGS - Vigilância Sanitária.`;
    const r = atualizacaoSetorAtual(SETA, analisarTexto1doc(texto), SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch).toMatchObject({ secretaria_atual_id: "sec-sms", local_atual_id: "loc-vig" });
    expect(r.patch.resolucao).toBe("SETA - OUV → SMS - Vigilância Sanitária");
  });
  it("despacho com 'Destino: SOSU - OUV - CU' e sem verbo resolve SOSU pelo organograma", () => {
    const texto = `Ouvidoria 3.500/2026
Assunto: Esgoto
Finalidade: Reclamação
Despacho 1 - 3.500/2026
Encaminhado 20/10/2026 08:23
Claudio O. — SETA - OUV — Ouvidor Geral
Destino: SOSU - OUV - CU
Bom dia, o encaminhamento à Secretaria de Obras e Serviços Urbanos encontra respaldo na lei.`;
    const r = atualizacaoSetorAtual(SETA, analisarTexto1doc(texto), SECRETARIAS, LOCAIS);
    expect(r.duvida).toBeNull();
    expect(r.patch).toMatchObject({ secretaria_atual_id: "sec-sosu", local_atual_id: null });
    expect(r.patch.resolucao).toBe("SETA - OUV → SOSU - OBRAS");
  });
  it("destino ambíguo pelo organograma não altera o setor e devolve a dúvida", () => {
    const texto = `Ouvidoria 4.201/2026
Assunto: Tecnologia
Finalidade: Solicitação
10/12/2026 09:00:00

**************************** SETA - OUV encaminhou para Tecnologia da Informação.`;
    const r = atualizacaoSetorAtual(SETA, analisarTexto1doc(texto), SECRETARIAS, LOCAIS);
    expect(r.patch.secretaria_atual_id).toBeUndefined();
    expect(r.duvida).toContain("ambíguo");
  });
});
