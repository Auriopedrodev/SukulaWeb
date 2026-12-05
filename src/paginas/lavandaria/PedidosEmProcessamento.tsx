// =====================================================================
//  Ecrã L2 - Gestão de pedidos > Em processamento
//  Tabela: Nº pedido, Cliente, Tipo, Estado e os botões:
//    - "Ver detalhes" -> abre a janela de resumo do pedido
//    - "Concluir"     -> passa o pedido para o "Histórico"
//  O Estado ("Em curso" ou "Pronto") muda-se numa janela própria.
//  Só com o estado "Pronto" o pedido pode ser concluído.
// =====================================================================

import { useEffect, useState } from 'react';
import { ChevronDown, ClipboardCheck } from 'lucide-react';
import BarraSuperior from '../../componentes/BarraSuperior';
import { EstadoCarregamento, Etiqueta } from '../../componentes/Basicos';
import { CampoSelecao } from '../../componentes/Formulario';
import { AvisoFlutuante, Modal } from '../../componentes/Modais';
import SeparadoresPedidos from './SeparadoresPedidos';
import JanelaResumoPedido from './JanelaResumoPedido';
import { alterarEstadoPedido, concluirPedido, listarPedidosEmProcessamento } from '../../servicos/servicosLavandaria';
import { dadosOuApi } from '../../servicos/api';
import { contem } from '../../utilidades';
import { nomeTipo } from './tiposPedido';
// DADOS FICTÍCIOS (só com VITE_USAR_DADOS_FICTICIOS=true). Ver pedidoFicticio.ts
import { moverPedidoFicticio, pedidosEmProcessamentoFicticios as pedidosFicticios, pedidosHistoricoFicticios } from './pedidoFicticio';

// Estados possíveis de um pedido em processamento
const ESTADO_EM_CURSO = 'Em curso';
const ESTADO_PRONTO = 'Pronto';
const ESTADOS = [ESTADO_EM_CURSO, ESTADO_PRONTO];

const AVISO_PRONTO = 'Mude o estado para "Pronto" para concluir o pedido.';

const estaPronto = (pedido) => pedido?.estado === ESTADO_PRONTO;

