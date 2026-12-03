# Sukula Web — Painel do Administrador e Portal da Lavandaria

Site feito em **React + TypeScript** a partir do ficheiro Figma `SukulaWebAdmin.fig`.
Tem dois painéis:

| Painel | Endereço de entrada | Telas do Figma |
|---|---|---|
| Administrador | `http://localhost:3000/admin/login` | O, N, P, Q, R, S, T, U |
| Lavandaria (parceiro) | `http://localhost:3000/lavandaria/login` | J, K, L, M |

---

## 1. Como pôr o site a funcionar

1. Instale o **Node.js** (versão 18 ou mais recente): https://nodejs.org
2. Abra uma janela de comandos **dentro desta pasta** e escreva:

   ```
   npm install
   npm run dev
   ```

3. Abra no navegador: `http://localhost:3000`

Enquanto o site usa **dados fictícios**, qualquer e-mail e uma palavra-passe com
6 ou mais caracteres servem para entrar.

Para gerar a versão final (para pôr num servidor): `npm run build` → cria a pasta `dist/`.

---

## 2. Ligar à API em C#

Abra o ficheiro **`.env`** (na raiz do projeto) e altere:

```
VITE_URL_API=https://localhost:7001/api
VITE_USAR_DADOS_FICTICIOS=false
```

Depois pare o site (`Ctrl + C`) e volte a correr `npm run dev`.

A lista completa de endereços (endpoints) que a API deve ter, com exemplos de
classes em C#, está em **`docs/API-CSharp.md`**.

---

## 3. Onde está cada coisa

```
sukula-web/
├── .env                      ← endereço da API e modo de dados fictícios
├── public/imagens/           ← imagens usadas pelos dados fictícios e barra lateral
├── src/assets/imagens/       ← imagens do login (importadas no código)
└── src/
    ├── App.tsx               ← lista de páginas e endereços (rotas)
    ├── configuracao.ts       ← lê o .env (não precisa de mexer)
    ├── utilidades.ts         ← formatar dinheiro (Kz), iniciais, cores de estado
    ├── estilos/global.css    ← TODAS as cores, tamanhos e estilos
    ├── servicos/             ← comunicação com a API C#
    │   ├── api.ts                  (envio de pedidos + token de sessão)
    │   ├── autenticacao.ts         (iniciar / terminar sessão)
    │   ├── servicosAdmin.ts        (lavandarias, gestores, serviços, artigos, perfil)
    │   └── servicosLavandaria.ts   (dashboard, estafetas, pedidos, descontos)
    ├── componentes/          ← peças reutilizáveis (barra lateral, janelas, campos...)
    └── paginas/
        ├── admin/            ← páginas do Administrador
        └── lavandaria/       ← páginas da Lavandaria
```

### Correspondência entre telas do Figma e ficheiros

| Figma | Ficheiro |
|---|---|
| O, O1, O2 Login Administrador | `paginas/admin/LoginAdmin.tsx` |
| N Página principal | `paginas/admin/PaginaPrincipal.tsx` |
| P a P5 Gestão de clientes | `paginas/admin/GestaoClientes.tsx` |
| Q, Q2, Q3, Q4 Gestão de lavandarias | `paginas/admin/GestaoLavandarias.tsx` + `JanelaLavandaria.tsx` |
| Q1 Detalhes da lavandaria | `paginas/admin/DetalhesLavandaria.tsx` |
| S, S2, S4 Gestão de artigos | `paginas/admin/GestaoArtigos.tsx` + `JanelaArtigo.tsx` |
| S1 Detalhes do artigo | `paginas/admin/DetalhesArtigo.tsx` |
| U a U4.1 Perfil da conta | `paginas/admin/PerfilAdmin.tsx` |
| J, J1, J2 Login Lavandaria | `paginas/lavandaria/LoginLavandaria.tsx` |
| K, K1, K2 Dashboard (Dia/Semana/Mês) | `paginas/lavandaria/Dashboard.tsx` |
| K3 Lista de estafetas | `paginas/lavandaria/ListaEstafetas.tsx` |
| K4 Produção do estafeta | `paginas/lavandaria/ProducaoEstafeta.tsx` |
| L Pedidos novos | `paginas/lavandaria/PedidosNovos.tsx` |
| L2 Em processamento | `paginas/lavandaria/PedidosEmProcessamento.tsx` |
| L3 Histórico | `paginas/lavandaria/HistoricoPedidos.tsx` |
| L1 a L1.4, L2.1 a L2.5, L3.1, L3.2 Detalhes do pedido | `paginas/lavandaria/DetalhesPedido.tsx` (+ `JanelasPedido.tsx`, `PainelEstafetas.tsx`) |
| Gestão de serviços da lavandaria | `paginas/lavandaria/GestaoServicos.tsx` |
| Utilizadores (clientes) | `paginas/lavandaria/UtilizadoresLavandaria.tsx` + `paginas/utilizadores/ListaClientes.tsx` |
| M a M5.1 Perfil da conta | `paginas/lavandaria/PerfilLavandaria.tsx` |
| Barra lateral Administrador | `componentes/LayoutAdmin.tsx` |
| Barra lateral Lavandaria | `componentes/LayoutLavandaria.tsx` |

---

## 4. Alterações comuns (sem saber programar muito)

**Mudar uma cor do site inteiro** → `src/estilos/global.css`, no topo (`:root`).
Exemplo: `--azul: #00477f;` é o azul principal.

**Mudar um texto** → procure o texto (Ctrl+Shift+F no VS Code) e altere-o entre as aspas
ou entre as etiquetas `>texto<`.

**Trocar uma imagem** → substitua o ficheiro em `public/imagens/` mantendo o mesmo nome.

**Acrescentar um item ao menu do Administrador** → `src/componentes/LayoutAdmin.tsx`,
lista `itensDoMenu`. Depois crie a página e junte a rota em `src/App.tsx`.

**Mudar quantas linhas aparecem nas tabelas** → `src/configuracao.ts`, `LINHAS_POR_PAGINA`.

**Mudar os dados de exemplo** → estão no topo de cada página, no bloco "DADOS FICTÍCIOS desta página".
Quando a API estiver pronta, apague esse bloco e troque `dadosOuApi(dadosFicticios, () => pedido())` por `pedido()`.

**Ícones** → vêm da biblioteca *lucide-react*. Lista de ícones: https://lucide.dev/icons
(use o nome em formato `NomeDoIcone`, ex.: `<Trash2 size={18} />`).

### Como funciona uma página (padrão repetido em todas)

```tsx
const [clientes, setClientes] = useState(null);   // 1. guardar os dados

useEffect(() => {                                  // 2. ao abrir a página,
  listarClientes().then(setClientes);              //    pedir os dados à API
}, []);

return <table>... {clientes.map(...)} ...</table>; // 3. mostrar os dados
```
