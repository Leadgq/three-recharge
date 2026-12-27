import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                solar: fileURLToPath(new URL('./index.html', import.meta.url)),
                truck: fileURLToPath(new URL('./truck.html', import.meta.url))
            }
        }
    }
})
