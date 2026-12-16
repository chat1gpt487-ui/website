import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// base './' lets the site work on any GitHub Pages URL (user.github.io/repo-name/)
export default defineConfig({ plugins: [react()], base: './' })
