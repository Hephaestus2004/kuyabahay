import { useEffect, useMemo, useRef, useState } from 'react'
import { getCityMapDataUri } from './cityMap'
import { formatPeso } from '../domain/listings'
import { useCms } from './PublicCmsPages'
import { PropertiesSection, SiteFooter, SiteHeader } from './pages'

type IntroHome = {
  title: string
  details: string
  sky: string
  house: string
  image: string
}

type MockPin = {
  label: string
  x: number
  y: number
}

const introHomes: IntroHome[] = [
  { title: 'Garden townhouse', details: '₱8.5M, 3 bed', sky: '#a9d3e8', house: '#b5523b', image: '/images/listing-1.webp' },
  { title: 'City condo', details: '₱4.2M, 1 bed', sky: '#f2c9a0', house: '#3d5a80', image: '/images/listing-2.webp' },
  { title: 'Family house', details: '₱12M, 4 bed', sky: '#2f3e63', house: '#5b4a42', image: '/images/listing-4.webp' },
  { title: 'Loft studio', details: '₱3.1M, studio', sky: '#d9c8ea', house: '#2f6f62', image: '/images/listing-5.webp' },
  { title: 'Beach lot', details: '₱6M, 300 sqm', sky: '#14484a', house: '#c28a3a', image: '/images/listing-3.webp' },
]

// Mock property pins shown inside the magnifier only (x, y in % of stage)
const mockPins: MockPin[] = [
  { label: 'Condo ₱4.2M', x: 12, y: 22 },
  { label: 'Townhouse ₱8.5M', x: 30, y: 14 },
  { label: 'Studio ₱3.1M', x: 72, y: 16 },
  { label: 'House ₱12M', x: 88, y: 30 },
  { label: 'Lot ₱6M', x: 14, y: 48 },
  { label: 'Condo ₱5.4M', x: 84, y: 52 },
  { label: 'House ₱9.8M', x: 22, y: 72 },
  { label: 'Loft ₱3.9M', x: 10, y: 88 },
  { label: 'Townhouse ₱7.2M', x: 68, y: 78 },
  { label: 'Condo ₱4.8M', x: 90, y: 84 },
  { label: 'Lot ₱5.5M', x: 48, y: 92 },
  { label: 'Studio ₱2.9M', x: 52, y: 8 },
]

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const COOLDOWN = 1000
const LENS_RADIUS = 150
const LENS_ZOOM = 1.8
const RED_SIZE = 640
const BLUE_SIZE = 780

