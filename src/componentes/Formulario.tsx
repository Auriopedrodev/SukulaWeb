// =====================================================================
//  CAMPOS DE FORMULÁRIO
// =====================================================================

import { useEffect, useRef, useState } from 'react';
import { Camera, Check, ChevronDown, Eye, EyeOff, Upload } from 'lucide-react';
import { Avatar } from './Basicos';

// Tamanho máximo das imagens (5 MB)
const TAMANHO_MAXIMO_IMAGEM = 5 * 1024 * 1024;

// Verifica se o ficheiro escolhido é uma imagem JPG/PNG com até 5 MB.
// Devolve um texto de erro, ou '' se estiver tudo bem.
export function validarImagem(ficheiro) {
  if (!['image/jpeg', 'image/png'].includes(ficheiro.type)) return 'A imagem tem de ser JPG ou PNG.';
  if (ficheiro.size > TAMANHO_MAXIMO_IMAGEM) return 'A imagem não pode ter mais de 5 MB.';
  return '';
}

// Campo para escolher uma foto (mostra o nome do ficheiro).
// nomeAtual: nome da foto que já existe (ex: "nelson.jpg")
// aoEscolher: recebe o ficheiro escolhido (objeto File)
export function CampoFoto({ rotulo = 'Foto de perfil', nomeAtual, aoEscolher }: { rotulo?: any; nomeAtual?: any; aoEscolher?: any }) {
  const [nomeEscolhido, setNomeEscolhido] = useState('');
  const [erro, setErro] = useState('');

  function escolher(evento) {
    const ficheiro = evento.target.files[0];
    if (!ficheiro) return;
    const mensagem = validarImagem(ficheiro);
    setErro(mensagem);
    if (mensagem) return;
    setNomeEscolhido(ficheiro.name);
    aoEscolher(ficheiro);
  }

  return (
    <div className="campo">
      <label>{rotulo}</label>
      <label className="caixa-campo" style={{ cursor: 'pointer' }} title="Escolher imagem">
        <Upload size={18} />
        <span style={{ flex: 1, fontWeight: 500, color: nomeEscolhido || nomeAtual ? 'var(--azul)' : 'var(--texto-cinza-claro)' }}>
          {nomeEscolhido || nomeAtual || 'Escolher imagem (JPG ou PNG, máx. 5 MB)'}
        </span>
        <span className="sufixo" style={{ color: 'var(--azul-medio)' }}>Alterar</span>
        <input type="file" accept="image/png, image/jpeg" className="ficheiro-escondido" onChange={escolher} />
      </label>
      {erro && <p className="mensagem-erro">{erro}</p>}
    </div>
  );
}

// Foto redonda que se pode clicar para escolher uma imagem nova.
// Mostra logo a pré-visualização da imagem escolhida.
export function FotoEditavel({ nome, fotoUrl, tamanho = 112, aoEscolher }: { nome?: any; fotoUrl?: any; tamanho?: any; aoEscolher?: any }) {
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
    <div style={{ textAlign: 'center' }}>
      <label style={{ position: 'relative', display: 'inline-block', cursor: 'pointer' }} title="Escolher foto">
        <Avatar nome={nome || '?'} fotoUrl={previsualizacao || fotoUrl} tamanho={tamanho} />
        <span className="botao-camara">
          <Camera size={15} />
        </span>
        <input type="file" accept="image/png, image/jpeg" className="ficheiro-escondido" onChange={escolher} />
      </label>
      {erro && <p className="mensagem-erro" style={{ justifyContent: 'center' }}>{erro}</p>}
    </div>
  );
}

