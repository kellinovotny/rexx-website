"use client"

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion"
import Image from "next/image"
import { QRCodeSVG } from "qrcode.react"
import { Bookmark, RotateCcw, Star } from "lucide-react"
import { APP_STORE_URL } from "@/lib/links"

// The hero is the sentence someone actually says. Rexx picks out who and what,
// and those two words travel out of the sentence into the recommendation it
// becomes. It plays once, shortly after load, then rests on the finished card
// with a replay. It used to follow scroll, but then the story either sat waiting
// on an empty card or ran past before anyone saw it.
//
// Beats, as fractions of the whole sequence:
const BEAT = {
  dim: [0.235, 0.32], //     the rest of the sentence steps back
  fly: [0.25, 0.57], //       the two words travel into the card, one after the other
  details: [0.45, 0.72], //   poster, category and note fill in around them
  promote: [0.76, 1], //      the sentence shrinks to a small quote and the card grows and rises into its place
} as const
// Each word is picked out in turn: an underline stretches along it (with a little
// overshoot), then its label pops. Who first, then what.
const MARK = { who: [0.017, 0.1], what: [0.118, 0.2] } as const
// Staggered so the two words never cross paths (they would on a narrow screen).
const FLY = { who: [0.25, 0.47], what: [0.336, 0.57] } as const
// How small the sentence ends up, and how much the card grows (side-by-side layout only).
// Narrow screens start from smaller type, so they shrink less to stay readable (~19px).
const QUOTE_END_SCALE = { wide: 0.26, narrow: 0.42 }
// The card starts a little smaller and grows into its full column width, so its
// final edges are its real layout edges (that's what the keylines align to).
const CARD_START_SCALE = 400 / 456
// How long the flying word and the card's own text overlap as it lands.
const HANDOFF = 0.03

type Anchor = { x: number; y: number; size: number }
type Anchors = { whoFrom: Anchor; whoTo: Anchor; whatFrom: Anchor; whatTo: Anchor }

const DURATION = 5 // seconds for the whole sequence
const START_DELAY = 0.6 // a beat to read the sentence before anything moves

