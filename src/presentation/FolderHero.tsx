import { useEffect, useRef, useState } from 'react'
import { sampleListings } from '../adapters/inMemoryListingRepository'
import { formatPeso } from '../domain/listings'
import { useCases } from '../composition/container'
import { Icon } from './Icon'

const PHOTO_START = 0.12
const PHOTO_END = 0.90
const heroListings = sampleListings.slice(0, 5)

const smoothstep = (value: number) => value * value * (3 - 2 * value)
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

export function FolderHero() {
  const wrapperRef = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const wrapper = wrapperRef.current
        if (!wrapper) return
        const range = Math.max(1, wrapper.offsetHeight - window.innerHeight)
        const rect = wrapper.getBoundingClientRect()
        setProgress(clamp(-rect.top / range))
        document.body.classList.toggle('folder-active', rect.top < window.innerHeight && rect.bottom > 0)
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => { cancelAnimationFrame(frame); document.body.classList.remove('folder-active'); window.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [])

  const opening = clamp(progress / 0.14)
  const folderY = opening * 8
  const folderHeight = 10 + opening * 4
  const bottomLineY = 17 * opening
  const hintOpacity = clamp(1 - progress / 0.08)
  const carousel = smoothstep(clamp((progress - 0.82) / 0.12))
  const share = (PHOTO_END - PHOTO_START) / heroListings.length

  return <section ref={wrapperRef} className="folder-hero" aria-label="Featured properties reveal">
    <div className="folder-stage">
      <div className="folder-copy folder-copy-top">Find your dream</div>
      <div className="folder-copy folder-copy-bottom" style={{ transform: `translate(-50%, ${bottomLineY}vh)` }}>with us</div>
      <div className="folder" style={{ transform: `translate(-50%, calc(-50% + ${folderY}vh))`, height: `${folderHeight}vh` }}>
        <div className="folder-back" style={{ opacity: 1 - carousel }} />
        <div className="folder-card-stack">
          {heroListings.map((listing, index) => {
            const local = clamp((progress - PHOTO_START - index * share) / share)
            const rise = (22 + index * 1.5) * smoothstep(local) * (1 - carousel)
            const opacity = clamp(local * 5)
            const rotation = (index % 2 === 0 ? 2 : -2) * (1 - carousel)
            const x = (index - (heroListings.length - 1) / 2) * 150 * carousel
            const width = 90 - carousel * 32
            return <article key={listing.id} className="folder-property-card" style={{ opacity, visibility: local ? 'visible' : 'hidden', width: `${width}%`, transform: `translateX(${x}px) translateY(${-rise}vh) rotate(${rotation}deg)`, zIndex: index + 1 }}>
              <img src={listing.image} alt={listing.imageAlt} loading="lazy" />
              <div className="folder-card-info"><div><strong>{listing.title}</strong><span>{listing.location}</span></div><b>{formatPeso(listing.price)}</b></div>
              <a className="folder-card-link" href={useCases.messageKuyaBahay(listing)} target="_blank" rel="noreferrer" aria-label={`Ask about ${listing.title}`}><Icon name="arrow" size={16} /></a>
            </article>
          })}
        </div>
        <div className="folder-flap" style={{ opacity: 1 - carousel, transform: `rotateX(${-32 * opening}deg)` }}><span>property</span></div>
      </div>
      <p className="folder-hint" style={{ opacity: hintOpacity }}>Scroll to open <span aria-hidden="true">↓</span></p>
      <a className="folder-see-more" href="#listings">See more properties <Icon name="arrow" size={16} /></a>
    </div>
  </section>
}
