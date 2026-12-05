// =====================================================================
//  Janela "Resumo do pedido"
//  Abre no botão "Ver detalhes" dos Pedidos novos, Em processamento e Histórico.
//  Mostra cliente, recolha e/ou entrega (data, hora e local), peças e valores.
//  Conforme o tipo do pedido (ver tiposPedido.ts) aparece:
//    - só o bloco de Recolha            (tipo 'recolha')
//    - só o bloco de Entrega            (tipo 'entrega')
//    - os blocos de Recolha e Entrega   (tipo 'recolha-entrega')
//  Em baixo: Voltar (fecha) ou o botão de encaminhar (textoEncaminhar).
// =====================================================================

import { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, Navigation, Package, PackageCheck, Truck, User } from 'lucide-react';
import { Modal } from '../../componentes/Modais';
import { EstadoCarregamento } from '../../componentes/Basicos';
import { obterPedido } from '../../servicos/servicosLavandaria';
import { formatarKz } from '../../utilidades';
import { dadosOuApi } from '../../servicos/api';
import { pedidoFicticio } from './pedidoFicticio';
import { nomeTipo, temEntrega, temRecolha } from './tiposPedido';

// Endereço do Google Maps para um local (usa as coordenadas se a API as enviar)
function enderecoMapa(local, coordenadas?) {
  const destino = coordenadas ? coordenadas.latitude + ',' + coordenadas.longitude : local;
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(destino);
}

function LinhaInfo({ icone: Icone, rotulo, valor }: { icone?: any; rotulo?: any; valor?: any }) {
  return (
    <div className="linha" style={{ alignItems: 'flex-start' }}>
      <span className="icone-quadrado azul pequeno"><Icone size={18} /></span>
      <div>
        <small className="texto-cinza" style={{ fontSize: 11 }}>{rotulo}</small>
        <strong className="texto-escuro" style={{ display: 'block', fontSize: 13 }}>{valor}</strong>
      </div>
    </div>
  );
}

