// Prepara el contenido durante el build y en desarrollo. Genera cuatro tipos de módulo virtual:
//   virtual:content           proyectos y datos de página, sin texto (va en la carga inicial)
//   virtual:content-page-<n>  Markdown, encabezados e imágenes de una página (al visitarla)
//   virtual:content-search    texto por secciones de todas las páginas (al abrir la búsqueda)
//   virtual:content-pending   avisos "Por validar." y "En desarrollo." (al abrir la página de pendientes)
import fs from 'node:fs'
import path from 'node:path'
import { ASSET_EXTENSIONS, compareText, publishPages, resolveImage } from '../../src/domain/contentRules.mjs'
import { initials } from '../../src/domain/paths.mjs'
import { imageSize } from './imageSize.mjs'
import { loadContent } from './loadContent.mjs'
import { pdfDirectory } from '../pdfStatus.mjs'

const INDEX = 'virtual:content'
const SEARCH = 'virtual:content-search'
const PENDING = 'virtual:content-pending'
const PAGE = 'virtual:content-page-'

function buildModel(root) {
  const pages = []
  // PDF publicado de cada proyecto (npm run pdf): public/pdf/<id>.pdf, junto a content/.
  const pdfs = pdfDirectory(path.dirname(root))
  const projects = loadContent(root).map(({ directory, manifest, pages: all, postman }) => {
    const { pages: ordered, sections } = publishPages(all, manifest.sections)
    return {
      id: manifest.id,
      name: manifest.name,
      description: manifest.description,
      group: manifest.group,
      order: manifest.order,
      repo: manifest.repo,
      version: manifest.version,
      icon: manifest.icon ?? 'book',
      badge: manifest.badge ?? initials(manifest.name),
      tags: manifest.tags ?? [],
      start: manifest.start ?? false,
      branch: manifest.branch,
      commit: manifest.commit,
      updated: manifest.updated,
      status: manifest.status,
      pdf: fs.existsSync(path.join(pdfs, `${manifest.id}.pdf`)),
      postman: postman && path.join(directory, postman).replace(/\\/g, '/'),
      sections,
      pages: ordered.map((page) => ({ ...page, directory })),
    }
  })
  // Solo los totales van en la carga inicial; el texto de cada pendiente se descarga con su página.
  for (const project of projects) {
    const kinds = project.pages.flatMap((page) => page.analyze().pending.map((item) => item.kind))
    project.pending = { validar: kinds.filter((kind) => kind === 'validar').length, desarrollo: kinds.filter((kind) => kind === 'desarrollo').length }
  }
  projects.sort((a, b) => compareText(a.group, b.group) || a.order - b.order || compareText(a.name, b.name))
  for (const project of projects) {
    for (const page of project.pages) {
      page.number = pages.length
      page.key = `${project.id}/${page.path}`
      pages.push(page)
    }
  }
  return { projects, pages }
}

function indexModule({ projects }) {
  // La colección de Postman se publica como archivo; la carga inicial solo lleva su URL.
  const imports = []
  const entries = projects.map((project) => {
    let postman = 'undefined'
    if (project.postman) {
      postman = `postman${imports.length}`
      imports.push(`import ${postman} from ${JSON.stringify(`${project.postman}?url`)}`)
    }
    const pages = project.pages.map(({ path: pagePath, source, folder, title, summary, tags, order, postman, number }) => {
      const data = { path: pagePath, source, folder, title, summary, tags, order, postman }
      return `{...${JSON.stringify(data)},load:()=>import(${JSON.stringify(PAGE + number)})}`
    })
    return `{...${JSON.stringify({ ...project, pages: undefined, postman: undefined })},postman:${postman},pages:[${pages.join(',')}]}`
  })
  return `${imports.join('\n')}\nexport default [${entries.join(',')}]\nexport const loadSearchData = () => import(${JSON.stringify(SEARCH)})\nexport const loadPendingData = () => import(${JSON.stringify(PENDING)})\n`
}

function pendingModule({ pages }) {
  const data = Object.fromEntries(pages.flatMap((page) => {
    const { pending } = page.analyze()
    return pending.length ? [[page.key, pending]] : []
  }))
  return `export default JSON.parse(${JSON.stringify(JSON.stringify(data))})\n`
}

/** Solo se publican las imágenes y adjuntos que la página usa. */
function pageModule(page) {
  const { images, headings } = page.analyze()
  const used = new Set(page.attachments.map((attachment) => attachment.path))
  for (const src of images) {
    const image = resolveImage(page.source, src)
    if (image.type === 'local') used.add(image.path)
  }
  const imports = []
  const assets = [...used].map((asset, index) => {
    const file = path.join(page.directory, asset)
    const extension = asset.slice(asset.lastIndexOf('.') + 1)
    const dimensions = ASSET_EXTENSIONS.includes(extension) ? imageSize(fs.readFileSync(file), extension) : null
    imports.push(`import asset${index} from ${JSON.stringify(`${file.replace(/\\/g, '/')}?url`)}`)
    return `${JSON.stringify(asset)}:{url:asset${index},...${JSON.stringify(dimensions ?? {})}}`
  })
  const data = { markdown: page.markdown, headings }
  return `${imports.join('\n')}\nexport default {...${JSON.stringify(data)},assets:{${assets.join(',')}}}\n`
}

function searchModule({ pages }) {
  const data = Object.fromEntries(pages.map((page) => [page.key, page.analyze().sections]))
  return `export default JSON.parse(${JSON.stringify(JSON.stringify(data))})\n`
}

export function contentPlugin() {
  let root = ''
  let model
  const current = () => (model ??= buildModel(root))
  return {
    name: 'docviewer-content',
    configResolved(config) {
      root = path.resolve(config.root, 'content')
    },
    buildStart() {
      model = undefined
    },
    resolveId(id) {
      if (id === INDEX || id === SEARCH || id === PENDING || id.startsWith(PAGE)) return `\0${id}`
    },
    load(id) {
      if (!id.startsWith('\0virtual:content')) return
      const name = id.slice(1)
      if (name === INDEX) return indexModule(current())
      if (name === SEARCH) return searchModule(current())
      if (name === PENDING) return pendingModule(current())
      const page = current().pages[Number(name.slice(PAGE.length))]
      if (page) return pageModule(page)
    },
    configureServer(server) {
      // También public/pdf/: al generar un PDF aparece su botón "Descargar PDF".
      const pdfs = pdfDirectory(path.dirname(root))
      server.watcher.add([root, pdfs])
      const refresh = (file) => {
        const changed = path.resolve(file)
        if (!changed.startsWith(root + path.sep) && !changed.startsWith(pdfs + path.sep)) return
        model = undefined
        for (const [id, module] of server.moduleGraph.idToModuleMap) {
          if (id.startsWith('\0virtual:content')) server.moduleGraph.invalidateModule(module)
        }
        server.ws.send({ type: 'full-reload' })
      }
      for (const event of ['add', 'change', 'unlink']) server.watcher.on(event, refresh)
    },
  }
}
