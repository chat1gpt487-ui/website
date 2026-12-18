import { useEffect, useRef, useState } from 'react'
import { intro, pages, drawingsPage, drawings, portraitPage, afterDrawingsPage, ending, stickers } from './content'
import PencilPortrait from './PencilPortrait.jsx'

/* ---------- small decorative pieces ---------- */
const Star = ({ className = '' }) => (
  <svg className={`star ${className}`} viewBox="0 0 20 20" aria-hidden="true" fill="currentColor">
    <path d="M10 1 L11.6 8.4 L19 10 L11.6 11.6 L10 19 L8.4 11.6 L1 10 L8.4 8.4Z" />
  </svg>
)

/* dried flower sprig + doodle heart (reference-style details) */
const TIPS = [[44, 20], [18, 108], [72, 76], [28, 52], [62, 30]]
const OFF = [[0, 0], [-5, 4], [5, 3], [-3, -5], [4, -5], [0, 8], [-7, -1], [7, -2]]
const DriedFlower = () => (
  <svg viewBox="0 0 90 200" aria-hidden="true">
    <g stroke="#9c7f5a" strokeWidth="1.4" fill="none" strokeLinecap="round">
      <path d="M45 198 C43 140 48 80 44 20" />
      <path d="M44 150 C30 140 22 124 18 108" />
      <path d="M46 120 C60 108 68 92 72 76" />
      <path d="M44 90 C34 80 28 66 28 52" />
      <path d="M45 60 C54 50 60 40 62 30" />
    </g>
    {TIPS.map(([x, y], i) => OFF.map(([dx, dy], j) => (
      <circle key={`${i}-${j}`} cx={x + dx} cy={y + dy} r={2.2 + ((i + j) % 3) * 0.5} fill={j % 2 ? '#c9a678' : '#d9bd94'} />
    )))}
  </svg>
)
const Heart = () => (
  <svg className="heart" viewBox="0 0 60 56" aria-hidden="true">
    <g stroke="#b88a84" strokeWidth="1.4" strokeLinecap="round"><path d="M6 24 L1 22 M10 11 L6 7 M30 5 L30 0 M50 11 L54 7 M54 24 L59 22" /></g>
    <path d="M30 48 C8 33 12 14 25 19 C28 20 30 23 30 23 C30 23 32 20 35 19 C48 14 52 33 30 48Z" fill="#d4a7a0" stroke="#b88a84" strokeWidth="1.4" />
  </svg>
)
/* pink marker highlight on a phrase (text is never changed) */
function Marked({ text, marks = [] }) {
  const hit = marks.map((m) => ({ m, i: text.indexOf(m) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i)[0]
  if (!hit) return text
  return <>{text.slice(0, hit.i)}<mark className="mk">{hit.m}</mark>{text.slice(hit.i + hit.m.length)}</>
}

/* fade/rise a block in once, when it scrolls into view */
function Reveal({ as: Tag = 'div', className = '', children, delay = 0 }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return setSeen(true)
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect() }
    }, { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`reveal ${seen ? 'in' : ''} ${className}`} style={{ '--d': `${delay}ms` }}>
      {children}
    </Tag>
  )
}

/* ---------- 1. envelope ---------- */
function Envelope({ stage, onOpen }) {
  return (
    <section className={`intro ${stage}`} aria-label="Envelope">
      <Star className="s1" /><Star className="s2" /><Star className="s3" />
      <p className="hand note">{intro.note}</p>
      <div className="envelope" aria-hidden="true">
        <div className="env-back" />
        <div className="env-paper"><span className="hand">{intro.peek ?? 'Sir ji,'}</span><i /><i /><i /></div>
        <div className="env-front" />
        <div className="env-flap" />
        <div className="seal"><span>{intro.seal ?? ''}</span></div>
      </div>
      <button className="btn" onClick={onOpen} disabled={stage !== 'closed'}>{intro.button}</button>
    </section>
  )
}

