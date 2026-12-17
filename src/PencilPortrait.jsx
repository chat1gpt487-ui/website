import { useEffect, useRef, useState } from 'react'

/* =====================================================================
   Pencil portrait: turns a photo into a sketch that is drawn stroke by
   stroke on a canvas (engine ported from pencil-portrait.html).
   Props: src (photo), maskSrc (background mask), name (text shown under
   the drawing as a normal paragraph), textAt (0-1, how far along the
   drawing is when the text fades in; 1 = at the very end).
   ===================================================================== */

const S = 2 // canvas is drawn at 2x for crisp lines
const SECONDS = { slow: 120, medium: 50, fast: 16 } // how long each speed takes
const DEFAULT_SPEED = 'fast' // 'slow' | 'medium' | 'fast'

const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src })

function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h), d = 2 * r + 1
  for (let y = 0; y < h; y++) {
    let s = 0; const o = y * w
    for (let x = -r; x <= r; x++) s += src[o + Math.min(w - 1, Math.max(0, x))]
    for (let x = 0; x < w; x++) { tmp[o + x] = s / d; s += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)] }
  }
  for (let x = 0; x < w; x++) {
    let s = 0
    for (let y = -r; y <= r; y++) s += tmp[Math.min(h - 1, Math.max(0, y)) * w + x]
    for (let y = 0; y < h; y++) { out[y * w + x] = s / d; s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x] }
  }
  return out
}
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
function mkRand(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

function prepare(img, mimg) {
  const W = img.width, H = img.height
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const x = c.getContext('2d'); x.drawImage(img, 0, 0)
  const d = x.getImageData(0, 0, W, H).data
  const g = new Float32Array(W * H); for (let i = 0; i < W * H; i++) g[i] = d[i * 4]
  const s = Float32Array.from(g.filter((_, i) => i % 7 === 0)).sort()
  const p1 = s[Math.floor(s.length * .01)], p99 = s[Math.floor(s.length * .995)]
  for (let i = 0; i < W * H; i++) g[i] = Math.min(255, Math.max(0, (g[i] - p1) / (p99 - p1) * 255))
  const b15 = boxBlur(boxBlur(g, W, H, 14), W, H, 14), g2 = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) g2[i] = Math.min(255, Math.max(0, g[i] + .4 * (g[i] - b15[i])))
  const mc = document.createElement('canvas'); mc.width = W; mc.height = H
  const mx = mc.getContext('2d'); mx.drawImage(mimg, 0, 0, W, H)
  const md = mx.getImageData(0, 0, W, H).data
  const mask = new Float32Array(W * H), face = new Float32Array(W * H)
  for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
    mask[y * W + xx] = md[(y * W + xx) * 4] / 255
    face[y * W + xx] = 1 - smooth(.8, 1, Math.hypot((xx - .55 * W) / (.21 * W), (y - .33 * H) / (.2 * H)))
  }
  const lum = boxBlur(g2, W, H, 1)
  for (let i = 0; i < W * H; i++) { let v = lum[i]; v = 255 * Math.pow(v / 255, 1.18); if (v < 95) v *= .72; lum[i] = v }
  for (let i = 0; i < W * H; i++) lum[i] = lum[i] + (255 - lum[i]) * (1 - mask[i])
  return { W, H, g2, lum, mask, face }
}

