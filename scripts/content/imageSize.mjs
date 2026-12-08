// Dimensiones de una imagen leídas de su cabecera. Devuelve null si no se pueden conocer con seguridad.

const size = (width, height) => (width > 0 && height > 0 ? { width: Math.round(width), height: Math.round(height) } : null)

/** Orientación EXIF de un segmento APP1; 1 si no la declara. */
function exifOrientation(segment) {
  if (segment.toString('latin1', 0, 4) !== 'Exif') return 1
  const tiff = segment.subarray(6)
  const little = tiff.toString('latin1', 0, 2) === 'II'
  const read16 = (at) => (little ? tiff.readUInt16LE(at) : tiff.readUInt16BE(at))
  const start = little ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4)
  for (let index = 0; index < read16(start); index++) {
    const entry = start + 2 + index * 12
    if (read16(entry) === 0x0112) return read16(entry + 8)
  }
  return 1
}

function jpeg(data) {
  let at = 2
  let orientation = 1
  while (at + 9 < data.length && data[at] === 0xff) {
    const marker = data[at + 1]
    const length = data.readUInt16BE(at + 2)
    if (marker === 0xe1) orientation = exifOrientation(data.subarray(at + 4, at + 2 + length))
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      const height = data.readUInt16BE(at + 5)
      const width = data.readUInt16BE(at + 7)
      return orientation >= 5 ? size(height, width) : size(width, height)
    }
    at += 2 + length
  }
  return null
}

function webp(data) {
  const kind = data.toString('latin1', 12, 16)
  if (kind === 'VP8 ') return size(data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff)
  if (kind === 'VP8L') {
    const bits = data.readUInt32LE(21)
    return size((bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1)
  }
  if (kind === 'VP8X') return size(data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1)
  return null
}

function avif(data) {
  const at = data.indexOf('ispe', 0, 'latin1')
  // Una rotación (irot) cambiaría las medidas: en ese caso no se declaran.
  if (at < 0 || data.indexOf('irot', 0, 'latin1') >= 0) return null
  return size(data.readUInt32BE(at + 8), data.readUInt32BE(at + 12))
}

/** Solo se usan width y height en píxeles: con solo viewBox, fijarlos cambiaría el tamaño con que se muestra. */
function svg(data) {
  const tag = data.toString('utf8').match(/<svg\b[^>]*>/i)?.[0] ?? ''
  const attribute = (name) => Number(tag.match(new RegExp(`\\s${name}\\s*=\\s*["']\\s*([\\d.]+)(?:px)?\\s*["']`))?.[1])
  return size(attribute('width'), attribute('height'))
}

export function imageSize(data, extension) {
  try {
    if (extension === 'png') return size(data.readUInt32BE(16), data.readUInt32BE(20))
    if (extension === 'gif') return size(data.readUInt16LE(6), data.readUInt16LE(8))
    if (extension === 'jpg' || extension === 'jpeg') return jpeg(data)
    if (extension === 'webp') return webp(data)
    if (extension === 'avif') return avif(data)
    if (extension === 'svg') return svg(data)
    return null
  } catch {
    return null
  }
}
