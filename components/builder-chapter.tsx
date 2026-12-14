"use client"

import { useEffect, useRef, useState } from "react"
import { animate, motion, useInView, useReducedMotion } from "framer-motion"
import { ArrowUpRight, RotateCcw } from "lucide-react"

// The kind of drift tokens remove: seven ways of writing one charcoal, in the
// forms the build check (check-tokens.py) catches in Swift and their Figma cousins.
const rawValues = [
  { text: "#303030", color: "#303030", left: "22%", top: "14%" },
  { text: "#333333", color: "#333333", left: "78%", top: "14%" },
  { text: "Color(red: 0.19, green: 0.19, blue: 0.19)", color: "#303030", left: "50%", top: "31%" },
  { text: "UIColor(white: 0.2, alpha: 1)", color: "#333333", left: "38%", top: "48%" },
  { text: "#313131", color: "#313131", left: "20%", top: "65%" },
  { text: "#2E2E2E", color: "#2e2e2e", left: "76%", top: "63%" },
  { text: "Color(red: 0.2, green: 0.2, blue: 0.2)", color: "#333333", left: "50%", top: "82%" },
]

const stats = [
  { value: "76", label: "primitives in Figma" },
  { value: "46", label: "aliases on top of them, in light and dark" },
  { value: "862", label: "token references in the Swift code" },
]

export function BuilderChapter() {
  return (
    <section
      id="how-its-built"
      aria-labelledby="built-title"
      className="scroll-mt-16 border-y border-border bg-rexx-card px-6 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="max-w-xl">
            <p className="text-sm font-semibold tracking-wide text-rexx-orange-deep">How Rexx is built</p>
            <h2
              id="built-title"
              className="mt-3 font-display text-4xl font-extrabold tracking-[-0.02em] text-rexx-heading text-balance lg:text-5xl"
            >
              One set of tokens, in Figma and in Swift.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              I design Rexx in Figma and build it in SwiftUI with Claude Code. Every color, space and radius is a
              named token that lives in both places with the same name. A build check fails if a raw value lands in
              a view, so the two can&rsquo;t quietly drift apart.
            </p>
            <a
              href="https://builds.kellinovotny.com"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-1.5 font-semibold text-rexx-ink underline decoration-rexx-orange decoration-2 underline-offset-4 transition-colors hover:decoration-rexx-ink"
            >
              How I build, in more detail
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <TokenCollapse />
        </div>

        <dl className="mt-20 grid gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Stat key={s.label} index={i}>
              <dt className="mt-2 max-w-[14rem] text-sm text-muted-foreground">{s.label}</dt>
              <dd className="font-display text-5xl font-extrabold tracking-[-0.02em] text-rexx-heading lg:text-6xl">{s.value}</dd>
            </Stat>
          ))}
          <Stat index={3}>
            <dt className="mt-2 max-w-[15rem] text-sm text-muted-foreground">
              old raw values left on the list, down from 56. New ones fail the build.
            </dt>
            <dd className="font-display text-5xl font-extrabold tracking-[-0.02em] text-rexx-heading lg:text-6xl">
              <BaselineCount />
            </dd>
          </Stat>
        </dl>
      </div>
    </section>
  )
}

function Stat({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <div className="relative flex flex-col-reverse justify-end lg:px-8 lg:first:pl-0">
      {index > 0 && <span aria-hidden className="absolute inset-y-1 left-0 hidden w-px bg-border lg:block" />}
      {children}
    </div>
  )
}

/** Counts the baseline down from 56 to 42 when it scrolls into view. */
function BaselineCount() {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "-80px" })
  const reduceMotion = useReducedMotion()
  // Render the true number by default; only count down once it's on screen,
  // so no-JS or a missed observer never shows a stale 56.
  const [value, setValue] = useState(42)

  useEffect(() => {
    if (!inView || reduceMotion) return
    setValue(56)
    const controls = animate(56, 42, {
      duration: 1.6,
      delay: 0.3,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    })
    return () => controls.stop()
  }, [inView, reduceMotion])

  return (
    <span ref={ref} aria-label="42">
      {value}
    </span>
  )
}

/**
 * Motion as the argument: scattered raw values collapse into one token that
 * Figma and Swift share. Plays once when it scrolls into view, with a replay.
 */
function TokenCollapse() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: "-140px" })
  const reduceMotion = useReducedMotion()
  const [merged, setMerged] = useState(false)
  const [run, setRun] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (reduceMotion) {
      setMerged(true)
      return
    }
    setMerged(false)
    const t = setTimeout(() => setMerged(true), 700)
    return () => clearTimeout(t)
  }, [inView, reduceMotion, run])

  return (
    <figure className="w-full">
      <div
        ref={ref}
        className="relative h-[300px] overflow-hidden rounded-3xl bg-rexx-page ring-1 ring-border sm:h-[340px]"
      >
        {rawValues.map((v, i) => (
          <motion.span
            key={v.text}
            className="absolute flex items-center gap-1.5 rounded-full bg-rexx-card px-2.5 py-1 font-mono text-[11px] whitespace-nowrap text-rexx-ink shadow-sm ring-1 ring-border sm:text-xs"
            initial={false}
            animate={
              merged
                ? { left: "50%", top: "50%", x: "-50%", y: "-50%", opacity: 0, scale: 0.6 }
                : { left: v.left, top: v.top, x: "-50%", y: "-50%", opacity: 1, scale: 1 }
            }
            transition={
              merged
                ? { duration: 0.7, delay: i * 0.06, ease: [0.65, 0, 0.35, 1] }
                : { duration: 0 }
            }
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: v.color }} />
            {v.text}
          </motion.span>
        ))}

        <motion.div
          className="absolute top-1/2 left-1/2 w-[min(88%,320px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-rexx-card p-4 shadow-[0_20px_40px_-20px_rgba(28,28,30,0.35)] ring-1 ring-border"
          initial={false}
          animate={merged ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
          transition={merged ? { duration: 0.5, delay: reduceMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] } : { duration: 0 }}
        >
          <div className="flex items-center gap-3">
            <span className="flex overflow-hidden rounded-lg ring-1 ring-border">
              <span className="h-10 w-5 bg-[#303030]" title="Light" />
              <span className="h-10 w-5 bg-[#e6e6e6]" title="Dark" />
            </span>
            <div className="min-w-0 font-mono text-[11px] leading-relaxed whitespace-nowrap sm:text-xs">
              <p>
                <span className="text-muted-foreground">Figma </span>
                <span className="text-rexx-ink">color/text/heading</span>
              </p>
              <p>
                <span className="text-muted-foreground">Swift </span>
                <span className="text-rexx-ink">RexxColors.Text.heading</span>
              </p>
            </div>
          </div>
        </motion.div>

        {!reduceMotion && (
          <motion.button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            className="absolute right-4 bottom-4 flex items-center gap-1.5 rounded-full bg-rexx-card px-3 py-1.5 text-xs font-medium text-rexx-ink ring-1 ring-border transition-colors hover:bg-rexx-cream"
            initial={false}
            animate={{ opacity: merged ? 1 : 0 }}
            transition={{ delay: merged ? 1.4 : 0 }}
            aria-label="Replay the token animation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay
          </motion.button>
        )}
      </div>
      <figcaption className="mt-3 text-sm text-muted-foreground">
        Seven ways to write one charcoal, collapsed into one token with a light and a dark value.
      </figcaption>
    </figure>
  )
}
