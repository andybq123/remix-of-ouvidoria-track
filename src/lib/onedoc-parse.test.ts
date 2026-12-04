import { describe, it, expect } from "vitest";
// @ts-expect-error módulo JS compartilhado com o agente da VPS
import { analisarTexto1doc, atualizacaoProtocolo, enderecoConferencia, precisaIA, validarRespostaIA } from "../../local-docker/agente-1doc/parse.mjs";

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

describe("conferência não sobrescreve endereço+coordenadas", () => {
  const completo = { endereco: "R. Gen. Osório, 348 - Guarani, Brusque - SC", latitude: -27.1, longitude: -48.9 };
  const cru = { endereco: "R. Gen. Osório, 348 - Guarani, Brusque - SC, Brasil. nº 348. . Cidade: Brusque, Santa Catarina" };
  it("protocolo com endereco+coords não tem nada de endereço no patch (regressão 03/12)", () => {
    expect(enderecoConferencia(completo, cru)).toEqual({ patch: {}, geocodificar: null });
    expect(enderecoConferencia(completo, { endereco: completo.endereco })).toEqual({ patch: {}, geocodificar: null });
  });
  it("sem endereço preenche com o extraído e zera as coordenadas", () => {
    expect(enderecoConferencia({ endereco: null, latitude: null, longitude: null }, cru)).toEqual({
      patch: { endereco: cru.endereco, latitude: null, longitude: null }, geocodificar: cru.endereco,
    });
    expect(enderecoConferencia({ endereco: "", latitude: null, longitude: null }, cru).patch.endereco).toBe(cru.endereco);
  });
  it("com endereço mas sem coordenadas mantém o texto e só geocodifica o existente", () => {
    expect(enderecoConferencia({ endereco: "R. X, 10 - Centro, Brusque - SC", latitude: null, longitude: null }, cru)).toEqual({
      patch: {}, geocodificar: "R. X, 10 - Centro, Brusque - SC",
    });
    expect(enderecoConferencia({ ...completo, longitude: null }, cru).geocodificar).toBe(completo.endereco);
  });
  it("sem endereço e sem extraído não mexe em nada", () => {
    expect(enderecoConferencia({ endereco: null, latitude: null, longitude: null }, {})).toEqual({ patch: {}, geocodificar: null });
  });
});
