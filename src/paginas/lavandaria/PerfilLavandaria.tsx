// =====================================================================
//  Ecrãs M a M5 - Perfil da conta da Lavandaria
//  Secções (navbar): Dados (ver/editar), Descontos
// =====================================================================

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Banknote, Building2, Calendar, Camera, Check, ChevronDown, Clock, Info, MapPin, Pencil, Percent, Plus, Tag, User, Users, WashingMachine, X,
} from 'lucide-react';
import BarraSuperior from '../../componentes/BarraSuperior';
import { EstadoCarregamento, Etiqueta, Interruptor } from '../../componentes/Basicos';
import { CampoSelecao, CampoTexto, validarImagem } from '../../componentes/Formulario';
import { AvisoFlutuante, Modal } from '../../componentes/Modais';
import {
  alterarEstadoDesconto, criarDesconto, editarContaLavandaria, enviarLogoContaLavandaria, listarDescontos, obterContaLavandaria,
} from '../../servicos/servicosLavandaria';
import { listarServicosDaLavandaria } from '../../servicos/servicosAdmin';
import { lerSessao } from '../../servicos/autenticacao';
import { USAR_DADOS_FICTICIOS } from '../../configuracao';
import { formatarKz } from '../../utilidades';
import { dadosOuApi } from '../../servicos/api';

// ---------------------------------------------------------------------
//  DADOS FICTÍCIOS desta página (só com VITE_USAR_DADOS_FICTICIOS=true).
//  Quando a API estiver pronta: apague este bloco e troque
//  dadosOuApi(dadosFicticios, () => pedido()) por pedido().
// ---------------------------------------------------------------------
const contaFicticia = {
  nome: 'Lavandaria Lavimpa',
  localizacao: 'Talatona, Luanda',
  moradaCompleta: 'Rua do Talatona, Edifício Belas Business, Loja 4',
  fotoUrl: '/imagens/foto-lavandaria.jpg',
  logoUrl: '',
  capaUrl: '/imagens/capa-perfil.jpg',
  verificada: true,
  parceiroDesde: 'Mar 2025',
  horario: 'Seg – Sáb – 07:30 às 19:30',
  descricao: 'Lavandaria em Talatona com lavagem e engomagem de roupa, limpeza a seco e limpeza de calçado. Recolha e entrega ao domicílio.',
  totalEstafetas: 6,
  totalPedidos: '4.812',
  avaliacao: '4,8',
  telefoneApoio: '+244 923 000 111',
};

// Cupões de desconto. tipo: 'percentagem' ou 'valor'
const descontosFicticios = [
  { id: 1, codigo: 'SUKULA10', tipo: 'percentagem', valor: 10, descricao: 'Desconto em todos os serviços', validade: 'Válido até 30 Nov 2026', utilizacoes: 62, limite: 100, ativo: true, expirado: false },
  { id: 2, codigo: 'PRIMEIRA20', tipo: 'percentagem', valor: 20, descricao: 'Primeira lavagem de novos clientes', validade: 'Válido até 31 Dez 2026', utilizacoes: 24, limite: 100, ativo: true, expirado: false },
  { id: 3, codigo: 'FIDELIDADE', tipo: 'valor', valor: 2000, descricao: 'Clientes com mais de 5 pedidos', validade: 'Sem data de fim', utilizacoes: 40, limite: null, ativo: true, expirado: false },
  { id: 4, codigo: 'EDREDOM15', tipo: 'percentagem', valor: 15, descricao: 'Lavagem de edredons e tapetes', validade: 'Expirou a 31 Out 2026', utilizacoes: 50, limite: 50, ativo: false, expirado: true },
];

const resumoDescontosFicticio = { cupoesAtivos: 3, descontoConcedido: '172.000 Kz' };

