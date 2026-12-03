// =====================================================================
//  Ecrãs U a U4.1 - Perfil da conta do Administrador
//  Secções: Dados, Histórico da lavandaria, Informações, Terminar sessão
// =====================================================================

import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import type { ContextoAdmin } from '../../componentes/LayoutAdmin';
import {
  Bell, Calendar, Check, ChevronRight, CircleCheck, CircleHelp, FileText, History, Info, Lock, MapPin, Pencil, Plus, Shield, User,
} from 'lucide-react';
import BarraSuperior from '../../componentes/BarraSuperior';
import { Avatar, EstadoCarregamento } from '../../componentes/Basicos';
import { CampoAreaTexto, CampoPalavraPasse, CampoSelecao, CampoTexto, FotoEditavel } from '../../componentes/Formulario';
import { AvisoFlutuante, Modal } from '../../componentes/Modais';
import {
  alterarPalavraPasse, editarPerfil, enviarFotoPerfil, listarInformacoes, obterHistoricoLavandarias, obterPerfil, publicarInformacao,
} from '../../servicos/servicosAdmin';
import { validarPalavraPasse } from '../../servicos/autenticacao';
import { dadosOuApi } from '../../servicos/api';

// ---------------------------------------------------------------------
//  DADOS FICTÍCIOS desta página (só com VITE_USAR_DADOS_FICTICIOS=true).
//  Quando a API estiver pronta: apague este bloco e troque
//  dadosOuApi(dadosFicticios, () => pedido()) por pedido().
// ---------------------------------------------------------------------
const perfilFicticio = {
  nomeCompleto: 'Sukulinha',
  morada: 'Talatona, Luanda',
  perfil: 'Administrador',
  estado: 'Ativo',
  fotoUrl: '/imagens/foto-administrador.png',
  palavraPasseAlteradaHa: 'Alterada há 30 dias',
};

const historicoFicticio = [
  { id: 5, nome: 'Lava Express Kilamba', logoUrl: '' },
  { id: 1, nome: 'Lavandaria Lavimpa', logoUrl: '' },
  { id: 6, nome: 'Lavandaria Sol Nascente', logoUrl: '' },
  { id: 2, nome: 'Lavandaria Bonita', logoUrl: '/imagens/logo-lavandaria-bonita.png' },
  { id: 4, nome: 'Lavandaria Shoes Clean', logoUrl: '/imagens/logo-lavandaria-shoes-clean.png' },
  { id: 7, nome: 'Lavandaria Mar Azul', logoUrl: '' },
];

const informacoesFicticias = [
  {
    id: 'central-de-ajuda', titulo: 'Central de ajuda', descricao: 'Guias e perguntas frequentes para administradores',
    perfisAbrangidos: 'Todos os perfis', versao: '',
    perguntas: [
      { pergunta: 'Como faço um pedido de recolha?', resposta: 'Na página inicial escolha a lavandaria, selecione o serviço e as peças, indique o endereço de recolha e confirme o pedido.' },
      { pergunta: 'Quanto tempo demora a entrega?', resposta: 'O prazo depende do serviço escolhido. Em regra, as peças são entregues entre 24 e 72 horas após a recolha.' },
    ],
  },
  {
    id: 'termos-e-condicoes', titulo: 'Termos e condições', descricao: 'Última atualização: 15 Set 2026',
    perfisAbrangidos: 'Todos os perfis', versao: 'v2.0',
    texto: 'Ao utilizar a plataforma Sukula, o utilizador aceita os presentes termos e condições...',
  },
  {
    id: 'politica-de-privacidade', titulo: 'Política de privacidade', descricao: 'Como tratamos os dados de clientes, lavandarias e entregadores',
    perfisAbrangidos: 'Todos os perfis', versao: 'v1.3',
    texto: 'A Sukula recolhe apenas os dados necessários para prestar o serviço de lavandaria a pedido...',
  },
  {
    id: 'sobre-a-sukula', titulo: 'Sobre a Sukula', descricao: 'Plataforma de lavandaria a pedido, Luanda, v1.0.0',
    perfisAbrangidos: 'Todos os perfis', versao: 'v1.0.0',
    texto: 'A Sukula liga clientes, lavandarias e entregadores numa única plataforma em Luanda.',
  },
];

