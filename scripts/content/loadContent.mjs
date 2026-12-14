// Lectura y comprobación de content/ en Node. La usan el validador y el plugin de Vite.
import fs from 'node:fs'
import path from 'node:path'
import { ASSET_EXTENSIONS, ATTACHMENT_EXTENSIONS, contentError, postmanCollection, readProject, resolveImage } from '../../src/domain/contentRules.mjs'

function listFiles(dir, prefix = '') {
  return fs.readdirSync(path.join(dir, prefix), { withFileTypes: true }).flatMap((entry) => {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name
    return entry.isDirectory() ? listFiles(dir, relative) : [relative]
  })
}

const inPrivateFolder = (relative) => relative.split('/').slice(0, -1).some((part) => part.startsWith('_'))

function rejectPrivate(file, target, shown) {
  if (inPrivateFolder(target)) contentError(file, `enlaza un archivo de una carpeta privada (_...): ${shown}`, 'mueve el archivo a una carpeta sin _ o quita el enlace')
}

function validateFiles(folder, pages, assets) {
  for (const page of pages) {
    const file = `content/${folder}/${page.source}`
    for (const src of page.analyze().images) {
      const image = src ? resolveImage(page.source, src) : null
      if (image?.type === 'external') continue
      if (image?.type === 'invalid') contentError(file, `ruta de imagen con codificación inválida (${src})`, 'renombra el archivo sin % o escribe % como %25')
      if (image) rejectPrivate(file, image.path, src)
      if (!image || !assets.has(image.path)) contentError(file, `imagen inexistente (${src || 'sin ruta'})`, `añade el archivo (${ASSET_EXTENSIONS.join(', ')}, extensión en minúsculas) o corrige la ruta`)
    }
    for (const { href, path: target } of page.attachments) {
      rejectPrivate(file, target, href)
      if (!assets.has(target)) contentError(file, `adjunto inexistente (${href})`, 'añade el archivo o corrige la ruta')
    }
  }
}

function loadProject(root, folder) {
  const directory = path.join(root, folder)
  const manifestFile = `content/${folder}/manifest.json`
  const manifestPath = path.join(directory, 'manifest.json')
  if (!fs.existsSync(manifestPath)) contentError(manifestFile, 'falta manifest.json', 'crea un manifest.json para el proyecto')
  let input
  try {
    input = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  } catch {
    contentError(manifestFile, 'JSON inválido', 'corrige la sintaxis del archivo JSON')
  }
  const allFiles = listFiles(directory)
  const documents = allFiles
    .filter((source) => source.endsWith('.md') && !source.split('/').slice(0, -1).some((part) => part.startsWith('_')))
    .map((source) => ({ source, text: fs.readFileSync(path.join(directory, source), 'utf8') }))
  const { manifest, pages } = readProject(folder, input, documents)
  const assets = new Set(allFiles.filter((file) => ATTACHMENT_EXTENSIONS.some((extension) => file.endsWith(`.${extension}`))))
  validateFiles(folder, pages, assets)
  // El inicio del proyecto ofrece la colección de Postman solo si existe.
  return { directory, manifest, pages, postman: postmanCollection(manifest.id, allFiles) }
}

/** Devuelve los proyectos publicables ya validados. Las carpetas que empiezan por _ no se leen. */
export function loadContent(root) {
  if (!fs.existsSync(root)) return []
  const projects = fs.readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .map((entry) => loadProject(root, entry.name))
  const starts = projects.filter((project) => project.manifest.start)
  if (starts.length > 1) {
    contentError(`content/${starts[1].manifest.id}/manifest.json`, `start repetido (también en ${starts[0].manifest.id})`, 'deja "start": true en un solo proyecto')
  }
  return projects
}
