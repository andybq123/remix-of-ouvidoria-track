// Snapshot de alterações efetivamente salvas, independente do estado futuro do protocolo.
// `extra` carrega o resultado do setor atual: { despacho_duvida?: string|null, setor_atual_nome?: string|null }.
export function resultadoConferencia(protocolo, atualizacao, analise, fonte, agora = new Date(), extra = {}) {
  const secAtualAntes = protocolo.secretaria_atual_id ?? protocolo.secretaria_id ?? null;
  const locAtualAntes = protocolo.local_atual_id ?? protocolo.local_id ?? null;
  const secAtualNovo = "secretaria_atual_id" in atualizacao ? atualizacao.secretaria_atual_id : secAtualAntes;
  const locAtualNovo = "local_atual_id" in atualizacao ? atualizacao.local_atual_id : locAtualAntes;
  return {
    id: protocolo.id, numero: protocolo.numero, assunto: protocolo.assunto ?? null,
    secretaria_id: protocolo.secretaria_id ?? null,
    secretaria_nome: protocolo.secretarias?.nome ?? "Sem secretaria",
    verificado_em: agora.toISOString(), fonte,
    situacao: analise.situacao, baixado_em: analise.baixado_em,
    arquivado_em: analise.arquivado_em,
    endereco_atualizado: typeof atualizacao.endereco === "string" && atualizacao.endereco !== (protocolo.endereco ?? ""),
    endereco_anterior: protocolo.endereco ?? null,
    endereco_novo: atualizacao.endereco ?? protocolo.endereco ?? null,
    concluido: atualizacao.status === "concluido" && protocolo.status !== "concluido",
    data_conclusao: atualizacao.data_conclusao ?? null,
    assunto_atualizado: typeof atualizacao.assunto === "string" && atualizacao.assunto !== protocolo.assunto,
    assunto_anterior: protocolo.assunto ?? null,
    assunto_novo: atualizacao.assunto ?? protocolo.assunto ?? null,
    categoria_atualizada: typeof atualizacao.categoria === "string" && atualizacao.categoria !== protocolo.categoria,
    categoria_anterior: protocolo.categoria ?? null,
    categoria_nova: atualizacao.categoria ?? protocolo.categoria ?? null,
    localizacao_atualizada: atualizacao.latitude != null && atualizacao.longitude != null,
    setor_atualizado: secAtualNovo !== secAtualAntes || locAtualNovo !== locAtualAntes,
    setor_atual_anterior: secAtualAntes,
    setor_atual_novo: secAtualNovo,
    setor_atual_nome: extra.setor_atual_nome ?? null,
    despacho_duvida: extra.despacho_duvida ?? null,
    // Cabeçalho ignorado "Requer agente anônimo" (2026-12-09): o protocolo
    // já foi resolvido e encaminhado ao cidadão, aguardando encerramento —
    // não é "deu baixa" e nunca conclui nada por si só; fica só o registro
    // no resultado da conferência (sem campo novo no banco, sem mudar status).
    observacao: analise.cabecalhoIgnorado?.motivo === "requerente-anonimo" ? "Resolvida, encaminhada ao cidadão, aguardando encerramento." : null,
  };
}