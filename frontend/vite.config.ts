import { fileURLToPath, URL } from "node:url"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
const githubRepoName = process.env.GITHUB_REPOSITORY?.split("/")[1];
const repoBase = githubRepoName ? `/${githubRepoName}/` : "/";

export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES ? repoBase : "/",
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
})
