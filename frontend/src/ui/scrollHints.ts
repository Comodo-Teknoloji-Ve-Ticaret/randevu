/**
 * Telefonda sığmayan yatay şeritler (sekmeler, dönem seçici, filtreler, tablolar) yana kaydırılır.
 * Kaydırılabildikleri belli olsun diye gizli içeriğin olduğu kenar soluklaştırılır: öğeye data-more
 * ("right" | "left" | "both") yazılır, görünümü ui.css verir.
 */
const STRIPS = '.tabs, .seg, .filter-chips, .staff-strip, .set-nav, .table-wrap'
const EPS = 2

export type MoreSide = '' | 'right' | 'left' | 'both'

export function moreSide(scrollLeft: number, scrollWidth: number, clientWidth: number): MoreSide {
  const max = scrollWidth - clientWidth
  if (max <= EPS) return ''
  if (scrollLeft <= EPS) return 'right'
  if (scrollLeft >= max - EPS) return 'left'
  return 'both'
}

function mark(el: HTMLElement) {
  const side = moreSide(el.scrollLeft, el.scrollWidth, el.clientWidth)
  if ((el.dataset.more ?? '') === side) return
  if (side) el.dataset.more = side
  else delete el.dataset.more
}

/** Uygulama açılışında bir kez çağrılır; sayfa değiştikçe yeni şeritleri de kendiliğinden işaretler. */
export function installScrollHints(doc: Document = document) {
  let queued = false
  const all = () => { queued = false; doc.querySelectorAll<HTMLElement>(STRIPS).forEach(mark) }
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(all) } }
  doc.addEventListener('scroll', (e) => { if (e.target instanceof HTMLElement && e.target.matches(STRIPS)) mark(e.target) }, true)
  // Şeritte bir şey seçilince (sınıfı .on olur) görünür alana kaydır
  doc.addEventListener('click', (e) => {
    const strip = e.target instanceof Element ? e.target.closest<HTMLElement>(STRIPS) : null
    if (strip) requestAnimationFrame(() => revealActive(strip))
  }, true)
  window.addEventListener('resize', schedule)
  new MutationObserver(schedule).observe(doc.body, { childList: true, subtree: true })
  schedule()
}

/** Seçili sekme/düğme şeridin görünen kısmında değilse şeridi yalnız yatayda kaydırır (sayfayı kaydırmaz). */
export function revealActive(strip: HTMLElement | null) {
  const on = strip?.querySelector<HTMLElement>('.on')
  if (!strip || !on || strip.scrollWidth <= strip.clientWidth + EPS) return
  const s = strip.getBoundingClientRect(), b = on.getBoundingClientRect()
  if (b.left < s.left) strip.scrollLeft -= s.left - b.left + 24
  else if (b.right > s.right) strip.scrollLeft += b.right - s.right + 24
}
