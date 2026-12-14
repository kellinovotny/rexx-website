"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, ArrowRight, Star } from "lucide-react"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import type { AppReview } from "@/lib/reviews"

function formatMonth(iso: string) {
  const d = new Date(`${iso}T12:00:00Z`)
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
}

// Long reviews are capped at five lines so one essay doesn't stretch every card
// in the row; "Read more" opens that card in place.
function ReviewCard({ review }: { review: AppReview }) {
  const bodyRef = useRef<HTMLParagraphElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [overflows, setOverflows] = useState(false)

  useLayoutEffect(() => {
    const el = bodyRef.current
    if (!el) return
    const check = () => setOverflows(el.scrollHeight > el.clientHeight + 1)
    check()
    const observer = new ResizeObserver(check)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-7 shadow-[0_12px_32px_-20px_rgba(28,28,30,0.3)]">
      <div className="mb-4 flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${i < review.rating ? "fill-rexx-orange text-rexx-orange" : "text-border"}`}
            aria-hidden
          />
        ))}
      </div>
      <h3 className="mb-3 text-lg font-semibold tracking-tight text-foreground">{review.title}</h3>
      <div className="mb-6 flex-1">
        <p
          ref={bodyRef}
          className={`text-[15px] leading-relaxed text-muted-foreground ${expanded ? "" : "line-clamp-5"}`}
        >
          {review.body}
        </p>
        {(overflows || expanded) && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mt-2 text-sm font-semibold text-rexx-ink underline decoration-rexx-orange decoration-2 underline-offset-4"
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
      </div>
      <div className="border-t border-border pt-4">
        <p className="text-sm font-medium text-foreground">{review.author}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">App Store review · {formatMonth(review.date)}</p>
      </div>
    </article>
  )
}

function ArrowButton({
  direction,
  disabled,
  onClick,
}: {
  direction: "prev" | "next"
  disabled: boolean
  onClick: () => void
}) {
  const Icon = direction === "prev" ? ArrowLeft : ArrowRight
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "prev" ? "Previous reviews" : "Next reviews"}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-rexx-ink transition-[background-color,opacity,transform] hover:bg-rexx-cream active:scale-95 disabled:pointer-events-none disabled:opacity-35"
    >
      <Icon className="h-5 w-5" strokeWidth={1.75} />
    </button>
  )
}

export function Reviews({ reviews }: { reviews: AppReview[] }) {
  const [api, setApi] = useState<CarouselApi>()
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)

  useEffect(() => {
    if (!api) return
    const update = () => {
      setCanPrev(api.canScrollPrev())
      setCanNext(api.canScrollNext())
    }
    update()
    api.on("select", update)
    api.on("reInit", update)
    return () => {
      api.off("select", update)
      api.off("reInit", update)
    }
  }, [api])

  // Arrows only when there's more than fits on screen.
  const showArrows = canPrev || canNext

  return (
    <section className="overflow-hidden px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-10 flex items-end justify-between gap-6"
        >
          <div>
            <div className="mb-4 inline-flex items-center gap-2">
              <div className="flex gap-0.5" aria-hidden>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="h-4 w-4 fill-rexx-orange text-rexx-orange" />
                ))}
              </div>
              <span className="text-sm font-medium text-muted-foreground">5.0 from 34 ratings on the App Store</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold tracking-[-0.02em] text-rexx-heading md:text-5xl">
              What people are saying.
            </h2>
          </div>
          {showArrows && (
            <div className="hidden shrink-0 gap-3 sm:flex">
              <ArrowButton direction="prev" disabled={!canPrev} onClick={() => api?.scrollPrev()} />
              <ArrowButton direction="next" disabled={!canNext} onClick={() => api?.scrollNext()} />
            </div>
          )}
        </motion.div>

        <Carousel setApi={setApi} opts={{ align: "start" }} aria-label="App Store reviews">
          <CarouselContent className="-ml-6">
            {reviews.map((review) => (
              <CarouselItem key={`${review.author}-${review.date}`} className="basis-[88%] pl-6 sm:basis-1/2 lg:basis-1/3">
                <ReviewCard review={review} />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        {/* On phones the arrows sit under the cards, where a thumb is; swiping works too. */}
        {showArrows && (
          <div className="mt-6 flex justify-center gap-3 sm:hidden">
            <ArrowButton direction="prev" disabled={!canPrev} onClick={() => api?.scrollPrev()} />
            <ArrowButton direction="next" disabled={!canNext} onClick={() => api?.scrollNext()} />
          </div>
        )}
      </div>
    </section>
  )
}