export function Hero() {
  const reduceMotion = useReducedMotion()

  // One clock for every beat. With reduced motion the story is shown finished.
  const progress = useMotionValue(reduceMotion ? 1 : 0)
  const [done, setDone] = useState(false)
  const [run, setRun] = useState(0)

  useEffect(() => {
    if (reduceMotion) {
      progress.set(1)
      setDone(true)
      return
    }
    let controls: ReturnType<typeof animate> | undefined
    let cancelled = false
    setDone(false)
    progress.set(0)
    // Wait for the fonts so the words are measured and drawn in their real shapes.
    const ready = document.fonts?.ready ?? Promise.resolve()
    ready.then(() => {
      if (cancelled) return
      controls = animate(progress, 1, {
        duration: DURATION,
        delay: run === 0 ? START_DELAY : 0.2,
        ease: "linear", // each beat brings its own easing
        onComplete: () => setDone(true),
      })
    })
    return () => {
      cancelled = true
      controls?.stop()
    }
  }, [reduceMotion, progress, run])

  // Where each word starts (in the sentence) and lands (in the card), measured
  // from the real text so the flight ends exactly on it, at any viewport size.
  const containerRef = useRef<HTMLDivElement>(null)
  const whoFromRef = useRef<HTMLSpanElement>(null)
  const whatFromRef = useRef<HTMLSpanElement>(null)
  const whoToRef = useRef<HTMLSpanElement>(null)
  const whatToRef = useRef<HTMLSpanElement>(null)
  const [anchors, setAnchors] = useState<Anchors | null>(null)

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return
    const measure = () => {
      const base = container.getBoundingClientRect()
      const at = (el: HTMLElement | null): Anchor => {
        if (!el) return { x: 0, y: 0, size: 16 }
        const r = el.getBoundingClientRect()
        // Visual size: the card is scaled while the words land, so account for it.
        const visualScale = el.offsetWidth ? r.width / el.offsetWidth : 1
        return { x: r.left - base.left, y: r.top - base.top, size: parseFloat(getComputedStyle(el).fontSize) * visualScale }
      }
      setAnchors({
        whoFrom: at(whoFromRef.current),
        whatFrom: at(whatFromRef.current),
        whoTo: at(whoToRef.current),
        whatTo: at(whatToRef.current),
      })
    }
    measure()
    document.fonts?.ready.then(measure)
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  const restOpacity = useTransform(progress, [...BEAT.dim, ...BEAT.promote], [1, 0.32, 0.32, 0.85])

  // Promote: the sentence shrinks and travels into the caption slot above the
  // card, so it ends as the line Emma said with what Rexx saved underneath. The
  // space it held closes, and the card grows a little.
  const quoteWrapRef = useRef<HTMLDivElement>(null)
  const quoteRef = useRef<HTMLQuoteElement>(null)
  const captionRef = useRef<HTMLDivElement>(null)
  const [promote, setPromote] = useState<{ height: number; dx: number; dy: number } | null>(null)
  const [isWide, setIsWide] = useState(false)
  useEffect(() => {
    const container = containerRef.current
    const quote = quoteRef.current
    const caption = captionRef.current
    const wrap = quoteWrapRef.current
    if (!container || !quote || !caption || !wrap) return
    const update = () => {
      setIsWide(window.matchMedia("(min-width: 1024px)").matches)
      // Layout positions (offsets ignore transforms). The caption slot sits below
      // the quote's wrapper, which collapses to nothing, so its final y is its
      // current y minus however much of the wrapper is still standing.
      const q = offsetWithin(quote, container)
      const c = offsetWithin(caption, container)
      setPromote({ height: quote.offsetHeight, dx: c.x - q.x, dy: c.y - wrap.offsetHeight - q.y })
    }
    update()
    document.fonts?.ready.then(update)
    const observer = new ResizeObserver(update)
    observer.observe(container)
    return () => observer.disconnect()
  }, [])
  const promoteT = useTransform(progress, (p) => easeInOut(clamp((p - BEAT.promote[0]) / (BEAT.promote[1] - BEAT.promote[0]))))
  const endScale = isWide ? QUOTE_END_SCALE.wide : QUOTE_END_SCALE.narrow
  const quoteScale = useTransform(promoteT, (t) => 1 - (1 - endScale) * t)
  const quoteX = useTransform(promoteT, (t) => (promote ? promote.dx * t : 0))
  const quoteY = useTransform(promoteT, (t) => (promote ? promote.dy * t : 0))
  // The gap under the sentence collapses with it, so the columns end up close under the nav.
  const quoteGap = isWide ? 80 : 56
  const quoteBoxHeight = useTransform(promoteT, (t) =>
    promote ? `${(promote.height + quoteGap) * (1 - t)}px` : "auto",
  )
  const captionHeight = promote ? promote.height * endScale : 0
  const cardScale = useTransform(promoteT, (t) => (isWide ? CARD_START_SCALE + (1 - CARD_START_SCALE) * t : 1))

  return (
    // Sized to its content (not forced full-screen), so once the big sentence leaves,
    // the columns sit a fixed distance under the nav and the next section peeks in.
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-rexx-chocolate">
      <div ref={containerRef} className="relative mx-auto w-full max-w-6xl px-6 pt-36 pb-20 lg:pt-40 lg:pb-28">
        {/* Its height includes the gap below the sentence, so both collapse to nothing. */}
        <motion.div ref={quoteWrapRef} style={{ height: quoteBoxHeight }}>
        <motion.blockquote
          ref={quoteRef}
          style={{ scale: quoteScale, x: quoteX, y: quoteY, originX: 0, originY: 0 }}
          aria-label="“Emma said to watch The Pitt.”"
          className="max-w-[15ch] font-display text-[clamp(2.9rem,8.2vw,7.25rem)] leading-[0.98] font-extrabold tracking-[-0.03em] text-balance text-white"
        >
          <span aria-hidden>
            <motion.span style={{ opacity: restOpacity }}>&ldquo;</motion.span>
            <SourceWord progress={progress} label="who" placement="above" mark={MARK.who} fly={FLY.who} innerRef={whoFromRef}>
              Emma
            </SourceWord>
            <motion.span style={{ opacity: restOpacity }}> said to watch </motion.span>
            <SourceWord progress={progress} label="what" placement="below" mark={MARK.what} fly={FLY.what} innerRef={whatFromRef}>
              The Pitt
            </SourceWord>
            <motion.span style={{ opacity: restOpacity }}>.&rdquo;</motion.span>
          </span>
        </motion.blockquote>
        </motion.div>

        {/* Stacked on a phone, the card comes first so the whole sequence plays in view. */}
        {/* Keylines: both columns are the same height. The headline's top meets the
            caption's top, and the rating line's bottom meets the card's bottom. */}
        <div className="grid gap-10 lg:grid-cols-[1fr_456px] lg:items-stretch lg:gap-16">
          <HeroCopy />
          <div className="relative order-first flex flex-col items-start lg:order-none">
            {/* Caption slot: the sentence lands here, above the card it became. */}
            <div ref={captionRef} style={{ height: captionHeight }} className="mb-5 w-full" aria-hidden />
            {/* Grows from its top-left into the full column width. */}
            <motion.div style={{ scale: cardScale, originX: 0, originY: 0 }} className="w-full">
              <RecCard progress={progress} whoRef={whoToRef} whatRef={whatToRef} />
            </motion.div>
            {!reduceMotion && (
              <motion.button
                type="button"
                onClick={() => setRun((r) => r + 1)}
                initial={false}
                animate={{ opacity: done ? 1 : 0 }}
                transition={{ duration: 0.4, delay: done ? 0.4 : 0 }}
                tabIndex={done ? 0 : -1}
                // Below the card but out of the column's height on desktop, so it doesn't move the bottom keyline.
                className="mt-4 flex items-center gap-1.5 text-sm font-medium text-rexx-cream/60 transition-colors hover:text-white lg:absolute lg:top-full lg:left-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay
              </motion.button>
            )}
          </div>
        </div>

        {anchors && (
          <>
            <FlyingWord progress={progress} window={FLY.who} from={anchors.whoFrom} to={anchors.whoTo}>
              Emma
            </FlyingWord>
            <FlyingWord progress={progress} window={FLY.what} from={anchors.whatFrom} to={anchors.whatTo}>
              The Pitt
            </FlyingWord>
          </>
        )}
      </div>
    </section>
  )
}

