
import { useEffect, useRef, useState } from 'react'
import {
  intro,
  pages,
  drawingsPage,
  drawings,
  afterDrawingsPage,
  ending,
  stickers
} from './content'

/* ---------- small decorative pieces ---------- */

const Sprig = ({ className = '' }) => (
  <svg
    className={`sprig ${className}`}
    viewBox="0 0 80 160"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
  >
    <path d="M40 158 C38 110 42 70 40 20" />
    <path d="M40 120 C28 112 20 100 18 88 C30 90 38 102 40 120Z" />
    <path d="M40 96 C52 88 60 76 62 64 C50 66 42 78 40 96Z" />
    <path d="M40 66 C30 60 24 50 24 40 C34 42 40 52 40 66Z" />
    {[[40, 20], [30, 14], [50, 12], [22, 26], [58, 24]].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r="3.2" />
        <circle cx={x} cy={y} r="0.8" fill="currentColor" />
      </g>
    ))}
  </svg>
)

const Star = ({ className = '' }) => (
  <svg
    className={`star ${className}`}
    viewBox="0 0 20 20"
    aria-hidden="true"
    fill="currentColor"
  >
    <path d="M10 1 L11.6 8.4 L19 10 L11.6 11.6 L10 19 L8.4 11.6 L1 10 L8.4 8.4Z" />
  </svg>
)

/* ---------- reveal animation ---------- */

function Reveal({ as: Tag = 'div', className = '', children, delay = 0 }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current

    if (!el || !('IntersectionObserver' in window)) {
      setSeen(true)
      return
    }

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true)
        io.disconnect()
      }
    }, { threshold: 0.15 })

    io.observe(el)

    return () => io.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      className={`reveal ${seen ? 'in' : ''} ${className}`}
      style={{ '--d': `${delay}ms` }}
    >
      {children}
    </Tag>
  )
}

/* ---------- 1. envelope ---------- */

function Envelope({ stage, onOpen }) {
  return (
    <section className={`intro ${stage}`} aria-label="Envelope">
      <Star className="s1" />
      <Star className="s2" />
      <Star className="s3" />

      <p className="hand note">{intro.note}</p>

      <div className="envelope" aria-hidden="true">
        <div className="env-back" />
        <div className="env-paper">
          <span className="hand">To You,</span>
          <i />
          <i />
          <i />
        </div>
        <div className="env-front" />
        <div className="env-flap" />
        <div className="seal">
          <span>✦</span>
        </div>
      </div>

      <button
        className="btn"
        onClick={onOpen}
        disabled={stage !== 'closed'}
      >
        {intro.button}
      </button>
    </section>
  )
}

/* ---------- 2. letter pages ---------- */

function Sheet({ page, index, last }) {
  return (
    <Reveal as="article" className="sheet" delay={80}>
      {index === 0 && <Sprig className="sprig-corner" />}

      <h2 className="hand greeting">{page.greeting}</h2>

      {page.paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}

      {last && (
        <div className="signature">
          <span className="hand">{page.signature}</span>
          <div className="sign-line" />
        </div>
      )}
    </Reveal>
  )
}

/* ---------- 3. scrapbook ---------- */

function Photo({ d, onOpen, i }) {
  const [failed, setFailed] = useState(false)
  const src = `${import.meta.env.BASE_URL}drawings/${d.file}`

  return (
    <Reveal as="figure" className="polaroid-wrap" delay={i * 90}>
      <button
        className={`polaroid tape-${d.tape}`}
        style={{ '--tilt': `${d.tilt}deg` }}
        onClick={() => onOpen({ src, failed, caption: d.caption })}
        aria-label={`Open drawing: ${d.caption}`}
      >
        {failed ? (
          <Placeholder />
        ) : (
          <img
            src={src}
            alt={d.caption}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
          />
        )}

        <span className="hand caption">{d.caption}</span>
      </button>
    </Reveal>
  )
}

const Placeholder = () => (
  <svg
    className="ph"
    viewBox="0 0 200 240"
    role="img"
    aria-label="Placeholder drawing"
  >
    <rect width="200" height="240" fill="#efe4cf" />

    <g
      stroke="#9b8068"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="M100 200 C98 160 102 120 100 80" />
      <path d="M100 150 C86 142 78 128 76 116 C90 118 98 130 100 150Z" />
      <path d="M100 120 C114 112 122 98 124 86 C110 88 102 100 100 120Z" />
      <circle cx="100" cy="70" r="12" />
      <circle cx="100" cy="70" r="3" />
    </g>
  </svg>
)

/* ---------- drawing lightbox ---------- */

