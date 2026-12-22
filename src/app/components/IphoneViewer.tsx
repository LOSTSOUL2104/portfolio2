import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const FINISHES = [
  { id: 'natural', label: 'Natural Titanium', hex: '#8F8A81', swatch: '#b9b4aa', img: '/models/yellow.jpg' },
  { id: 'blue', label: 'Blue Titanium', hex: '#53596E', swatch: '#5f6f8f', img: '/models/blue.jpg' },
  { id: 'white', label: 'White Titanium', hex: '#C9C8C2', swatch: '#e5e4df', img: '/models/white.jpg' },
  { id: 'black', label: 'Black Titanium', hex: '#454749', swatch: '#2e3033', img: '/models/black.jpg' },
] as const

const SIZES = [
  { label: '6.1"', scale: 0.92 },
  { label: '6.7"', scale: 1 },
] as const

// Materials preserved verbatim from the original TrinityPhone GLB config
const EXCLUDED_MATERIALS = new Set([
  'zFdeDaGNRwzccye',
  'ujsvqBWRMnqdwPx',
  'hUlRcbieVuIiOXG',
  'jlzuBkUzuJqgiAK',
  'xNrofRCqOXXHVZt',
])

const SCREEN_MESH_NAME = 'xXDHkMplTIDAXLN'