export function PropertyIntro() {
  const { listings, ready, synced } = useCms()
  const leadListing = synced ? listings.find((item) => item.status === 'published' && item.featured && !item.isDemo && item.image)
    ?? listings.find((item) => item.status === 'published' && !item.isDemo && item.image) : undefined
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const mapZoomRef = useRef<HTMLImageElement>(null)
  const blobRedRef = useRef<HTMLDivElement>(null)
  const blobBlueRef = useRef<HTMLDivElement>(null)
  const lensRef = useRef<HTMLDivElement>(null)
  const lensMapRef = useRef<HTMLImageElement>(null)
  const pinRefs = useRef<(HTMLElement | null)[]>([])
  const topLineRef = useRef<HTMLSpanElement>(null)
  const midLineRef = useRef<HTMLSpanElement>(null)
  const bottomLineRef = useRef<HTMLSpanElement>(null)
  const hintRef = useRef<HTMLParagraphElement>(null)
  const folderRef = useRef<HTMLSpanElement>(null)
  const backRef = useRef<HTMLSpanElement>(null)
  const flapRef = useRef<HTMLSpanElement>(null)
  const shotRefs = useRef<(HTMLSpanElement | null)[]>([])
  const shadeRefs = useRef<(HTMLSpanElement | null)[]>([])
  const dialogRef = useRef<HTMLDialogElement>(null)
  const untilRef = useRef(0)

  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [isTouch, setIsTouch] = useState(() => window.matchMedia('(hover: none), (pointer: coarse)').matches)
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches)
  const [navVisible, setNavVisible] = useState(() => window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches)
  const [moreVisible, setMoreVisible] = useState(false)
  const [browseReady, setBrowseReady] = useState(false)
  const [selected, setSelected] = useState<IntroHome | null>(null)
  const [booked, setBooked] = useState(false)

  const enableLens = !reducedMotion && !isTouch
  const mapSrc = useMemo(() => getCityMapDataUri(dark ? '#f5f7fc' : '#102b61'), [dark])

  const openHome = (home: IntroHome) => {
    setSelected(home)
    setBooked(false)
    dialogRef.current?.showModal()
  }

  const closeDialog = () => {
    dialogRef.current?.close()
  }

  const handleSeeMore = () => {
    if (performance.now() < untilRef.current) return
    untilRef.current = 0
    setMoreVisible(false)
    const target = document.getElementById('properties')
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  useEffect(() => {
    const syncTheme = () => setDark(document.documentElement.dataset.theme === 'dark')
    const observer = new MutationObserver(syncTheme)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const touchQuery = window.matchMedia('(hover: none), (pointer: coarse)')
    const mobileQuery = window.matchMedia('(max-width: 767px)')
    const syncPrefs = () => {
      setReducedMotion(motionQuery.matches)
      setIsTouch(touchQuery.matches)
      setMobile(mobileQuery.matches)
      if (mobileQuery.matches) setNavVisible(true)
    }
    motionQuery.addEventListener('change', syncPrefs)
    touchQuery.addEventListener('change', syncPrefs)
    mobileQuery.addEventListener('change', syncPrefs)
    return () => {
      motionQuery.removeEventListener('change', syncPrefs)
      touchQuery.removeEventListener('change', syncPrefs)
      mobileQuery.removeEventListener('change', syncPrefs)
    }
  }, [])

  useEffect(() => {
    if (mobile) return
    const track = trackRef.current
    const stage = stageRef.current
    const folder = folderRef.current
    if (!track || !stage || !folder) return

    const useLens = !reducedMotion && !isTouch

    if (reducedMotion) {
      setNavVisible(true)
      const width = stage.clientWidth || window.innerWidth
      const height = stage.clientHeight || window.innerHeight
      const mapW = Math.max(width, height * 1.5)
      const mapH = mapW / 1.5
      if (mapZoomRef.current) {
        mapZoomRef.current.style.width = `${mapW}px`
        mapZoomRef.current.style.height = `${mapH}px`
        mapZoomRef.current.style.left = `${(width - mapW) / 2}px`
        mapZoomRef.current.style.top = `${(height - mapH) / 2}px`
        mapZoomRef.current.style.transform = 'scale(1)'
      }
      if (blobRedRef.current) {
        blobRedRef.current.style.transform = `translate3d(${width * 0.7 - RED_SIZE / 2}px, ${height * 0.35 - RED_SIZE / 2}px, 0)`
      }
      return
    }

    // Cached layout metrics (read ONLY on init & resize, never inside rAF)
    let stageW = 0
    let stageH = 0
    let mapW = 0
    let mapH = 0
    let trackTop = 0
    let trackRange = 1
    let cardW = 1
    let cardH = 1
    let lastFolderH = -1
    let wordEls: HTMLElement[] = []
    let wordRects: { left: number; right: number; top: number; bottom: number }[] = []
    let isLit = false

    // Shared animation state driven by a single requestAnimationFrame loop
    let spin = 0
    let ring = 0
    let speed = 0
    let hold = false
    let shown: number | null = null
    let lastRenderedS = -1
    let lastRenderedSpin = -1
    let lastNav = false
    let lastTime = 0
    let rafId = 0
    let cue = 0
    let heroVisible = true
    let dirtyLens = true
    let dirtyWordRects = true

    // Cursor & soft-blob trail state (no idle drift so rAF settles to 0 CPU)
    let targetX = 0
    let targetY = 0
    let ax = 0
    let ay = 0
    let bx = 0
    let by = 0
    let bTargetX = 0
    let bTargetY = 0
    let pointerX = -9999
    let pointerY = -9999
    let hasPointer = false

    const measure = (resetPositions = false) => {
      stageW = stage.clientWidth || window.innerWidth
      stageH = stage.clientHeight || window.innerHeight
      mapW = Math.max(stageW, stageH * 1.5)
      mapH = mapW / 1.5
      trackTop = track.offsetTop
      trackRange = Math.max(1, track.offsetHeight - window.innerHeight)

      const firstCard = shotRefs.current[0]
      if (firstCard) {
        cardW = Math.max(1, firstCard.offsetWidth)
        cardH = Math.max(1, firstCard.offsetHeight)
      }
      lastFolderH = -1

      if (mapZoomRef.current) {
        mapZoomRef.current.style.width = `${mapW}px`
        mapZoomRef.current.style.height = `${mapH}px`
        mapZoomRef.current.style.left = `${(stageW - mapW) / 2}px`
        mapZoomRef.current.style.top = `${(stageH - mapH) / 2}px`
      }
      if (lensMapRef.current) {
        lensMapRef.current.style.width = `${mapW}px`
        lensMapRef.current.style.height = `${mapH}px`
      }

      if (resetPositions) {
        targetX = stageW * 0.7
        targetY = stageH * 0.35
        ax = targetX
        ay = targetY
        bx = stageW * 0.3
        by = stageH * 0.65
        bTargetX = bx
        bTargetY = by
      } else {
        targetX = Math.min(stageW, Math.max(0, targetX))
        targetY = Math.min(stageH, Math.max(0, targetY))
        bTargetX = Math.min(stageW, Math.max(0, bTargetX))
        bTargetY = Math.min(stageH, Math.max(0, bTargetY))
      }

      if (isTouch && blobRedRef.current) {
        blobRedRef.current.style.transform = `translate3d(${stageW * 0.65 - RED_SIZE / 2}px, ${stageH * 0.38 - RED_SIZE / 2}px, 0)`
      }

      wordEls = Array.from(stage.querySelectorAll('.intro-w'))
      dirtyWordRects = true
      dirtyLens = true
      lastRenderedS = -1
    }

    const updateWordLit = () => {
      if (!hasPointer) return
      if (dirtyWordRects) {
        wordRects = wordEls.map((el) => {
          const r = el.getBoundingClientRect()
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }
        })
        dirtyWordRects = false
      }
      const over = wordRects.some(
        (r) => pointerX >= r.left && pointerX <= r.right && pointerY >= r.top && pointerY <= r.bottom,
      )
      if (over !== isLit) {
        isLit = over
        stage.classList.toggle('lit', over)
      }
    }

    const stopAt = () => trackTop + trackRange * 0.94
    const progress = () => clamp((window.scrollY - trackTop) / trackRange)
    let armed = window.scrollY < stopAt()

    const renderScrollScene = (s: number) => {
      const o = clamp(s / 0.14)
      const f = clamp((s - 0.82) / 0.12)
      const g = f * f * (3 - 2 * f)
      stage.classList.toggle('carousel', f > 0)
      const scrollZoom = 1 + s * 0.8
      const folderOffsetY = o * 0.14 * stageH
      const folderHeightPx = (0.16 + o * 0.08) * stageH
      const bottomOffsetY = o * (1 - g) * 0.17 * stageH

      if (mapZoomRef.current) {
        mapZoomRef.current.style.transform = `scale(${scrollZoom})`
      }
      if (bottomLineRef.current) {
        bottomLineRef.current.style.transform = `translate3d(0, ${bottomOffsetY}px, 0)`
      }
      if (midLineRef.current) {
        midLineRef.current.style.opacity = String(g)
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = String(Math.max(0, 1 - o * 4))
      }

      if (folderHeightPx !== lastFolderH) {
        lastFolderH = folderHeightPx
        folder.style.height = `${folderHeightPx}px`
      }
      folder.style.transform = `translate3d(-50%, calc(-50% + ${folderOffsetY}px), 0)`

      if (backRef.current) {
        backRef.current.style.opacity = String(1 - g)
        backRef.current.style.pointerEvents = g > 0.5 ? 'none' : ''
      }
      if (flapRef.current) {
        flapRef.current.style.opacity = String(1 - g)
        flapRef.current.style.pointerEvents = g > 0.5 ? 'none' : ''
        flapRef.current.style.transform = `rotateX(${o * -32}deg)`
      }

      const shouldShowNav = g > 0.6 || s >= 0.98
      if (shouldShowNav !== lastNav) {
        lastNav = shouldShowNav
        setNavVisible(shouldShowNav)
      }

      ring = g
      const count = introHomes.length
      const step = 0.66 / count
      const full = Math.min((stageH * 0.56) / cardH, (stageW * 0.72) / cardW)
      const stepX = cardW * full * 1.04
      const total = stepX * count
      const currentFolderTop = (stageH - folderHeightPx) / 2 + folderOffsetY
      const cardCenterOffsetY = currentFolderTop + folderHeightPx * 0.94 - cardH / 2
      const yToCenter = stageH * 0.5 - cardCenterOffsetY
      const shadeOpacity = String(g * 0.65)

      for (let i = 0; i < count; i += 1) {
        const card = shotRefs.current[i]
        if (!card) continue
        const k = clamp((s - 0.14 - i * step) / (step * 0.8))
        if (!k) {
          card.style.visibility = 'hidden'
          continue
        }
        const ease = k * k * (3 - 2 * k)
        card.style.visibility = 'visible'
        const x = ((((i * stepX + spin * 250) % total) + total * 1.5) % total) - total / 2
        const size = full * (1 - 0.12 * Math.min(1, Math.abs(x) / Math.max(1, stepX)))
        const up = (-ease * (22 + i * 1.5) * stageH) / 100
        card.style.transform = `translate3d(${x * g}px, ${up + (yToCenter - up) * g}px, 0) rotate(${ease * (i % 2 ? 2 : -2) * (1 - g)}deg) scale(${1 + (size - 1) * g})`
        card.style.opacity = String(clamp(k * 4))
        const shade = shadeRefs.current[i]
        if (shade) shade.style.opacity = shadeOpacity
      }

      dirtyWordRects = true
      dirtyLens = true
    }

    const renderLensAndBlobs = (scrollZoom: number) => {
      if (!useLens) return

      if (blobRedRef.current) {
        blobRedRef.current.style.transform = `translate3d(${ax - RED_SIZE / 2}px, ${ay - RED_SIZE / 2}px, 0)`
      }
      if (blobBlueRef.current) {
        blobBlueRef.current.style.transform = `translate3d(${bx - BLUE_SIZE / 2}px, ${by - BLUE_SIZE / 2}px, 0)`
      }
      if (lensRef.current) {
        lensRef.current.style.transform = `translate3d(${ax - LENS_RADIUS}px, ${ay - LENS_RADIUS}px, 0)`
      }
      if (lensMapRef.current) {
        const tx = LENS_RADIUS - mapW / 2 - (ax - stageW / 2) * LENS_ZOOM
        const ty = LENS_RADIUS - mapH / 2 - (ay - stageH / 2) * LENS_ZOOM
        lensMapRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${LENS_ZOOM * scrollZoom})`
      }

      const halfW = stageW / 2
      const halfH = stageH / 2
      for (let i = 0; i < mockPins.length; i += 1) {
        const el = pinRefs.current[i]
        if (!el) continue
        const pin = mockPins[i]
        const stagePinX = halfW + (pin.x / 100 - 0.5) * stageW * scrollZoom
        const stagePinY = halfH + (pin.y / 100 - 0.5) * stageH * scrollZoom
        const pinX = LENS_RADIUS + (stagePinX - ax) * LENS_ZOOM
        const pinY = LENS_RADIUS + (stagePinY - ay) * LENS_ZOOM
        const dx = pinX - LENS_RADIUS
        const dy = pinY - LENS_RADIUS
        if (dx * dx + dy * dy > 240 * 240) {
          el.style.visibility = 'hidden'
        } else {
          el.style.visibility = 'visible'
          el.style.transform = `translate3d(${pinX}px, ${pinY}px, 0) translate(-50%, -100%)`
        }
      }
    }

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
      lastTime = 0
    }

    const tick = (now: number) => {
      rafId = 0
      if (!heroVisible || document.hidden) return

      const dt = lastTime ? Math.min(now - lastTime, 50) : 16.67
      lastTime = now
      const frameScale = dt / 16.67
      let active = false

      const goal = progress()
      if (shown === null || Math.abs(goal - shown) > 0.0002) {
        shown = shown === null ? goal : shown + (goal - shown) * (1 - Math.exp(-dt / 220))
        active = true
      }

      const dialogOpen = dialogRef.current?.open === true
      const targetSpeed = ring > 0 && !hold && !dialogOpen ? 0.00035 : 0
      if (Math.abs(targetSpeed - speed) > 0.000002) {
        speed += (targetSpeed - speed) * (1 - Math.exp(-dt / 350))
        active = true
      } else {
        speed = targetSpeed
      }
      if (ring > 0 && speed > 0.000005) {
        spin -= speed * dt
        active = true
      }

      if (useLens) {
        const redFactor = 1 - Math.pow(1 - 0.14, frameScale)
        const blueFactor = 1 - Math.pow(1 - 0.04, frameScale)
        const dxA = targetX - ax
        const dyA = targetY - ay
        const dxB = bTargetX - bx
        const dyB = bTargetY - by
        if (Math.abs(dxA) > 0.25 || Math.abs(dyA) > 0.25) {
          ax += dxA * redFactor
          ay += dyA * redFactor
          dirtyLens = true
          active = true
        } else if (ax !== targetX || ay !== targetY) {
          ax = targetX
          ay = targetY
          dirtyLens = true
        }
        if (Math.abs(dxB) > 0.25 || Math.abs(dyB) > 0.25) {
          bx += dxB * blueFactor
          by += dyB * blueFactor
          dirtyLens = true
          active = true
        } else if (bx !== bTargetX || by !== bTargetY) {
          bx = bTargetX
          by = bTargetY
          dirtyLens = true
        }
      }

      const s = shown ?? 0
      if (s !== lastRenderedS || spin !== lastRenderedSpin) {
        lastRenderedS = s
        lastRenderedSpin = spin
        renderScrollScene(s)
      }

      if (dirtyLens) {
        dirtyLens = false
        renderLensAndBlobs(1 + s * 0.8)
      }

      if (hasPointer) updateWordLit()

      if (active) {
        rafId = requestAnimationFrame(tick)
      } else {
        lastTime = 0
      }
    }

    const wake = () => {
      if (!rafId && heroVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick)
      }
    }

    const onPointerOver = () => { hold = true }
    const onPointerOut = () => {
      hold = false
      if (ring > 0) wake()
    }

    const onScroll = () => {
      const at = stopAt()
      const now = performance.now()
      if (window.scrollY < at - stageH * 0.3) armed = true
      if (armed && window.scrollY >= at) {
        armed = false
        untilRef.current = now + COOLDOWN
        setMoreVisible(true)
        setBrowseReady(false)
        window.clearTimeout(cue)
        cue = window.setTimeout(() => setBrowseReady(true), COOLDOWN)
      }
      if (now < untilRef.current && window.scrollY > at + 1) {
        window.scrollTo(0, at)
      } else if (window.scrollY < at - 40 || window.scrollY > at + 80) {
        window.clearTimeout(cue)
        setMoreVisible(false)
        setBrowseReady(false)
      }
      wake()
    }

    const onWheel = (event: WheelEvent) => {
      if (performance.now() < untilRef.current && event.deltaY > 0) event.preventDefault()
    }

    let touchY = 0
    const onTouchStart = (event: TouchEvent) => { touchY = event.touches[0]?.clientY ?? 0 }
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? 0
      if (performance.now() < untilRef.current && y < touchY) event.preventDefault()
      touchY = y
    }

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX
      pointerY = event.clientY
      hasPointer = true
      if (useLens) {
        targetX = pointerX
        targetY = pointerY
        bTargetX = pointerX
        bTargetY = pointerY
      }
      wake()
    }

    const onResize = () => {
      measure(false)
      const s = shown ?? progress()
      renderScrollScene(s)
      renderLensAndBlobs(1 + s * 0.8)
      wake()
    }

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop()
      else wake()
    }

    const onDialogClose = () => {
      setBooked(false)
      if (ring > 0) wake()
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        heroVisible = entry.isIntersecting
        if (heroVisible) wake()
        else stopLoop()
      },
      { threshold: 0 },
    )
    observer.observe(track)

    const dialog = dialogRef.current
    folder.addEventListener('pointerover', onPointerOver)
    folder.addEventListener('focusin', onPointerOver)
    folder.addEventListener('pointerout', onPointerOut)
    folder.addEventListener('focusout', onPointerOut)
    dialog?.addEventListener('close', onDialogClose)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)

    measure(true)
    const initialS = progress()
    shown = initialS
    lastRenderedS = initialS
    lastRenderedSpin = spin
    renderScrollScene(initialS)
    renderLensAndBlobs(1 + initialS * 0.8)

    return () => {
      stopLoop()
      observer.disconnect()
      window.clearTimeout(cue)
      folder.removeEventListener('pointerover', onPointerOver)
      folder.removeEventListener('focusin', onPointerOver)
      folder.removeEventListener('pointerout', onPointerOut)
      folder.removeEventListener('focusout', onPointerOut)
      dialog?.removeEventListener('close', onDialogClose)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [reducedMotion, isTouch, mobile])

  return (
    <div className="intro-landing">
      <div className={`intro-navigation${navVisible ? ' is-visible' : ''}`} inert={!navVisible}>
        <SiteHeader />
      </div>

      <button type="button" className={`intro-more${moreVisible ? ' is-visible' : ''}`} onClick={handleSeeMore} disabled={!browseReady}>
        <span className="intro-more-label">Browse properties</span><span className="intro-more-arrow" aria-hidden="true">↗</span>
      </button>

      <section className="intro-mobile-hero" aria-labelledby="intro-mobile-title">
        <div className="intro-mobile-copy">
          <h1 id="intro-mobile-title">Find a place to <span>call yours.</span></h1>
          <p>Explore properties with a real person to guide your next step.</p>
          <a className="intro-mobile-cta" href="#properties">Browse properties <span aria-hidden="true">→</span></a>
          <a className="intro-mobile-contact" href="/contact">Talk to Kuya Bahay</a>
        </div>
        {leadListing && <div className="intro-mobile-visual">
          <img src={leadListing.image} alt={leadListing.imageAlt || leadListing.title} fetchPriority="high" />
          <div className="intro-mobile-visual-caption"><span>{leadListing.location}</span><strong>{formatPeso(leadListing.price)}</strong></div>
        </div>}
        {ready && !leadListing && <p className="intro-mobile-availability">No verified listing photo is available in this preview. Browse the catalog to see what is currently published.</p>}
      </section>

      <div className="intro-track" ref={trackRef}>
        <div className="intro-stage" ref={stageRef}>
          {/* Background map: single decoded SVG texture + static radial fade overlay */}
          <div className="intro-map-layer" aria-hidden="true">
            <img className="intro-map-zoom" ref={mapZoomRef} src={mapSrc} alt="" draggable={false} decoding="async" />
            <div className="intro-map-fade" />
          </div>

          {/* Trailing soft gradient blobs (no blur/backdrop-filter) */}
          <div className="intro-blob intro-blob-red" ref={blobRedRef} aria-hidden="true" />
          {enableLens && <div className="intro-blob intro-blob-blue" ref={blobBlueRef} aria-hidden="true" />}

          {/* Small 300px circular magnifier (desktop + motion allowed only) */}
          {enableLens && (
            <div className="intro-lens" ref={lensRef} aria-hidden="true">
              <img className="intro-lens-map" ref={lensMapRef} src={mapSrc} alt="" draggable={false} decoding="async" />
              {mockPins.map((pin, index) => (
                <i
                  key={pin.label}
                  ref={(el) => { pinRefs.current[index] = el }}
                  className="intro-pin"
                >
                  <b>{pin.label}</b>
                </i>
              ))}
              <div className="intro-lens-rim" />
            </div>
          )}

          <h1 className="intro-headline">
            <span className="intro-line intro-top" ref={topLineRef}>
              <span className="intro-w">Find your <span className="intro-u">dream</span></span>
            </span>
            <span className="intro-folder" ref={folderRef}>
              <span className="intro-back" ref={backRef} />
              <span className="intro-flap" ref={flapRef}>
                <span className="intro-w intro-p">property</span>
              </span>
              {introHomes.map((home, index) => (
                <span
                  key={home.title}
                  ref={(el) => { shotRefs.current[index] = el }}
                  className="intro-shot"
                  tabIndex={0}
                  role="button"
                  aria-label={`${home.title}, ${home.details}`}
                  style={{ '--sky': home.sky, '--house': home.house } as React.CSSProperties}
                  onClick={() => openHome(home)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      openHome(home)
                    }
                  }}
                >
                  <span className="intro-pic" style={{ backgroundImage: `url("${home.image}")` }} />
                  <span className="intro-shot-caption">{home.title}, {home.details}</span>
                  <span className="intro-shot-shade" ref={(el) => { shadeRefs.current[index] = el }} aria-hidden="true" />
                </span>
              ))}
            </span>
            <span className="intro-line intro-mid" ref={midLineRef} aria-hidden="true">
              <span className="intro-w intro-p">property</span>
            </span>
            <span className="intro-line intro-bottom" ref={bottomLineRef}>
              <span className="intro-w">with <span className="intro-u">us</span></span>
            </span>
          </h1>
          <p className="intro-hint" ref={hintRef}>Scroll to open</p>
        </div>
      </div>

      <main className="intro-properties-main">
        <PropertiesSection id="properties" embedded />
      </main>
      <SiteFooter />

      <dialog className="intro-dialog" ref={dialogRef}>
        {selected && (
          <>
            <div className="intro-pic intro-dialog-pic" style={{ backgroundImage: `url("${selected.image}")` }} />
            <h3>{selected.title}</h3>
            <p>{selected.details}</p>
            <div className="intro-dialog-actions">
              <button type="button" className="intro-dialog-btn" onClick={() => setBooked(true)}>
                {booked ? 'Demo only: no booking sent' : 'Book a viewing'}
              </button>
              <button type="button" className="intro-dialog-btn" onClick={closeDialog}>Close</button>
            </div>
          </>
        )}
      </dialog>
    </div>
  )
}