// Cartão com data, hora e local (usado para a recolha e para a entrega)
// mostrarMapa = false esconde o botão "Localização de ..."
function BlocoLocal({ titulo, data, hora, local, mapa, mostrarMapa = true }: { titulo?: any; data?: any; hora?: any; local?: any; mapa?: any; mostrarMapa?: any }) {
  return (
    <div style={{ border: '1px solid var(--borda)', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h3 className="titulo-cartao">{titulo}</h3>
      <LinhaInfo icone={Calendar} rotulo={'Data de ' + titulo.toLowerCase()} valor={data || '—'} />
      <LinhaInfo icone={Clock} rotulo={'Hora de ' + titulo.toLowerCase()} valor={hora || '—'} />
      <LinhaInfo icone={MapPin} rotulo={'Local de ' + titulo.toLowerCase()} valor={local || '—'} />
      {mostrarMapa && (
        <a className="botao botao-claro botao-pequeno botao-largo" style={{ marginTop: 'auto' }} href={mapa} target="_blank" rel="noreferrer">
          <Navigation size={14} /> Localização de {titulo.toLowerCase()}
        </a>
      )}
    </div>
  );
}

export default function JanelaResumoPedido({
  idPedido,
  aoFechar,
  aoEncaminhar,
  subtitulo = 'Confira os dados antes de encaminhar',
  textoEncaminhar = 'Encaminhar',
  podeEncaminhar = true,
  avisoEncaminhar = '',
  mostrarMapaRecolha = true,
  mostrarMapaEntrega = true,
  mostrarHistorico = false,
}: {
  idPedido?: any; aoFechar?: any; aoEncaminhar?: any; subtitulo?: any; textoEncaminhar?: any;
  podeEncaminhar?: any; avisoEncaminhar?: any; mostrarMapaRecolha?: any; mostrarMapaEntrega?: any;
  mostrarHistorico?: any;
}) {
  const [pedido, setPedido] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    dadosOuApi(() => pedidoFicticio(idPedido), () => obterPedido(idPedido)).then(setPedido).catch((falha) => setErro(falha.message));
  }, [idPedido]);

  return (
    <Modal titulo={pedido ? 'Pedido ' + pedido.numero : 'Pedido'} subtitulo={subtitulo} aoFechar={aoFechar} largura={640} escuro fecharRedondo>
      <EstadoCarregamento aCarregar={!pedido} erro={erro} />

      {pedido && (
        <>
          <div className="grelha-2" style={{ gap: 12 }}>
            <LinhaInfo icone={User} rotulo="Cliente" valor={pedido.cliente.nome} />
            <LinhaInfo icone={Package} rotulo="Tipo de pedido" valor={nomeTipo(pedido.tipo)} />
          </div>

          {/* Recolha e entrega: lado a lado se o pedido tiver as duas, senão só uma */}
          <div className={temRecolha(pedido) && temEntrega(pedido) ? 'grelha-2' : ''} style={{ marginTop: 16, gap: 12 }}>
            {temRecolha(pedido) && (
              <BlocoLocal
              titulo="Recolha"
              data={pedido.dataRecolha}
              hora={pedido.horaRecolha}
              local={pedido.endereco}
              mapa={enderecoMapa(pedido.endereco, pedido.coordenadasRecolha)}
              mostrarMapa={mostrarMapaRecolha}
              />
            )}
            {temEntrega(pedido) && (
              <BlocoLocal
              titulo="Entrega"
              data={pedido.dataEntrega}
              hora={pedido.horaEntrega}
              local={pedido.enderecoEntrega || pedido.endereco}
              mapa={enderecoMapa(pedido.enderecoEntrega || pedido.endereco, pedido.coordenadasEntrega)}
              mostrarMapa={mostrarMapaEntrega}
              />
            )}
          </div>

          {/* Histórico do pedido (só na aba Histórico): recolhido e entregue */}
          {mostrarHistorico && (
            <>
              <hr className="divisor" style={{ margin: '18px 0 12px' }} />
              <h3 className="titulo-cartao">Histórico do pedido</h3>
              <div className="grelha-2" style={{ marginTop: 12, gap: 12 }}>
                {temRecolha(pedido) && <LinhaInfo icone={PackageCheck} rotulo="Recolhido" valor={pedido.historico?.recolhidoEm || 'Não recolhido'} />}
                {temEntrega(pedido) && <LinhaInfo icone={Truck} rotulo="Entregue" valor={pedido.historico?.entregueEm || 'Não entregue'} />}
              </div>
            </>
          )}

          <hr className="divisor" style={{ margin: '18px 0 6px' }} />

          {/* Peças */}
          <h3 className="titulo-cartao">Peças ({pedido.pecas.reduce((soma, p) => soma + p.quantidade, 0)})</h3>
          <div style={{ marginTop: 4 }}>
            {pedido.pecas.map((peca) => (
              <div key={peca.nome} className="linha" style={{ padding: '9px 0', borderBottom: '1px solid var(--borda)', fontSize: 12 }}>
                <div style={{ flex: 1 }}>
                  <strong className="texto-escuro" style={{ fontSize: 13 }}>{peca.nome}</strong>
                  <p className="texto-cinza" style={{ fontSize: 11 }}>{peca.servico}</p>
                </div>
                <span className="texto-cinza" style={{ width: 50 }}>x{peca.quantidade}</span>
                <strong className="texto-escuro" style={{ width: 90, textAlign: 'right' }}>{formatarKz(peca.valor)}</strong>
              </div>
            ))}
          </div>

          {/* Valores */}
          <div style={{ background: 'var(--fundo)', borderRadius: 10, padding: '12px 14px', marginTop: 14, fontSize: 12 }}>
            <div className="linha-entre texto-cinza"><span>Subtotal</span><strong className="texto-escuro">{formatarKz(pedido.subtotal)}</strong></div>
            <div className="linha-entre texto-cinza" style={{ marginTop: 6 }}><span>Taxa de {nomeTipo(pedido.tipo).toLowerCase()}</span><strong className="texto-escuro">{formatarKz(pedido.taxaRecolha)}</strong></div>
            {pedido.desconto > 0 && (
              <div className="linha-entre texto-cinza" style={{ marginTop: 6 }}><span>Desconto (cupão {pedido.cupao})</span><strong className="texto-verde">- {formatarKz(pedido.desconto)}</strong></div>
            )}
            <hr className="divisor" style={{ margin: '10px 0' }} />
            <div className="linha-entre"><strong style={{ fontSize: 14 }}>Total</strong><strong style={{ fontSize: 18 }}>{formatarKz(pedido.total)}</strong></div>
          </div>

          {!podeEncaminhar && avisoEncaminhar && (
            <p className="texto-cinza texto-pequeno" style={{ marginTop: 16, textAlign: 'right' }}>{avisoEncaminhar}</p>
          )}
          {/* Sem aoEncaminhar (ex.: aba Histórico) só aparece o botão Voltar */}
          {aoEncaminhar ? (
            <div className="grelha-2" style={{ marginTop: podeEncaminhar ? 22 : 8, gap: 12 }}>
              <button type="button" className="botao botao-secundario" onClick={aoFechar}>Voltar</button>
              <button type="button" className="botao botao-primario" onClick={() => aoEncaminhar(pedido)} disabled={!podeEncaminhar}>{textoEncaminhar}</button>
            </div>
          ) : (
            <button type="button" className="botao botao-secundario botao-largo" style={{ marginTop: 22 }} onClick={aoFechar}>Voltar</button>
          )}
        </>
      )}
    </Modal>
  );
}
