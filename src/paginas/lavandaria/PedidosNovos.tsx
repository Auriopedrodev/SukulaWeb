// =====================================================================
//  Ecrã L - Gestão de pedidos > Pedidos novos
// =====================================================================

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BarraSuperior from '../../componentes/BarraSuperior';
import { EstadoCarregamento } from '../../componentes/Basicos';
import SeparadoresPedidos from './SeparadoresPedidos';
import JanelaResumoPedido from './JanelaResumoPedido';
import { listarPedidosNovos } from '../../servicos/servicosLavandaria';
import { contem } from '../../utilidades';
import { dadosOuApi } from '../../servicos/api';

// ---------------------------------------------------------------------
//  DADOS FICTÍCIOS desta página (só com VITE_USAR_DADOS_FICTICIOS=true).
//  Quando a API estiver pronta: apague este bloco e troque
//  dadosOuApi(dadosFicticios, () => pedido()) por pedido().
// ---------------------------------------------------------------------
const pedidosFicticios = [
  { id: 10491, numero: '#SK-10491', cliente: 'Ana Paula Ferreira', bairro: 'Talatona', servico: 'Lavagem + Calçados', pecas: 7, recolhaAgendada: 'Hoje, 15:00 – 16:00', valor: 19500, estado: 'Novo' },
  { id: 10490, numero: '#SK-10490', cliente: 'Domingos Bento', bairro: 'Kilamba, Bloco Q', servico: 'Limpeza a seco', pecas: 3, recolhaAgendada: 'Hoje, 16:00 – 17:00', valor: 12000, estado: 'Novo' },
  { id: 10488, numero: '#SK-10488', cliente: 'Luísa Neto', bairro: 'Maianga', servico: 'Lavagem e engomagem', pecas: 12, recolhaAgendada: 'Hoje, 17:30 – 18:30', valor: 15800, estado: 'Novo' },
  { id: 10486, numero: '#SK-10486', cliente: 'Pedro Kapalo', bairro: 'Morro Bento', servico: 'Tapetes', pecas: 2, recolhaAgendada: 'Hoje, 14:00 – 15:00', valor: 24000, estado: 'Aguarda recolha' },
  { id: 10484, numero: '#SK-10484', cliente: 'Sofia Cassule', bairro: 'Benfica', servico: 'Calçados', pecas: 2, recolhaAgendada: 'Hoje, 13:30 – 14:30', valor: 10000, estado: 'Aguarda recolha' },
];

export default function PedidosNovos() {
  const navegar = useNavigate();
  const [pedidos, setPedidos] = useState(null);
  const [erro, setErro] = useState('');
  const [pesquisa, setPesquisa] = useState('');
  const [pedidoAberto, setPedidoAberto] = useState(null); // pedido mostrado na janela de resumo

  useEffect(() => {
    dadosOuApi(
      () => pedidosFicticios.filter((p) => contem(p.numero, pesquisa) || contem(p.cliente, pesquisa)),
      () => listarPedidosNovos(pesquisa)
    ).then(setPedidos).catch((falha) => setErro(falha.message));
  }, [pesquisa]);

  const abrir = (pedido) => navegar('/lavandaria/pedidos/novos/' + pedido.id);

  return (
    <>
      <BarraSuperior painel="lavandaria" titulo="Gestão de pedidos" subtitulo="Pedidos novos aguardando encaminhamento e recolha" />

      <div className="conteudo">
        <SeparadoresPedidos ativo="novos" pesquisa={pesquisa} aoPesquisar={setPesquisa} />

        <EstadoCarregamento aCarregar={!pedidos} erro={erro} />

        {pedidos && (
          <div className="cartao cartao-sem-espaco cartao-compacto">
            <table className="tabela tabela-compacta">
              <thead>
                <tr>
                  <th>ID do pedido</th>
                  <th>Nome do cliente</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {pedidos.map((pedido, posicao) => (
                  <tr key={pedido.id} className={posicao === 0 ? 'destacada' : ''}>
                    <td className="forte">{pedido.numero}</td>
                    <td className="texto-escuro">{pedido.cliente}</td>
                    <td className="acoes">
                      <button type="button" className="botao botao-pequeno botao-primario" style={{ width: 110 }} onClick={() => setPedidoAberto(pedido)}>
                        Encaminhar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="texto-cinza texto-pequeno" style={{ marginTop: -8 }}>
          A mostrar {pedidos ? pedidos.length : 0} pedidos novos, Atualizado há 1 min
        </p>
      </div>

      {pedidoAberto && (
        <JanelaResumoPedido idPedido={pedidoAberto.id} aoFechar={() => setPedidoAberto(null)} aoEncaminhar={abrir} mostrarMapaEntrega={false} />
      )}
    </>
  );
}
