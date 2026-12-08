// Prepara el contenido durante el build y en desarrollo. Genera cuatro tipos de módulo virtual:
//   virtual:content           proyectos y datos de página, sin texto (va en la carga inicial)
//   virtual:content-page-<n>  Markdown, encabezados e imágenes de una página (al visitarla)
//   virtual:content-search    texto por secciones de todas las páginas (al abrir la búsqueda)
//   virtual:content-pending   avisos "Por validar." y "En desarrollo." (al abrir la página de pendientes)
import fs from 'node:fs'
import path from 'node:path'
import { ASSET_EXTENSIONS, compareText, organizePages, resolveImage } from '../../src/domain/contentRules.mjs'
import { imageSize } from './imageSize.mjs'
import { loadContent } from './loadContent.mjs'

const INDEX = 'virtual:content'
const SEARCH = 'virtual:content-search'
const PENDING = 'virtual:content-pending'
const PAGE = 'virtual:content-page-'

function readingMinutes(markdown) {
  const words = markdown
    .replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, ' ')
    .replace(/!?\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>|[#*_`~>|]/g, ' ')
    .trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

function buildModel(root) {
  const pages = []
  const projects = loadContent(root).map(({ directory, manifest, pages: all }) => {
    const { pages: ordered, sections } = organizePages(all.filter((page) => !page.hidden), manifest.sections)
    return {
      id: manifest.id,
      name: manifest.name,
      description: manifest.description,
      group: manifest.group,
      order: manifest.order,
      repo: manifest.repo,
      version: manifest.version,
      icon: manifest.icon ?? 'book',
      tags: manifest.tags ?? [],
      start: manifest.start ?? false,
      branch: manifest.branch,
      commit: manifest.commit,
      updated: manifest.updated,
      status: manifest.status,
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
  const entries = projects.map((project) => {
    const pages = project.pages.map(({ path: pagePath, source, folder, title, summary, tags, order, number }) => {
      const data = { path: pagePath, source, folder, title, summary, tags, order }
      return `{...${JSON.stringify(data)},load:()=>import(${JSON.stringify(PAGE + number)})}`
    })
    return `{...${JSON.stringify({ ...project, pages: undefined })},pages:[${pages.join(',')}]}`
  })
  return `export default [${entries.join(',')}]\nexport const loadSearchData = () => import(${JSON.stringify(SEARCH)})\nexport const loadPendingData = () => import(${JSON.stringify(PENDING)})\n`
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
  const data = { markdown: page.markdown, headings, minutes: readingMinutes(page.markdown) }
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
      server.watcher.add(root)
      const refresh = (file) => {
        if (!path.resolve(file).startsWith(root + path.sep)) return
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
