import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Trang được phục vụ tại https://<user>.github.io/careerid/
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { outDir: "dist", chunkSizeWarningLimit: 1500 },
});
