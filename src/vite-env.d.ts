/// <reference types="vite/client" />

// Variáveis do ficheiro ".env"
interface ImportMetaEnv {
  readonly VITE_URL_API?: string;
  readonly VITE_USAR_DADOS_FICTICIOS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