/* ---------- 2. letter pages ---------- */
function Sheet({ page, index, last, children }) {
  return (
    <Reveal as="article" className={`sheet v${index === 0 ? 0 : 1}`} delay={80}>
      <div className="paper" />
      <div className="dried-wrap" aria-hidden="true"><DriedFlower /><span className="tape" /></div>
      <div className={`content${page.greeting ? '' : ' notitle'}`}>
        {page.greeting && (
          <>
            <h2 className="hand greeting">{page.greeting}</h2>
            <svg className="squiggle" viewBox="0 0 160 14" aria-hidden="true"><path d="M2 8 C 22 1, 32 13, 54 7 S 100 2, 158 8" /></svg>
          </>
        )}
        {page.paragraphs.map((p, i) => <p key={i}><Marked text={p} marks={page.marks} /></p>)}
        {children}
        {last && (
          <div className="signature">
            <span className="hand">{page.signature}</span>
            <div className="sign-line" />
          </div>
        )}
        <Heart />
      </div>
    </Reveal>
  )
}

/* ---------- 3. scrapbook ---------- */
function Photo({ d, onOpen, i }) {
  const [failed, setFailed] = useState(false)
  const src = `${import.meta.env.BASE_URL}drawings/${d.file}`
  return (
    <Reveal as="figure" className="polaroid-wrap" delay={i * 90}>
      <button className={`polaroid tape-${d.tape}`} style={{ '--tilt': `${d.tilt}deg` }}
        onClick={() => onOpen({ src, failed, caption: d.caption })} aria-label={`Open drawing: ${d.caption}`}>
        {failed ? <Placeholder /> : (
          <img src={src} alt={d.caption} loading="lazy" decoding="async" onError={() => setFailed(true)} />
        )}
        <span className="hand caption">{d.caption}</span>
      </button>
    </Reveal>
  )
}
const Placeholder = () => (
  <svg className="ph" viewBox="0 0 200 240" role="img" aria-label="Placeholder drawing">
    <rect width="200" height="240" fill="#efe4cf" />
    <g stroke="#9b8068" fill="none" strokeWidth="1.5" strokeLinecap="round">
      <path d="M100 200 C98 160 102 120 100 80" />
      <path d="M100 150 C86 142 78 128 76 116 C90 118 98 130 100 150Z" />
      <path d="M100 120 C114 112 122 98 124 86 C110 88 102 100 100 120Z" />
      <circle cx="100" cy="70" r="12" /><circle cx="100" cy="70" r="3" />
    </g>
  </svg>
)

function Lightbox({ item, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="lightbox" role="dialog" aria-modal="true" onClick={onClose}>
      <figure onClick={(e) => e.stopPropagation()}>
        {item.failed ? <Placeholder /> : <img src={item.src} alt={item.caption} />}
        <figcaption className="hand">{item.caption}</figcaption>
      </figure>
      <button className="close" onClick={onClose} aria-label="Close">×</button>
    </div>
  )
}

/* ---------- app ---------- */
const NEXT = ['Next page', 'Next page', 'Next']

function Nav({ onBack, onNext, nextLabel, children }) {
  return (
    <div className="nav">
      {onBack && <button className="btn ghost" onClick={onBack}>Back</button>}
      {onNext && <button className="btn" onClick={onNext}>{nextLabel}</button>}
      {children}
    </div>
  )
}