export default function IphoneViewer() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [finishIdx, setFinishIdx] = useState(0)
  const [sizeIdx, setSizeIdx] = useState(1)
  const [autoRotate, setAutoRotate] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const stateRef = useRef({
    materials: [] as THREE.MeshStandardMaterial[],
    screenMesh: null as THREE.Mesh | null,
    modelRoot: null as THREE.Group | null,
    controls: null as OrbitControls | null,
    camera: null as THREE.PerspectiveCamera | null,
    textureLoader: null as THREE.TextureLoader | null,
    textureCache: new Map<string, THREE.Texture>(),
    targetScale: 1,
    initialCamPos: new THREE.Vector3(0.75, 0.2, 4.15),
  })

  // Mount Three.js scene once
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      setError('WebGL is not supported in this browser.')
      setLoading(false)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()

    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTex

    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    )
    camera.position.copy(stateRef.current.initialCamPos)
    stateRef.current.camera = camera

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enablePan = false
    controls.minDistance = 2.6
    controls.maxDistance = 6.5
    controls.autoRotate = true
    controls.autoRotateSpeed = 1.4
    stateRef.current.controls = controls

    // Studio key / rim lighting matching the original showcase
    const keyLight = new THREE.DirectionalLight('#ffffff', 2.2)
    keyLight.position.set(2.5, 4, 5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight('#dce7ff', 1.4)
    rimLight.position.set(-4, 2, -3)
    scene.add(rimLight)

    const fillLight = new THREE.AmbientLight('#f4f2ee', 0.45)
    scene.add(fillLight)

    const textureLoader = new THREE.TextureLoader()
    stateRef.current.textureLoader = textureLoader

    const modelRoot = new THREE.Group()
    scene.add(modelRoot)
    stateRef.current.modelRoot = modelRoot

    const dracoLoader = new DRACOLoader()
    dracoLoader.setDecoderPath('/draco/')

    const gltfLoader = new GLTFLoader()
    gltfLoader.setDRACOLoader(dracoLoader)
    let disposed = false

    gltfLoader.load(
      '/models/iphone.glb',
      (gltf) => {
        if (disposed) return
        const phone = gltf.scene

        // Normalize bounding box to a consistent centered height of ~2.1 units
        const box = new THREE.Box3().setFromObject(phone)
        const size = box.getSize(new THREE.Vector3())
        const center = box.getCenter(new THREE.Vector3())
        const maxDim = Math.max(size.x, size.y, size.z) || 1
        const scale = 2.15 / maxDim
        phone.scale.setScalar(scale)
        phone.position.set(-center.x * scale, -center.y * scale, -center.z * scale)

        const tintable: THREE.MeshStandardMaterial[] = []
        const seenMat = new Set<string>()

        phone.traverse((child) => {
          if (!(child instanceof THREE.Mesh)) return
          if (child.name === SCREEN_MESH_NAME) {
            stateRef.current.screenMesh = child
            return
          }
          const mats = Array.isArray(child.material) ? child.material : [child.material]
          for (const mat of mats) {
            if (
              mat instanceof THREE.MeshStandardMaterial &&
              !EXCLUDED_MATERIALS.has(mat.name) &&
              !seenMat.has(mat.uuid)
            ) {
              seenMat.add(mat.uuid)
              tintable.push(mat)
            }
          }
        })

        stateRef.current.materials = tintable
        modelRoot.add(phone)

        // Apply initial finish immediately
        const initial = FINISHES[0]
        tintable.forEach((m) => {
          m.color.set(initial.hex)
          m.needsUpdate = true
        })
        applyScreenTexture(initial.img)
        setLoading(false)
      },
      undefined,
      (err) => {
        console.error('Failed to load iPhone GLB:', err)
        if (!disposed) {
          setError('Could not load 3D model.')
          setLoading(false)
        }
      }
    )

    function applyScreenTexture(src: string) {
      const mesh = stateRef.current.screenMesh
      const loader = stateRef.current.textureLoader
      if (!mesh || !loader) return

      const setMat = (tex: THREE.Texture) => {
        tex.colorSpace = THREE.SRGBColorSpace
        tex.needsUpdate = true
        if (mesh.material instanceof THREE.MeshStandardMaterial) {
          mesh.material = new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.4,
            metalness: 0.05,
          })
        } else {
          mesh.material = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 })
        }
      }

      const cached = stateRef.current.textureCache.get(src)
      if (cached) {
        setMat(cached)
        return
      }
      loader.load(src, (tex) => {
        if (disposed) {
          tex.dispose()
          return
        }
        stateRef.current.textureCache.set(src, tex)
        setMat(tex)
      })
    }

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth
      const h = Math.max(container.clientHeight, 1)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    resizeObserver.observe(container)

    let rafId = 0
    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const current = modelRoot.scale.x
      const target = stateRef.current.targetScale
      if (Math.abs(current - target) > 0.001) {
        const next = current + (target - current) * 0.1
        modelRoot.scale.setScalar(next)
      }
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      dracoLoader.dispose()
      controls.dispose()
      envTex.dispose()
      pmrem.dispose()
      stateRef.current.textureCache.forEach((t) => t.dispose())
      stateRef.current.textureCache.clear()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  // Sync finish color + screen texture
  useEffect(() => {
    const finish = FINISHES[finishIdx]
    const s = stateRef.current
    if (!s.materials.length && !s.screenMesh) return

    s.materials.forEach((m) => {
      m.color.set(finish.hex)
      m.needsUpdate = true
    })

    if (s.screenMesh && s.textureLoader) {
      const apply = (tex: THREE.Texture) => {
        tex.colorSpace = THREE.SRGBColorSpace
        const nextMat = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.4,
          metalness: 0.05,
        })
        if (s.screenMesh) s.screenMesh.material = nextMat
      }
      const cached = s.textureCache.get(finish.img)
      if (cached) {
        apply(cached)
      } else {
        s.textureLoader.load(finish.img, (tex) => {
          s.textureCache.set(finish.img, tex)
          apply(tex)
        })
      }
    }
  }, [finishIdx])

  // Sync size scale
  useEffect(() => {
    stateRef.current.targetScale = SIZES[sizeIdx].scale
  }, [sizeIdx])

  // Sync auto-rotate
  useEffect(() => {
    if (stateRef.current.controls) {
      stateRef.current.controls.autoRotate = autoRotate
    }
  }, [autoRotate])

  const finish = FINISHES[finishIdx]

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[32px] bg-[radial-gradient(circle_at_50%_38%,#f4f4f6_0%,#d9d7e0_65%,#c8c5d2_100%)]">
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {loading && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 text-[13px] text-[#3a3a44]">
          <span className="size-6 animate-spin rounded-full border-2 border-[#3a3a44]/20 border-t-[#14171f]" />
          Loading interactive 3D iPhone...
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-[14px] text-[#3a3a44]">
          {error}
        </div>
      )}

      {/* Top badge */}
      <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-2 rounded-full bg-white/75 px-3.5 py-1.5 text-[12px] font-medium text-[#14171f] shadow-sm backdrop-blur-md">
        <span className="size-2 rounded-full bg-emerald-600" />
        Interactive 3D &middot; Drag to orbit, scroll to zoom
      </div>

      {/* Bottom control dock */}
      <div className="absolute bottom-5 left-1/2 flex w-[calc(100%-2.5rem)] max-w-xl -translate-x-1/2 flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/80 px-4 py-2.5 text-[12.5px] text-[#14171f] shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-2">
          {FINISHES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFinishIdx(idx)}
              aria-label={item.label}
              title={item.label}
              style={{ backgroundColor: item.swatch }}
              className={`size-6 rounded-full border transition ${
                idx === finishIdx
                  ? 'scale-110 border-[#14171f] ring-2 ring-[#14171f]/25'
                  : 'border-black/15 hover:scale-105'
              }`}
            />
          ))}
          <span className="ml-1 hidden font-medium text-[#3a3a44] sm:inline">{finish.label}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full bg-black/[0.06] p-0.5">
            {SIZES.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setSizeIdx(idx)}
                className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium transition ${
                  idx === sizeIdx ? 'bg-[#14171f] text-white' : 'text-[#3a3a44] hover:text-[#14171f]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition ${
              autoRotate
                ? 'border-[#14171f] bg-[#14171f] text-white'
                : 'border-black/15 bg-white/70 text-[#14171f]'
            }`}
          >
            {autoRotate ? 'Spin: On' : 'Spin: Off'}
          </button>

          <button
            type="button"
            onClick={() => {
              stateRef.current.camera?.position.copy(stateRef.current.initialCamPos)
              stateRef.current.controls?.target.set(0, 0, 0)
              stateRef.current.controls?.update()
            }}
            className="rounded-full border border-black/15 bg-white/70 px-2.5 py-1 text-[11.5px] font-medium text-[#14171f] transition hover:bg-white"
          >
            Reset
          </button>
        </div>
      </div>

      {/* License attribution */}
      <a
        href="https://sketchfab.com/Polyman_3D"
        target="_blank"
        rel="noreferrer"
        className="absolute right-5 top-5 hidden rounded-full bg-white/65 px-2.5 py-1 text-[10.5px] text-[#454749] backdrop-blur-md hover:bg-white sm:inline-block"
      >
        3D model: Polyman (CC-BY-4.0)
      </a>
    </div>
  )
}
