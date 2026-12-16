// Deja el visor listo antes de npm run diagramas, pdf y pdf:solo:
//   - instala las dependencias (npm ci) si falta node_modules o node_modules/react-markdown;
//   - compila (npm run build) si falta dist/index.html o si algo de content/ o src/ es más nuevo.
// Con --sin-build solo instala (npm run pdf ya compila siempre).
// Corre antes de que exista node_modules: solo puede usar módulos nativos de Node.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** Carpetas cuyo contenido, si cambia, obliga a recompilar. */
const FUENTES = ['content', 'src']

/** ¿Hay algún archivo en `dir` (recursivo) modificado después de `limite` (ms)? */
function hayMasNuevo(dir, limite) {
  let entradas
  try {
    entradas = fs.readdirSync(dir, { withFileTypes: true })
  } catch {
    return false
  }
  for (const entrada of entradas) {
    const ruta = path.join(dir, entrada.name)
    if (entrada.isDirectory()) {
      if (hayMasNuevo(ruta, limite)) return true
    } else if (fs.statSync(ruta).mtimeMs > limite) return true
  }
  return false
}

/**
 * Qué falta hacer en el visor de `root`.
 * @param {string} root
 * @returns {{ instalar: boolean, construir: boolean }}
 */
export function decidir(root) {
  const instalar = !fs.existsSync(path.join(root, 'node_modules', 'react-markdown'))
  const indice = path.join(root, 'dist', 'index.html')
  let construir = true
  if (fs.existsSync(indice)) {
    const limite = fs.statSync(indice).mtimeMs
    construir = FUENTES.some((carpeta) => hayMasNuevo(path.join(root, carpeta), limite))
  }
  return { instalar, construir }
}

function correr(mensaje, comando, root) {
  console.log(mensaje)
  const resultado = spawnSync(comando, { cwd: root, stdio: 'inherit', shell: true })
  if (resultado.status !== 0) {
    const motivo = resultado.error ? resultado.error.message : `terminó con código ${resultado.status}`
    console.error(`\nFalló "${comando}" (${motivo}). Revisa el error de arriba y vuelve a intentarlo.`)
    process.exit(1)
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(fileURLToPath(import.meta.url), '../..')
  const sinBuild = process.argv.includes('--sin-build')
  const { instalar, construir } = decidir(root)
  if (instalar) correr('Instalando dependencias (npm ci)...', 'npm ci', root)
  if (construir && !sinBuild) correr('Construyendo el visor (npm run build)...', 'npm run build', root)
}