// Simula a criação de um cupão na API
function criarDescontoFicticio(desconto) {
  const novo = {
    ...desconto,
    id: Date.now(),
    descricao: 'Aplicável a ' + desconto.servicos.length + ' serviço(s)',
    validade: 'Válido até ' + desconto.validoAte,
    utilizacoes: 0,
    ativo: true,
    expirado: false,
  };
  descontosFicticios.unshift(novo);
  resumoDescontosFicticio.cupoesAtivos += 1;
  return novo;
}

// Serviços que podem ter desconto (formulário "Criar desconto")
const servicosParaDescontos = ['Lavagem e engomagem', 'Limpeza a seco', 'Calçados', 'Tapetes e casa'];

export default function PerfilLavandaria() {
  const [conta, setConta] = useState(null);
  const [seccao, setSeccao] = useState('dados'); // 'dados' ou 'descontos'

  useEffect(() => {
    dadosOuApi(contaFicticia, obterContaLavandaria).then(setConta);
  }, []);

  const seccoes = [
    { id: 'dados', texto: 'Dados', icone: User },
    { id: 'descontos', texto: 'Descontos', icone: Tag },
  ];

  return (
    <>
      <BarraSuperior painel="lavandaria" titulo="Perfil da conta" subtitulo="Gerir os dados e definições da lavandaria" />

      <div className="conteudo perfil-lavandaria" style={{ flex: 1 }}>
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
          {seccao === 'dados' && (conta ? <SeccaoDados conta={conta} aoGuardar={setConta} /> : <EstadoCarregamento aCarregar />)}
          {seccao === 'descontos' && <SeccaoDescontos />}
        </div>
      </div>
    </>
  );
}