/**
 * A word in the sentence. An orange underline stretches along it while the word
 * turns orange, then its label pops in. It ghosts while its copy travels to the
 * card, then everything returns for the resting frame.
 */
function SourceWord({
  progress,
  label,
  placement,
  mark,
  fly,
  innerRef,
  children,
}: {
  progress: MotionValue<number>
  label: string
  // Lines sit tight (0.98 leading), so a label between lines would collide.
  placement: "above" | "below"
  mark: readonly [number, number]
  fly: readonly [number, number]
  innerRef: RefObject<HTMLSpanElement | null>
  children: ReactNode
}) {
  const [m0, m1] = mark
  const stretchEnd = m0 + (m1 - m0) * 0.6
  // The line overshoots a touch past the word, then settles back: the bounce.
  const lineScale = useTransform(progress, [m0, stretchEnd, stretchEnd + 0.03], [0, 1.06, 1])
  const color = useTransform(progress, [m0, stretchEnd], ["#ffffff", "#ff9e10"])
  const opacity = useTransform(progress, [fly[0], fly[0] + 0.04, ...BEAT.promote], [1, 0.22, 0.22, 1])
  // Label and underline step aside as the sentence shrinks; at quote size they'd be noise.
  const lineOpacity = useTransform(progress, [BEAT.promote[0], BEAT.promote[0] + 0.06], [1, 0])

  // The label waits for the line to finish, then pops with an overshoot.
  const labelOpacity = useTransform(
    progress,
    [stretchEnd, stretchEnd + 0.02, fly[0], fly[0] + 0.04, BEAT.promote[0], BEAT.promote[0] + 0.05],
    [0, 1, 1, 0.45, 0.45, 0],
  )
  const labelScale = useTransform(progress, [stretchEnd, stretchEnd + 0.03, m1], [0.4, 1.18, 1])
  const labelY = useTransform(
    progress,
    [stretchEnd, stretchEnd + 0.03, m1],
    placement === "above" ? [8, -3, 0] : [-8, 3, 0],
  )

  return (
    <span className="relative inline-block">
      <motion.span
        style={{ opacity: labelOpacity, scale: labelScale, y: labelY }}
        className={`absolute left-[0.04em] rounded-full bg-rexx-orange px-2.5 py-1 font-sans text-xs leading-none font-bold tracking-[0.1em] text-rexx-chocolate uppercase lg:px-3 lg:py-1.5 lg:text-sm ${
          placement === "above" ? "-top-7 origin-bottom-left lg:-top-9" : "-bottom-8 origin-top-left lg:-bottom-10"
        }`}
      >
        {label}
      </motion.span>
      <motion.span ref={innerRef} style={{ color, opacity }} className="relative inline-block">
        {children}
        <motion.span
          aria-hidden
          style={{ scaleX: lineScale, opacity: lineOpacity }}
          className="absolute right-0 bottom-[0.02em] left-[0.04em] h-[0.07em] origin-left rounded-full bg-rexx-orange"
        />
      </motion.span>
    </span>
  )
}

