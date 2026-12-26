import { useEffect, useRef } from 'react'
import { useCms } from './PublicCmsPages'
import { Icon } from './Icon'
import { Logo } from './Logo'
import './skylineFooter.css'

const H = 260
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const rect = (x: number, y: number, width: number, height: number, extra = '') => `<rect x="${x}" y="${y}" width="${width}" height="${height}" ${extra}/>`
const wall = 'stroke-width="2"'
const line = 'fill="none" stroke="#fff" stroke-width="2"'
const win = (x: number, y: number, width = 9, height = 11) => rect(x, y, width, height, 'class="kb-win"')
const roof = (x: number, y: number, width: number, height: number) => `<path ${wall} d="M${x - 5} ${y}L${x + width / 2} ${y - height}L${x + width + 5} ${y}z"/>`
const grid = (x: number, top: number, cols: number, rows: number, gx: number, gy: number) => {
  let shapes = ''
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) shapes += win(x + col * gx, top + row * gy)
  return shapes
}
const door = (x: number, width = 12, height = 20) => rect(x, H - height, width, height + 2, wall)

const buildings = {
  bungalow: (x: number): [number, string] => [66, rect(x + 5, 222, 56, 40, wall) + roof(x + 5, 222, 56, 26) + win(x + 13, 233, 13, 12) + door(x + 40)],
  twoStorey: (x: number): [number, string] => [76, rect(x + 24, 160, 8, 30, wall) + rect(x + 6, 192, 64, 70, wall) + roof(x + 6, 192, 64, 30) + grid(x + 17, 202, 2, 1, 33, 0) + `<path ${line} d="M${x + 6} 226h64"/>` + win(x + 17, 236) + door(x + 45, 14, 24)],
  mansion: (x: number): [number, string] => [170, rect(x + 5, 196, 50, 66, wall) + roof(x + 5, 196, 50, 24) + rect(x + 115, 196, 50, 66, wall) + roof(x + 115, 196, 50, 24) + rect(x + 50, 170, 70, 92, wall) + roof(x + 50, 170, 70, 34) + `<circle cx="${x + 85}" cy="157" r="6" class="kb-win"/>` + grid(x + 17, 208, 2, 2, 18, 24) + grid(x + 127, 208, 2, 2, 18, 24) + grid(x + 62, 180, 3, 1, 19, 0) + `<path ${line} d="M${x + 58} 206h54M${x + 62} 206v56M${x + 74} 206v56M${x + 96} 206v56M${x + 108} 206v56"/>` + door(x + 79, 12, 28)],
  apartment: (x: number): [number, string] => {
    let shapes = rect(x + 4, 140, 88, 122, wall) + rect(x, 134, 96, 6, wall) + grid(x + 16, 150, 3, 4, 28, 26)
    for (let row = 0; row < 4; row++) shapes += `<path ${line} d="M${x + 12} ${166 + row * 26}h72"/>`
    return [96, shapes + door(x + 41, 14, 18)]
  },
  tower: (x: number): [number, string] => [60, `<path ${line} d="M${x + 30} 92V62"/><circle cx="${x + 30}" cy="60" r="3" fill="#ff4d68"/>` + rect(x + 16, 92, 28, 20, wall) + rect(x + 6, 110, 48, 152, wall) + grid(x + 15, 120, 2, 7, 21, 19)],
}

function layer(width: number, cls: string, order: (keyof typeof buildings)[], scales: number[], lift: number, offset: number) {
  let shapes = ''
  for (let x = offset, index = 0; x < width; index++) {
    const scale = scales[index % scales.length]
    const [buildingWidth, svg] = buildings[order[index % order.length]](0)
    shapes += `<g transform="translate(${x},${H - lift}) scale(${scale}) translate(0,${-H})">${svg}</g>`
    x += buildingWidth * scale - 8
  }
  return `<g class="${cls}">${shapes}</g>`
}