export default function PerfilAdmin() {
  const { recarregarPerfil } = useOutletContext<ContextoAdmin>(); // vem do LayoutAdmin
  const [seccao, setSeccao] = useState('dados'); // 'dados', 'historico' ou 'informacoes'

  const seccoes = [
    { id: 'dados', texto: 'Dados', icone: User },
    { id: 'historico', texto: 'Histórico da lavandaria', icone: History },
    { id: 'informacoes', texto: 'Informações', icone: Info },
  ];

  return (
    <>
      <BarraSuperior titulo="Perfil da conta" />

      <div className="conteudo" style={{ flex: 1 }}>
        {/* Navbar das secções */}
        <nav className="cartao navbar-seccoes">
          {seccoes.map((item) => (
            <button key={item.id} type="button" className={seccao === item.id ? 'ativo' : ''} onClick={() => setSeccao(item.id)}>
              <item.icone size={18} /> {item.texto}
            </button>
          ))}
        </nav>

        {/* Conteúdo da secção escolhida */}
        <div className="cartao" style={{ padding: 24, marginTop: 16 }}>
          {seccao === 'dados' && <SeccaoDados aoAlterar={recarregarPerfil} />}
          {seccao === 'historico' && <SeccaoHistorico />}
          {seccao === 'informacoes' && <SeccaoInformacoes />}
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------
//  Secção "Dados da conta" e janela "Editar dados" 
// ---------------------------------------------------------------------
function SeccaoDados({ aoAlterar }: { aoAlterar?: any }) {
  const [perfil, setPerfil] = useState(null);
  const [janela, setJanela] = useState(''); // '', 'dados' ou 'palavra-passe'
  const [aviso, setAviso] = useState(null); // { titulo, texto }

  useEffect(() => {
    dadosOuApi(perfilFicticio, obterPerfil).then(setPerfil);
  }, []);

  if (!perfil) return <EstadoCarregamento aCarregar />;

  async function guardarDados(dados, foto) {
    const atualizado = await dadosOuApi(() => Object.assign(perfilFicticio, dados), () => editarPerfil(dados));
    let fotoUrl = atualizado.fotoUrl;
    if (foto) {
      const resposta = await dadosOuApi(() => ({ fotoUrl: URL.createObjectURL(foto) }), () => enviarFotoPerfil(foto));
      fotoUrl = resposta.fotoUrl;
    }
    setPerfil({ ...atualizado, fotoUrl: fotoUrl });
    aoAlterar(); // atualiza a foto e o nome na barra lateral
    setJanela('');
    setAviso({ titulo: 'Dados guardados', texto: 'Os dados da sua conta foram atualizados.' });
  }

  async function guardarPalavraPasse(novaPalavraPasse) {
    await dadosOuApi(null, () => alterarPalavraPasse(novaPalavraPasse));
    setJanela('');
    setAviso({ titulo: 'Palavra-passe alterada', texto: 'A sua palavra-passe foi atualizada.' });
  }

  return (
    <>
      <div className="linha-entre">
        <h3 className="titulo-cartao" style={{ fontSize: 17 }}>Dados da conta</h3>
        <button type="button" className="botao botao-secundario" onClick={() => setJanela('dados')}>
          <Pencil size={18} /> Editar dados
        </button>
      </div>

      {/* Foto de perfil (aparece a imagem, não o nome do ficheiro) */}
      <div className="linha" style={{ marginTop: 18, gap: 16 }}>
        <Avatar nome={perfil.nomeCompleto} fotoUrl={perfil.fotoUrl} tamanho={72} />
        <div>
          <small className="texto-cinza" style={{ fontSize: 12 }}>Foto de perfil</small>
          <strong style={{ display: 'block', fontSize: 14 }}>{perfil.nomeCompleto}</strong>
        </div>
      </div>

      <div className="grelha-2" style={{ marginTop: 18, rowGap: 22 }}>
        <div className="info-item"><User size={18} className="icone" /><div><small>Nome completo</small><strong>{perfil.nomeCompleto}</strong></div></div>
        <div className="info-item"><MapPin size={18} className="icone" /><div><small>Morada</small><strong>{perfil.morada}</strong></div></div>
        <div className="info-item"><Shield size={18} className="icone" /><div><small>Perfil</small><strong>{perfil.perfil}</strong></div></div>
        <div className="info-item"><CircleCheck size={18} className="icone" /><div><small>Estado do perfil</small><strong>{perfil.estado}</strong></div></div>
      </div>

      <hr className="divisor" style={{ margin: '22px 0' }} />
      <h3 className="titulo-cartao" style={{ fontSize: 14 }}>Segurança</h3>
      <div className="linha-entre" style={{ background: 'var(--fundo)', borderRadius: 12, padding: '16px 20px', marginTop: 14 }}>
        <div className="linha" style={{ gap: 18 }}>
          <Lock size={18} />
          <div>
            <strong style={{ fontSize: 14 }}>Palavra-passe</strong>
            <p className="texto-cinza" style={{ fontSize: 12 }}>{perfil.palavraPasseAlteradaHa}</p>
          </div>
        </div>
        <button type="button" className="botao-ligacao" onClick={() => setJanela('palavra-passe')}>Alterar</button>
      </div>

      {janela === 'dados' && <JanelaEditarDados perfil={perfil} aoFechar={() => setJanela('')} aoGuardar={guardarDados} />}
      {janela === 'palavra-passe' && <JanelaAlterarPalavraPasse aoFechar={() => setJanela('')} aoGuardar={guardarPalavraPasse} />}
      {aviso && <AvisoFlutuante icone={<CircleCheck size={20} />} titulo={aviso.titulo} texto={aviso.texto} aoFechar={() => setAviso(null)} />}
    </>
  );
}

// Janela "Editar dados": nome, morada e foto de perfil
function JanelaEditarDados({ perfil, aoFechar, aoGuardar }: { perfil?: any; aoFechar?: any; aoGuardar?: any }) {
  const [nomeCompleto, setNomeCompleto] = useState(perfil.nomeCompleto);
  const [morada, setMorada] = useState(perfil.morada);
  const [foto, setFoto] = useState(null); // ficheiro da foto escolhida
  const [erro, setErro] = useState('');

  async function guardar() {
    if (!nomeCompleto.trim()) {
      setErro('O nome completo é obrigatório.');
      return;
    }
    try {
      await aoGuardar({ nomeCompleto, morada }, foto);
    } catch (falha) {
      setErro(falha.message);
    }
  }

  return (
    <Modal titulo="Editar dados" aoFechar={aoFechar} largura={960}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: 24 }}>
        <div className="grelha-2" style={{ rowGap: 18, alignContent: 'start' }}>
          <CampoTexto rotulo="Nome completo" obrigatorio icone={<User size={18} />} valor={nomeCompleto} aoMudar={setNomeCompleto} />
          <CampoTexto rotulo="Morada" icone={<MapPin size={18} />} valor={morada} aoMudar={setMorada} />
        </div>

        {/* Foto de perfil: clicar na foto para escolher uma imagem nova */}
        <div className="cartao" style={{ alignSelf: 'start' }}>
          <h3 className="titulo-cartao" style={{ textAlign: 'center' }}>Foto de perfil</h3>
          <div style={{ margin: '16px 0 10px' }}>
            <FotoEditavel nome={nomeCompleto} fotoUrl={perfil.fotoUrl} tamanho={104} aoEscolher={setFoto} />
          </div>
          <p className="texto-cinza" style={{ fontSize: 11, textAlign: 'center' }}>Clique na foto para escolher, JPG ou PNG, máx. 5 MB</p>
        </div>
      </div>
      {erro && <p className="mensagem-erro" style={{ marginTop: 12 }}>{erro}</p>}
      <div className="modal-rodape">
        <button type="button" className="botao botao-secundario" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="botao botao-primario" onClick={guardar}><Check size={18} /> Guardar</button>
      </div>
    </Modal>
  );
}

