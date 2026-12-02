import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }

function gitSha() {
  try {
    return execSync('git rev-parse --short HEAD').toString().trim()
  } catch {
    return 'dev'
  }
}

const BUILD_SHA = process.env.GITHUB_SHA?.slice(0, 7) ?? gitSha()

// https://vite.dev/config/
export default defineConfig({
  // relative base so the build works on GitHub Pages under /<repo>/ and locally
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      // the running app polls this file to notice that a newer build has been deployed
      name: 'version-file',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version: pkg.version, sha: BUILD_SHA }) })
      },
    },
  ],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_SHA__: JSON.stringify(BUILD_SHA),
  },
  build: {
    chunkSizeWarningLimit: 1600,
  },
})
