import { useEffect, useMemo, useState } from 'react'
import { Activity, Box, Brush, ChevronDown, Download, FileCode2, FolderOpen, Grid3X3, Home, Menu, MousePointer2, PanelRight, Settings, Sparkles, Upload, X } from 'lucide-react'
import * as THREE from 'three'
import { Explorer } from './components/Explorer'
import { Inspector } from './components/Inspector'
import { Viewport } from './components/Viewport'
import { createDemoScene, flattenScene, getStats, loadModelFile } from './lib/scene'
import './styles.css'

type NavKey = 'home' | 'viewer' | 'studio' | 'geometry' | 'scripts' | 'stats' | 'performance' | 'settings'

const CURRENT_VERSION = '0.2.0'
const RELEASES_API = 'https://api.github.com/repos/zayanmhammad-hue/Model-Viewer/releases/latest'
type ReleaseInfo = { version: string; name: string; notes: string; url: string; downloadUrl: string }

const navItems: { key: NavKey; label: string; icon: typeof Home }[] = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'viewer', label: 'Model Viewer', icon: Box },
  { key: 'studio', label: 'Studio Mode', icon: PanelRight },
  { key: 'geometry', label: 'Geometry Inspector', icon: Grid3X3 },
  { key: 'scripts', label: 'Script Viewer', icon: FileCode2 },
  { key: 'stats', label: 'Model Statistics', icon: Activity },
  { key: 'performance', label: 'Performance Analyzer', icon: Sparkles },
  { key: 'settings', label: 'Settings', icon: Settings },
]