// Cabeçalho de cada secção (título + subtítulo + botão à direita)
function CabecalhoSeccao({ titulo, subtitulo, children }: { titulo?: any; subtitulo?: any; children?: any }) {
  return (
    <div className="linha-entre" style={{ marginBottom: 20 }}>
      <div>
        <h3 className="titulo-cartao" style={{ fontSize: 17 }}>{titulo}</h3>
        <p className="texto-cinza" style={{ fontSize: 12, marginTop: 3 }}>{subtitulo}</p>
      </div>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------
//  Dados (M) e Editar dados (M1)
// ---------------------------------------------------------------------
function SeccaoDados({ conta, aoGuardar }: { conta?: any; aoGuardar?: any }) {
  const [aEditar, setAEditar] = useState(false);
  const [aviso, setAviso] = useState(false);

  function guardado(atualizada) {
    aoGuardar(atualizada);
    setAEditar(false);
    setAviso(true);
  }

  const campos = [
    { rotulo: 'Nome da lavandaria', valor: conta.nome, icone: Building2 },
    { rotulo: 'Localização', valor: conta.moradaCompleta, icone: MapPin },
    { rotulo: 'Horário de funcionamento', valor: conta.horario, icone: Clock },
  ];

  return (
    <>
      <CabecalhoSeccao titulo="Dados da lavandaria" subtitulo="Informações visíveis para clientes e estafetas">
        <button type="button" className="botao botao-secundario" onClick={() => setAEditar(true)}><Pencil size={18} /> Editar dados</button>
      </CabecalhoSeccao>

      <div className="linha imagens-lavandaria" style={{ marginBottom: 24 }}>
        <div className="campo">
          <label>Logo</label>
          <LogoLavandaria url={conta.logoUrl} nome={conta.nome} />
        </div>
      </div>

      <div className="grelha-2" style={{ rowGap: 24 }}>
        {campos.map((campo) => (
          <div key={campo.rotulo} className="linha" style={{ alignItems: 'flex-start' }}>
            <span className="icone-quadrado azul pequeno"><campo.icone size={18} /></span>
            <div><small className="texto-cinza" style={{ fontSize: 11 }}>{campo.rotulo}</small><strong className="texto-escuro" style={{ display: 'block', fontSize: 13, lineHeight: 1.45 }}>{campo.valor}</strong></div>
          </div>
        ))}
      </div>
      <div className="linha" style={{ alignItems: 'flex-start', marginTop: 24 }}>
        <span className="icone-quadrado azul pequeno"><Info size={18} /></span>
        <div><small className="texto-cinza" style={{ fontSize: 11 }}>Descrição</small><strong className="texto-escuro" style={{ display: 'block', fontSize: 13, lineHeight: 1.45 }}>{conta.descricao}</strong></div>
      </div>

      <div style={{ marginTop: 24 }}>
        <TabelaServicosOferecidos />
      </div>

      {aEditar && <JanelaEditarDados conta={conta} aoFechar={() => setAEditar(false)} aoGuardar={guardado} />}
      {aviso && <AvisoFlutuante icone={<Check size={20} />} titulo="Alterações guardadas" texto="Os dados da lavandaria foram atualizados." aoFechar={() => setAviso(false)} />}
    </>
  );
}

// Modal "Editar dados" (M1). Abre sempre com os dados atuais da conta;
// fechar ou cancelar descarta as alterações.
function JanelaEditarDados({ conta, aoFechar, aoGuardar }: { conta?: any; aoFechar?: any; aoGuardar?: any }) {
  const [nome, setNome] = useState(conta.nome);
  const [moradaCompleta, setMoradaCompleta] = useState(conta.moradaCompleta);
  const [horario, setHorario] = useState(conta.horario);
  const [descricao, setDescricao] = useState(conta.descricao);
  const [logo, setLogo] = useState(null); // logo novo escolhido no formulário
  const [erro, setErro] = useState('');
  const [aGuardar, setAGuardar] = useState(false);

  function fechar() {
    if (!aGuardar) aoFechar();
  }

  async function guardar() {
    if (!String(nome || '').trim()) {
      setErro('O nome da lavandaria é obrigatório.');
      return;
    }
    setErro('');
    setAGuardar(true);
    try {
      const novosDados = { nome, moradaCompleta, horario, descricao };
      const atualizada = await dadosOuApi(() => Object.assign(contaFicticia, novosDados), () => editarContaLavandaria(novosDados));
      let logoUrl = atualizada?.logoUrl ?? conta.logoUrl;

      // O logo vai num pedido à parte (multipart, campo "ficheiro")
      if (logo) {
        const resposta = await dadosOuApi(() => ({ logoUrl: URL.createObjectURL(logo) }), () => enviarLogoContaLavandaria(logo));
        logoUrl = resposta?.logoUrl || logoUrl;
        if (USAR_DADOS_FICTICIOS) contaFicticia.logoUrl = logoUrl;
      }

      aoGuardar({ ...conta, ...novosDados, ...atualizada, logoUrl });
    } catch (falha) {
      setErro(falha.message);
      setAGuardar(false);
    }
  }

  return (
    <Modal titulo="Editar dados da lavandaria" subtitulo="Edite as informações e guarde as alterações" aoFechar={fechar} largura={720} escuro fecharRedondo>
      <div className="linha imagens-lavandaria" style={{ marginBottom: 18 }}>
        <EscolherImagem rotulo="Logo" aoEscolher={setLogo}>
          {(previsualizacao) => <LogoLavandaria url={previsualizacao || conta.logoUrl} nome={nome} />}
        </EscolherImagem>
      </div>

      <div className="grelha-2" style={{ rowGap: 18 }}>
        <CampoTexto rotulo="Nome da lavandaria" icone={<Building2 size={18} />} valor={nome} aoMudar={setNome} />
        <CampoTexto rotulo="Localização" icone={<MapPin size={18} />} valor={moradaCompleta} aoMudar={setMoradaCompleta} />
        <CampoHorario valor={horario} aoMudar={setHorario} />
      </div>
      <div className="campo" style={{ marginTop: 18 }}>
        <label>Descrição</label>
        <textarea className="area-texto" rows={3} value={descricao} onChange={(evento) => setDescricao(evento.target.value)} />
      </div>

      <div style={{ marginTop: 18 }}>
        <TabelaServicosOferecidos />
        <p className="texto-cinza" style={{ fontSize: 11, marginTop: 8 }}>
          Os serviços são geridos em <Link to="/lavandaria/servicos">Gestão de serviços</Link>.
        </p>
      </div>

      {erro && <p className="mensagem-erro" style={{ marginTop: 12 }}>{erro}</p>}
      <div className="modal-rodape">
        <button type="button" className="botao botao-secundario" onClick={fechar} disabled={aGuardar}>Cancelar</button>
        <button type="button" className="botao botao-primario" onClick={guardar} disabled={aGuardar}>{aGuardar ? 'A guardar...' : 'Guardar alterações'}</button>
      </div>
    </Modal>
  );
}

// Zona clicável para escolher uma imagem (JPG/PNG, máx. 5 MB).
// children recebe o endereço da pré-visualização ('' enquanto não houver).
function EscolherImagem({ rotulo, aoEscolher, children }: { rotulo?: any; aoEscolher?: any; children?: any }) {
  const [previsualizacao, setPrevisualizacao] = useState('');
  const [erro, setErro] = useState('');

  function escolher(evento) {
    const ficheiro = evento.target.files[0];
    if (!ficheiro) return;
    const mensagem = validarImagem(ficheiro);
    setErro(mensagem);
    if (mensagem) return;
    setPrevisualizacao(URL.createObjectURL(ficheiro));
    aoEscolher(ficheiro);
  }

  return (
    <div className="campo">
      <label>{rotulo}</label>
      <label className="imagem-lavandaria-editavel" title={'Escolher ' + rotulo.toLowerCase()}>
        {children(previsualizacao)}
        <span className="imagem-lavandaria-botao"><Camera size={15} /></span>
        <input type="file" accept="image/png, image/jpeg" className="ficheiro-escondido" onChange={escolher} />
      </label>
      <small className="texto-cinza" style={{ fontSize: 11, marginTop: 6 }}>JPG ou PNG, máx. 5 MB</small>
      {erro && <p className="mensagem-erro">{erro}</p>}
    </div>
  );
}

// Logo da lavandaria (quadrado). Sem logo mostra as iniciais.
function LogoLavandaria({ url, nome }: { url?: any; nome?: any }) {
  if (url) {
    return (
      <span className="logo-lavandaria">
        <img src={url} alt={'Logo da ' + (nome || 'lavandaria')} />
      </span>
    );
  }
  const iniciais = String(nome || '?').split(' ').filter(Boolean).slice(0, 2).map((parte) => parte[0].toUpperCase()).join('');
  return <span className="logo-lavandaria vazio">{iniciais}</span>;
}

// ---------------------------------------------------------------------
//  Campo "Horário de funcionamento"
//  Abre um painel com o calendário dos dias da semana e duas listas
//  (abre / fecha). O valor continua a ser um texto, como a API espera:
//  ex. "Seg – Sáb – 07:30 às 19:30"
// ---------------------------------------------------------------------
const DIAS_SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

// 00:00, 00:30, ... 23:30
const HORAS = Array.from({ length: 48 }, (_, i) => String(Math.floor(i / 2)).padStart(2, '0') + ':' + (i % 2 ? '30' : '00'));

// Lê um texto como "Seg – Sáb – 07:30 às 19:30" ou "Seg, Qua, Sex – 08:00 às 18:00"
function lerHorario(texto) {
  const valor = String(texto || '');
  const horas = valor.match(/\d{1,2}:\d{2}/g) || [];
  const normalizar = (hora) => (hora ? hora.padStart(5, '0') : '');
  // Texto antes da primeira hora, sem o separador final ("Seg – Sáb – " fica "Seg – Sáb")
  const parteDias = (valor.split(/\d/)[0] || '').replace(/[\s,·–-]+$/, '');
  const encontrados = /todos/i.test(parteDias) ? [...DIAS_SEMANA] : DIAS_SEMANA.filter((dia) => parteDias.includes(dia));
  let dias = encontrados;

  // Intervalo "Seg – Sáb": inclui os dias do meio
  if (encontrados.length === 2 && /[–-]/.test(parteDias)) {
    const inicio = DIAS_SEMANA.indexOf(encontrados[0]);
    const fim = DIAS_SEMANA.indexOf(encontrados[1]);
    dias = DIAS_SEMANA.slice(Math.min(inicio, fim), Math.max(inicio, fim) + 1);
  }

  return {
    dias: dias.length ? dias : ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'],
    abre: HORAS.includes(normalizar(horas[0])) ? normalizar(horas[0]) : '08:00',
    fecha: HORAS.includes(normalizar(horas[1])) ? normalizar(horas[1]) : '18:00',
  };
}

// Monta o texto: dias seguidos ficam "Seg – Sáb", senão "Seg, Qua, Sex"
function escreverHorario(dias, abre, fecha) {
  const ordenados = DIAS_SEMANA.filter((dia) => dias.includes(dia));
  const indices = ordenados.map((dia) => DIAS_SEMANA.indexOf(dia));
  const seguidos = indices.every((indice, i) => i === 0 || indice === indices[i - 1] + 1);
  let textoDias = ordenados.join(', ');
  if (ordenados.length === 7) textoDias = 'Todos os dias';
  else if (ordenados.length > 2 && seguidos) textoDias = ordenados[0] + ' – ' + ordenados[ordenados.length - 1];
  return textoDias + ' – ' + abre + ' às ' + fecha;
}

function CampoHorario({ valor, aoMudar }: { valor?: any; aoMudar?: any }) {
  const [aberto, setAberto] = useState(false);
  const [dias, setDias] = useState([]);
  const [abre, setAbre] = useState('08:00');
  const [fecha, setFecha] = useState('18:00');
  const [erro, setErro] = useState('');
  const caixa = useRef(null);

  // Fecha o painel ao clicar fora
  useEffect(() => {
    function fechar(evento) {
      if (caixa.current && !caixa.current.contains(evento.target)) setAberto(false);
    }
    document.addEventListener('mousedown', fechar);
    return () => document.removeEventListener('mousedown', fechar);
  }, []);

  function abrir() {
    if (aberto) {
      setAberto(false);
      return;
    }
    const lido = lerHorario(valor);
    setDias(lido.dias);
    setAbre(lido.abre);
    setFecha(lido.fecha);
    setErro('');
    setAberto(true);
  }

  function alternarDia(dia) {
    setDias(dias.includes(dia) ? dias.filter((d) => d !== dia) : [...dias, dia]);
  }

  function aplicar() {
    if (dias.length === 0) {
      setErro('Escolha pelo menos um dia.');
      return;
    }
    if (fecha <= abre) {
      setErro('A hora de fecho tem de ser depois da hora de abertura.');
      return;
    }
    aoMudar(escreverHorario(dias, abre, fecha));
    setAberto(false);
  }

  return (
    <div className="campo campo-selecao" ref={caixa}>
      <label>Horário de funcionamento</label>
      <button type="button" className={'caixa-campo' + (aberto ? ' aberto' : '')} aria-expanded={aberto} onClick={abrir}>
        <Clock size={18} />
        <span className="valor-selecao">{valor || 'Escolher horário'}</span>
        <ChevronDown size={18} />
      </button>

      {aberto && (
        <div className="painel-horario">
          <div className="linha" style={{ gap: 6, marginBottom: 8 }}>
            <Calendar size={16} />
            <strong className="texto-escuro" style={{ fontSize: 12 }}>Dias de funcionamento</strong>
          </div>
          <div className="calendario-semana">
            {DIAS_SEMANA.map((dia) => (
              <button key={dia} type="button" className={'escolha' + (dias.includes(dia) ? ' ativo' : '')} onClick={() => alternarDia(dia)}>
                {dia}
              </button>
            ))}
          </div>
          <div className="linha" style={{ gap: 6, margin: '8px 0 14px' }}>
            <button type="button" className="botao-ligacao" onClick={() => setDias(DIAS_SEMANA.slice(0, 5))}>Seg – Sex</button>
            <button type="button" className="botao-ligacao" onClick={() => setDias(DIAS_SEMANA.slice(0, 6))}>Seg – Sáb</button>
            <button type="button" className="botao-ligacao" onClick={() => setDias([...DIAS_SEMANA])}>Todos</button>
          </div>

          <div className="grelha-2" style={{ gap: 12 }}>
            <CampoSelecao rotulo="Abre às" icone={<Clock size={18} />} valor={abre} aoMudar={setAbre} opcoes={HORAS} />
            <CampoSelecao rotulo="Fecha às" icone={<Clock size={18} />} valor={fecha} aoMudar={setFecha} opcoes={HORAS} />
          </div>

          {erro && <p className="mensagem-erro" style={{ marginTop: 10 }}>{erro}</p>}
          <div className="linha" style={{ justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
            <button type="button" className="botao botao-secundario" onClick={() => setAberto(false)}>Cancelar</button>
            <button type="button" className="botao botao-primario" onClick={aplicar}>Aplicar</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Mini tabela com os serviços da lavandaria da sessão
// (os mesmos da página "Gestão de serviços").
function TabelaServicosOferecidos() {
  const lavandariaId = lerSessao()?.lavandariaId || '';
  const [servicos, setServicos] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!lavandariaId) {
      setErro('Esta conta não tem lavandaria associada.');
      return;
    }
    listarServicosDaLavandaria(lavandariaId)
      .then((lista) => setServicos(Array.isArray(lista) ? lista : []))
      .catch((falha) => setErro(falha.message));
  }, [lavandariaId]);

  return (
    <>
      <div className="linha" style={{ gap: 8, marginBottom: 10 }}>
        <span className="icone-quadrado azul pequeno"><WashingMachine size={18} /></span>
        <small className="texto-cinza" style={{ fontSize: 11 }}>Serviços oferecidos{servicos ? ' (' + servicos.length + ')' : ''}</small>
      </div>
      {erro && <p className="mensagem-erro">{erro}</p>}
      {!erro && !servicos && <EstadoCarregamento aCarregar />}
      {servicos && servicos.length === 0 && <p className="texto-cinza texto-pequeno">Esta lavandaria ainda não tem serviços.</p>}
      {servicos && servicos.length > 0 && (
        <div className="cartao cartao-sem-espaco mini-tabela" style={{ boxShadow: 'none' }}>
          <table className="tabela">
            <thead>
              <tr><th>Serviço</th><th>Preço base</th></tr>
            </thead>
            <tbody>
              {servicos.map((servico) => (
                <tr key={servico.idServico}>
                  <td className="forte">{servico.nome}</td>
                  <td className="texto-escuro">{formatarKz(servico.precoBase)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

// ---------------------------------------------------------------------
//  Descontos (M3) e Criar desconto (M3.1)
// ---------------------------------------------------------------------
function SeccaoDescontos() {
  const [dados, setDados] = useState(null);
  const [criar, setCriar] = useState(false);

  function carregar() {
    dadosOuApi({ resumo: resumoDescontosFicticio, itens: descontosFicticios }, listarDescontos).then(setDados);
  }

  useEffect(carregar, []);

  async function mudarEstado(desconto, ativo) {
    await dadosOuApi(
      () => { descontosFicticios.find((d) => d.id === desconto.id).ativo = ativo; return null; },
      () => alterarEstadoDesconto(desconto.id, ativo)
    );
    carregar();
  }

  async function guardarDesconto(desconto) {
    await dadosOuApi(() => criarDescontoFicticio(desconto), () => criarDesconto(desconto));
    setCriar(false);
    carregar();
  }

  if (!dados) return <EstadoCarregamento aCarregar />;

  return (
    <>
      <CabecalhoSeccao titulo="Descontos" subtitulo="Crie e gira cupões de desconto para os seus clientes">
        <button type="button" className="botao botao-primario" onClick={() => setCriar(true)}><Plus size={18} /> Criar desconto</button>
      </CabecalhoSeccao>

      <div className="grelha-2" style={{ gap: 10 }}>
        <div className="cartao-azul-claro"><small>Cupões ativos</small><strong>{dados.resumo.cupoesAtivos}</strong></div>
        <div className="cartao-azul-claro"><small>Desconto concedido</small><strong>{dados.resumo.descontoConcedido}</strong></div>
      </div>

      <div className="grelha-2" style={{ marginTop: 16, gap: 12 }}>
        {dados.itens.map((desconto) => (
          <div key={desconto.id} className={'cupao' + (desconto.expirado ? ' expirado' : '')}>
            <div className="lado-valor">
              <strong>{desconto.tipo === 'percentagem' ? desconto.valor + '%' : formatarKz(desconto.valor)}</strong>
              <small>DESCONTO</small>
            </div>
            <div className="lado-info">
              <div className="linha-entre">
                <strong style={{ fontSize: 14, color: desconto.expirado ? 'var(--texto-cinza)' : 'var(--azul)' }}>{desconto.codigo}</strong>
                <Etiqueta texto={desconto.expirado ? 'Expirado' : desconto.ativo ? 'Ativo' : 'Pausado'} cor={desconto.expirado ? 'cinza' : desconto.ativo ? 'verde' : 'laranja'} />
              </div>
              <p className="texto-escuro" style={{ fontSize: 11, marginTop: 4 }}>{desconto.descricao}</p>
              <p className="texto-cinza" style={{ fontSize: 10, marginTop: 2 }}>{desconto.validade}</p>
              <div style={{ margin: '10px 0 4px' }}>
                <div className="barra-progresso" style={{ height: 5 }}>
                  <div style={{ width: (desconto.limite ? (desconto.utilizacoes / desconto.limite) * 100 : 40) + '%', background: desconto.expirado ? '#c9d3dd' : 'var(--azul)' }} />
                </div>
              </div>
              <div className="linha-entre">
                <small className="texto-cinza" style={{ fontSize: 10 }}>
                  {desconto.limite ? desconto.utilizacoes + ' / ' + desconto.limite + ' utilizações' : 'Sem limite, ' + desconto.utilizacoes + ' usos'}
                </small>
                <Interruptor ligado={desconto.ativo} verde aoMudar={(valor) => !desconto.expirado && mudarEstado(desconto, valor)} />
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="texto-cinza" style={{ fontSize: 11, marginTop: 14 }}>
        Os descontos são suportados pela lavandaria e aplicados automaticamente no checkout do cliente.
      </p>

      {criar && <JanelaCriarDesconto aoFechar={() => setCriar(false)} aoGuardar={guardarDesconto} />}
    </>
  );
}

function JanelaCriarDesconto({ aoFechar, aoGuardar }: { aoFechar?: any; aoGuardar?: any }) {
  const [codigo, setCodigo] = useState('');
  const [tipo, setTipo] = useState('percentagem');
  const [valor, setValor] = useState('');
  const [limite, setLimite] = useState('');
  const [validoDe, setValidoDe] = useState('01 Dez 2026');
  const [validoAte, setValidoAte] = useState('31 Dez 2026');
  const [servicos, setServicos] = useState([]);
  const [erro, setErro] = useState('');

  function alternarServico(nome) {
    if (servicos.includes(nome)) setServicos(servicos.filter((s) => s !== nome));
    else setServicos([...servicos, nome]);
  }

  async function guardar() {
    if (!codigo.trim() || !valor || servicos.length === 0) {
      setErro('Preencha o código, o valor e escolha pelo menos um serviço.');
      return;
    }
    try {
      await aoGuardar({ codigo: codigo.toUpperCase(), tipo, valor: Number(valor), limite: limite ? Number(limite) : null, validoDe, validoAte, servicos });
    } catch (falha) {
      setErro(falha.message);
    }
  }

  const textoValor = tipo === 'percentagem' ? valor + '%' : formatarKz(valor);

  return (
    <div className="fundo-modal escuro" onClick={aoFechar}>
      <div className="modal" style={{ maxWidth: 560 }} onClick={(evento) => evento.stopPropagation()}>
        <div className="modal-cabecalho">
          <div>
            <h2>Criar desconto</h2>
            <p className="texto-cinza texto-pequeno" style={{ marginTop: 4 }}>Defina as regras do novo cupão</p>
          </div>
          <button type="button" className="botao-fechar redondo" onClick={aoFechar}><X size={16} /></button>
        </div>

        <div className="coluna" style={{ gap: 14 }}>
          <CampoTexto rotulo="Código do cupão" icone={<Tag size={18} />} valor={codigo} aoMudar={setCodigo} placeholder="Ex: NATAL25" />

          <div className="campo">
            <label>Tipo de desconto</label>
            <div className="seletor" style={{ alignSelf: 'flex-start' }}>
              <button type="button" className={tipo === 'percentagem' ? 'ativo' : ''} onClick={() => setTipo('percentagem')}>Percentagem (%)</button>
              <button type="button" className={tipo === 'valor' ? 'ativo' : ''} onClick={() => setTipo('valor')}>Valor fixo (Kz)</button>
            </div>
          </div>

          <div className="grelha-2" style={{ gap: 12 }}>
            <CampoTexto rotulo="Valor" tipo="number" icone={tipo === 'percentagem' ? <Percent size={18} /> : <Banknote size={18} />} valor={valor} aoMudar={setValor} />
            <CampoTexto rotulo="Limite de utilizações" tipo="number" icone={<Users size={18} />} valor={limite} aoMudar={setLimite} placeholder="Sem limite" />
            <CampoTexto rotulo="Válido de" icone={<Calendar size={18} />} valor={validoDe} aoMudar={setValidoDe} />
            <CampoTexto rotulo="Válido até" icone={<Calendar size={18} />} valor={validoAte} aoMudar={setValidoAte} />
          </div>

          <div className="campo">
            <label>Serviços aplicáveis</label>
            <div className="escolhas">
              <button type="button" className={'pilula' + (servicos.length === servicosParaDescontos.length ? ' ativo' : '')} onClick={() => setServicos(servicos.length === servicosParaDescontos.length ? [] : [...servicosParaDescontos])}>
                Todos
              </button>
              {servicosParaDescontos.map((nome) => (
                <button key={nome} type="button" className={'escolha' + (servicos.includes(nome) ? ' ativo-claro' : '')} style={{ height: 34, borderRadius: 17 }} onClick={() => alternarServico(nome)}>
                  {servicos.includes(nome) && <Check size={14} />} {nome}
                </button>
              ))}
            </div>
          </div>

          {valor && servicos.length > 0 && (
            <div className="aviso-verde">
              <Info size={18} /> Clientes poupam {textoValor} em {servicos.length} serviço(s) até {validoAte}.
            </div>
          )}
          {erro && <p className="mensagem-erro">{erro}</p>}
        </div>

        <div className="grelha-2" style={{ marginTop: 20, gap: 12 }}>
          <button type="button" className="botao botao-secundario" onClick={aoFechar}>Cancelar</button>
          <button type="button" className="botao botao-primario" onClick={guardar}><Plus size={18} /> Criar desconto</button>
        </div>
      </div>
    </div>
  );
}