/** The copy of a word that travels from the sentence into the card, shrinking as it goes. */
function FlyingWord({
  progress,
  window: [f0, f1],
  from,
  to,
  children,
}: {
  progress: MotionValue<number>
  window: readonly [number, number]
  from: Anchor
  to: Anchor
  children: ReactNode
}) {
  const t = useTransform(progress, (p) => easeInOut(clamp((p - f0) / (f1 - f0))))
  const x = useTransform(t, (v) => from.x + (to.x - from.x) * v)
  // A gentle arc so the word reads as travelling, not sliding.
  const y = useTransform(t, (v) => from.y + (to.y - from.y) * v - Math.sin(Math.PI * v) * 40)
  const scale = useTransform(t, (v) => 1 + (to.size / from.size - 1) * v)
  // Present only while travelling; the sentence and the card hold the word at rest.
  // Crossfades into the card's own text as it lands, so the change of typeface reads as a settle.
  const opacity = useTransform(progress, [f0, f0 + 0.005, f1 - HANDOFF, f1], [0, 1, 1, 0])

  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-20 origin-top-left font-display leading-[0.98] font-extrabold tracking-[-0.03em] whitespace-nowrap text-rexx-orange"
      style={{ x, y, scale, opacity, fontSize: from.size }}
    >
      {children}
    </motion.span>
  )
}

function HeroCopy() {
  return (
    // Two groups pinned to the column's top and bottom edges (see the keylines note above).
    <div className="flex max-w-md flex-col lg:justify-between">
      <div>
      <h1
        id="hero-title"
        className="font-display text-3xl leading-[1.05] font-extrabold tracking-[-0.02em] text-white lg:text-[2.5rem]"
      >
        Never forget a recommendation.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-rexx-cream/75 sm:text-lg">
        Rexx saves what people tell you in seconds, along with who told you and why.
      </p>
      </div>

      <div>
      <div className="mt-7 flex items-center gap-6">
        <a
          data-app-store-cta
          href={APP_STORE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block rounded-[10px] transition duration-200 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rexx-orange"
        >
          <Image
            src="/app-store-badge.svg"
            alt="Download Rexx on the App Store"
            width={180}
            height={60}
            className="h-12 w-auto lg:h-14"
            priority
          />
        </a>
        <div className="hidden items-center gap-4 lg:flex">
          <div className="h-12 w-px bg-white/15" />
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-white p-1.5">
              <QRCodeSVG value={APP_STORE_URL} size={52} bgColor="transparent" fgColor="#1c1c1e" level="M" marginSize={1} />
            </div>
            <p className="text-xs leading-snug text-rexx-cream/70">
              Scan to install
              <br />
              on your iPhone
            </p>
          </div>
        </div>
      </div>

      <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-rexx-cream/70">
        <span className="flex gap-0.5" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} className="h-3.5 w-3.5 fill-rexx-orange text-rexx-orange" />
          ))}
        </span>
        5.0 from 34 ratings
        <span aria-hidden className="hidden text-rexx-cream/25 sm:inline">|</span>
        <span className="basis-full sm:basis-auto">Free to start, no account</span>
      </p>
      </div>
    </div>
  )
}

/**
 * The recommendation the sentence becomes. It starts as an empty outline so the
 * first frame promises something; the two words land in it, then the rest fills in.
 */
