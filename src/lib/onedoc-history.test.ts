import { describe, expect, it } from "vitest";
import { resumoResultados } from "./onedoc-history";
// @ts-expect-error módulo JS do agente VPS
import { resultadoConferencia } from "../../local-docker/agente-1doc/resultado.mjs";

describe("histórico 1Doc", () => {
  const p = { id: "1", numero: "100/2026", status: "aberto", endereco: null, secretaria_id: "obras", secretarias: { nome: "SOSU - Obras" } };
  const a = { situacao: "baixada", baixado_em: "2026-09-17T17:09:49Z", arquivado_em: null };
  it("registra secretaria, data, endereço e conclusão efetivamente salvos", () => {
    const r = resultadoConferencia(p, { endereco: "R. João XXIII, Brusque", status: "concluido", data_conclusao: "2026-09-17" }, a, "regra", new Date("2026-10-20T04:16:00Z"));
    expect(r).toMatchObject({ secretaria_nome: "SOSU - Obras", verificado_em: "2026-10-20T04:16:00.000Z", endereco_atualizado: true, endereco_novo: "R. João XXIII, Brusque", concluido: true, data_conclusao: "2026-09-17" });
  });
  it("endereço preservado não conta como atualizado", () => {
    const r = resultadoConferencia({ ...p, endereco: "Rua X" }, {}, a, "regra");
    expect(r.endereco_atualizado).toBe(false);
    expect(r.endereco_novo).toBe("Rua X");
    expect(r.concluido).toBe(false);
  });
  it("conta alterações e exclui resultados com falha", () => {
    expect(resumoResultados([{ id: "1", endereco_atualizado: true }, { id: "2", concluido: true }, { id: "3", erro: "Falha", concluido: true }, { id: "4" }])).toEqual({ enderecos: 1, concluidos: 1, erros: 1 });
  });
  it("guarda valores anteriores e novos de assunto e categoria", () => {
    const r = resultadoConferencia({ ...p, assunto: "Buraco", categoria: "solicitacao", endereco: "Rua Antiga" }, { assunto: "Demora em marcar consulta / procedimento", categoria: "reclamacao", endereco: "R. Pedro Gracher - São Luiz, Brusque" }, a, "regra");
    expect(r).toMatchObject({ assunto_atualizado: true, assunto_anterior: "Buraco", assunto_novo: "Demora em marcar consulta / procedimento", categoria_atualizada: true, categoria_anterior: "solicitacao", categoria_nova: "reclamacao", endereco_anterior: "Rua Antiga", endereco_atualizado: true });
  });
  it("registra setor atualizado por despacho e dúvida sem alterar o setor", () => {
    const movido = resultadoConferencia(p, { secretaria_atual_id: "saude", local_atual_id: null }, a, "regra", new Date("2026-12-07T12:00:00Z"), { setor_atual_nome: "SMS - Saúde" });
    expect(movido).toMatchObject({ setor_atualizado: true, setor_atual_anterior: "obras", setor_atual_novo: "saude", setor_atual_nome: "SMS - Saúde", despacho_duvida: null });
    const duvida = resultadoConferencia(p, {}, a, "regra", new Date("2026-12-07T12:00:00Z"), { despacho_duvida: "Despacho ambíguo: destino \"X\" pode ser A ou B" });
    expect(duvida).toMatchObject({ setor_atualizado: false, despacho_duvida: "Despacho ambíguo: destino \"X\" pode ser A ou B" });
  });
  it("registra observação quando o cabeçalho é 'Requer agente anônimo' (sem concluir)", () => {
    const r = resultadoConferencia(p, {}, { ...a, situacao: "em_andamento", baixado_em: null, cabecalhoIgnorado: { em: "2026-12-09T13:00:00.000Z", motivo: "requerente-anonimo" } }, "regra");
    expect(r).toMatchObject({ observacao: "Resolvida, encaminhada ao cidadão, aguardando encerramento.", concluido: false, situacao: "em_andamento" });
    const semMotivo = resultadoConferencia(p, {}, { ...a, cabecalhoIgnorado: { em: "2026-12-09T13:00:00.000Z", motivo: "envolvidos-internos" } }, "regra");
    expect(semMotivo.observacao).toBeNull();
  });
});