function contours(A) {
  const { W, H, g2, mask, face } = A, b = boxBlur(boxBlur(g2, W, H, 1), W, H, 1)
  const mag = new Float32Array(W * H), dir = new Uint8Array(W * H)
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x
    const gx = -b[i - W - 1] - 2 * b[i - 1] - b[i + W - 1] + b[i - W + 1] + 2 * b[i + 1] + b[i + W + 1]
    const gy = -b[i - W - 1] - 2 * b[i - W] - b[i - W + 1] + b[i + W - 1] + 2 * b[i + W] + b[i + W + 1]
    mag[i] = Math.hypot(gx, gy) * mask[i] * (.55 + .9 * face[i])
    let a = Math.atan2(gy, gx) * 180 / Math.PI; if (a < 0) a += 180
    dir[i] = a < 22.5 || a >= 157.5 ? 0 : a < 67.5 ? 1 : a < 112.5 ? 2 : 3
  }
  const s = Float32Array.from(mag.filter((_, i) => i % 5 === 0)).sort()
  const hi = s[Math.floor(s.length * .975)] * .5, lo = hi * .5
  const off = [[1, 0], [1, 1], [0, 1], [-1, 1]], E = new Uint8Array(W * H)
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, m = mag[i]; if (m < lo) continue
    const [ox, oy] = off[dir[i]]
    if (m >= mag[(y + oy) * W + x + ox] && m >= mag[(y - oy) * W + x - ox]) E[i] = m >= hi ? 2 : 1
  }
  const keep = new Uint8Array(W * H), st = []
  for (let i = 0; i < W * H; i++) if (E[i] === 2) { keep[i] = 1; st.push(i) }
  while (st.length) {
    const i = st.pop(), x = i % W, y = (i / W) | 0
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue
      const j = Y * W + X
      if (E[j] && !keep[j]) { keep[j] = 1; st.push(j) }
    }
  }
  const N8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], vis = new Uint8Array(W * H)
  function walk(sx, sy, pdx, pdy) {
    const out = []; let x = sx, y = sy, dx = pdx, dy = pdy
    for (;;) {
      let bj = -1, bd = -9, bx = 0, by = 0
      for (const [nx, ny] of N8) {
        const X = x + nx, Y = y + ny
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue
        const j = Y * W + X
        if (!keep[j] || vis[j]) continue
        const sc = (nx * dx + ny * dy) / Math.hypot(nx, ny) - (nx && ny ? .05 : 0)
        if (sc > bd) { bd = sc; bj = j; bx = X; by = Y }
      }
      if (bj < 0) break
      vis[bj] = 1; dx = bx - x; dy = by - y; x = bx; y = by; out.push([x, y])
    }
    return out
  }
  const strokes = []
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (!keep[i] || vis[i]) continue; vis[i] = 1
    const p = walk(x, y, -1, 0).reverse().concat([[x, y]], walk(x, y, 1, 0))
    if (p.length < 14) continue
    const q = []
    for (let k = 0; k < p.length; k += 2) {
      let sx = 0, sy = 0, n = 0
      for (let j = -3; j <= 3; j++) { const t = p[Math.min(p.length - 1, Math.max(0, k + j))]; sx += t[0]; sy += t[1]; n++ }
      q.push([sx / n, sy / n])
    }
    q.push(p[p.length - 1])
    strokes.push({ pts: q, w: 1, a: .5 })
  }
  strokes.sort((a, b) => b.pts.length - a.pts.length)
  return strokes
}

// one layer of pencil shading: thin lines wherever the picture is darker than thr
function shade(A, ang, spacing, thr, alpha, w, rand) {
  const { W, H, lum } = A, a = ang * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx
  const D = Math.hypot(W, H), cx = W / 2, cy = H / 2, list = []; let lineNo = 0
  for (let o = -D / 2; o < D / 2; o += spacing * (.85 + rand() * .3), lineNo++) {
    let cur = null, gap = 0; const lt = thr + (rand() - .5) * 14
    const push = () => {
      if (cur && cur.len >= 4) {
        const L = Math.hypot(cur.x1 - cur.x0, cur.y1 - cur.y0), n = Math.max(1, Math.round(L / 5)), pts = []
        let wob = 0; const ext = rand() * 1.6
        for (let k = 0; k <= n; k++) {
          const t = k / n; wob += (rand() - .5) * .35; wob *= .8
          pts.push([cur.x0 + (cur.x1 - cur.x0) * t + nx * wob + dx * (t === 0 ? -ext : t === 1 ? ext : 0), cur.y0 + (cur.y1 - cur.y0) * t + ny * wob + dy * (t === 0 ? -ext : t === 1 ? ext : 0)])
        }
        list.push({ pts, w: w * (.8 + rand() * .4), a: alpha * (.75 + rand() * .5), line: lineNo, mx: (cur.x0 + cur.x1) / 2, my: (cur.y0 + cur.y1) / 2 })
      }
      cur = null
    }
    for (let t = -D / 2; t < D / 2; t++) {
      const x = cx + nx * o + dx * t, y = cy + ny * o + dy * t
      if (x < 0 || y < 0 || x >= W - 1 || y >= H - 1) { gap++; if (gap > 2) push(); continue }
      if (lum[(y | 0) * W + (x | 0)] < lt) { if (!cur) cur = { x0: x, y0: y, len: 0 }; cur.x1 = x; cur.y1 = y; cur.len++; gap = 0 }
      else if (cur) { gap++; if (gap > 2) push() }
    }
    push()
  }
  const TS = 120, cols = Math.ceil(W / TS), rows = Math.ceil(H / TS)
  const order = [...Array(cols * rows).keys()].sort(() => rand() - .5), rank = []; order.forEach((t, i) => rank[t] = i)
  const tid = (q) => rank[Math.min(rows - 1, q.my / TS | 0) * cols + Math.min(cols - 1, q.mx / TS | 0)]
  list.sort((p, q) => tid(p) - tid(q) || p.line - q.line)
  list.forEach((q, i) => { if (i & 1) q.pts.reverse() })
  return list
}

