// Permite importar en Node los módulos de src/domain: resuelve las rutas sin extensión
// y sustituye el módulo virtual de contenido por un catálogo vacío.
import { registerHooks } from 'node:module'

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'virtual:content') return { url: 'data:text/javascript,export default []', shortCircuit: true }
    if (context.parentURL?.includes('/src/') && /^\.\.?\/[^.]+$/.test(specifier)) return nextResolve(`${specifier}.ts`, context)
    return nextResolve(specifier, context)
  },
})
