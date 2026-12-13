import { useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { useTheme } from '../../../hooks/useTheme.ts'

type HeroScene3DProps = {
  fallback?: ReactNode
}

function readCssColor(varName: string, fallbackHex: string): THREE.Color {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim()
  try {
    return new THREE.Color(value || fallbackHex)
  } catch {
    return new THREE.Color(fallbackHex)
  }
}

export function HeroScene3D({ fallback }: HeroScene3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const { theme } = useTheme()

  const [webglSupported] = useState(() => {
    if (typeof document === 'undefined') return false
    try {
      const testCanvas = document.createElement('canvas')
      return Boolean(
        testCanvas.getContext('webgl2') || testCanvas.getContext('webgl')
      )
    } catch {
      return false
    }
  })

  useEffect(() => {
    const container = containerRef.current
    if (!container || !webglSupported) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    const primaryColor = readCssColor('--primary', '#087E75')
    const secondaryColor = readCssColor('--secondary', '#155E75')
    const accentColor = readCssColor('--decoration', '#72D8C8')
    const leafColor = readCssColor('--success', '#22C55E')
    const infoColor = readCssColor('--info', '#3855A6')

    const bottlePalette = [primaryColor, secondaryColor, accentColor, infoColor]
    let paletteIndex = 0
    let spinBoost = 0

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      50
    )
    camera.position.set(0, 0.25, 6.2)

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight, false)

    const canvas = renderer.domElement
    canvas.className = 'block h-full w-full'
    container.replaceChildren(canvas)

    const ambient = new THREE.AmbientLight(0xffffff, theme === 'dark' ? 1.15 : 1.35)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1)
    keyLight.position.set(4, 6, 5)
    scene.add(keyLight)

    const rimLight = new THREE.PointLight(primaryColor.clone(), 4.5, 16)
    rimLight.position.set(-3.5, 1.5, 3)
    scene.add(rimLight)

    const fillLight = new THREE.PointLight(secondaryColor.clone(), 2.6, 14)
    fillLight.position.set(3.5, -2.5, 2.5)
    scene.add(fillLight)

    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    // 1. Color-Shifting Frosted Pharmacy Bottle
    const bottleGroup = new THREE.Group()
    bottleGroup.position.set(-0.25, -0.15, 0)
    bottleGroup.rotation.z = -0.06
    rootGroup.add(bottleGroup)

    const bottleMat = new THREE.MeshStandardMaterial({
      color: primaryColor.clone(),
      roughness: 0.18,
      metalness: 0.12,
      transparent: true,
      opacity: 0.92,
    })

    const whiteMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F8FAFA'),
      roughness: 0.25,
      metalness: 0.05,
    })

    const bottleBodyGeo = new THREE.CylinderGeometry(0.76, 0.72, 1.65, 40)
    const bottleBody = new THREE.Mesh(bottleBodyGeo, bottleMat)
    bottleGroup.add(bottleBody)

    const shoulderGeo = new THREE.SphereGeometry(
      0.76,
      40,
      20,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2
    )
    const shoulder = new THREE.Mesh(shoulderGeo, bottleMat)
    shoulder.position.y = 0.82
    shoulder.scale.set(1, 0.42, 1)
    bottleGroup.add(shoulder)

    const capGeo = new THREE.CylinderGeometry(0.54, 0.56, 0.42, 32)
    const cap = new THREE.Mesh(capGeo, whiteMat)
    cap.position.y = 1.24
    bottleGroup.add(cap)

    const crossVGeo = new THREE.BoxGeometry(0.18, 0.62, 0.08)
    const crossHGeo = new THREE.BoxGeometry(0.62, 0.18, 0.08)
    const crossV = new THREE.Mesh(crossVGeo, whiteMat)
    const crossH = new THREE.Mesh(crossHGeo, whiteMat)
    crossV.position.set(0, 0.05, 0.75)
    crossH.position.set(0, 0.05, 0.75)
    bottleGroup.add(crossV, crossH)

    // 2. Two-Tone Floating Capsule
    const capsuleGroup = new THREE.Group()
    capsuleGroup.position.set(-1.35, 0.55, 0.8)
    capsuleGroup.rotation.set(0.35, 0.2, 0.72)
    rootGroup.add(capsuleGroup)

    const capsuleMat = new THREE.MeshStandardMaterial({
      color: primaryColor.clone(),
      roughness: 0.15,
      metalness: 0.14,
    })
    const halfCylGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.36, 28)
    const halfSphereGeo = new THREE.SphereGeometry(0.26, 28, 16)

    const capTopCyl = new THREE.Mesh(halfCylGeo, capsuleMat)
    capTopCyl.position.y = 0.18
    const capTopDome = new THREE.Mesh(halfSphereGeo, capsuleMat)
    capTopDome.position.y = 0.36

    const capBotCyl = new THREE.Mesh(halfCylGeo, whiteMat)
    capBotCyl.position.y = -0.18
    const capBotDome = new THREE.Mesh(halfSphereGeo, whiteMat)
    capBotDome.position.y = -0.36

    capsuleGroup.add(capTopCyl, capTopDome, capBotCyl, capBotDome)

    // 3. Floating Tablet, Orbit Ring & Spheres
    const tabletGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.16, 36)
    const tablet = new THREE.Mesh(tabletGeo, whiteMat)
    tablet.position.set(1.25, -0.58, 0.7)
    tablet.rotation.set(0.95, 0.3, -0.4)
    rootGroup.add(tablet)

    const orbitRingGeo = new THREE.TorusGeometry(1.75, 0.028, 16, 96)
    const orbitRingMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      roughness: 0.25,
      metalness: 0.2,
      transparent: true,
      opacity: 0.75,
    })
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat)
    orbitRing.rotation.set(1.18, 0.38, 0.2)
    rootGroup.add(orbitRing)

    const beadGeo = new THREE.SphereGeometry(0.14, 24, 24)
    const beadMat = new THREE.MeshStandardMaterial({
      color: leafColor,
      roughness: 0.2,
      metalness: 0.1,
    })
    const bead1 = new THREE.Mesh(beadGeo, beadMat)
    bead1.position.set(1.45, 0.82, 0.2)
    const bead2 = new THREE.Mesh(beadGeo, capsuleMat)
    bead2.scale.setScalar(0.75)
    bead2.position.set(-1.35, -0.85, 0.4)
    rootGroup.add(bead1, bead2)

    let pointerX = 0
    let pointerY = 0
    let scrollProgress = Math.min(window.scrollY / 500, 1)
    let clickedOnce = false

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    }

    const handlePointerLeave = () => {
      pointerX = 0
      pointerY = 0
    }

    const handleClick = () => {
      clickedOnce = true
      paletteIndex = (paletteIndex + 1) % bottlePalette.length
      spinBoost += Math.PI * 2
    }

    const handleScroll = () => {
      scrollProgress = Math.min(Math.max(window.scrollY / 500, 0), 1)
    }

    container.addEventListener('pointermove', handlePointerMove)
    container.addEventListener('pointerleave', handlePointerLeave)
    container.addEventListener('click', handleClick)
    window.addEventListener('scroll', handleScroll, { passive: true })

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (!width || !height) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    })
    resizeObserver.observe(container)

    let frameId = 0
    const startTime = performance.now()
    const autoTintColor = new THREE.Color()

    const animate = (now: number) => {
      const elapsed = (now - startTime) / 1000

      if (!reducedMotion) {
        const targetRotY =
          pointerX * 0.35 +
          scrollProgress * 0.85 +
          Math.sin(elapsed * 0.5) * 0.12 +
          spinBoost
        const targetRotX = pointerY * 0.2 - scrollProgress * 0.18
        rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.06
        rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.06

        bottleGroup.position.y = -0.15 + Math.sin(elapsed * 1.4) * 0.08
        capsuleGroup.position.y = 0.55 + Math.cos(elapsed * 1.7) * 0.12
        capsuleGroup.rotation.z = 0.72 + Math.sin(elapsed * 0.9) * 0.12
        tablet.position.y = -0.58 + Math.sin(elapsed * 1.5 + 1.2) * 0.09
        orbitRing.rotation.z = 0.2 + elapsed * 0.18

        // Smooth color shift: gentle automatic breath OR user-clicked palette shade
        const targetColor = clickedOnce
          ? bottlePalette[paletteIndex]
          : autoTintColor
              .copy(primaryColor)
              .lerp(secondaryColor, (Math.sin(elapsed * 0.45) + 1) * 0.5)

        bottleMat.color.lerp(targetColor, 0.04)
        capsuleMat.color.lerp(targetColor, 0.04)
        rimLight.color.lerp(targetColor, 0.04)
      }

      renderer.render(scene, camera)
      frameId = window.requestAnimationFrame(animate)
    }
    
    renderer.render(scene, camera)
    if (reducedMotion) {
      renderer.render(scene, camera)
    } else {
      frameId = window.requestAnimationFrame(animate)
    }

    return () => {
      window.cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      container.removeEventListener('pointermove', handlePointerMove)
      container.removeEventListener('pointerleave', handlePointerLeave)
      container.removeEventListener('click', handleClick)
      window.removeEventListener('scroll', handleScroll)

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose()
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose())
          } else {
            obj.material.dispose()
          }
        }
      })
      renderer.dispose()
    }
  }, [theme, webglSupported])

  if (!webglSupported) {
    return <>{fallback ?? null}</>
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative mx-auto h-67.5 w-full max-w-120 cursor-pointer sm:h-82.5"
    />
  )
}