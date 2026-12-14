"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import { Ban, CloudCheck, Link2, UserRoundX } from "lucide-react"

// One plain claim per row, each with an icon that says the same thing.
const privacyPoints = [
  { icon: CloudCheck, text: "Syncs across your devices with your iCloud" },
  { icon: UserRoundX, text: "No account to create, no sign-in" },
  { icon: Ban, text: "No ads" },
]

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
} as const

// The brown is the App Store screenshot backdrop and the fox's eyes: the one
// place on the page where the brand colour carries a whole surface.
export function SharePrivate() {
  return (
    <section className="bg-rexx-chocolate px-6 py-24 text-rexx-cream lg:py-28">
      <div className="mx-auto grid max-w-6xl gap-16 lg:grid-cols-2 lg:gap-0">
        <motion.div {...reveal} className="lg:pr-16">
          <h2 className="font-display text-4xl font-extrabold tracking-[-0.02em] text-white lg:text-5xl">Share it back.</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-rexx-cream/80">
            Send any recommendation as a link with its cover art. Friends who have Rexx save it straight to their
            library. Friends who don&rsquo;t get a preview page.
          </p>

          <div className="mt-10 flex max-w-sm items-center gap-4 rounded-2xl bg-white p-3 pr-5 text-rexx-ink shadow-[0_24px_48px_-24px_rgba(0,0,0,0.6)]">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
              <Image src="/recs/the-pitt.jpg" alt="" fill sizes="64px" className="object-cover object-[50%_30%]" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold">The Pitt</p>
              <p className="flex items-center gap-1 text-sm text-muted-foreground">
                <Link2 className="h-3.5 w-3.5" />
                share.therexxapp.com
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div {...reveal} className="relative lg:pl-16">
          <span aria-hidden className="absolute inset-y-0 left-0 hidden w-px bg-rexx-cream/15 lg:block" />
          <h2 className="font-display text-4xl font-extrabold tracking-[-0.02em] text-white lg:text-5xl">Private by default.</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-rexx-cream/80">
            Your recommendations stay yours, on your own devices.
          </p>
          <ul className="mt-10 space-y-4 text-rexx-cream/90">
            {privacyPoints.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rexx-fox/12 ring-1 ring-rexx-fox/25">
                  <Icon className="h-5 w-5 text-rexx-fox" strokeWidth={1.75} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  )
}
