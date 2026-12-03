import { useEffect, useRef, useState } from 'react'
import { Globe2, Pause, Play } from 'lucide-react'
import landPoints from './land-points.json'

const radians = Math.PI / 180
const turn = Math.PI * 2
const tilt = 17 * radians
const latitudeTilt = 13 * radians
const sinTilt = Math.sin(tilt)
const cosTilt = Math.cos(tilt)
const sinLatitude = Math.sin(latitudeTilt)
const cosLatitude = Math.cos(latitudeTilt)
const interval = 1000 / 24
const motionQuery = '(prefers-reduced-motion: reduce)'
const landColors = ['#9bcab275', '#a5dbaba3', '#c2edb6d4', '#ddf8cdec']

function toSphere(longitude, latitude) {
  const ring = Math.cos(latitude * radians)
  return [
    Math.sin(longitude * radians) * ring,
    Math.sin(latitude * radians),
    Math.cos(longitude * radians) * ring,
  ]
}

const land = landPoints.map(([longitude, latitude]) => toSphere(longitude, latitude))
const gridLines = [
  ...[-60, -30, 0, 30, 60].map((latitude) =>
    Array.from({ length: 73 }, (_, index) => toSphere(index * 5 - 180, latitude))),
  ...[-180, -135, -90, -45, 0, 45, 90, 135].map((longitude) =>
    Array.from({ length: 37 }, (_, index) => toSphere(longitude, index * 5 - 90))),
]

function drawGlobe(context, size, angle) {
  const center = size / 2
  const radius = size * 0.463
  const spinX = Math.cos(angle)
  const spinZ = Math.sin(angle)
  const project = ([x, y, z]) => {
    const sideways = x * spinX + z * spinZ
    const backwards = z * spinX - x * spinZ
    const vertical = y * cosLatitude - backwards * sinLatitude
    const depth = backwards * cosLatitude + y * sinLatitude
    return [
      center + (sideways * cosTilt + vertical * sinTilt) * radius,
      center - (vertical * cosTilt - sideways * sinTilt) * radius,
      depth,
    ]
  }

  context.clearRect(0, 0, size, size)
  const shading = context.createRadialGradient(center - radius * .38, center - radius * .43, 0, center + radius * .14, center + radius * .12, radius * 1.18)
  shading.addColorStop(0, '#487b63')
  shading.addColorStop(.46, '#2b6050')
  shading.addColorStop(.77, '#193c36')
  shading.addColorStop(1, '#0b2323')
  context.beginPath()
  context.arc(center, center, radius, 0, turn)
  context.fillStyle = shading
  context.fill()

  context.beginPath()
  for (const line of gridLines) {
    let visible = false
    for (const point of line) {
      const [x, y, depth] = project(point)
      if (depth >= 0) {
        if (visible) context.lineTo(x, y)
        else context.moveTo(x, y)
      }
      visible = depth >= 0
    }
  }
  context.strokeStyle = '#a6e6b635'
  context.lineWidth = .75
  context.stroke()

  const bands = [[], [], [], []]
  for (const point of land) {
    const [x, y, depth] = project(point)
    if (depth > .02) bands[Math.min(3, Math.floor(depth * 4))].push([x, y, depth])
  }
  for (const [index, band] of bands.entries()) {
    context.beginPath()
    context.fillStyle = landColors[index]
    for (const [x, y, depth] of band) {
      const dot = size * (.0027 + depth * .0025)
      context.moveTo(x + dot, y)
      context.arc(x, y, dot, 0, turn)
    }
    context.fill()
  }

  const rim = context.createLinearGradient(center - radius, center - radius, center + radius, center + radius)
  rim.addColorStop(0, '#d7ffcfce')
  rim.addColorStop(.52, '#8bcdac75')
  rim.addColorStop(1, '#8bcdac3b')
  context.beginPath()
  context.arc(center, center, radius, 0, turn)
  context.strokeStyle = rim
  context.lineWidth = 1
  context.stroke()
}

export default function Globe() {
  const canvasRef = useRef(null)
  const angle = useRef(58 * radians)
  const [available, setAvailable] = useState(false)
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(motionQuery).matches)

  useEffect(() => {
    const media = window.matchMedia(motionQuery)
    const sync = () => setReducedMotion(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    let context
    try {
      context = canvas.getContext('2d')
    } catch {
      return undefined
    }
    if (!context) return undefined

    let visible = false
    let frame = 0
    let lastDraw
    let size = 0

    function draw() {
      if (size > 0) drawGlobe(context, size, angle.current)
    }

    function tick(time) {
      if (lastDraw === undefined) lastDraw = time
      const elapsed = time - lastDraw
      if (elapsed >= interval) {
        angle.current = (angle.current - elapsed * .00017) % turn
        draw()
        lastDraw = time
      }
      frame = requestAnimationFrame(tick)
    }

    function syncAnimation() {
      cancelAnimationFrame(frame)
      lastDraw = undefined
      if (!paused && !reducedMotion && visible && !document.hidden) frame = requestAnimationFrame(tick)
    }

    function resize() {
      const width = canvas.getBoundingClientRect().width
      if (!width) return
      const density = Math.min(window.devicePixelRatio || 1, 2)
      const pixels = Math.round(width * density)
      if (!pixels || (size === width && canvas.width === pixels)) return
      size = width
      canvas.width = pixels
      canvas.height = canvas.width
      const scale = canvas.width / size
      context.setTransform(scale, 0, 0, scale, 0, 0)
      draw()
      setAvailable(true)
    }

    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncAnimation()
    })
    intersection.observe(canvas)
    document.addEventListener('visibilitychange', syncAnimation)
    syncAnimation()
    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange', syncAnimation)
    }
  }, [paused, reducedMotion])

  return (
    <div className="globe-panel">
      <div className="globe-decoration" aria-hidden="true">
        <div className="globe-orbit"><i /></div>
        <div className="globe-frame">
          {!available && <Globe2 className="globe-fallback" strokeWidth={.65} />}
          <canvas className={available ? 'globe-canvas is-ready' : 'globe-canvas'} ref={canvasRef} />
        </div>
      </div>
      {available && !reducedMotion && (
        <button
          type="button"
          className="globe-motion"
          aria-label={paused ? 'Reanudar rotación del globo' : 'Pausar rotación del globo'}
          title={paused ? 'Reanudar rotación del globo' : 'Pausar rotación del globo'}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
        </button>
      )}
    </div>
  )
}
