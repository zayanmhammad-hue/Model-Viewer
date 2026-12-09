import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Grid, OrbitControls, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { RotateCcw, ScanLine } from 'lucide-react'
import { tagScene } from '../lib/scene'

type Props = {
  scene: THREE.Object3D
  selectedId: string | null
  wireframe: boolean
  showGrid: boolean
  background: string
  resetKey: number
  onSelect: (id: string) => void
  onReset: () => void
}

function SceneContent({ scene, selectedId, wireframe, onSelect }: Pick<Props, 'scene' | 'selectedId' | 'wireframe' | 'onSelect'>) {
  const { camera } = useThree()
  const ref = useRef<THREE.Object3D>(scene)
  const selectedRef = useRef<string | null>(null)

  useEffect(() => {
    tagScene(scene)
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh) return
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      materials.forEach((material) => {
        const renderMaterial = material as THREE.Material & { wireframe?: boolean }
        renderMaterial.wireframe = wireframe
        if (!material.userData.viewerOriginalEmissive && 'emissive' in material) {
          material.userData.viewerOriginalEmissive = (material as THREE.MeshStandardMaterial).emissive.getHex()
        }
        if ('emissive' in material) {
          const isSelected = object.userData.viewerId === selectedId
          ;(material as THREE.MeshStandardMaterial).emissive.setHex(isSelected ? 0x20c8ff : material.userData.viewerOriginalEmissive ?? 0)
          ;(material as THREE.MeshStandardMaterial).emissiveIntensity = isSelected ? 0.7 : 0.08
        }
      })
    })
    selectedRef.current = selectedId
  }, [scene, selectedId, wireframe])

  useEffect(() => {
    camera.position.set(5.8, 4.6, 6.4)
    camera.lookAt(0, 1, 0)
  }, [camera, scene])

  return (
    <primitive
      ref={ref}
      object={scene}
      onClick={(event: { stopPropagation: () => void; object: THREE.Object3D }) => {
        event.stopPropagation()
        const id = event.object.userData.viewerId
        if (id) onSelect(id)
      }}
    />
  )
}

export function Viewport({ scene, selectedId, wireframe, showGrid, background, resetKey, onSelect, onReset }: Props) {
  const controlsRef = useRef<any>(null)
  useEffect(() => {
    if (resetKey === 0 || !controlsRef.current) return
    controlsRef.current.target.set(0, 1, 0)
    controlsRef.current.reset()
  }, [resetKey])
  const key = useMemo(() => scene.userData.viewerId || scene.uuid, [scene])
  return (
    <section className="viewport-shell">
      <div className="viewport-toolbar">
        <div className="viewport-mode"><span className="live-dot" /> LIVE VIEWPORT</div>
        <div className="viewport-actions">
          <button className="tool-button" onClick={onReset} title="Reset camera"><RotateCcw size={15} /> Reset</button>
          <button className="tool-button" title="Current renderer"><ScanLine size={15} /> WebGL</button>
        </div>
      </div>
      <div className="viewport-canvas" style={{ background }}>
        <Canvas key={key} dpr={[1, 2]} gl={{ antialias: true }}>
          <PerspectiveCamera makeDefault fov={42} position={[5.8, 4.6, 6.4]} />
          <color attach="background" args={[background]} />
          <ambientLight intensity={1.5} />
          <directionalLight position={[4, 8, 5]} intensity={3.4} color="#dff7ff" />
          <directionalLight position={[-4, 2, -3]} intensity={1.2} color="#2676ff" />
          {showGrid && <Grid args={[20, 20]} cellColor="#16314a" sectionColor="#20c8ff" fadeDistance={20} infiniteGrid />}
          <SceneContent scene={scene} selectedId={selectedId} wireframe={wireframe} onSelect={onSelect} />
          <OrbitControls ref={controlsRef} makeDefault enableDamping dampingFactor={0.08} minDistance={2} maxDistance={22} target={[0, 1, 0]} />
        </Canvas>
        <div className="viewport-hud"><span>ORBIT</span><span>•</span><span>SCROLL TO ZOOM</span><span>•</span><span>SHIFT + DRAG TO PAN</span></div>
      </div>
    </section>
  )
}
