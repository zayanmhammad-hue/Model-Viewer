import { Activity, Box, Cpu, Layers3, Paperclip, Ruler, Scan, SlidersHorizontal } from 'lucide-react'
import * as THREE from 'three'
import { formatDimension, formatNumber, type SceneStats } from '../lib/scene'

type Props = { selected: THREE.Object3D | null; stats: SceneStats; source: string }

export function Inspector({ selected, stats, source }: Props) {
  return (
    <aside className="inspector-stack">
      <section className="panel inspector-panel">
        <div className="panel-heading"><div><span className="eyebrow">INSPECTOR</span><h2>{selected?.name || 'Scene properties'}</h2></div><SlidersHorizontal size={17} /></div>
        <div className="property-list">
          <div className="property-row"><span>Type</span><strong>{selected?.type || 'Scene'}</strong></div>
          <div className="property-row"><span>Visibility</span><strong>{selected?.visible === false ? 'Hidden' : 'Visible'}</strong></div>
          <div className="property-row"><span>Position</span><strong className="mono">{selected ? selected.position.toArray().map((v) => v.toFixed(2)).join(' / ') : '—'}</strong></div>
          <div className="property-row"><span>Rotation</span><strong className="mono">{selected ? [selected.rotation.x, selected.rotation.y, selected.rotation.z].map((v) => `${(v * 180 / Math.PI).toFixed(1)}°`).join(' / ') : '—'}</strong></div>
          <div className="property-row"><span>Children</span><strong>{selected?.children.length ?? 0}</strong></div>
        </div>
      </section>
      <section className="panel stats-panel">
        <div className="panel-heading"><div><span className="eyebrow">SCENE HEALTH</span><h2>Model statistics</h2></div><Activity size={17} /></div>
        <div className="stat-grid">
          <Stat icon={<Box size={14} />} label="Objects" value={formatNumber(stats.objects)} />
          <Stat icon={<Layers3 size={14} />} label="Meshes" value={formatNumber(stats.meshes)} />
          <Stat icon={<Scan size={14} />} label="Triangles" value={formatNumber(stats.triangles)} />
          <Stat icon={<Cpu size={14} />} label="Vertices" value={formatNumber(stats.vertices)} />
          <Stat icon={<SlidersHorizontal size={14} />} label="Materials" value={formatNumber(stats.materials)} />
          <Stat icon={<Layers3 size={14} />} label="Textures" value={formatNumber(stats.textures)} />
          <Stat icon={<Paperclip size={14} />} label="Attachments" value={formatNumber(stats.attachments)} />
          <Stat icon={<Ruler size={14} />} label="Dimensions" value={stats.dimensions.map(formatDimension).join(' × ')} wide />
        </div>
        <div className="complexity-row"><span>Estimated complexity</span><strong className={`complexity-${stats.complexity.toLowerCase()}`}>{stats.complexity}</strong></div>
      </section>
      <section className="panel asset-panel"><span className="eyebrow">ASSET SOURCE</span><div className="asset-name">{source}</div><p>Processed locally in this browser. No model data is uploaded.</p></section>
    </aside>
  )
}

function Stat({ icon, label, value, wide = false }: { icon: React.ReactNode; label: string; value: string; wide?: boolean }) {
  return <div className={`stat-card ${wide ? 'wide' : ''}`}><span className="stat-icon">{icon}</span><span className="stat-label">{label}</span><strong>{value}</strong></div>
}
