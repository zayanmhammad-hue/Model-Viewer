import { useMemo, useState } from 'react'
import { ChevronDown, ChevronRight, Eye, EyeOff, FolderTree, Search, Box } from 'lucide-react'
import type { SceneObject } from '../lib/scene'

type Props = {
  objects: SceneObject[]
  selectedId: string | null
  onSelect: (id: string) => void
  onToggleVisibility: (id: string) => void
}

export function Explorer({ objects, selectedId, onSelect, onToggleVisibility }: Props) {
  const [query, setQuery] = useState('')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const visibleObjects = useMemo(() => {
    const filtered = objects.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()))
    const rendered: SceneObject[] = []
    const collapsedAncestors: boolean[] = []
    filtered.forEach((item) => {
      collapsedAncestors.length = item.depth
      if (!collapsedAncestors.some(Boolean)) rendered.push(item)
      collapsedAncestors[item.depth] = Boolean(collapsed[item.id])
    })
    return rendered
  }, [objects, query, collapsed])

  return (
    <aside className="panel explorer-panel">
      <div className="panel-heading"><div><span className="eyebrow">SCENE GRAPH</span><h2>Object Explorer</h2></div><FolderTree size={17} /></div>
      <div className="search-field"><Search size={14} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search objects" /></div>
      <div className="tree-list">
        {visibleObjects.map((item) => {
          const isCollapsed = collapsed[item.id]
          return (
            <div key={item.id} className={`tree-row ${selectedId === item.id ? 'is-selected' : ''}`} style={{ paddingLeft: 10 + item.depth * 15 }} onClick={() => onSelect(item.id)}>
              <button className="tree-caret" onClick={(event) => { event.stopPropagation(); setCollapsed((state) => ({ ...state, [item.id]: !state[item.id] })) }}>
                {item.children > 0 ? (isCollapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />) : <span className="tree-spacer" />}
              </button>
              <Box size={13} className={item.type === 'Mesh' ? 'mesh-icon' : ''} />
              <span className="tree-name">{item.name}</span>
              <button className="visibility-button" onClick={(event) => { event.stopPropagation(); onToggleVisibility(item.id) }} title={item.visible ? 'Hide object' : 'Show object'}>
                {item.visible ? <Eye size={13} /> : <EyeOff size={13} />}
              </button>
            </div>
          )
        })}
        {visibleObjects.length === 0 && <div className="empty-state">No matching objects.</div>}
      </div>
      <div className="panel-footer">{objects.length} nodes · local scene</div>
    </aside>
  )
}
