// =====================================================================
//  DADOS FICTÍCIOS de um pedido (só com VITE_USAR_DADOS_FICTICIOS=true).
//  Usados pela página "Detalhes do pedido" e pela janela "Resumo do pedido".
//  Quando a API estiver pronta: apague este ficheiro e use obterPedido(id).
// =====================================================================

// Nome do cliente de cada pedido novo da lista fictícia
const nomesClientesFicticios = {
  10491: 'Ana Paula Ferreira', 10490: 'Domingos Bento', 10488: 'Luísa Neto', 10486: 'Pedro Kapalo', 10484: 'Sofia Cassule',
};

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

  return {
    id: Number(id),
    numero: '#SK-' + id,
    estado: estadosFicticios[id] || 'Novo',
    criadoEm: naoRealizado ? 'Criado a 31 Out às 20:15' : 'Criado hoje às 13:42',
    resumoServico: naoRealizado ? 'Lavagem + Calçados, 7 peças' : 'Lavagem e engomagem + Calçados, 7 peças',
    cliente: naoRealizado
      ? { nome: 'Marta Cassoma', telefone: '+244 935 118 902', clienteDesde: 'Jun 2026' }
      : { nome: nomesClientesFicticios[id] || 'Ana Paula Ferreira', telefone: '+244 923 456 781', clienteDesde: 'Mar 2026' },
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
