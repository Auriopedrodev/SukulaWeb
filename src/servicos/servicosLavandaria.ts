// =====================================================================
//  PEDIDOS À API - PAINEL DA LAVANDARIA (Portal do Parceiro)
//  Cada função tem por cima o endpoint C# que deve existir.
//  Os dados fictícios (VITE_USAR_DADOS_FICTICIOS=true) estão em cada
//  página, junto de quem os mostra (ver dadosOuApi em api.ts).
// =====================================================================

import { obter, criar, atualizar, enviarFicheiro, montarFiltros } from './api';
import { LINHAS_POR_PAGINA } from '../configuracao';

// ---------------------------------------------------------------------
//  CONTA DA LAVANDARIA
// ---------------------------------------------------------------------

// GET /api/lavandaria/conta
export function obterContaLavandaria() {
  return obter('/lavandaria/conta');
}

// PUT /api/lavandaria/conta
// Envia: { nome, moradaCompleta, horario, servicosOferecidos, descricao }
export function editarContaLavandaria(conta) {
  return atualizar('/lavandaria/conta', conta);
}

// POST /api/lavandaria/conta/foto   (ficheiro no campo "ficheiro")
export function enviarFotoContaLavandaria(ficheiro) {
  return enviarFicheiro('/lavandaria/conta/foto', ficheiro);
}

// POST /api/lavandaria/conta/logo   (ficheiro no campo "ficheiro")
// Recebe: { logoUrl }
export function enviarLogoContaLavandaria(ficheiro) {
  return enviarFicheiro('/lavandaria/conta/logo', ficheiro);
}

// POST /api/lavandaria/pedidos/{id}/fotos   (fotos do pedido pronto, campo "ficheiro")
export function enviarFotoPedido(id, ficheiro) {
  return enviarFicheiro('/lavandaria/pedidos/' + id + '/fotos', ficheiro);
}

// ---------------------------------------------------------------------
//  ESTAFETAS (usados para escolher quem recolhe/entrega um pedido)
// ---------------------------------------------------------------------

// GET /api/lavandaria/estafetas?estado=&periodo=semana
export function listarEstafetas(estado, periodo) {
  return obter('/lavandaria/estafetas' + montarFiltros({ estado, periodo }));
}

// ---------------------------------------------------------------------
//  GESTÃO DE PEDIDOS
// ---------------------------------------------------------------------

// GET /api/lavandaria/pedidos/novos?pesquisa=
export function listarPedidosNovos(pesquisa) {
  return obter('/lavandaria/pedidos/novos' + montarFiltros({ pesquisa }));
}

// GET /api/lavandaria/pedidos/em-processamento?pesquisa=
// Recebe: { resumo: { emLavagem, emEngomagem, prontosParaEntrega, atrasados }, itens: [...] }
export function listarPedidosEmProcessamento(pesquisa) {
  return obter('/lavandaria/pedidos/em-processamento' + montarFiltros({ pesquisa }));
}

// GET /api/lavandaria/pedidos/historico?pesquisa=&resultado=&pagina=1&tamanhoPagina=8
// Recebe: { itens, total, pagina, tamanhoPagina, resumo: { todos, realizados, naoRealizados, periodo } }
export function listarHistoricoPedidos(pesquisa, resultado, pagina) {
  return obter('/lavandaria/pedidos/historico' + montarFiltros({ pesquisa, resultado, pagina, tamanhoPagina: LINHAS_POR_PAGINA }));
}

// GET /api/lavandaria/pedidos/{id}
export function obterPedido(id) {
  return obter('/lavandaria/pedidos/' + id);
}

// POST /api/lavandaria/pedidos/{id}/encaminhar   Envia: { estafetaId }
export function encaminharParaEstafeta(id, estafetaId) {
  return criar('/lavandaria/pedidos/' + id + '/encaminhar', { estafetaId });
}

// POST /api/lavandaria/pedidos/{id}/recusar
export function recusarPedido(id) {
  return criar('/lavandaria/pedidos/' + id + '/recusar', {});
}

// POST /api/lavandaria/pedidos/{id}/confirmar-recolha   Envia: { observacoes }
export function confirmarRecolha(id, observacoes) {
  return criar('/lavandaria/pedidos/' + id + '/confirmar-recolha', { observacoes });
}

// POST /api/lavandaria/pedidos/{id}/confirmar-execucao
export function confirmarExecucao(id) {
  return criar('/lavandaria/pedidos/' + id + '/confirmar-execucao', {});
}

// PUT /api/lavandaria/pedidos/{id}/estado   Envia: { estado }  ('Em curso' ou 'Pronto')
// Só com o estado 'Pronto' o pedido pode ser encaminhado para entrega.
export function alterarEstadoPedido(id, estado) {
  return atualizar('/lavandaria/pedidos/' + id + '/estado', { estado });
}

// POST /api/lavandaria/pedidos/{id}/processar
// Passa o pedido de "Pedidos novos" para "Em processamento".
export function passarParaProcessamento(id) {
  return criar('/lavandaria/pedidos/' + id + '/processar', {});
}

// POST /api/lavandaria/pedidos/{id}/concluir
// Passa o pedido de "Em processamento" para o "Histórico".
export function concluirPedido(id) {
  return criar('/lavandaria/pedidos/' + id + '/concluir', {});
}

// POST /api/lavandaria/pedidos/{id}/encaminhar-entrega   Envia: { estafetaId }
export function encaminharParaEntrega(id, estafetaId) {
  return criar('/lavandaria/pedidos/' + id + '/encaminhar-entrega', { estafetaId });
}

// ---------------------------------------------------------------------
//  PERFIL - HISTÓRICO E DESCONTOS
// ---------------------------------------------------------------------

// GET /api/lavandaria/historico
export function obterHistoricoLavandaria() {
  return obter('/lavandaria/historico');
}

// GET /api/lavandaria/descontos
// Recebe: { resumo: { cupoesAtivos, descontoConcedido }, itens: [...] }
export function listarDescontos() {
  return obter('/lavandaria/descontos');
}

// POST /api/lavandaria/descontos
// Envia: { codigo, tipo: "percentagem"|"valor", valor, limite, validoDe, validoAte, servicos: [...] }
export function criarDesconto(desconto) {
  return criar('/lavandaria/descontos', desconto);
}

// PUT /api/lavandaria/descontos/{id}/estado   Envia: { ativo: true/false }
export function alterarEstadoDesconto(id, ativo) {
  return atualizar('/lavandaria/descontos/' + id + '/estado', { ativo });
}
