// Rellena en index.html el color de la barra del navegador con --color-surface de global.css,
// para que esté puesto antes de que carguen los estilos sin repetir el valor fuera de los tokens.
import fs from 'node:fs'
import path from 'node:path'

function surfaceIn(css, selector) {
  const start = css.indexOf(`${selector} {`)
  const block = start < 0 ? '' : css.slice(start, css.indexOf('}', start))
  const value = block.match(/--color-surface:\s*([^;]+);/)?.[1].trim()
  if (!value) throw new Error(`src/styles/global.css → falta --color-surface en ${selector} → defínelo en ese bloque`)
  return value
}

export function themeColorPlugin() {
  let file = ''
  return {
    name: 'docviewer-theme-color',
    configResolved(config) {
      file = path.resolve(config.root, 'src/styles/global.css')
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const css = fs.readFileSync(file, 'utf8')
        return html
          .replaceAll('%THEME_COLOR_LIGHT%', surfaceIn(css, ':root'))
          .replaceAll('%THEME_COLOR_DARK%', surfaceIn(css, "[data-theme='dark']"))
      },
    },
  }
}
