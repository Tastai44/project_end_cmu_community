import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      // @mui/icons-material v5 deep imports (e.g. "@mui/icons-material/Search") point at CommonJS files.
      // Vite 8's CJS interop turns their default export into an object, so use the package's ESM build.
      { find: /^@mui\/icons-material\/(?!esm\/)([^/]+)$/, replacement: '@mui/icons-material/esm/$1' },
    ],
  },
})
