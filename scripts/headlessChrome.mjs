// Chrome (o Edge) instalado, sin ventana y por --remote-debugging-pipe, más un servidor mínimo de dist/.
// Lo comparten npm run pdf y npm run diagramas: no necesita dependencias. Otro navegador: variable CHROME con la ruta.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'

export const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Ruta del Chrome o Edge instalado; undefined si no hay ninguno. */
export function findBrowser() {
  return [
    process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/microsoft-edge',
  ].find((file) => file && fs.existsSync(file))
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8',
}

/** Servidor estático de dist/: un archivo si existe y, si no, index.html para las rutas de React Router. */
export async function serveDist(dist) {
  const server = http.createServer((request, response) => {
    let file
    try {
      file = path.join(dist, decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname))
    } catch {
      file = ''
    }
    if (!file.startsWith(dist + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) file = path.join(dist, 'index.html')
    response.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream' })
    fs.createReadStream(file).pipe(response)
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  return { server, origin: `http://127.0.0.1:${server.address().port}` }
}

/**
 * Abre el navegador sin ventana. send(method, params, sessionId) habla el protocolo DevTools por el pipe;
 * close() lo cierra y borra su perfil temporal.
 */
export function launchBrowser(browser) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'visor-pdf-'))
  const chrome = spawn(
    browser,
    ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--remote-debugging-pipe', `--user-data-dir=${profile}`, 'about:blank'],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] },
  )

  // Protocolo DevTools por el pipe: mensajes JSON terminados en \0.
  const waiting = new Map()
  let nextId = 0
  let chunks = []
  chrome.stdio[4].on('data', (data) => {
    let start = 0
    for (let end = data.indexOf(0); end >= 0; end = data.indexOf(0, start)) {
      chunks.push(data.subarray(start, end))
      const message = JSON.parse(Buffer.concat(chunks).toString('utf8'))
      chunks = []
      start = end + 1
      const pending = message.id && waiting.get(message.id)
      if (pending) {
        waiting.delete(message.id)
        if (message.error) pending.reject(new Error(message.error.message))
        else pending.resolve(message.result)
      }
    }
    if (start < data.length) chunks.push(data.subarray(start))
  })
  chrome.on('exit', () => {
    for (const pending of waiting.values()) pending.reject(new Error('Chrome se cerró'))
    waiting.clear()
  })
  chrome.on('error', (error) => {
    for (const pending of waiting.values()) pending.reject(error)
    waiting.clear()
  })
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++nextId
    waiting.set(id, { resolve, reject })
    chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0')
  })

  async function close() {
    await Promise.race([send('Browser.close').catch(() => {}), pause(2000)])
    chrome.kill()
    await pause(500)
    try {
      fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
    } catch {
      console.warn(`No se pudo borrar el perfil temporal ${profile}: Chrome aún lo tenía abierto.`)
    }
  }

  return { send, close }
}
