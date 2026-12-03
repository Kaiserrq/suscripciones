import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const { VITE_SUPABASE_PUBLISHABLE_KEY } = loadEnv(mode, process.cwd(), 'VITE_SUPABASE_')
  const key = VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (key && !key.startsWith('sb_publishable_')) {
    throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY debe contener una clave publicable de Supabase.')
  }
  return { plugins: [react()] }
})
