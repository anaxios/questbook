const palette = ['#ffce74', '#85ebc9', '#f78da7', '#b9a1ff', '#fff4cb']

export function celebrateCompletion({ left, top, width, height }) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return

  // Keep the burst outside the card. Next up may replace it immediately.
  const burst = document.createElement('div')
  burst.setAttribute('aria-hidden', 'true')
  burst.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:10'
  document.body.append(burst)

  const x = left + width / 2
  const y = top + height / 2
  for (let i = 0; i < 36; i++) {
    const chip = document.createElement('i')
    const color = palette[i % palette.length]
    chip.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:6px;height:9px;background:${color}`
    burst.append(chip)

    const dx = (Math.random() - 0.5) * 360
    const lift = 170 + Math.random() * 340
    const spin = Math.sign(dx) * (180 + Math.random() * 540)
    const frames = Array.from({ length: 21 }, (_, frame) => {
      const t = frame / 20
      const dy = 540 * t * t - lift * t
      return {
        transform: `translate(${Math.round(dx * t)}px, ${Math.round(dy)}px) rotate(${spin * t}deg)`,
        opacity: Math.min(1, (1 - t) * 4)
      }
    })
    chip.animate(frames, { duration: 650 + Math.random() * 250, fill: 'forwards' })
  }
  setTimeout(() => burst.remove(), 950)
}
