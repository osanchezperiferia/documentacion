import { useEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { ThemeProvider } from './theme/ThemeProvider'
import { Header } from './components/Header/Header'
import { Sidebar } from './components/Sidebar/Sidebar'
import { TableOfContents } from './components/MarkdownPage/TableOfContents'
import { forgetFailedPages, usePageContent } from './domain/pageContent'
import { normalizePath, printSilentPath, projects } from './domain/registry'
import type { Project } from './domain/types'
import { PRINT_PATH, PRINT_SILENT } from './domain/paths.mjs'
import { useIsMobile } from './navigation/useIsMobile'
import { useRouteScroll } from './navigation/useRouteScroll'
import { useScrollLock } from './navigation/useScrollLock'
import { SearchDialog } from './components/SearchDialog/SearchDialog'
import { CatalogPage } from './pages/CatalogPage/CatalogPage'
import { ProjectPage } from './pages/ProjectPage/ProjectPage'
import { PendingPage } from './pages/PendingPage/PendingPage'
import { PrintDocument, PrintPage } from './pages/PrintPage/PrintPage'
import { NotFoundPage } from './pages/NotFoundPage/NotFoundPage'
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary'
import styles from './App.module.css'

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  // Proyecto cuyo PDF se está preparando con "Descargar PDF": su documento se monta en esta misma página.
  const [printing, setPrinting] = useState<Project>()
  const mobile = useIsMobile()
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const sidebarContainerRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const path = normalizePath(pathname)
  useRouteScroll()
  useScrollLock(searchOpen || sidebarOpen && mobile)
  const project = projects.find((item) => path === `/${item.id}` || path.startsWith(`/${item.id}/`))
  const documentPage = project?.pages.find((page) => page.path && path === `/${project.id}/${page.path}`)
  const tocHeadings = usePageContent(documentPage).content?.headings.filter((heading) => heading.level === 2 || heading.level === 3) ?? []
  const showToc = documentPage !== undefined && tocHeadings.length >= 2
  // Un solo "Descargar PDF" para todo el proyecto, en su inicio y en sus páginas.
  const printProject = project && (path === `/${project.id}` || documentPage) ? project : undefined
  // /:proyecto/imprimir/sin-dialogo (npm run pdf): el mismo documento, sin abrir el diálogo.
  const silentProject = projects.find((item) => path === printSilentPath(item))
  const printed = printing ?? silentProject

  // Al pasar a escritorio el cajón deja de existir.
  useEffect(() => {
    if (!mobile) setSidebarOpen(false)
  }, [mobile])

  useEffect(() => {
    function onShortcut(event: KeyboardEvent) {
      const target = event.target as HTMLElement
      if ((event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) || (event.key === '/' && !target.closest('input, textarea, select, [contenteditable="true"]'))) {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    document.addEventListener('keydown', onShortcut)
    return () => document.removeEventListener('keydown', onShortcut)
  }, [])

  function closeSidebar() {
    setSidebarOpen(false)
    if (mobile && sidebarOpen) menuButtonRef.current?.focus()
  }

  useEffect(() => {
    if (!sidebarOpen || !mobile) return
    const controls = sidebarContainerRef.current?.querySelectorAll<HTMLElement>('#sidebar a[href], #sidebar select')
    const frame = requestAnimationFrame(() => controls?.[0]?.focus())
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
        menuButtonRef.current?.focus()
      } else if (event.key === 'Tab' && controls?.length) {
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [sidebarOpen, mobile])

  return (
    <ThemeProvider>
      <div className={printed ? `${styles.app} ${styles.printing}` : styles.app}>
        <a className={styles.skipLink} href="#main" ref={(element) => { if (element) element.inert = searchOpen || sidebarOpen && mobile }} onClick={(event) => {
          // Sin cambiar la URL: saltar al contenido no es una navegación.
          event.preventDefault()
          document.getElementById('main')?.focus()
        }}>
          Saltar al contenido
        </a>
        <div ref={(element) => { if (element) element.inert = searchOpen }} className={styles.appContent}>
          <div className={styles.headerContainer}>
            <Header
              onToggleSidebar={() => sidebarOpen ? closeSidebar() : setSidebarOpen(true)}
              sidebarOpen={sidebarOpen}
              menuButtonRef={menuButtonRef}
              onProjectChange={closeSidebar}
              onOpenSearch={() => setSearchOpen(true)}
              menuOpen={sidebarOpen && mobile}
              printProject={printProject}
              preparingPdf={printing !== undefined}
              onDownloadPdf={() => setPrinting(printProject)}
            />
          </div>
          <div className={styles.body}>
            <div ref={sidebarContainerRef} className={styles.sidebarContainer}>
              {sidebarOpen && (
                <button
                  className={styles.backdrop}
                  type="button"
                  tabIndex={-1}
                  aria-label="Cerrar el menú"
                  onClick={closeSidebar}
                />
              )}
              <Sidebar project={project} open={sidebarOpen} onClose={closeSidebar} />
            </div>
            <div className={styles.pageArea}>
              <main id="main" tabIndex={-1} className={`${styles.main} ${showToc ? styles.documentMain : ''}`} ref={(element) => { if (element) element.inert = sidebarOpen && mobile }}>
                <ErrorBoundary resetKey={pathname} onReset={forgetFailedPages}>
                  <Routes>
                    <Route path="/" element={<CatalogPage />} />
                    <Route path="/pendientes" element={<PendingPage />} />
                    <Route path="/:proyecto" element={<ProjectPage />} />
                    <Route path={`/:proyecto/${PRINT_PATH}/${PRINT_SILENT}`} element={<PrintPage />} />
                    <Route path="/:proyecto/*" element={<ProjectPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </ErrorBoundary>
              </main>
              {showToc && <aside className={styles.pageAside} aria-label="Índice del documento" ref={(element) => { if (element) element.inert = sidebarOpen && mobile }}><TableOfContents key={documentPage.source} headings={tocHeadings} /></aside>}
            </div>
          </div>
        </div>
        {searchOpen && <SearchDialog project={project} onClose={() => setSearchOpen(false)} />}
        {printed && <PrintDocument key={printed.id} project={printed} dialog={printing !== undefined} onDone={() => setPrinting(undefined)} />}
      </div>
    </ThemeProvider>
  )
}