export default function App() {
  const [scene, setScene] = useState<THREE.Object3D>(() => createDemoScene())
  const [source, setSource] = useState('demo-scene.model')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [wireframe, setWireframe] = useState(false)
  const [showGrid, setShowGrid] = useState(true)
  const [background, setBackground] = useState('#07101d')
  const [activeNav, setActiveNav] = useState<NavKey>('viewer')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [toast, setToast] = useState('')
  const [sceneVersion, setSceneVersion] = useState(0)
  const [cameraResetKey, setCameraResetKey] = useState(0)
  const [update, setUpdate] = useState<ReleaseInfo | null>(null)
  const objects = useMemo(() => flattenScene(scene), [scene, selectedId, sceneVersion])
  const stats = useMemo(() => getStats(scene), [scene, selectedId, sceneVersion])
  const selected = useMemo(() => {
    let match: THREE.Object3D | null = null
    scene.traverse((object) => { if (object.userData.viewerId === selectedId) match = object })
    return match
  }, [scene, selectedId, sceneVersion])

  useEffect(() => {
    const controller = new AbortController()
    fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' }, signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((release) => {
        if (!release?.tag_name) return
        const version = String(release.tag_name).replace(/^v/, '')
        if (version === CURRENT_VERSION) return
        const apk = Array.isArray(release.assets) ? release.assets.find((asset: { name?: string }) => asset.name?.endsWith('.apk')) : null
        setUpdate({ version, name: release.name || `Model Viewer ${version}`, notes: release.body || 'Bug fixes and improvements.', url: release.html_url, downloadUrl: apk?.browser_download_url || release.html_url })
      })
      .catch(() => undefined)
    return () => controller.abort()
  }, [])

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2800) }

  async function handleImport(file?: File) {
    if (!file) return
    try {
      const loaded = await loadModelFile(file)
      setScene(loaded.root)
      setSource(loaded.source)
      setSelectedId(null)
      setActiveNav('viewer')
      notify(`${file.name} loaded locally`)
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Unable to load this model')
    }
  }

  function toggleVisibility(id: string) {
    scene.traverse((object) => { if (object.userData.viewerId === id) object.visible = !object.visible })
    setSceneVersion((version) => version + 1)
    setSelectedId(id)
  }

  function resetScene() {
    setScene(createDemoScene())
    setSource('demo-scene.model')
    setSelectedId(null)
    setSceneVersion((version) => version + 1)
    setCameraResetKey((key) => key + 1)
    notify('Demo workspace restored')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="mobile-menu-button" onClick={() => setMobileMenu((state) => !state)}>{mobileMenu ? <X size={19} /> : <Menu size={19} />}</button>
        <div className="brand-lockup"><img src="/assets/model-viewer-logo.png" alt="Model Viewer logo" /><div><strong>MODEL <span>VIEWER</span></strong><small>3D DEVELOPMENT WORKSPACE</small></div></div>
        <div className="topbar-context"><span className="status-pill"><span className="live-dot" /> LOCAL SESSION</span><span className="slash">/</span><span>{source}</span></div>
        <label className="import-button"><Upload size={15} /> Import model<input type="file" accept=".glb,.gltf,.rbxm,.rbxmx" onChange={(event) => { void handleImport(event.target.files?.[0]); event.currentTarget.value = '' }} /></label>
      </header>
      <div className="app-body">
        <aside className={`nav-rail ${mobileMenu ? 'mobile-open' : ''}`}>
          <div className="nav-section-label">WORKSPACE</div>
          {navItems.map(({ key, label, icon: Icon }) => <button key={key} className={`nav-item ${activeNav === key ? 'active' : ''}`} onClick={() => { setActiveNav(key); setMobileMenu(false) }}><Icon size={17} /><span>{label}</span>{key === 'viewer' && <span className="nav-active-indicator" />}</button>)}
          <div className="nav-divider" />
          <div className="nav-tip"><Brush size={15} /><div><strong>Local-first by design</strong><span>Your files stay on this device.</span></div></div>
          <div className="nav-footer"><span className="version-dot" /> v0.2.0 · BUILD 002</div>
        </aside>
        <main className="main-content">
          {update && <UpdateBanner update={update} />}
          {activeNav === 'home' ? <HomeView onImport={handleImport} onOpen={() => setActiveNav('viewer')} /> : activeNav === 'viewer' || activeNav === 'studio' ? <>
            <div className="workspace-header"><div><span className="eyebrow">{activeNav === 'viewer' ? 'MODEL VIEWER' : 'STUDIO MODE'}</span><h1>{activeNav === 'viewer' ? 'Inspect your model.' : 'Work inside the scene.'}</h1></div><div className="workspace-tools"><button className={`toggle-button ${wireframe ? 'on' : ''}`} onClick={() => setWireframe((state) => !state)}><ScanIcon /> Wireframe</button><button className={`toggle-button ${showGrid ? 'on' : ''}`} onClick={() => setShowGrid((state) => !state)}><Grid3X3 size={14} /> Grid</button><label className="color-control">BG <input type="color" value={background} onChange={(event) => setBackground(event.target.value)} /></label></div></div>
            <div className="workspace-grid"><Explorer objects={objects} selectedId={selectedId} onSelect={setSelectedId} onToggleVisibility={toggleVisibility} /><Viewport scene={scene} selectedId={selectedId} wireframe={wireframe} showGrid={showGrid} background={background} resetKey={cameraResetKey} onSelect={setSelectedId} onReset={() => { setCameraResetKey((key) => key + 1); notify('Camera reset') }} /><Inspector selected={selected} stats={stats} source={source} /></div>
          </> : <FeatureNotice kind={activeNav} onOpenViewer={() => setActiveNav('viewer')} />}
        </main>
      </div>
      {toast && <div className="toast"><span className="live-dot" />{toast}</div>}
    </div>
  )
}

function UpdateBanner({ update }: { update: ReleaseInfo }) {
  const summary = update.notes.split('\n').find(Boolean) || 'Bug fixes and improvements are ready.'
  return <section className="update-banner" aria-label="Application update available"><div><span className="eyebrow">UPDATE AVAILABLE</span><strong>{update.name}</strong><p>{summary}</p></div><a className="update-action" href={update.downloadUrl} target="_blank" rel="noreferrer"><Download size={15} /> Download v{update.version}</a><a className="update-release-link" href={update.url} target="_blank" rel="noreferrer">Release notes</a></section>
}