export default function PedidosEmProcessamento() {
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState('');
  const [pesquisa, setPesquisa] = useState('');
  const [pedidoAberto, setPedidoAberto] = useState(null); // pedido mostrado na janela de resumo
  const [pedidoEstado, setPedidoEstado] = useState(null); // pedido na janela "Alterar estado"
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    dadosOuApi(
      () => ({ itens: pedidosFicticios.filter((p) => contem(p.numero, pesquisa) || contem(p.cliente, pesquisa)) }),
      () => listarPedidosEmProcessamento(pesquisa)
    ).then(setDados).catch((falha) => setErro(falha.message));
  }, [pesquisa]);

  // Passa o pedido para a tabela "Histórico"
  async function concluir(pedido) {
    try {
      await dadosOuApi(
        () => moverPedidoFicticio(pedido.id, pedidosFicticios, pedidosHistoricoFicticios, 'Concluído'),
        () => concluirPedido(pedido.id)
      );
      // Tira a linha da tabela sem voltar a carregar a lista
      setDados((atual) => ({ ...atual, itens: atual.itens.filter((p) => p.id !== pedido.id) }));
      setPedidoAberto(null);
      setAviso({ titulo: 'Pedido concluído', texto: 'O pedido ' + pedido.numero + ' passou para o "Histórico".' });
    } catch (falha) {
      setAviso({ titulo: 'Não foi possível concluir', texto: falha.message });
    }
  }

  async function guardarEstado(pedido, estado) {
    await dadosOuApi(
      () => { pedidosFicticios.find((p) => p.id === pedido.id).estado = estado; return null; },
      () => alterarEstadoPedido(pedido.id, estado)
    );
    // Atualiza a linha sem voltar a carregar a lista
    setDados((atual) => ({ ...atual, itens: atual.itens.map((p) => (p.id === pedido.id ? { ...p, estado } : p)) }));
    setPedidoEstado(null);
    setAviso({
      titulo: 'Estado atualizado',
      texto: 'O pedido ' + pedido.numero + ' está agora "' + estado + '".' + (estado === ESTADO_PRONTO ? ' Já pode concluir o pedido.' : ''),
    });
  }

  // O estado do pedido aberto na janela de resumo vem da linha da tabela (sempre atualizado)
  const pedidoNaJanela = pedidoAberto && dados ? dados.itens.find((p) => p.id === pedidoAberto.id) || pedidoAberto : null;

  return (
    <>
      <BarraSuperior painel="lavandaria" titulo="Gestão de pedidos" subtitulo="Pedidos recolhidos em execução na lavandaria" />

      <div className="conteudo">
        <SeparadoresPedidos ativo="em-processamento" pesquisa={pesquisa} aoPesquisar={setPesquisa} />

        <EstadoCarregamento aCarregar={!dados} erro={erro} />

        {dados && (
          <div className="cartao cartao-sem-espaco cartao-compacto">
            <table className="tabela tabela-compacta">
              <thead>
                <tr>
                  <th>Nº pedido</th>
                  <th>Cliente</th>
                  <th>Tipo</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {dados.itens.map((pedido) => (
                  <tr key={pedido.id}>
                    <td className="forte">{pedido.numero}</td>
                    <td className="texto-escuro">{pedido.cliente}</td>
                    <td className="texto-cinza">{nomeTipo(pedido.tipo)}</td>
                    <td>
                      <button type="button" className="botao-estado" title="Alterar estado" onClick={() => setPedidoEstado(pedido)}>
                        <Etiqueta texto={pedido.estado || ESTADO_EM_CURSO} cor={estaPronto(pedido) ? 'verde' : 'laranja'} />
                        <ChevronDown size={14} />
                      </button>
                    </td>
                    <td className="acoes">
                      <div className="linha" style={{ gap: 6, justifyContent: 'flex-end' }}>
                        <button type="button" className="botao botao-pequeno botao-contorno" onClick={() => setPedidoAberto(pedido)}>
                          Ver detalhes
                        </button>
                        <button
                          type="button"
                          className="botao botao-pequeno botao-primario"
                          disabled={!estaPronto(pedido)}
                          title={estaPronto(pedido) ? '' : AVISO_PRONTO}
                          onClick={() => concluir(pedido)}
                        >
                          Concluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pedidoNaJanela && (
        <JanelaResumoPedido
          idPedido={pedidoNaJanela.id}
          subtitulo="Confira os dados antes de concluir"
          textoEncaminhar="Concluir"
          podeEncaminhar={estaPronto(pedidoNaJanela)}
          avisoEncaminhar={AVISO_PRONTO}
          mostrarMapaRecolha={false}
          aoFechar={() => setPedidoAberto(null)}
          aoEncaminhar={concluir}
        />
      )}

      {pedidoEstado && (
        <JanelaEstadoPedido pedido={pedidoEstado} aoFechar={() => setPedidoEstado(null)} aoGuardar={guardarEstado} />
      )}

      {aviso && <AvisoFlutuante icone={<ClipboardCheck size={20} />} titulo={aviso.titulo} texto={aviso.texto} aoFechar={() => setAviso(null)} />}
    </>
  );
}

// Janela "Alterar estado": lista de escolha com "Em curso" e "Pronto"
function JanelaEstadoPedido({ pedido, aoFechar, aoGuardar }: { pedido?: any; aoFechar?: any; aoGuardar?: any }) {
  const [estado, setEstado] = useState(pedido.estado || ESTADO_EM_CURSO);
  const [erro, setErro] = useState('');
  const [aGuardar, setAGuardar] = useState(false);

  async function guardar() {
    setErro('');
    setAGuardar(true);
    try {
      await aoGuardar(pedido, estado);
    } catch (falha) {
      setErro(falha.message);
      setAGuardar(false);
    }
  }

  return (
    <Modal titulo="Alterar estado" subtitulo={'Pedido ' + pedido.numero + ', ' + pedido.cliente} aoFechar={() => !aGuardar && aoFechar()} largura={440} escuro fecharRedondo>
      <CampoSelecao rotulo="Estado do pedido" icone={<ClipboardCheck size={18} />} valor={estado} aoMudar={setEstado} opcoes={ESTADOS} />
      {erro && <p className="mensagem-erro" style={{ marginTop: 10 }}>{erro}</p>}
      <div className="modal-rodape">
        <button type="button" className="botao botao-secundario" onClick={aoFechar} disabled={aGuardar}>Cancelar</button>
        <button type="button" className="botao botao-primario" onClick={guardar} disabled={aGuardar || estado === (pedido.estado || ESTADO_EM_CURSO)}>
          {aGuardar ? 'A guardar...' : 'Guardar estado'}
        </button>
      </div>
    </Modal>
  );
}
