// =====================================================================
//  MOLDURA DO PAINEL DA LAVANDARIA (Portal do Parceiro)
//  Barra lateral à esquerda + a página escolhida à direita (<Outlet />).
// =====================================================================

import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutGrid, LogOut, Package, User, Users, WashingMachine } from 'lucide-react';
import { ModalConfirmacao } from './Modais';
import { destinoDaFuncao, lerSessao, terminarSessao, temSessaoIniciada } from '../servicos/autenticacao';
import { obterContaLavandaria } from '../servicos/servicosLavandaria';
import { dadosOuApi } from '../servicos/api';

// ---------------------------------------------------------------------
//  DADOS FICTÍCIOS desta página (só com VITE_USAR_DADOS_FICTICIOS=true).
//  Quando a API estiver pronta: apague este bloco e troque
//  dadosOuApi(dadosFicticios, () => pedido()) por pedido().
// ---------------------------------------------------------------------
const contaFicticia = {
  nome: 'Lavandaria Lavimpa',
  localizacao: 'Talatona, Luanda',
  fotoUrl: '/imagens/foto-lavandaria.jpg',
  pedidosNovos: 5,
  pedidosEmProcessamento: 4,
};


// O que as páginas da lavandaria recebem em useOutletContext()
export type ContextoLavandaria = { lavandaria: any; recarregarConta: () => void; pedirTerminarSessao: () => void };

export default function LayoutLavandaria() {
  const navegar = useNavigate();
  const endereco = useLocation().pathname;
  const [confirmarSaida, setConfirmarSaida] = useState(false);
  const [lavandaria, setLavandaria] = useState<any>({ nome: '', localizacao: '', fotoUrl: '' });

  // Vai buscar os dados da lavandaria (nome, foto, contadores) à API
  function carregarConta() {
    dadosOuApi(contaFicticia, obterContaLavandaria).then(setLavandaria).catch(() => {});
  }

  useEffect(() => {
    if (temSessaoIniciada()) carregarConta();
  }, []);

  const sessao = lerSessao();
  if (!temSessaoIniciada() || sessao?.funcao !== 'Manager') {
    return <Navigate to={destinoDaFuncao(sessao?.funcao) || '/lavandaria/login'} replace />;
  }

  function sair() {
    terminarSessao();
    navegar('/lavandaria/login', { state: { sessaoTerminada: true } });
  }

  return (
    <div className="layout">
      <aside className="barra-lateral">
        <img className="logo" src="/imagens/logo-sukula.png" alt="Sukula" />

        <div className="cartao-perfil-lateral sem-fundo">
          <div className="foto">
            {lavandaria.fotoUrl && <img src={lavandaria.fotoUrl} alt={lavandaria.nome} />}
            <span className="ponto-online" />
          </div>
          <div>
            <strong>{lavandaria.nome}</strong>
          </div>
        </div>

        <p className="titulo-menu">MENU</p>

        <NavLink to="/lavandaria" end className={({ isActive }) => 'item-menu' + (isActive ? ' ativo' : '')}>
          <LayoutGrid size={20} />
          Principal
        </NavLink>

        {/* Fica ativo em todas as páginas de pedidos (novos, em processamento, histórico e detalhes) */}
        <NavLink to="/lavandaria/pedidos/novos" className={'item-menu' + (endereco.startsWith('/lavandaria/pedidos') ? ' ativo' : '')}>
          <Package size={20} />
          Gestão de pedidos
          {lavandaria.pedidosNovos > 0 && <span className="contador-menu">{lavandaria.pedidosNovos}</span>}
        </NavLink>

        <NavLink to="/lavandaria/servicos" className={({ isActive }) => 'item-menu' + (isActive ? ' ativo' : '')}>
          <WashingMachine size={20} />
          Gestão de serviços
        </NavLink>

        <NavLink to="/lavandaria/utilizadores" className={({ isActive }) => 'item-menu' + (isActive ? ' ativo' : '')}>
          <Users size={20} />
          Gestão de utilizadores
        </NavLink>

        <NavLink to="/lavandaria/perfil" className={({ isActive }) => 'item-menu' + (isActive ? ' ativo' : '')}>
          <User size={20} />
          Perfil da conta
        </NavLink>

        <div className="espaco-flexivel" />
        <hr className="divisor" />
        <button type="button" className="item-menu sair-vermelho" onClick={() => setConfirmarSaida(true)}>
          <LogOut size={20} />
          Terminar sessão
        </button>
      </aside>

      <main className="area-principal">
        {/* As páginas recebem a conta da lavandaria através de useOutletContext() */}
        <Outlet context={{ lavandaria: lavandaria, recarregarConta: carregarConta, pedirTerminarSessao: () => setConfirmarSaida(true) }} />
      </main>

      {confirmarSaida && (
        <ModalConfirmacao
          icone={<LogOut size={26} />}
          iconeComFundo
          escuro
          titulo="Terminar sessão?"
          texto={'Terá de iniciar sessão novamente para gerir os pedidos da ' + lavandaria.nome + '.'}
          textoConfirmar="Sim, terminar sessão"
          aoConfirmar={sair}
          aoCancelar={() => setConfirmarSaida(false)}
        />
      )}
    </div>
  );
}
