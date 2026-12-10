import { defineConfig } from "vite";
import { readFileSync } from "node:fs";

export default defineConfig({
  base: "./",
  plugins: [{
    name: "portfolio-public-links",
    generateBundle() {
      for (const path of ["robots.txt","sitemap.xml","assets/icons.svg","assets/social-preview.jpg"]) {
        this.emitFile({type:"asset",fileName:path,source:readFileSync(path)});
      }
    }
  }],
  build: {
    // Three.js is requested after the semantic page and its controls are ready.
    rollupOptions: {output:{manualChunks(id) {
      if(id.includes("/node_modules/three/")) return "three";
    }}}
  }
});

