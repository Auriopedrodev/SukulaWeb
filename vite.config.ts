// Configuração do Vite (o programa que cria e executa o projeto).
// Normalmente não é preciso mexer aqui.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
});
