export const APP_NAME = 'Documentación Backend'

/** Pastilla de la cabecera, junto al total de microservicios. */
export const APP_SCOPE = { highlight: 'Portal de comercios', detail: 'microservicios backend' }

/** Grupo de los microservicios: la pastilla "<N> microservicios" de la cabecera cuenta solo los suyos. */
export const MICROSERVICES_GROUP = 'Microservicios'

/**
 * Subtítulo de cada grupo del catálogo, por el valor de group en los manifest. Un grupo sin entrada no lleva subtítulo.
 * Su orden es el de los grupos en el catálogo y en el menú; los grupos sin entrada van después, por nombre.
 */
export const GROUP_SUBTITLES = new Map([
  ['General', 'Para empezar'],
  [MICROSERVICES_GROUP, 'Servicios backend del portal de comercios'],
])
