"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import { Bookmark, ChevronDown, Star } from "lucide-react"

const details = [
  { term: "Real results as you type", body: "TV, books, movies, music and podcasts, with cover art pulled in for you." },
  { term: "Categories that fit your life", body: "Books, Restaurants and the rest, plus any you make yourself." },
  { term: "One search", body: "Your library and everything you haven't saved yet, in the same place." },
]

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-120px" },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
} as const

export function TheWhy() {
  return (
    <section className="px-6 py-24 lg:py-32" aria-labelledby="why-title">
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[auto_1fr] lg:gap-24">
        <motion.div {...reveal} className="order-2 mx-auto w-full max-w-[360px] lg:order-1">
          <DetailCard />
        </motion.div>

        <motion.div {...reveal} className="order-1 max-w-xl lg:order-2">
          <h2 id="why-title" className="font-display text-4xl font-extrabold tracking-[-0.02em] text-rexx-heading text-balance lg:text-5xl">
            Never forget the why.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Every save keeps who told you and a note about why. When you come back to it, Rexx has where to watch,
            trailers and directions ready.
          </p>

          <dl className="mt-10">
            {details.map((d, i) => (
              <div key={d.term} className="relative py-4">
                {i > 0 && <span className="absolute inset-x-0 top-0 h-px bg-border" />}
                <dt className="font-semibold text-rexx-ink">{d.term}</dt>
                <dd className="mt-1 text-muted-foreground">{d.body}</dd>
              </div>
            ))}
          </dl>
        </motion.div>
      </div>
    </section>
  )
}

// A web rendering of the app's detail screen (1.0.29), kept to what the
// recommendation itself says: the art, who told you, and their note.
function DetailCard() {
  return (
    <div className="overflow-hidden rounded-[28px] bg-rexx-page shadow-[0_30px_60px_-28px_rgba(69,32,16,0.45)] ring-1 ring-border">
      <div className="relative aspect-[4/3.4]">
        <Image src="/recs/the-pitt.jpg" alt="The Pitt poster" fill sizes="360px" className="object-cover object-[50%_30%]" />
        {/* Scrim: keeps the title legible over any art */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute inset-x-5 bottom-5 text-white">
          <span className="inline-block rounded-full bg-white/20 px-2.5 py-1 text-xs font-medium backdrop-blur-sm">TV Shows</span>
          <p className="mt-2 text-2xl font-bold tracking-tight">The Pitt</p>
          <p className="mt-0.5 text-sm text-white/85">by R. Scott Gemmill (2025)</p>
          <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-white/90">
            TMDB <Star className="h-3 w-3 fill-rexx-orange text-rexx-orange" /> 8.7/10
          </p>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="-mt-9 relative flex items-center justify-between rounded-2xl bg-rexx-card p-4 shadow-[0_10px_24px_-12px_rgba(28,28,30,0.25)]">
          <div>
            <p className="text-xs text-muted-foreground">Recommended by</p>
            <p className="mt-0.5 text-lg font-semibold text-rexx-ink">Emma</p>
            <p className="text-xs text-muted-foreground">December 12, 2026</p>
          </div>
          <span className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm font-medium text-rexx-ink">
            <Bookmark className="h-3.5 w-3.5 fill-rexx-ink" />
            Saved
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </span>
        </div>

        <div className="rounded-2xl bg-rexx-card p-4">
          <p className="text-xs text-muted-foreground">Notes</p>
          <p className="mt-1 text-[15px] text-rexx-ink">Says don&rsquo;t read anything about season 2</p>
        </div>

        <div className="rounded-2xl bg-rexx-card p-4">
          <p className="text-xs text-muted-foreground">Where to Watch</p>
          <div className="mt-2 flex gap-2">
            {["HBO Max"].map((s) => (
              <span key={s} className="rounded-full border border-border px-3 py-1 text-sm text-rexx-ink">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