// Campo de texto com ícone à esquerda.
// Exemplo: <CampoTexto rotulo="Nome" icone={<User size={18}/>} valor={nome} aoMudar={setNome} />
export function CampoTexto({ rotulo, icone, valor, aoMudar, tipo = 'text', placeholder, bloqueado = false, erro = false, sufixo, obrigatorio = false }: { rotulo?: any; icone?: any; valor?: any; aoMudar?: any; tipo?: any; placeholder?: any; bloqueado?: any; erro?: any; sufixo?: any; obrigatorio?: any }) {
  return (
    <div className="campo">
      {rotulo && (
        <label>
          {rotulo}
          {obrigatorio && ' *'}
        </label>
      )}
      <div className={'caixa-campo' + (bloqueado ? ' bloqueado' : '') + (erro ? ' erro' : '')}>
        {icone}
        <input
          type={tipo}
          value={valor ?? ''}
          placeholder={placeholder}
          disabled={bloqueado}
          onChange={(evento) => aoMudar(evento.target.value)}
        />
        {sufixo && <span className="sufixo">{sufixo}</span>}
      </div>
    </div>
  );
}

// Campo de palavra-passe com o botão do "olho" para mostrar/esconder
export function CampoPalavraPasse({ rotulo, icone, valor, aoMudar, placeholder, erro = false }: { rotulo?: any; icone?: any; valor?: any; aoMudar?: any; placeholder?: any; erro?: any }) {
  const [mostrar, setMostrar] = useState(false);
  return (
    <div className="campo">
      {rotulo && <label>{rotulo}</label>}
      <div className={'caixa-campo' + (erro ? ' erro' : '')}>
        {icone}
        <input
          type={mostrar ? 'text' : 'password'}
          value={valor}
          placeholder={placeholder}
          onChange={(evento) => aoMudar(evento.target.value)}
        />
        <button type="button" className="botao-icone" onClick={() => setMostrar(!mostrar)} title="Mostrar palavra-passe">
          {mostrar ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

// Lista de escolha com ícone e seta.
// opcoes pode ser ['A', 'B'] ou [{ valor: 'a', texto: 'A' }]
export function CampoSelecao({ rotulo, icone, valor, aoMudar, opcoes, obrigatorio = false }: { rotulo?: any; icone?: any; valor?: any; aoMudar?: any; opcoes?: any; obrigatorio?: any }) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef(null);
  const itens = opcoes.map((opcao) => (
    typeof opcao === 'string' ? { valor: opcao, texto: opcao } : opcao
  ));
  const escolhida = itens.find((item) => String(item.valor) === String(valor));

  useEffect(() => {
    function fechar(evento) {
      if (caixa.current && !caixa.current.contains(evento.target)) setAberto(false);
    }
    document.addEventListener('mousedown', fechar);
    return () => document.removeEventListener('mousedown', fechar);
  }, []);

  return (
    <div className="campo campo-selecao" ref={caixa}>
      {rotulo && (
        <label>
          {rotulo}
          {obrigatorio && ' *'}
        </label>
      )}
      <button
        type="button"
        className={'caixa-campo' + (aberto ? ' aberto' : '')}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        onClick={() => setAberto((estado) => !estado)}
      >
        {icone}
        <span className="valor-selecao">{escolhida ? escolhida.texto : 'Escolher'}</span>
        <ChevronDown size={18} />
      </button>
      {aberto && (
        <ul className="lista-selecao" role="listbox">
          {itens.map((item) => {
            const activo = String(item.valor) === String(valor);
            return (
              <li key={item.valor}>
                <button
                  type="button"
                  role="option"
                  aria-selected={activo}
                  className={activo ? 'escolhida' : ''}
                  onClick={() => {
                    aoMudar(item.valor);
                    setAberto(false);
                  }}
                >
                  {item.texto}
                  {activo && <Check size={16} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// Caixa de texto grande (várias linhas)
export function CampoAreaTexto({ rotulo, valor, aoMudar, placeholder, linhas = 3 }: { rotulo?: any; valor?: any; aoMudar?: any; placeholder?: any; linhas?: any }) {
  return (
    <div className="campo">
      {rotulo && <label>{rotulo}</label>}
      <textarea
        className="area-texto"
        rows={linhas}
        value={valor}
        placeholder={placeholder}
        onChange={(evento) => aoMudar(evento.target.value)}
      />
    </div>
  );
}
