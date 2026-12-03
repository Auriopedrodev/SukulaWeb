// =====================================================================
//  PEDIDOS À API - PAINEL DO ADMINISTRADOR
//  Cada função tem por cima o endpoint C# que deve existir.
//  Os dados fictícios (VITE_USAR_DADOS_FICTICIOS=true) estão em cada
//  página, junto de quem os mostra (ver dadosOuApi em api.ts).
// =====================================================================

import { api, erroDoPedido, obter, atualizar, enviarFicheiro } from './api';
import { URL_DA_API } from '../configuracao';

// ---------------------------------------------------------------------
//  PÁGINA PRINCIPAL
// ---------------------------------------------------------------------

// GET /api/admin/resumo
// Recebe: { totalClientes, totalLavandarias, servicosAtivos, totalArtigos }
export function obterResumo() {
  return obter('/admin/resumo');
}

// ---------------------------------------------------------------------
//  ARTIGOS, LAVANDARIAS E SERVIÇOS  (/api/v1)
//  Estes três recursos falam sempre com a API. Os nomes dos campos
//  são os da API (idArtigo, horarioFuncionamento, artigoId, ...).
// ---------------------------------------------------------------------

const ARTIGOS = '/api/v1/artigos';
const LAVANDARIAS = '/api/v1/lavandarias';
const SERVICOS = '/api/v1/servicos';
const UTILIZADORES = '/api/v1/utilizadores';

async function pedir(promessa) {
  try {
    const resposta = await promessa;
    return resposta.status === 204 ? null : resposta.data;
  } catch (erro) {
    throw erroDoPedido(erro);
  }
}

// Junta a base da API a um caminho relativo de foto ("/lavandarias/ficheiro").
export function urlDaFoto(foto) {
  if (!foto) return '';
  if (foto.startsWith('http') || foto.startsWith('blob:')) return foto;
  return URL_DA_API + foto;
}

function formularioLavandaria(dados, foto) {
  const form = new FormData();
  form.append('nomeLavandaria', dados.nomeLavandaria);
  form.append('horarioFuncionamento', dados.horarioFuncionamento);
  form.append('endereco', dados.endereco);
  form.append('latitude', String(dados.latitude));
  form.append('longitude', String(dados.longitude));
  form.append('descricao', dados.descricao);
  if (foto) form.append('foto', foto);
  return form;
}

// GET /api/v1/artigos  → array. Vazio é [].
export function listarArtigos() {
  return pedir(api.get(ARTIGOS));
}

// GET /api/v1/artigos/{idArtigo}
export function obterArtigo(idArtigo) {
  return pedir(api.get(ARTIGOS + '/' + idArtigo));
}

// POST /api/v1/artigos  { nome, categoria }
export function adicionarArtigo(artigo) {
  return pedir(api.post(ARTIGOS, { nome: artigo.nome, categoria: artigo.categoria }));
}

// PUT /api/v1/artigos/{idArtigo}
export function editarArtigo(idArtigo, artigo) {
  return pedir(api.put(ARTIGOS + '/' + idArtigo, { nome: artigo.nome, categoria: artigo.categoria }));
}

// DELETE /api/v1/artigos/{idArtigo} → 204
export function removerArtigo(idArtigo) {
  return pedir(api.delete(ARTIGOS + '/' + idArtigo));
}

// GET /api/v1/lavandarias
// 404 com code Lavandaria.ListaVazia é uma lista vazia, não um erro.
export async function listarLavandarias() {
  try {
    const resposta = await api.get(LAVANDARIAS);
    return resposta.data;
  } catch (erro) {
    const convertido = erroDoPedido(erro);
    if (convertido.status === 404 && convertido.code === 'Lavandaria.ListaVazia') return [];
    throw convertido;
  }
}

// GET /api/v1/lavandarias/{idLavandaria}
export function obterLavandaria(idLavandaria) {
  return pedir(api.get(LAVANDARIAS + '/' + idLavandaria));
}

