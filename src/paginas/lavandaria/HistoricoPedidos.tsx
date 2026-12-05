// =====================================================================
//  Ecrã L3 - Gestão de pedidos > Histórico
//  Tabela: Nº pedido, Cliente, Tipo e o botão "Ver detalhes".
//  Os pedidos chegam aqui pelo botão "Concluir" de "Em processamento".
//  "Ver detalhes" abre a janela de resumo do pedido com o histórico
//  (recolhido e entregue).
// =====================================================================

import { useEffect, useState } from 'react';
import BarraSuperior from '../../componentes/BarraSuperior';
import { EstadoCarregamento, Paginacao } from '../../componentes/Basicos';
import SeparadoresPedidos from './SeparadoresPedidos';
import JanelaResumoPedido from './JanelaResumoPedido';
import { listarHistoricoPedidos } from '../../servicos/servicosLavandaria';
import { contem } from '../../utilidades';
import { dadosOuApi, paginar } from '../../servicos/api';
import { LINHAS_POR_PAGINA } from '../../configuracao';
import { nomeTipo } from './tiposPedido';
// DADOS FICTÍCIOS (só com VITE_USAR_DADOS_FICTICIOS=true). Ver pedidoFicticio.ts
import { pedidosHistoricoFicticios as pedidosFicticios } from './pedidoFicticio';

// Filtra pela pesquisa e divide em páginas como a API faz
function historicoFicticio(pesquisa, pagina) {
  const filtrados = pedidosFicticios.filter((p) => contem(p.numero, pesquisa) || contem(p.cliente, pesquisa));
  return paginar(filtrados, pagina, LINHAS_POR_PAGINA);
}

export default function HistoricoPedidos() {
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState('');
  const [pesquisa, setPesquisa] = useState('');
  const [pagina, setPagina] = useState(1);
  const [pedidoAberto, setPedidoAberto] = useState(null); // pedido mostrado na janela de resumo

  useEffect(() => {
    dadosOuApi(() => historicoFicticio(pesquisa, pagina), () => listarHistoricoPedidos(pesquisa, '', pagina)).then(setDados).catch((falha) => setErro(falha.message));
  }, [pesquisa, pagina]);

  function pesquisar(texto) {
    setPesquisa(texto);
    setPagina(1);
  }

  return (
    <>
      <BarraSuperior painel="lavandaria" titulo="Gestão de pedidos" subtitulo="Todos os pedidos realizados e não realizados" />

      <div className="conteudo">
        <SeparadoresPedidos ativo="historico" pesquisa={pesquisa} aoPesquisar={pesquisar} />

        <EstadoCarregamento aCarregar={!dados} erro={erro} />

        {dados && (
          <>
            <div className="cartao cartao-sem-espaco cartao-compacto">
              <table className="tabela tabela-compacta">
                <thead>
                  <tr>
                    <th>Nº pedido</th>
                    <th>Cliente</th>
                    <th>Tipo</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {dados.itens.map((pedido) => (
                    <tr key={pedido.id}>
                      <td className="forte">{pedido.numero}</td>
                      <td className="texto-escuro">{pedido.cliente}</td>
                      <td className="texto-cinza">{nomeTipo(pedido.tipo)}</td>
                      <td className="acoes">
                        <button type="button" className="botao botao-pequeno botao-contorno" onClick={() => setPedidoAberto(pedido)}>
                          Ver detalhes
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="linha-entre" style={{ marginTop: -6 }}>
              <span className="texto-cinza texto-pequeno">A mostrar {dados.itens.length} de {dados.total} pedidos</span>
              <Paginacao pagina={pagina} totalPaginas={Math.ceil(dados.total / dados.tamanhoPagina)} aoMudar={setPagina} comFim />
            </div>
          </>
        )}
      </div>

      {pedidoAberto && (
        <JanelaResumoPedido idPedido={pedidoAberto.id} subtitulo="Informação do pedido" mostrarHistorico mostrarMapaRecolha={false} mostrarMapaEntrega={false} aoFechar={() => setPedidoAberto(null)} />
      )}
    </>
  );
}
