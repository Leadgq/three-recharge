import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                solar: fileURLToPath(new URL('./index.html', import.meta.url)),
                truck: fileURLToPath(new URL('./truck.html', import.meta.url)),
                car: fileURLToPath(new URL('./car.html', import.meta.url)),
                wind: fileURLToPath(new URL('./wind.html', import.meta.url)),
                plane: fileURLToPath(new URL('./plane.html', import.meta.url))
            }
        }
    }
})
