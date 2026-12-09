import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

export type SceneObject = {
  id: string
  name: string
  type: string
  depth: number
  visible: boolean
  children: number
}

export type SceneStats = {
  objects: number
  meshes: number
  vertices: number
  triangles: number
  materials: number
  textures: number
  attachments: number
  dimensions: [number, number, number]
  complexity: 'Low' | 'Moderate' | 'High'
}

let idCounter = 0
export const nextId = () => `node-${++idCounter}`

export function tagScene(root: THREE.Object3D) {
  root.traverse((object) => {
    if (!object.userData.viewerId) object.userData.viewerId = nextId()
    if (!object.name) object.name = object.type === 'Mesh' ? 'Mesh' : object.type
  })
  return root
}

export function createDemoScene() {
  const root = new THREE.Group()
  root.name = 'Model Viewer Demo'

  const hero = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2.2, 2.8),
    new THREE.MeshStandardMaterial({ color: '#2586ff', metalness: 0.28, roughness: 0.3 }),
  )
  hero.name = 'Hero Cube'
  hero.position.y = 1.1
  root.add(hero)

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.4, 0.045, 12, 96),
    new THREE.MeshStandardMaterial({ color: '#20c8ff', emissive: '#063c59', metalness: 0.6, roughness: 0.22 }),
  )
  ring.name = 'Orbit Ring'
  ring.rotation.x = Math.PI / 2.7
  ring.position.y = 0.9
  root.add(ring)

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.65, 1.8, 0.28, 48),
    new THREE.MeshStandardMaterial({ color: '#17263d', metalness: 0.65, roughness: 0.36 }),
  )
  base.name = 'Display Base'
  base.position.y = -0.15
  root.add(base)

  return tagScene(root)
}

export async function loadModelFile(file: File) {
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (ext !== 'glb' && ext !== 'gltf') {
    throw new Error('This milestone supports GLB and GLTF. RBXM/RBXMX parsing is planned for a later milestone.')
  }

  const url = URL.createObjectURL(file)
  try {
    const gltf = await new GLTFLoader().loadAsync(url)
    const root = tagScene(gltf.scene)
    root.updateMatrixWorld(true)
    const center = new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3())
    root.position.sub(center)
    root.name = root.name || file.name.replace(/\.(glb|gltf)$/i, '')
    return { root, source: file.name }
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function flattenScene(root: THREE.Object3D) {
  const result: SceneObject[] = []
  root.traverse((object) => {
    let depth = 0
    let parent = object.parent
    while (parent) {
      depth += 1
      parent = parent.parent
    }
    result.push({
      id: object.userData.viewerId,
      name: object.name || object.type,
      type: object.type,
      depth,
      visible: object.visible,
      children: object.children.length,
    })
  })
  return result
}

export function getStats(root: THREE.Object3D): SceneStats {
  const box = new THREE.Box3().setFromObject(root)
  const size = box.getSize(new THREE.Vector3())
  let objects = 0
  let meshes = 0
  let vertices = 0
  let triangles = 0
  let attachments = 0
  const materials = new Set<THREE.Material>()
  const textures = new Set<THREE.Texture>()

  root.traverse((object) => {
    objects += 1
    if (object.type === 'Attachment') attachments += 1
    if ((object as THREE.Mesh).isMesh) {
      meshes += 1
      const mesh = object as THREE.Mesh
      const geometry = mesh.geometry
      const position = geometry.getAttribute('position')
      vertices += position?.count ?? 0
      triangles += geometry.index ? geometry.index.count / 3 : (position?.count ?? 0) / 3
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      list.forEach((material) => {
        if (!material) return
        materials.add(material)
        Object.values(material).forEach((value) => {
          if (value instanceof THREE.Texture) textures.add(value)
        })
      })
    }
  })

  const complexity = triangles > 250000 || objects > 500 ? 'High' : triangles > 50000 || objects > 100 ? 'Moderate' : 'Low'
  return {
    objects,
    meshes,
    vertices: Math.round(vertices),
    triangles: Math.round(triangles),
    materials: materials.size,
    textures: textures.size,
    attachments,
    dimensions: [size.x, size.y, size.z],
    complexity,
  }
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)
}

export function formatDimension(value: number) {
  return `${value.toFixed(2)} m`
}
