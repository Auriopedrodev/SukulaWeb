// =====================================================================
//  Ecrã N - Página principal do Administrador
// =====================================================================

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Shirt, Store, User, Users, WashingMachine } from 'lucide-react';
import BarraSuperior from '../../componentes/BarraSuperior';
import { EstadoCarregamento } from '../../componentes/Basicos';
import { obterResumo } from '../../servicos/servicosAdmin';
import { formatarNumero } from '../../utilidades';
import { dadosOuApi } from '../../servicos/api';
import imagemUtilizadores from '../../assets/imagens/Gestão Utilizadores.jpg';
import imagemLavandarias from '../../assets/imagens/Gestão de Lavandarias.jpg';
import imagemArtigos from '../../assets/imagens/Gestão de Artigos.jpg';
import imagemPerfil from '../../assets/imagens/Perfil da conta.jpg';

// ---------------------------------------------------------------------
//  DADOS FICTÍCIOS desta página (só com VITE_USAR_DADOS_FICTICIOS=true).
//  Quando a API estiver pronta: apague este bloco e troque
//  dadosOuApi(dadosFicticios, () => pedido()) por pedido().
// ---------------------------------------------------------------------
const resumoFicticio = { totalClientes: 1248, totalLavandarias: 24, servicosAtivos: 8, totalArtigos: 36 };

export default function PaginaPrincipal() {
  const [resumo, setResumo] = useState(null);
  const [erro, setErro] = useState('');

  // Vai buscar os números à API quando a página abre
  useEffect(() => {
    dadosOuApi(resumoFicticio, obterResumo).then(setResumo).catch((falha) => setErro(falha.message));
  }, []);

  if (!resumo) {
    return (
      <>
        <BarraSuperior titulo="Página principal" />
        <div className="conteudo">
          <EstadoCarregamento aCarregar erro={erro} />
        </div>
      </>
    );
  }

  // Cartões de cima (números)
  const indicadores = [
    { titulo: 'Clientes registados', valor: resumo.totalClientes, icone: Users },
    { titulo: 'Lavandarias', valor: resumo.totalLavandarias, icone: Store },
    { titulo: 'Serviços ativos', valor: resumo.servicosAtivos, icone: WashingMachine },
    { titulo: 'Artigos', valor: resumo.totalArtigos, icone: Shirt },
  ];

  // Atalhos para as secções de gestão (imagem de fundo com degradê)
  // AJUSTE MANUAL — "posicao" move a imagem dentro do cartão (horizontal vertical):
  //   '50% 0%'   = mostra o topo da imagem
  //   '50% 50%'  = centro
  //   '50% 100%' = mostra o fundo da imagem
  const seccoes = [
    { titulo: 'Gestão de utilizadores', endereco: '/admin/clientes', icone: Users, imagem: imagemUtilizadores, posicao: '50% 85%' },
    { titulo: 'Gestão de lavandarias', endereco: '/admin/lavandarias', icone: Store, imagem: imagemLavandarias, posicao: '50% 50%' },
    { titulo: 'Gestão de artigos', endereco: '/admin/artigos', icone: Shirt, imagem: imagemArtigos, posicao: '100% 12  0%' },
    { titulo: 'Perfil da conta', endereco: '/admin/perfil', icone: User, imagem: imagemPerfil, posicao: '50% 80%' },
  ];

  return (
    <>
      <BarraSuperior titulo="Página principal" />

      <div className="conteudo">
        <div className="grelha-4">
          {indicadores.map((item) => (
            <div key={item.titulo} className="cartao cartao-indicador">
              <span className="icone-quadrado">
                <item.icone size={22} />
              </span>
              <div>
                <p className="rotulo">{item.titulo}</p>
                <p className="valor">{formatarNumero(item.valor)}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="linha-entre">
          <h2 className="titulo-cartao" style={{ fontSize: 16 }}>Secções de gestão</h2>
          <span className="texto-cinza texto-pequeno">4 secções</span>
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
              <span className="icone-seccao"><seccao.icone size={20} /></span>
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
