// =====================================================================
//  TIPOS DE PEDIDO
//  Um pedido pode ter:
//    - só dados de recolha        -> tipo 'recolha'
//    - só dados de entrega        -> tipo 'entrega'
//    - dados de recolha e entrega -> tipo 'recolha-entrega'
//  A API deve enviar o campo "tipo" com um destes valores.
//  Se o campo não vier, o pedido conta como 'recolha-entrega'.
// =====================================================================

export const TIPO_RECOLHA = 'recolha';
export const TIPO_ENTREGA = 'entrega';
export const TIPO_RECOLHA_ENTREGA = 'recolha-entrega';

// O pedido tem recolha? (sim, menos quando é só entrega)
export function temRecolha(pedido) {
  return pedido.tipo !== TIPO_ENTREGA;
}

// O pedido tem entrega? (sim, menos quando é só recolha)
export function temEntrega(pedido) {
  return pedido.tipo !== TIPO_RECOLHA;
}

// Texto do tipo para mostrar ao utilizador
export function nomeTipo(tipo) {
  if (tipo === TIPO_RECOLHA) return 'Recolha';
  if (tipo === TIPO_ENTREGA) return 'Entrega';
  return 'Recolha e entrega';
}