// POST /api/v1/lavandarias  multipart/form-data
export function adicionarLavandaria(dados, foto) {
  return pedir(api.post(LAVANDARIAS, formularioLavandaria(dados, foto)));
}

// PUT /api/v1/lavandarias/{idLavandaria}
// Sem ficheiro, a foto actual mantém-se.
export function editarLavandaria(idLavandaria, dados, foto) {
  return pedir(api.put(LAVANDARIAS + '/' + idLavandaria, formularioLavandaria(dados, foto)));
}

// DELETE /api/v1/lavandarias/{idLavandaria} → 204
export function removerLavandaria(idLavandaria) {
  return pedir(api.delete(LAVANDARIAS + '/' + idLavandaria));
}

// GET /api/v1/utilizadores/clientes → array. Vazio é [].
export function listarClientesDaApi() {
  return pedir(api.get(UTILIZADORES + '/clientes'));
}

// GET /api/v1/utilizadores/managers → array. Vazio é [].
// Só o Admin pode chamar. O ecrã do gestor da lavandaria não usa esta função.
export function listarGestores() {
  return pedir(api.get(UTILIZADORES + '/managers'));
}

// POST /api/v1/auth/manager  { nomeCompleto, palavraPasse, email, telefone, lavandariaId }
export function criarGestor(gestor) {
  return pedir(api.post('/api/v1/auth/manager', {
    nomeCompleto: gestor.nomeCompleto,
    palavraPasse: gestor.palavraPasse,
    email: gestor.email,
    telefone: gestor.telefone,
    lavandariaId: gestor.lavandariaId,
  }));
}

// GET /api/v1/servicos/lavandaria/{idLavandaria}
export function listarServicosDaLavandaria(idLavandaria) {
  return pedir(api.get(SERVICOS + '/lavandaria/' + idLavandaria));
}

// POST /api/v1/servicos  { nome, precoBase, artigoId, lavandariaId }
export function adicionarServico(servico) {
  return pedir(api.post(SERVICOS, {
    nome: servico.nome,
    precoBase: servico.precoBase,
    artigoId: servico.artigoId,
    lavandariaId: servico.lavandariaId,
  }));
}

// PUT /api/v1/servicos/{idServico}
export function editarServico(idServico, servico) {
  return pedir(api.put(SERVICOS + '/' + idServico, {
    nome: servico.nome,
    precoBase: servico.precoBase,
    artigoId: servico.artigoId,
    lavandariaId: servico.lavandariaId,
  }));
}

// DELETE /api/v1/servicos/{idServico} → 204
export function removerServico(idServico) {
  return pedir(api.delete(SERVICOS + '/' + idServico));
}

// ---------------------------------------------------------------------
//  PERFIL DA CONTA DO ADMINISTRADOR
// ---------------------------------------------------------------------

// GET /api/perfil
export function obterPerfil() {
  return obter('/perfil');
}

// PUT /api/perfil   Envia: { nomeCompleto, morada }
export function editarPerfil(perfil) {
  return atualizar('/perfil', perfil);
}

// PUT /api/perfil/palavra-passe   Envia: { novaPalavraPasse }
export function alterarPalavraPasse(novaPalavraPasse) {
  return atualizar('/perfil/palavra-passe', { novaPalavraPasse });
}

// POST /api/perfil/foto   (ficheiro no campo "ficheiro")
export function enviarFotoPerfil(ficheiro) {
  return enviarFicheiro('/perfil/foto', ficheiro);
}

// GET /api/perfil/historico-lavandarias
export function obterHistoricoLavandarias() {
  return obter('/perfil/historico-lavandarias');
}

// GET /api/informacoes
export function listarInformacoes() {
  return obter('/informacoes');
}

// PUT /api/informacoes/{id}
// Envia: { perfisAbrangidos, perguntas: [{ pergunta, resposta }] }  ou  { perfisAbrangidos, texto }
export function publicarInformacao(id, informacao) {
  return atualizar('/informacoes/' + id, informacao);
}