export default function App() {
  const [stage, setStage] = useState('closed') // closed → opening → leaving → done
  const [step, setStep] = useState(0)          // 0 = page 1, 1 = page 2, 2 = drawings, 3 = reply, 4 = ending
  const [turning, setTurning] = useState(false)
  const [zoom, setZoom] = useState(null)
  const LAST = pages.length + 3

  const open = () => {
    setStage('opening')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setTimeout(() => setStage('leaving'), reduce ? 100 : 2300)
    setTimeout(() => { setStage('done'); window.scrollTo(0, 0) }, reduce ? 200 : 3100)
  }
  const go = (to) => {
    setTurning(true)
    setTimeout(() => { setStep(to); setTurning(false); window.scrollTo(0, 0) }, 450)
  }

  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="rough" x="-4%" y="-3%" width="108%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="5" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="8" />
        </filter>
      </svg>
      {stage !== 'done' && <Envelope stage={stage} onOpen={open} />}
      {stage === 'done' && (
        <main className="letter">
          <div key={step} className={`page ${turning ? 'turning' : ''}`}>
            {step < pages.length && (
              <>
                <Sheet page={pages[step]} index={step} last={step === pages.length - 1} />
                <Nav onBack={step > 0 ? () => go(step - 1) : null} onNext={() => go(step + 1)} nextLabel={NEXT[step]} />
              </>
            )}

            {step === pages.length && (
              <>
                <section className="scrapbook">
                  <h2 className="hand greeting">{drawingsPage.title}</h2>
                  {drawingsPage.paragraphs.map((p, i) => (
  <p key={i}>{p}</p>
))}
                  <div className="photos">
                    {drawings.map((d, i) => <Photo key={d.file} d={d} i={i} onOpen={setZoom} />)}
                  </div>
                  <span className="hand scribble s-a">tap to look closer ↑</span>
                  <Star className="s4" /><Star className="s5" />
                </section>
                <Nav onBack={() => go(step - 1)} onNext={() => go(step + 1)} nextLabel={NEXT[step]} />
              </>
            )}

            {/* PENCIL PORTRAIT PAGE */}
            {step === pages.length + 1 && (
              <>
                <Sheet page={{ paragraphs: portraitPage.paragraphs }} index={pages.length}>
                  <PencilPortrait
                    src={`${import.meta.env.BASE_URL}portrait/portrait.jpg`}
                    maskSrc={`${import.meta.env.BASE_URL}portrait/portrait-mask.png`}
                    seconds={portraitPage.seconds}
                    name={portraitPage.name}
                  />
                </Sheet>
                <Nav
                  onBack={() => go(step - 1)}
                  onNext={() => go(step + 1)}
                  nextLabel="Next"
                />
              </>
            )}

            {/* PERSONAL LETTER PAGE AFTER THE PORTRAIT */}
            {step === pages.length + 2 && (
              <>
                <Sheet
                  page={{
                    greeting: afterDrawingsPage.title,
                    paragraphs: afterDrawingsPage.paragraphs,
                    marks: afterDrawingsPage.marks,
                    signature: ''
                  }}
                  index={pages.length}
                  last={false}
                >
                  <div className="letter-closing">
                    <p className="hand">{afterDrawingsPage.closing}</p>
                    <p className="hand">{afterDrawingsPage.signature}</p>
                  </div>
                </Sheet>
                <Nav
                  onBack={() => go(step - 1)}
                  onNext={() => go(step + 1)}
                  nextLabel="One last page"
                />
              </>
            )}

            {/* FINAL PAGE */}
            {step === LAST && (
              <footer className="ending solo">
                <Star className="s4" /><Star className="s5" />
                {stickers.length > 0 && (
                  <div className="stickers">
                    {stickers.map((st) => (
                      <img key={st.file} src={`${import.meta.env.BASE_URL}stickers/${st.file}`} alt="" loading="lazy"
                        style={{ '--tilt': `${st.tilt}deg` }} onError={(e) => { e.currentTarget.style.display = 'none' }} />
                    ))}
                  </div>
                )}
                <p className="hand">{ending.text}</p>
                <svg className="mini-env" viewBox="0 0 60 42" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
                  <rect x="2" y="3" width="56" height="36" rx="2" />
                  <path d="M2 5 L30 24 L58 5" /><path d="M2 38 L22 21 M58 38 L38 21" />
                </svg>
                <Nav onBack={() => go(step - 1)} onNext={() => go(0)} nextLabel="Read again" />
              </footer>
            )}
          </div>
        </main>
      )}
      {zoom && <Lightbox item={zoom} onClose={() => setZoom(null)} />}
    </>
  )
}