function buildStrokes(A) {
  const rand = mkRand(5)
  const outline = contours(A)
  let strokes = outline.filter((s) => s.pts.length > 10).map((s) => ({ ...s, a: .22, w: .8 }))
  const layers = [[48, 2.6, 244, .12], [48, 2.5, 228, .13], [132, 2.5, 212, .13], [48, 2.4, 196, .14], [20, 2.4, 180, .15], [132, 2.3, 164, .16], [48, 2.2, 148, .17], [100, 2.2, 132, .18], [132, 2.1, 116, .2], [48, 2.0, 98, .22], [20, 2.0, 80, .25], [132, 1.9, 64, .34], [80, 1.8, 48, .4], [48, 1.7, 34, .46]]
  for (const [ang, sp, th, al] of layers) strokes = strokes.concat(shade(A, ang, sp, th, al, .72, rand))
  strokes = strokes.concat(outline.filter((s) => s.pts.length > 22).map((s) => ({ ...s, a: .4, w: .9 })))
  return strokes
}

/* ---------- the React component ---------- */
export default function PencilPortrait({ src, maskSrc, name = '', textAt = 0.9, ask = 'Curious??', startLabel = 'Take a look!' }) {
  const cvRef = useRef(null)
  const penRef = useRef(null)
  const run = useRef(0)
  const skipRef = useRef(false)
  const speedRef = useRef(DEFAULT_SPEED)
  const cache = useRef(null) // the computed strokes, reused when replaying
  const imgs = useRef(null)  // the preloaded photo + mask
  const [ready, setReady] = useState(false)
  const [speed, setSpeed] = useState(DEFAULT_SPEED)
  const [status, setStatus] = useState('idle') // idle (waiting for a tap) | loading | drawing | done
  const [showText, setShowText] = useState(false) // the caption under the drawing

  const play = async () => {
    const token = ++run.current
    skipRef.current = false // always draw it stroke by stroke, even if the device says 'reduce animations'
    setStatus('loading')
    setShowText(false)
    if (penRef.current) penRef.current.style.opacity = 0
    if (!cache.current) {
      const [img, mimg] = imgs.current || await Promise.all([load(src), load(maskSrc)])
      await new Promise((r) => setTimeout(r, 2550)) // let "Sharpening the pencil…" appear first
      if (token !== run.current) return
      const A = prepare(img, mimg)
      cache.current = { A, strokes: buildStrokes(A) }
    }
    if (token !== run.current) return
    const { A, strokes } = cache.current
    const cv = cvRef.current, pen = penRef.current
    if (!cv) return
    const { W, H } = A, ctx = cv.getContext('2d')
    cv.width = W * S; cv.height = H * S; ctx.setTransform(S, 0, 0, S, 0, 0); ctx.clearRect(0, 0, W, H)
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    const OH = 4; let total = 0
    for (const q of strokes) { const p = q.pts; let l = OH; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); total += l }
    const duration = SECONDS[speedRef.current] * 1000 // ms for the whole drawing
    setStatus('drawing')
    const k = () => cv.clientWidth / W
    let si = 0, pi = 1, budget = 0, last = performance.now(), drawn = 0, shown = false
    function frame(now) {
      if (token !== run.current) return
      const dt = Math.min(100, Math.max(0, now - last)); last = now // time-based, so speed is right on any screen
      budget += skipRef.current ? Infinity : total * dt / duration
      while (budget > 0 && si < strokes.length) {
        const sk = strokes[si], p = sk.pts
        if (pi === 1) { budget -= OH; drawn += OH }
        ctx.strokeStyle = `rgba(38,38,46,${sk.a})`; ctx.lineWidth = sk.w
        ctx.beginPath(); ctx.moveTo(p[pi - 1][0], p[pi - 1][1])
        while (pi < p.length && budget > 0) {
          const a = p[pi], b = p[pi - 1], l = Math.hypot(a[0] - b[0], a[1] - b[1])
          ctx.lineTo(a[0], a[1]); budget -= l; drawn += l; pi++
        }
        ctx.stroke()
        const t = p[pi - 1]
        if (pen) { pen.style.left = (cv.offsetLeft + t[0] * k() - 6) + 'px'; pen.style.top = (cv.offsetTop + t[1] * k() - 90) + 'px'; pen.style.opacity = 1 }
        if (pi >= p.length) { si++; pi = 1 }
      }
      // fade the text in once the drawing is nearly done
      if (!shown && drawn / total >= textAt) { shown = true; setShowText(true) }
      if (si < strokes.length) requestAnimationFrame(frame)
      else { if (pen) pen.style.opacity = 0; setShowText(true); setStatus('done') }
    }
    requestAnimationFrame(frame)
  }

  // Only preload the images (so the frame has the right size). Drawing starts when she taps Start.
  useEffect(() => {
    let alive = true
    Promise.all([load(src), load(maskSrc)]).then(([img, mimg]) => {
      if (!alive) return
      imgs.current = [img, mimg]
      const cv = cvRef.current
      if (cv) { cv.width = img.width * S; cv.height = img.height * S }
      setReady(true)
    })
    return () => { alive = false; run.current++ } // stop drawing if the page is left
    // eslint-disable-next-line
  }, [])

  return (
    <div className="portrait">
      <div className="pframe">
        <canvas ref={cvRef} className="pcanvas" aria-label="Pencil portrait" />
        <svg ref={penRef} className="pen" viewBox="0 0 12 90" aria-hidden="true">
          <polygon points="6,90 3,76 9,76" fill="#333" /><polygon points="3,76 9,76 9,70 3,70" fill="#e2b98a" />
          <rect x="1" y="12" width="10" height="58" rx="2" fill="#f2b705" />
          <rect x="1" y="12" width="3" height="58" fill="#d99f00" />
          <rect x="3" y="0" width="6" height="12" rx="2" fill="#999" />
        </svg>
        {status === 'idle' && (
          <div className="pask">
            <p className="hand">{ask}</p>
            <button className="btn" disabled={!ready} onClick={play}>{startLabel}</button>
          </div>
        )}
        {status === 'loading' && <p className="hand pmsg">Sharpening the pencil wait…😅</p>}
      </div>

      {/* <p className={`pcaption ${showText ? 'on' : ''}`} aria-live="polite">{name}</p> */}
       <p style={{ opacity: 1, textAlign: 'center', color: 'red', margin: 0 }}>
  [{showText ? 'SHOWN' : 'HIDDEN'}] {name || 'NO NAME RECEIVED'}
</p>

      <div className="pbtns">
        <span className="plabel">Speed</span>
        {['medium', 'fast'].map((s) => (
          <button key={s} className={`btn ghost small${speed === s ? ' on' : ''}`}
            onClick={() => { speedRef.current = s; setSpeed(s); if (status !== 'idle') play() }}>
            {s[0].toUpperCase() + s.slice(1)}
          </button>
        ))}
        {status !== 'idle' && <button className="btn ghost small" onClick={play}>Replay ↻</button>}
        {status === 'drawing' && <button className="btn ghost small" onClick={() => { skipRef.current = true }}>Show it now</button>}
      </div>
    </div>
  )
}