function ScanIcon() { return <MousePointer2 size={14} /> }

const capabilityNotes: Record<Exclude<NavKey, 'home' | 'viewer' | 'studio'>, { label: string; title: string; body: string; next: string }> = {
  geometry: { label: 'GEOMETRY INSPECTOR', title: 'Geometry inspection is next.', body: 'The current viewer already reports mesh, vertex, triangle, material, texture, dimension, and complexity totals. Vertex, edge, face, normal, and UV drill-down is planned for the next inspection milestone.', next: 'Planned: topology drill-down' },
  scripts: { label: 'SCRIPT VIEWER', title: 'Scripts stay read-only until parsing lands.', body: 'Imported scripts are never executed. Roblox RBXM/RBXMX parsing and safe Lua/Luau inspection will be added as a dedicated milestone with explicit support boundaries.', next: 'Planned: Roblox parser + Luau viewer' },
  stats: { label: 'MODEL STATISTICS', title: 'Live statistics are already in the inspector.', body: 'Select objects in the Model Viewer workspace to see the current scene totals, dimensions, materials, textures, attachments, and estimated complexity.', next: 'Available now: live scene health' },
  performance: { label: 'PERFORMANCE ANALYZER', title: 'Performance analysis is being staged.', body: 'The viewer currently surfaces estimated complexity from object and triangle counts. High-poly, large-texture, and bottleneck recommendations are planned next.', next: 'Planned: optimization recommendations' },
  settings: { label: 'SETTINGS', title: 'Settings will follow the workspace foundation.', body: 'This milestone keeps the app local-first and privacy-focused by default. Persistent preferences, shortcuts, themes, and optional integrations will be added here.', next: 'Planned: preferences + integrations' },
}

function FeatureNotice({ kind, onOpenViewer }: { kind: Exclude<NavKey, 'home' | 'viewer' | 'studio'>; onOpenViewer: () => void }) {
  const note = capabilityNotes[kind]
  return <div className="feature-notice"><span className="eyebrow">{note.label}</span><h1>{note.title}</h1><p>{note.body}</p><div className="feature-notice-footer"><span><span className="live-dot" /> {note.next}</span><button className="secondary-cta" onClick={onOpenViewer}><Box size={16} /> Open viewer workspace</button></div></div>
}

function HomeView({ onImport, onOpen }: { onImport: (file?: File) => void; onOpen: () => void }) {
  return <div className="home-view"><div className="home-hero"><div className="hero-copy"><span className="eyebrow">MODEL VIEWER / 001</span><h1>Understand every<br /><em>surface, mesh, and axis.</em></h1><p>A serious 3D inspection workspace for developers. Open a model, trace its structure, and keep every asset local to your browser.</p><div className="hero-actions"><label className="primary-cta"><Upload size={17} /> Drop a model to begin<input type="file" accept=".glb,.gltf,.rbxm,.rbxmx" onChange={(event) => { onImport(event.target.files?.[0]); event.currentTarget.value = '' }} /></label><button className="secondary-cta" onClick={onOpen}><FolderOpen size={16} /> Open demo scene</button></div><div className="format-note"><span>SUPPORTED NOW</span><strong>GLB</strong><strong>GLTF</strong><span className="muted">RBXM / RBXMX in development</span></div></div><div className="hero-orbit"><div className="orbit-ring orbit-ring-one" /><div className="orbit-ring orbit-ring-two" /><div className="hero-cube"><span /><span /><span /></div><div className="axis axis-x">X</div><div className="axis axis-y">Y</div><div className="axis axis-z">Z</div></div></div><div className="home-bottom"><div><span className="eyebrow">CORE WORKSPACE</span><h2>Built for inspection, not just viewing.</h2></div><div className="home-metrics"><div><strong>01</strong><span>Local-first importing</span></div><div><strong>02</strong><span>Scene graph visibility</span></div><div><strong>03</strong><span>Responsive by default</span></div></div></div></div>
}