function Lightbox({ item, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()

    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <figure onClick={(e) => e.stopPropagation()}>
        {item.failed ? (
          <Placeholder />
        ) : (
          <img src={item.src} alt={item.caption} />
        )}

        <figcaption className="hand">{item.caption}</figcaption>
      </figure>

      <button
        className="close"
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>
    </div>
  )
}

/* ---------- navigation ---------- */

const NEXT = ['Next page', 'Next page', 'Next']

function Nav({ onBack, onNext, nextLabel, children }) {
  return (
    <div className="nav">
      {onBack && (
        <button className="btn ghost" onClick={onBack}>
          Back
        </button>
      )}

      {onNext && (
        <button className="btn" onClick={onNext}>
          {nextLabel}
        </button>
      )}

      {children}
    </div>
  )
}

/* ---------- app ---------- */

export default function App() {
  const [stage, setStage] = useState('closed')
  const [step, setStep] = useState(0)
  const [turning, setTurning] = useState(false)
  const [zoom, setZoom] = useState(null)

  // Final page comes after the new personal letter page.
  const LAST = pages.length + 2

  const open = () => {
    setStage('opening')

    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    setTimeout(
      () => setStage('leaving'),
      reduce ? 100 : 2300
    )

    setTimeout(() => {
      setStage('done')
      window.scrollTo(0, 0)
    }, reduce ? 200 : 3100)
  }

  const go = (to) => {
    setTurning(true)

    setTimeout(() => {
      setStep(to)
      setTurning(false)
      window.scrollTo(0, 0)
    }, 450)
  }

  return (
    <>
      {stage !== 'done' && (
        <Envelope stage={stage} onOpen={open} />
      )}

      {stage === 'done' && (
        <main className="letter">
          <div
            key={step}
            className={`page ${turning ? 'turning' : ''}`}
          >

            {/* REGULAR LETTER PAGES */}

            {step < pages.length && (
              <>
                <Sheet
                  page={pages[step]}
                  index={step}
                  last={step === pages.length - 1}
                />

                <Nav
                  onBack={step > 0 ? () => go(step - 1) : null}
                  onNext={() => go(step + 1)}
                  nextLabel={NEXT[step]}
                />
              </>
            )}

            {/* DRAWINGS SCRAPBOOK PAGE */}

            {step === pages.length && (
              <>
                <section className="scrapbook">
                  <h2 className="hand greeting">
                    {drawingsPage.title}
                  </h2>

                  <p>{drawingsPage.text}</p>

                  <div className="photos">
                    {drawings.map((d, i) => (
                      <Photo
                        key={d.file}
                        d={d}
                        i={i}
                        onOpen={setZoom}
                      />
                    ))}
                  </div>

                  <span className="hand scribble s-a">
                    tap to look closer ↑
                  </span>

                  <Star className="s4" />
                  <Star className="s5" />
                </section>

                <Nav
                  onBack={() => go(step - 1)}
                  onNext={() => go(step + 1)}
                  nextLabel={NEXT[step]}
                />
              </>
            )}

            {/* NEW PERSONAL LETTER PAGE */}

            {step === pages.length + 1 && (
              <>
                <Sheet
                  page={{
                    greeting: afterDrawingsPage.title,
                    paragraphs: afterDrawingsPage.paragraphs,
                    signature: ''
                  }}
                  index={pages.length}
                  last={false}
                />

                <div className="letter-closing">
                  <p className="hand">
                    {afterDrawingsPage.closing}
                  </p>

                  <p className="hand">
                    {afterDrawingsPage.signature}
                  </p>
                </div>

                <Nav
                  onBack={() => go(step - 1)}
                  onNext={() => go(step + 1)}
                  nextLabel="One last page"
                />
              </>
            )}

            {/* EXISTING FINAL PAGE */}

            {step === LAST && (
              <footer className="ending solo">
                <Star className="s4" />
                <Star className="s5" />

                {stickers.length > 0 && (
                  <div className="stickers">
                    {stickers.map((s) => (
                      <img
                        key={s.file}
                        src={`${import.meta.env.BASE_URL}stickers/${s.file}`}
                        alt=""
                        loading="lazy"
                        style={{ '--tilt': `${s.tilt}deg` }}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ))}
                  </div>
                )}

                <p className="hand">{ending.text}</p>

                <svg
                  className="mini-env"
                  viewBox="0 0 60 42"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="3" width="56" height="36" rx="2" />
                  <path d="M2 5 L30 24 L58 5" />
                  <path d="M2 38 L22 21 M58 38 L38 21" />
                </svg>

                <Nav
                  onBack={() => go(step - 1)}
                  onNext={() => go(0)}
                  nextLabel="Read again"
                />
              </footer>
            )}

          </div>
        </main>
      )}

      {zoom && (
        <Lightbox
          item={zoom}
          onClose={() => setZoom(null)}
        />
      )}
    </>
  )
}
