// =====================================================================
//  Página principal da Lavandaria
//  Cartões de resumo (pedidos, peças, receita) e cartões de atalho
//  para as secções principais do painel.
// =====================================================================

import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Banknote, ChevronRight, Package, Shirt, User, Users, WashingMachine } from 'lucide-react';
import type { ContextoLavandaria } from '../../componentes/LayoutLavandaria';
import BarraSuperior from '../../componentes/BarraSuperior';
import { obterHistoricoLavandaria } from '../../servicos/servicosLavandaria';
import { dadosOuApi } from '../../servicos/api';
import imagemPedidos from '../../assets/imagens-lavandaria/gestão de pedidos.jpg';
import imagemServicos from '../../assets/imagens-lavandaria/gestão de servicos.jpg';
import imagemUtilizadores from '../../assets/imagens-lavandaria/gestão de utilizadores.jpg';
import imagemPerfil from '../../assets/imagens-lavandaria/perfil da conta.jpg';

// ---------------------------------------------------------------------
//  DADOS FICTÍCIOS desta página (só com VITE_USAR_DADOS_FICTICIOS=true).
//  Mesmo formato que GET /api/lavandaria/historico devolve em "resumo".
// ---------------------------------------------------------------------
const historicoFicticio = {
  resumo: [
    { titulo: 'Pedidos totais', valor: '4.812', icone: 'pacote' },
    { titulo: 'Peças lavadas', valor: '31.240', icone: 'camisa' },
    { titulo: 'Receita total', valor: '98,4 M Kz', icone: 'dinheiro' },
  ],
};

// Os 3 cartões de resumo (o valor vem do "resumo" da API, pelo ícone)
const cartoesResumo = [
  { titulo: 'Total de pedidos', icone: 'pacote', Icone: Package },
  { titulo: 'Peças lavadas', icone: 'camisa', Icone: Shirt },
  { titulo: 'Receita', icone: 'dinheiro', Icone: Banknote },
];

export default function PaginaPrincipal() {
  const { lavandaria } = useOutletContext<ContextoLavandaria>(); // vem do LayoutLavandaria
  const [resumo, setResumo] = useState(null);

  useEffect(() => {
    dadosOuApi(historicoFicticio, obterHistoricoLavandaria)
      .then((historico) => setResumo(Array.isArray(historico?.resumo) ? historico.resumo : []))
      .catch(() => setResumo([]));
  }, []);

  function valorDe(icone) {
    if (!resumo) return '...';
    const item = resumo.find((linha) => linha.icone === icone);
    return item ? item.valor : '—';
  }

  // Atalhos para as secções principais (imagem de fundo com degradê,
  // o mesmo cartão da página principal do Administrador)
  // AJUSTE MANUAL — "posicao" move a imagem dentro do cartão (horizontal vertical):
  //   '50% 0%'   = mostra o topo da imagem
  //   '50% 50%'  = centro
  //   '50% 100%' = mostra o fundo da imagem
  const seccoes = [
    { titulo: 'Gestão de pedidos', endereco: '/lavandaria/pedidos/novos', icone: Package, imagem: imagemPedidos, posicao: '50% 50%', contador: lavandaria.pedidosNovos },
    { titulo: 'Gestão de serviços', endereco: '/lavandaria/servicos', icone: WashingMachine, imagem: imagemServicos, posicao: '50% 80%' },
    { titulo: 'Gestão de utilizadores', endereco: '/lavandaria/utilizadores', icone: Users, imagem: imagemUtilizadores, posicao: '20% 50%' },
    { titulo: 'Perfil da conta', endereco: '/lavandaria/perfil', icone: User, imagem: imagemPerfil, posicao: '70% 50%' },
  ];

  return (
    <>
      <BarraSuperior titulo="Principal" />

      <div className="conteudo principal-lavandaria">
        {/* Cartões de resumo */}
        <div className="grelha-3">
          {cartoesResumo.map((cartao) => (
            <div key={cartao.titulo} className="cartao linha" style={{ padding: 20, gap: 14 }}>
              <span className="icone-quadrado azul"><cartao.Icone size={20} /></span>
              <div>
                <small className="texto-cinza" style={{ fontSize: 12 }}>{cartao.titulo}</small>
                <strong className="texto-escuro" style={{ display: 'block', fontSize: 22, fontWeight: 700 }}>{valorDe(cartao.icone)}</strong>
              </div>
            </div>
          ))}
        </div>

        <div className="linha-entre">
          <h2 className="titulo-cartao" style={{ fontSize: 16 }}>Secções principais</h2>
          <span className="texto-cinza texto-pequeno">{seccoes.length} secções</span>
        </div>

        <div className="grelha-seccoes" style={{ marginTop: -6 }}>
          {seccoes.map((seccao) => (
            <Link
              key={seccao.titulo}
              to={seccao.endereco}
              className="cartao cartao-seccao"
              style={{
                '--imagem-seccao': 'url("' + seccao.imagem + '")',
                '--posicao-seccao': seccao.posicao,
              } as React.CSSProperties}
            >
              <div className="linha-entre">
                <span className="icone-seccao"><seccao.icone size={20} /></span>
                {seccao.contador > 0 && <span className="contador-menu">{seccao.contador}</span>}
              </div>
              <div>
                <h3 className="titulo-cartao">{seccao.titulo}</h3>
                <div className="linha abrir-seccao">
                  Abrir <ChevronRight size={14} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
