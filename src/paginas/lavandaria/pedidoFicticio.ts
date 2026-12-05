// =====================================================================
//  DADOS FICTÍCIOS de um pedido (só com VITE_USAR_DADOS_FICTICIOS=true).
//  Usados pela página "Detalhes do pedido" e pela janela "Resumo do pedido".
//  Quando a API estiver pronta: apague este ficheiro e use obterPedido(id).
// =====================================================================

// ---------------------------------------------------------------------
//  LISTAS DAS TRÊS TABELAS (Pedidos novos, Em processamento e Histórico)
//  Estão aqui juntas para um pedido poder passar de uma tabela para outra.
//  "tipo" diz se o pedido tem recolha, entrega ou as duas (ver tiposPedido.ts).
// ---------------------------------------------------------------------
export const pedidosNovosFicticios = [
  { id: 10491, numero: '#SK-10491', cliente: 'Ana Paula Ferreira', tipo: 'recolha-entrega', estado: 'Novo' },
  { id: 10490, numero: '#SK-10490', cliente: 'Domingos Bento', tipo: 'recolha', estado: 'Novo' },
  { id: 10488, numero: '#SK-10488', cliente: 'Luísa Neto', tipo: 'entrega', estado: 'Novo' },
  { id: 10486, numero: '#SK-10486', cliente: 'Pedro Kapalo', tipo: 'recolha-entrega', estado: 'Novo' },
  { id: 10484, numero: '#SK-10484', cliente: 'Sofia Cassule', tipo: 'recolha', estado: 'Novo' },
];

export const pedidosEmProcessamentoFicticios = [
  { id: 10476, numero: '#SK-10476', cliente: 'Helena Sousa', tipo: 'recolha-entrega', estado: 'Pronto' },
  { id: 10473, numero: '#SK-10473', cliente: 'Carlos Domingos', tipo: 'entrega', estado: 'Em curso' },
  { id: 10470, numero: '#SK-10470', cliente: 'Rui Manuel', tipo: 'recolha', estado: 'Em curso' },
  { id: 10465, numero: '#SK-10465', cliente: 'Marta Cassoma', tipo: 'recolha-entrega', estado: 'Em curso' },
];

export const pedidosHistoricoFicticios = [
  { id: 10479, numero: '#SK-10479', cliente: 'Carlos Domingos', tipo: 'recolha-entrega' },
  { id: 10474, numero: '#SK-10474', cliente: 'Joaquim Lopes', tipo: 'entrega' },
  { id: 10468, numero: '#SK-10468', cliente: 'Rui Manuel', tipo: 'recolha' },
  { id: 10461, numero: '#SK-10461', cliente: 'Marta Cassoma', tipo: 'recolha-entrega' },
  { id: 10457, numero: '#SK-10457', cliente: 'Beatriz Quintas', tipo: 'recolha-entrega' },
  { id: 10452, numero: '#SK-10452', cliente: 'Nelson Afonso', tipo: 'entrega' },
  { id: 10449, numero: '#SK-10449', cliente: 'Rosa Fernandes', tipo: 'recolha' },
  { id: 10445, numero: '#SK-10445', cliente: 'Mário Gaspar', tipo: 'recolha-entrega' },
];

// Tira o pedido da lista "origem", muda o estado e põe-no no início da lista "destino"
export function moverPedidoFicticio(id, origem, destino, novoEstado) {
  const posicao = origem.findIndex((p) => p.id === id);
  if (posicao === -1) return;
  const pedido = origem[posicao];
  origem.splice(posicao, 1);
  pedido.estado = novoEstado;
  destino.unshift(pedido);
}

// Procura um pedido nas três listas
function procurarNasListas(id) {
  const todos = [...pedidosNovosFicticios, ...pedidosEmProcessamentoFicticios, ...pedidosHistoricoFicticios];
  return todos.find((p) => p.id === Number(id));
}

// Estado de cada pedido das listas fictícias (os outros contam como 'Novo')
const estadosFicticios = {
  10491: 'Novo', 10490: 'Novo', 10488: 'Novo', 10486: 'Aguarda recolha', 10484: 'Aguarda recolha',
  10476: 'Em processamento', 10473: 'Pronto para entrega', 10470: 'Em processamento', 10465: 'Em processamento',
  10479: 'Entregue', 10474: 'Entregue', 10468: 'Entregue', 10461: 'Não realizado',
  10457: 'Entregue', 10452: 'Cancelado', 10449: 'Entregue', 10445: 'Não realizado',
};