function drawScene(width: number, height: number) {
  let stars = ''
  let clouds = ''
  for (let index = 0; index < width / 40; index++) stars += `<circle cx="${(index * 97) % width}" cy="${12 + (index * 53) % 110}" r="${index % 3 ? 1 : 1.6}" fill="#fff"/>`
  for (let index = 0; index < width / 320 + 1; index++) clouds += `<g transform="translate(${40 + index * 320},${55 + (index % 2) * 40})"><path class="kb-cloud" style="animation-delay:${-index * 5}s" d="M0 20a12 12 0 0 1 20-9 16 16 0 0 1 29 5 10 10 0 0 1-2 20H8a9 9 0 0 1-8-16z"/></g>`
  const city = `<g class="kb-city" transform="translate(0,${height - H})">` + layer(width, 'kb-back', ['apartment', 'twoStorey', 'tower', 'twoStorey'], [.75, .9, .6, .8], 20, -30) + `<rect class="kb-back" x="0" y="${H - 22}" width="${width}" height="24" stroke="none"/>` + layer(width, 'kb-front', ['bungalow', 'mansion', 'twoStorey', 'bungalow'], [.8, .7, .65, .85], 0, -10) + '</g>'
  return `<g class="kb-stars">${stars}</g><g class="kb-orb"><g class="kb-sun"><circle r="32" fill="#ffd36b" opacity=".3"/><circle r="21" fill="#ffd36b"/></g><g class="kb-moon"><path fill="#f1f4ff" d="M7-19A20 20 0 1 0 19 9 16 16 0 0 1 7-19z"/></g></g>${clouds}${city}`
}

export function SkylineFooter() {
  const { contact, synced } = useCms()
  const footerRef = useRef<HTMLElement>(null)
  const sceneRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const footer = footerRef.current
    const scene = sceneRef.current
    if (!footer || !scene) return
    const visual = scene.parentElement
    if (!visual) return
    let width = 0
    let height = 0
    let position = .2
    let y = 70
    let orb: SVGGElement | null = null

    const place = () => {
      if (!orb || !width) return
      orb.setAttribute('transform', `translate(${clamp(position * width, 25, width - 25)},${y})`)
      footer.classList.toggle('kb-dusk', position > .36 && position <= .66)
      footer.classList.toggle('kb-night', position > .66)
    }
    const redraw = () => {
      const nextWidth = visual.clientWidth
      const nextHeight = visual.clientHeight
      if (!nextWidth || !nextHeight || (nextWidth === width && nextHeight === height)) return
      width = nextWidth
      height = nextHeight
      scene.setAttribute('viewBox', `0 0 ${width} ${height}`)
      scene.innerHTML = drawScene(width, height)
      orb = scene.querySelector<SVGGElement>('.kb-orb')
      place()
    }
    const follow = (event: PointerEvent) => {
      const bounds = footer.getBoundingClientRect()
      position = clamp((event.clientX - bounds.left) / bounds.width, 0, 1)
      y = clamp(event.clientY - bounds.top, 25, height - 25)
      place()
    }
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && !event.target.closest('a, button, label')) {
        const bounds = footer.getBoundingClientRect()
        position = clamp((event.clientX - bounds.left) / bounds.width, 0, 1)
        y = clamp(event.clientY - bounds.top, 25, height - 25)
        place()
      }
    }
    const observer = new ResizeObserver(redraw)
    observer.observe(visual)
    redraw()
    footer.addEventListener('pointermove', follow)
    footer.addEventListener('click', onClick)
    return () => {
      observer.disconnect()
      footer.removeEventListener('pointermove', follow)
      footer.removeEventListener('click', onClick)
    }
  }, [])

  return <footer className="kb-footer" ref={footerRef}>
    <div className="kb-visual">
      <svg className="kb-scene" ref={sceneRef} aria-hidden="true" preserveAspectRatio="none" />
      <div className="kb-content">
        <div className="kb-brand"><a className="brand footer-brand" href="/"><Logo /></a></div>
        <nav className="kb-links" aria-label="Footer">
          <div><h2>Quick Links</h2><a href="/blog">Blog</a><a href="/about">About</a><a href="/contact">Contact Us</a></div>
          <div><h2>Services</h2><a href="/properties">Browse properties</a><a href="/calculator">Mortgage calculator</a></div>
          <div><h2>Contact Kuya Bahay</h2>
            {synced && contact.phone && <a href={`tel:${contact.phone}`}><Icon name="phone" size={15} /> {contact.phone}</a>}
            {synced && contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
            {(!synced || (!contact.phone && !contact.email)) && <a href="/contact">Send a message</a>}
          </div>
        </nav>
      </div>
    </div>
    <div className="kb-legal"><span>© 2026 Kuya Bahay · Demo build</span><span><a href="/privacy-policy">Privacy</a> · <a href="/terms-of-service">Terms</a> · <a href="/contact">Contact</a></span></div>
  </footer>
}
