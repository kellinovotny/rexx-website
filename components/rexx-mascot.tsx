"use client"

import { useRef } from "react"
import { motion, useInView, useReducedMotion } from "framer-motion"

// The Rexx fox with its live collar (dark brown band, paw-print medallion),
// exported from the RexxPlus frame in the Rexx Figma file. The parts are separate
// SVGs in /public/rexx-plus so the fox and its sparkles can move independently.
// Positions are percentages of the artwork's own box, taken from that frame.

/** The fox and collar alone: used as the site's mark in the nav. */
export function RexxMark({ className = "" }: { className?: string }) {
  return (
    <span className={`relative inline-block aspect-[326.9/387.1] ${className}`} aria-hidden>
      <Mascot />
    </span>
  )
}

function Mascot() {
  return (
    <>
      <img src="/rexx-plus/fox.svg" alt="" className="absolute" style={box(1.14, 0, 97.27, 82.65)} />
      <img src="/rexx-plus/collar.svg" alt="" className="absolute" style={box(0, 74.26, 100, 22.44)} />
      <img src="/rexx-plus/medallion.svg" alt="" className="absolute" style={box(39.49, 82.35, 20.9, 17.65)} />
      <img src="/rexx-plus/paw.svg" alt="" className="absolute" style={box(43.54, 85.91, 13.07, 10.23)} />
    </>
  )
}

// Sparkles are popped one group at a time after the fox arrives.
const sparkles = [
  { src: "/rexx-plus/sparkles-left.svg", pos: [0, 6.92, 85.92, 36.47], delay: 0.55 },
  { src: "/rexx-plus/sparkle.svg", pos: [29.02, 3.14, 7.73, 10.06], delay: 0.7 },
  { src: "/rexx-plus/sparkles-right.svg", pos: [48.91, 0, 51.08, 44.02], delay: 0.85 },
] as const

/**
 * The fox rising into the card with sparkles around it. Plays once, when it
 * scrolls into view: the fox comes up from the card's bottom edge with a little
 * bounce, then the sparkles pop in turn. Reduced motion shows it settled.
 * Put it at the bottom of a container with overflow hidden so the fox rises
 * from behind that edge.
 */
export function RexxPlusScene({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: "-120px" })
  const reduceMotion = useReducedMotion()
  const show = inView || reduceMotion

  return (
    <div ref={ref} className={`relative aspect-[515.2/452.6] ${className}`} aria-hidden>
      {/* Mascot box within the scene: x 26.26%, y 14.46%, w 63.45%, h 85.54% */}
      <motion.div
        className="absolute"
        style={box(26.26, 14.46, 63.45, 85.54)}
        initial={reduceMotion ? false : { y: "105%" }}
        animate={show ? { y: "0%" } : undefined}
        transition={{ type: "spring", stiffness: 170, damping: 14, mass: 0.9 }}
      >
        <Mascot />
      </motion.div>

      {sparkles.map((s) => (
        <motion.img
          key={s.src}
          src={s.src}
          alt=""
          className="absolute"
          style={box(s.pos[0], s.pos[1], s.pos[2], s.pos[3])}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.3 }}
          animate={show ? { opacity: 1, scale: 1 } : undefined}
          transition={{ type: "spring", stiffness: 320, damping: 12, delay: reduceMotion ? 0 : s.delay }}
        />
      ))}
    </div>
  )
}

function box(left: number, top: number, width: number, height: number) {
  return { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }
}