function RecCard({
  progress,
  whoRef,
  whatRef,
}: {
  progress: MotionValue<number>
  whoRef: RefObject<HTMLSpanElement | null>
  whatRef: RefObject<HTMLSpanElement | null>
}) {
  const [f0] = BEAT.fly
  const [d0, d1] = BEAT.details
  const span = d1 - d0
  const whoLanded = useTransform(progress, [FLY.who[1] - HANDOFF, FLY.who[1]], [0, 1])
  const whatLanded = useTransform(progress, [FLY.what[1] - HANDOFF, FLY.what[1]], [0, 1])
  const whoSlot = useTransform(progress, [FLY.who[1] - HANDOFF, FLY.who[1]], [1, 0])
  const whatSlot = useTransform(progress, [FLY.what[1] - HANDOFF, FLY.what[1]], [1, 0])
  const poster = useTransform(progress, [d0, d0 + span * 0.4], [0, 1])
  const posterScale = useTransform(progress, [d0, d0 + span * 0.4], [0.96, 1])
  const pill = useTransform(progress, [d0 + span * 0.2, d0 + span * 0.5], [0, 1])
  const note = useTransform(progress, [d0 + span * 0.45, d0 + span * 0.8], [0, 1])
  const noteY = useTransform(progress, [d0 + span * 0.45, d0 + span * 0.8], [8, 0])
  const saved = useTransform(progress, [d0 + span * 0.7, d1], [0, 1])
  // The card turns solid from the spot where the first word lands (motion starts
  // from its cause), rather than fading through a muddy brown-gray.
  const fillStart = FLY.who[1] - HANDOFF
  const fill = useTransform(progress, [fillStart, fillStart + 0.1], [0, 150])
  // Once fully open, drop the clip so the card's shadow isn't cut off.
  const cardClip = useTransform(fill, (r) => (r >= 150 ? "none" : `circle(${r}% at 36% 44%)`))
  const cardLift = useTransform(
    progress,
    [f0, d1],
    ["0 0 0 0 rgba(0,0,0,0)", "0 40px 80px -30px rgba(0,0,0,0.7)"],
  )

  return (
    <motion.div
      style={{ boxShadow: cardLift, clipPath: cardClip }}
      className="relative w-full max-w-[400px] rounded-[28px] bg-rexx-card p-5 text-rexx-ink"
      role="img"
      aria-label="A saved recommendation: The Pitt, a TV show, from Emma, with her note: don't read anything about season 2."
    >
      <div className="relative flex gap-4" aria-hidden>
        <div className="relative aspect-[2/3] w-[92px] shrink-0 overflow-hidden rounded-xl bg-[rgba(138,122,111,0.22)]">
          <motion.div style={{ opacity: poster, scale: posterScale }} className="absolute inset-0">
            <Image src="/recs/the-pitt.jpg" alt="" fill sizes="92px" className="object-cover" />
          </motion.div>
        </div>

        <div className="min-w-0 flex-1 pt-1">
          <motion.span
            style={{ opacity: pill }}
            className="inline-block rounded-full bg-rexx-cream px-2.5 py-0.5 text-xs font-semibold text-rexx-brown"
          >
            TV Shows
          </motion.span>
          <p className="relative mt-2 text-[22px] leading-tight font-semibold tracking-tight">
            <Slot skeleton={whatSlot} width="7.5em" />
            <motion.span ref={whatRef} style={{ opacity: whatLanded }} className="inline-block">
              The Pitt
            </motion.span>
          </p>
          <p className="relative mt-1 text-[15px] text-muted-foreground">
            <Slot skeleton={whoSlot} width="6em" />
            <motion.span style={{ opacity: whoLanded }}>From </motion.span>
            <motion.span ref={whoRef} style={{ opacity: whoLanded }} className="inline-block font-medium text-rexx-ink">
              Emma
            </motion.span>
          </p>
          <motion.p style={{ opacity: saved }} className="mt-3 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Bookmark className="h-3.5 w-3.5 fill-rexx-ink text-rexx-ink" />
            Saved today
          </motion.p>
        </div>
      </div>

      <motion.div style={{ opacity: note, y: noteY }} className="relative mt-4 rounded-2xl bg-rexx-page px-4 py-3" aria-hidden>
        <p className="text-xs text-muted-foreground">Note</p>
        <p className="mt-0.5 text-[15px]">Don&rsquo;t read anything about season 2</p>
      </motion.div>
    </motion.div>
  )
}

/** Placeholder bar shown in an empty field until its word lands. */
function Slot({ skeleton, width }: { skeleton: MotionValue<number>; width: string }) {
  return (
    <motion.span
      style={{ opacity: skeleton, width }}
      // A warm taupe that reads as a placeholder on both the dark slot and the white card.
      className="absolute top-[0.2em] bottom-[0.2em] left-0 rounded-md bg-[rgba(138,122,111,0.22)]"
    />
  )
}

/** Position of an element relative to `root` in layout pixels (ignores transforms). */
function offsetWithin(el: HTMLElement, root: HTMLElement) {
  let x = 0
  let y = 0
  let node: HTMLElement | null = el
  while (node && node !== root) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent as HTMLElement | null
    if (node && node !== root) {
      x += node.clientLeft
      y += node.clientTop
    }
  }
  return { x, y }
}

function clamp(n: number) {
  return Math.min(1, Math.max(0, n))
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}