// Peças de um pedido (iguais em todos os exemplos para simplificar)
const pecasFicticias = [
  { nome: 'Camisa', servico: 'Lavagem e engomagem', quantidade: 3, valor: 4500, icone: 'camisa' },
  { nome: 'Calça', servico: 'Lavagem e engomagem', quantidade: 2, valor: 4000, icone: 'camisa' },
  { nome: 'Ténis', servico: 'Limpeza de calçados', quantidade: 1, valor: 5000, icone: 'pacote' },
  { nome: 'Edredom (casal)', servico: 'Lavagem especial', quantidade: 1, valor: 6500, icone: 'maquina' },
];

export function pedidoFicticio(id) {
  const naoRealizado = Number(id) === 10461;
  const daLista = procurarNasListas(id);

  return {
    id: Number(id),
    numero: '#SK-' + id,
    estado: estadosFicticios[id] || 'Novo',
    tipo: daLista ? daLista.tipo : 'recolha-entrega', // 'recolha', 'entrega' ou 'recolha-entrega'
    criadoEm: naoRealizado ? 'Criado a 31 Out às 20:15' : 'Criado hoje às 13:42',
    resumoServico: naoRealizado ? 'Lavagem + Calçados, 7 peças' : 'Lavagem e engomagem + Calçados, 7 peças',
    cliente: naoRealizado
      ? { nome: 'Marta Cassoma', telefone: '+244 935 118 902', clienteDesde: 'Jun 2026' }
      : { nome: daLista ? daLista.cliente : 'Ana Paula Ferreira', telefone: '+244 923 456 781', clienteDesde: 'Mar 2026' },
    endereco: naoRealizado ? 'Rua 21 de Janeiro, Prédio 7, 3º Esq., Viana' : 'Rua do Talatona, Cond. Jardim de Rosas, Casa 14, Talatona',
    enderecoCurto: 'Cond. Jardim de Rosas, Casa 14',
    tipoResidencia: naoRealizado ? 'Prédio, 3º andar, sem elevador' : 'Vivenda, Portão azul',
    recolhaAgendada: naoRealizado ? '01 Nov, 11:00 – 12:00' : 'Hoje, 02 Nov, 15:00 – 16:00',
    recolhaCurta: 'Hoje, 15:00 – 16:00',
    dataRecolha: naoRealizado ? '01 Nov 2026' : '02 Nov 2026',
    horaRecolha: naoRealizado ? '11:00 – 12:00' : '15:00 – 16:00',
    dataEntrega: naoRealizado ? '—' : '04 Nov 2026',
    horaEntrega: naoRealizado ? '—' : '10:00 – 12:00',
    enderecoEntrega: naoRealizado ? 'Rua 21 de Janeiro, Prédio 7, 3º Esq., Viana' : 'Rua do Talatona, Cond. Jardim de Rosas, Casa 14, Talatona',
    entregaPrevista: naoRealizado ? '—' : 'Qua, 04 Nov, 10:00 – 12:00',
    pagamento: naoRealizado ? 'Multicaixa Express, Reembolsado' : 'Multicaixa Express, Pago',
    pecas: pecasFicticias,
    subtotal: 20000,
    taxaRecolha: 1500,
    desconto: 2000,
    cupao: 'SUKULA10',
    total: 19500,
    estafeta: { nome: 'Joana Sebastião', veiculo: 'Motorizada, LD-12-88-CA' },
    responsavel: { nome: 'Teresa Manuel', iniciais: 'TM', funcao: 'Operadora, Turno da manhã' },
    prazoConclusao: 'Ter, 03 Nov, 18:00',
    avaliacao: { nota: '5,0', comentario: '"Roupa impecável e entrega antes do horário. O edredom ficou como novo!"', autor: 'Ana Paula Ferreira, 04 Nov' },
    tempoTotal: '44h 52min',
    // Histórico do pedido (aba Histórico): quando foi recolhido e entregue
    historico: naoRealizado
      ? { recolhidoEm: null, entregueEm: null }
      : { recolhidoEm: '02 Nov 2026, 15:20', entregueEm: '04 Nov 2026, 10:34' },
    naoRealizado: naoRealizado
      ? {
          motivo: 'O cliente não se encontrava no local e não atendeu às chamadas do estafeta. O pedido foi cancelado automaticamente após 30 minutos.',
          reembolso: '19.500 Kz, Multicaixa Express',
          notaInterna: 'Cliente pediu para reagendar via apoio. Aguardar novo pedido.',
        }
      : null,
  };
}
