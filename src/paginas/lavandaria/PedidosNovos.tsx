// =====================================================================
//  Ecrã L - Gestão de pedidos > Pedidos novos
//  Tabela: Nº pedido, Cliente, Tipo e os botões:
//    - "Ver detalhes" -> abre a janela de resumo do pedido
//    - "Encaminhar"   -> passa o pedido para "Em processamento"
// =====================================================================

import { useEffect, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import BarraSuperior from '../../componentes/BarraSuperior';
import { EstadoCarregamento } from '../../componentes/Basicos';
import { AvisoFlutuante } from '../../componentes/Modais';
import SeparadoresPedidos from './SeparadoresPedidos';
import JanelaResumoPedido from './JanelaResumoPedido';
import { listarPedidosNovos, passarParaProcessamento } from '../../servicos/servicosLavandaria';
import { contem } from '../../utilidades';
import { dadosOuApi } from '../../servicos/api';
import { nomeTipo } from './tiposPedido';
// DADOS FICTÍCIOS (só com VITE_USAR_DADOS_FICTICIOS=true). Ver pedidoFicticio.ts
import { moverPedidoFicticio, pedidosEmProcessamentoFicticios, pedidosNovosFicticios } from './pedidoFicticio';

export default function PedidosNovos() {
  const [pedidos, setPedidos] = useState(null);
  const [erro, setErro] = useState('');
  const [pesquisa, setPesquisa] = useState('');
  const [pedidoAberto, setPedidoAberto] = useState(null); // pedido mostrado na janela de resumo
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    dadosOuApi(
      () => pedidosNovosFicticios.filter((p) => contem(p.numero, pesquisa) || contem(p.cliente, pesquisa)),
      () => listarPedidosNovos(pesquisa)
    ).then(setPedidos).catch((falha) => setErro(falha.message));
  }, [pesquisa]);

  // Passa o pedido para a tabela "Em processamento"
  async function encaminhar(pedido) {
    try {
      await dadosOuApi(
        () => moverPedidoFicticio(pedido.id, pedidosNovosFicticios, pedidosEmProcessamentoFicticios, 'Em curso'),
        () => passarParaProcessamento(pedido.id)
      );
      // Tira a linha da tabela sem voltar a carregar a lista
      setPedidos((atual) => atual.filter((p) => p.id !== pedido.id));
      setPedidoAberto(null);
      setAviso({ titulo: 'Pedido encaminhado', texto: 'O pedido ' + pedido.numero + ' está agora em "Em processamento".' });
    } catch (falha) {
      setAviso({ titulo: 'Não foi possível encaminhar', texto: falha.message });
    }
  }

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
                  <th>Tipo</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {pedidos.map((pedido, posicao) => (
                  <tr key={pedido.id} className={posicao === 0 ? 'destacada' : ''}>
                    <td className="forte">{pedido.numero}</td>
                    <td className="texto-escuro">{pedido.cliente}</td>
                    <td className="texto-cinza">{nomeTipo(pedido.tipo)}</td>
                    <td className="acoes">
                      <div className="linha" style={{ gap: 6, justifyContent: 'flex-end' }}>
                        <button type="button" className="botao botao-pequeno botao-contorno" onClick={() => setPedidoAberto(pedido)}>
                          Ver detalhes
                        </button>
                        <button type="button" className="botao botao-pequeno botao-primario" style={{ width: 110 }} onClick={() => encaminhar(pedido)}>
                          Encaminhar
                        </button>
                      </div>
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
        <JanelaResumoPedido
          idPedido={pedidoAberto.id}
          subtitulo="Confira os dados antes de encaminhar"
          textoEncaminhar="Encaminhar"
          mostrarMapaEntrega={false}
          aoFechar={() => setPedidoAberto(null)}
          aoEncaminhar={encaminhar}
        />
      )}

      {aviso && <AvisoFlutuante icone={<ClipboardCheck size={20} />} titulo={aviso.titulo} texto={aviso.texto} aoFechar={() => setAviso(null)} />}
    </>
  );
}
