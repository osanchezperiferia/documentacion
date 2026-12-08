// Módulos que genera scripts/content/vitePlugin.mjs.
declare module 'virtual:content' {
  const projects: import('./domain/types').Project[]
  export default projects
  export function loadSearchData(): Promise<{ default: import('./domain/types').SearchData }>
  export function loadPendingData(): Promise<{ default: import('./domain/types').PendingData }>
}
