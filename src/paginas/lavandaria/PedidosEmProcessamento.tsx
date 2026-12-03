// =====================================================================
//  Ecrã L2 - Gestão de pedidos > Em processamento
//  Tabela: Nº pedido, Cliente, Estado e as ações "Ver detalhes" e
//  "Encaminhar entrega". As duas ações abrem a janela de resumo do
//  pedido (a mesma dos Pedidos novos).
//  O Estado ("Em curso" ou "Pronto") muda-se numa janela própria.
//  Só com o estado "Pronto" o pedido pode ser encaminhado para entrega.
// =====================================================================

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ClipboardCheck } from 'lucide-react';
import BarraSuperior from '../../componentes/BarraSuperior';
import { EstadoCarregamento, Etiqueta } from '../../componentes/Basicos';
import { CampoSelecao } from '../../componentes/Formulario';
import { AvisoFlutuante, Modal } from '../../componentes/Modais';
import SeparadoresPedidos from './SeparadoresPedidos';
import JanelaResumoPedido from './JanelaResumoPedido';
import { alterarEstadoPedido, listarPedidosEmProcessamento } from '../../servicos/servicosLavandaria';
import { dadosOuApi } from '../../servicos/api';
import { contem } from '../../utilidades';

// Estados possíveis de um pedido em processamento
const ESTADO_EM_CURSO = 'Em curso';
const ESTADO_PRONTO = 'Pronto';
const ESTADOS = [ESTADO_EM_CURSO, ESTADO_PRONTO];

const AVISO_PRONTO = 'Mude o estado para "Pronto" para encaminhar a entrega.';

// ---------------------------------------------------------------------
//  DADOS FICTÍCIOS desta página (só com VITE_USAR_DADOS_FICTICIOS=true).
//  Quando a API estiver pronta: apague este bloco e troque
//  dadosOuApi(dadosFicticios, () => pedido()) por pedido().
// ---------------------------------------------------------------------
const pedidosFicticios = [
  { id: 10476, numero: '#SK-10476', cliente: 'Helena Sousa', estado: ESTADO_PRONTO },
  { id: 10473, numero: '#SK-10473', cliente: 'Carlos Domingos', estado: ESTADO_EM_CURSO },
  { id: 10470, numero: '#SK-10470', cliente: 'Rui Manuel', estado: ESTADO_EM_CURSO },
  { id: 10465, numero: '#SK-10465', cliente: 'Marta Cassoma', estado: ESTADO_EM_CURSO },
];

const estaPronto = (pedido) => pedido?.estado === ESTADO_PRONTO;

export default function PedidosEmProcessamento() {
  const navegar = useNavigate();
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState('');
  const [pesquisa, setPesquisa] = useState('');
  // Pedido mostrado na janela de resumo e porque foi aberta ('detalhes' ou 'entrega')
  const [janela, setJanela] = useState(null);
  const [pedidoEstado, setPedidoEstado] = useState(null); // pedido na janela "Alterar estado"
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    dadosOuApi(
      () => ({ itens: pedidosFicticios.filter((p) => contem(p.numero, pesquisa) || contem(p.cliente, pesquisa)) }),
      () => listarPedidosEmProcessamento(pesquisa)
    ).then(setDados).catch((falha) => setErro(falha.message));
  }, [pesquisa]);

  // Segue para o detalhe do pedido, já na etapa de escolher o estafeta da entrega
  const encaminharEntrega = (pedido) => navegar('/lavandaria/pedidos/em-processamento/' + pedido.id + '?etapa=entrega');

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
      texto: 'O pedido ' + pedido.numero + ' está agora "' + estado + '".' + (estado === ESTADO_PRONTO ? ' Já pode encaminhar a entrega.' : ''),
    });
  }

  // O estado do pedido aberto na janela de resumo vem da linha da tabela (sempre atualizado)
  const pedidoNaJanela = janela && dados ? dados.itens.find((p) => p.id === janela.pedido.id) || janela.pedido : null;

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
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {dados.itens.map((pedido) => (
                  <tr key={pedido.id}>
                    <td className="forte">{pedido.numero}</td>
                    <td className="texto-escuro">{pedido.cliente}</td>
                    <td>
                      <button type="button" className="botao-estado" title="Alterar estado" onClick={() => setPedidoEstado(pedido)}>
                        <Etiqueta texto={pedido.estado || ESTADO_EM_CURSO} cor={estaPronto(pedido) ? 'verde' : 'laranja'} />
                        <ChevronDown size={14} />
                      </button>
                    </td>
                    <td className="acoes">
                      <div className="linha" style={{ gap: 6, justifyContent: 'flex-end' }}>
                        <button type="button" className="botao botao-pequeno botao-contorno" onClick={() => setJanela({ pedido, motivo: 'detalhes' })}>
                          Ver detalhes
                        </button>
                        <button
                          type="button"
                          className="botao botao-pequeno botao-primario"
                          disabled={!estaPronto(pedido)}
                          title={estaPronto(pedido) ? '' : AVISO_PRONTO}
                          onClick={() => setJanela({ pedido, motivo: 'entrega' })}
                        >
                          Encaminhar entrega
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
          subtitulo={janela.motivo === 'detalhes' ? 'Informação do pedido' : 'Confira os dados antes de encaminhar para entrega'}
          textoEncaminhar="Encaminhar entrega"
          podeEncaminhar={estaPronto(pedidoNaJanela)}
          avisoEncaminhar={AVISO_PRONTO}
          mostrarMapaRecolha={false}
          aoFechar={() => setJanela(null)}
          aoEncaminhar={encaminharEntrega}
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