// Janela "Alterar palavra-passe": só os campos da palavra-passe
function JanelaAlterarPalavraPasse({ aoFechar, aoGuardar }: { aoFechar?: any; aoGuardar?: any }) {
  const [novaPalavraPasse, setNovaPalavraPasse] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erro, setErro] = useState('');
  const [aGuardar, setAGuardar] = useState(false);

  async function guardar() {
    setErro('');
    const problema = validarPalavraPasse(novaPalavraPasse, confirmacao);
    if (problema) {
      setErro(problema);
      return;
    }
    setAGuardar(true);
    try {
      await aoGuardar(novaPalavraPasse);
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setAGuardar(false);
    }
  }

  return (
    <Modal titulo="Alterar palavra-passe" aoFechar={aoFechar} largura={520}>
      <div className="coluna" style={{ gap: 16 }}>
        <CampoPalavraPasse rotulo="Nova palavra-passe" icone={<Lock size={18} />} valor={novaPalavraPasse} aoMudar={setNovaPalavraPasse} placeholder="Mínimo 8 caracteres" />
        <CampoPalavraPasse rotulo="Confirmar nova palavra-passe" icone={<Lock size={18} />} valor={confirmacao} aoMudar={setConfirmacao} placeholder="Repita a nova palavra-passe" />
      </div>
      <p className="texto-cinza" style={{ fontSize: 12, marginTop: 12 }}>
        Pelo menos 8 caracteres, com maiúscula, minúscula, número e símbolo.
      </p>
      {erro && <p className="mensagem-erro" style={{ marginTop: 12 }}>{erro}</p>}
      <div className="modal-rodape">
        <button type="button" className="botao botao-secundario" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="botao botao-primario" onClick={guardar} disabled={aGuardar}>
          <Check size={18} /> {aGuardar ? 'A guardar...' : 'Guardar'}
        </button>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------
//  Secção "Histórico da lavandaria" (U2)
// ---------------------------------------------------------------------
function SeccaoHistorico() {
  const [lista, setLista] = useState(null);

  useEffect(() => {
    dadosOuApi(historicoFicticio, obterHistoricoLavandarias).then(setLista);
  }, []);

  return (
    <>
      <div className="linha-entre" style={{ marginBottom: 10 }}>
        <div>
          <h3 className="titulo-cartao" style={{ fontSize: 17 }}>Histórico da lavandaria</h3>
          <p className="texto-cinza" style={{ fontSize: 12, marginTop: 4 }}>Lavandarias por onde passou</p>
        </div>
        {lista && <span className="chip-contagem">{lista.length} {lista.length === 1 ? 'lavandaria' : 'lavandarias'}</span>}
      </div>

      {!lista && <EstadoCarregamento aCarregar />}
      {lista && lista.length === 0 && <p className="texto-cinza" style={{ fontSize: 13, padding: '24px 0' }}>Ainda não há lavandarias no histórico.</p>}
      {lista && lista.length > 0 && (
        <table className="tabela-historico">
          <tbody>
            {lista.map((lavandaria, posicao) => (
              <tr key={lavandaria.id}>
                <td className="numero">{String(posicao + 1).padStart(2, '0')}</td>
                <td className="logo">
                  <Avatar nome={lavandaria.nome} fotoUrl={lavandaria.logoUrl} logo={Boolean(lavandaria.logoUrl)} tamanho={40} />
                </td>
                <td className="nome">{lavandaria.nome}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

// ---------------------------------------------------------------------
//  Secção "Informações" (U3) + janelas de edição (U3.1 a U3.5) + aviso (U3.6)
// ---------------------------------------------------------------------
function SeccaoInformacoes() {
  const [informacoes, setInformacoes] = useState(null);
  const [aEditar, setAEditar] = useState(null);
  const [aviso, setAviso] = useState('');

  function carregar() {
    dadosOuApi(informacoesFicticias, listarInformacoes).then(setInformacoes);
  }

  useEffect(carregar, []);

  async function publicar(dados) {
    await dadosOuApi(
      () => Object.assign(informacoesFicticias.find((i) => i.id === aEditar.id), dados),
      () => publicarInformacao(aEditar.id, dados)
    );
    setAviso('Os ' + aEditar.titulo + ' já estão visíveis para clientes, lavandarias e entregadores.');
    setAEditar(null);
    carregar();
  }

  if (!informacoes) return <EstadoCarregamento aCarregar />;

  const encontrar = (id) => informacoes.find((i) => i.id === id);
  const icones = { 'central-de-ajuda': CircleHelp, 'termos-e-condicoes': FileText, 'politica-de-privacidade': Lock, 'sobre-a-sukula': Info };

  return (
    <>
      <h3 className="titulo-cartao" style={{ fontSize: 17, marginBottom: 12 }}>Informações</h3>
      <div className="lista-opcoes">
        {['central-de-ajuda', 'termos-e-condicoes', 'politica-de-privacidade'].map((id) => {
          const item = encontrar(id);
          const Icone = icones[id];
          return (
            <button key={id} type="button" onClick={() => setAEditar(item)}>
              <Icone size={18} />
              <div><strong>{item.titulo}</strong><small>{item.descricao}</small></div>
              <span className="fim"><ChevronRight size={18} /></span>
            </button>
          );
        })}
        <div>
          <Bell size={18} />
          <div><strong>Notificações</strong><small>Novos registos, lavandarias pendentes e alertas</small></div>
          <span className="fim"><span className="estado ativo">Ativas</span></span>
        </div>
        <button type="button" onClick={() => setAEditar(encontrar('sobre-a-sukula'))}>
          <Info size={18} />
          <div><strong>Sobre a Sukula</strong><small>{encontrar('sobre-a-sukula').descricao}</small></div>
          <span className="fim">{encontrar('sobre-a-sukula').versao}</span>
        </button>
      </div>
      <p className="texto-cinza" style={{ fontSize: 11, marginTop: 18, color: 'var(--texto-cinza-claro)' }}>
        © 2026 Sukula, Lda., NIF 5000 123 456, Luanda, Angola
      </p>

      {aEditar && <JanelaEditarInformacao informacao={aEditar} aoFechar={() => setAEditar(null)} aoPublicar={publicar} />}
      {aviso && <AvisoFlutuante icone={<CircleCheck size={20} />} titulo="Alterações publicadas" texto={aviso} aoFechar={() => setAviso('')} />}
    </>
  );
}

// Janela para editar uma página de informação.
// A "Central de ajuda" tem perguntas e respostas; as outras têm só um texto.
function JanelaEditarInformacao({ informacao, aoFechar, aoPublicar }: { informacao?: any; aoFechar?: any; aoPublicar?: any }) {
  const temPerguntas = Boolean(informacao.perguntas);
  const [perfisAbrangidos, setPerfisAbrangidos] = useState(informacao.perfisAbrangidos);
  const [versao, setVersao] = useState(informacao.versao);
  const [texto, setTexto] = useState(informacao.texto || '');
  const [perguntas, setPerguntas] = useState(informacao.perguntas || []);

  function mudarPergunta(posicao, campo, valor) {
    const copia = [...perguntas];
    copia[posicao] = { ...copia[posicao], [campo]: valor };
    setPerguntas(copia);
  }

  function publicar() {
    if (temPerguntas) aoPublicar({ perfisAbrangidos, perguntas });
    else aoPublicar({ perfisAbrangidos, versao, texto });
  }

  return (
    <Modal titulo={'Editar ' + informacao.titulo} aoFechar={aoFechar} largura={780}>
      <div className="grelha-2">
        {temPerguntas ? (
          <CampoSelecao rotulo="Perfis abrangidos" valor={perfisAbrangidos} aoMudar={setPerfisAbrangidos} opcoes={['Todos os perfis', 'Clientes', 'Lavandarias', 'Entregadores']} />
        ) : (
          <CampoTexto rotulo="Versão" valor={versao} aoMudar={setVersao} />
        )}
        <CampoTexto rotulo={temPerguntas ? 'Última atualização' : 'Data de entrada em vigor'} icone={<Calendar size={18} />} valor="12 Nov 2026" bloqueado aoMudar={() => {}} />
      </div>

      {temPerguntas ? (
        <div className="coluna" style={{ gap: 14, marginTop: 16 }}>
          {perguntas.map((item, posicao) => (
            <div key={posicao} className="coluna" style={{ gap: 14 }}>
              <CampoTexto rotulo={'Pergunta ' + (posicao + 1)} valor={item.pergunta} aoMudar={(valor) => mudarPergunta(posicao, 'pergunta', valor)} />
              <CampoAreaTexto rotulo={'Resposta ' + (posicao + 1)} valor={item.resposta} aoMudar={(valor) => mudarPergunta(posicao, 'resposta', valor)} linhas={2} />
            </div>
          ))}
          <button type="button" className="botao botao-claro" style={{ alignSelf: 'flex-start' }} onClick={() => setPerguntas([...perguntas, { pergunta: '', resposta: '' }])}>
            <Plus size={18} /> Adicionar pergunta
          </button>
        </div>
      ) : (
        <div style={{ marginTop: 16 }}>
          <CampoAreaTexto rotulo={'Conteúdo d' + (informacao.id === 'sobre-a-sukula' ? 'e ' : 'os ') + informacao.titulo.toLowerCase()} valor={texto} aoMudar={setTexto} linhas={8} />
        </div>
      )}

      <div className="aviso-azul" style={{ marginTop: 16 }}>
        <Info size={16} style={{ flexShrink: 0 }} />
        Ao publicar, esta informação fica visível para todos os perfis: clientes, lavandarias e entregadores.
      </div>

      <div className="modal-rodape">
        <button type="button" className="botao botao-secundario" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="botao botao-primario" onClick={publicar}><Check size={18} /> Publicar alterações</button>
      </div>
    </Modal>
  );
}
