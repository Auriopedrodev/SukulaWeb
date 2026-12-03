// =====================================================================
//  Ecrã L3 - Gestão de pedidos > Histórico
//  Mesma tabela de "Em processamento": Nº pedido, Cliente e o botão
//  "Ver detalhes" (sem filtros de resultado nem de data).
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

// ---------------------------------------------------------------------
//  DADOS FICTÍCIOS desta página (só com VITE_USAR_DADOS_FICTICIOS=true).
//  Quando a API estiver pronta: apague este bloco e troque
//  dadosOuApi(dadosFicticios, () => pedido()) por pedido().
// ---------------------------------------------------------------------
const pedidosFicticios = [
  { id: 10479, numero: '#SK-10479', cliente: 'Carlos Domingos' },
  { id: 10474, numero: '#SK-10474', cliente: 'Joaquim Lopes' },
  { id: 10468, numero: '#SK-10468', cliente: 'Rui Manuel' },
  { id: 10461, numero: '#SK-10461', cliente: 'Marta Cassoma' },
  { id: 10457, numero: '#SK-10457', cliente: 'Beatriz Quintas' },
  { id: 10452, numero: '#SK-10452', cliente: 'Nelson Afonso' },
  { id: 10449, numero: '#SK-10449', cliente: 'Rosa Fernandes' },
  { id: 10445, numero: '#SK-10445', cliente: 'Mário Gaspar' },
];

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
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {dados.itens.map((pedido) => (
                    <tr key={pedido.id}>
                      <td className="forte">{pedido.numero}</td>
                      <td className="texto-escuro">{pedido.cliente}</td>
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
