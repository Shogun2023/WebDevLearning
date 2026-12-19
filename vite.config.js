import { defineConfig } from "vite";

export default defineConfig({
  server: {
    proxy: {
      "/ghibli": {
        target: "https://ghibliapi.vercel.app",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/ghibli/, ""),
      },
      "/openlibrary": {
        target: "https://openlibrary.org",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/openlibrary/, ""),
      },
      "/covers": {
        target: "https://covers.openlibrary.org",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/covers/, ""),
      },
    },
  },
});
