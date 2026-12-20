"use client"

import { useEffect, useState, type MouseEvent } from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { RexxMark } from "@/components/rexx-mascot"
import { APP_STORE_URL } from "@/lib/links"

// The logo links home, but Next.js keeps your scroll position when you're already on
// that page, so the tap looked dead. Scroll up ourselves. The href stays, so opening
// it in a new tab still works.
function scrollToTop(e: MouseEvent<HTMLAnchorElement>) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  // Drop a leftover #how-its-built, or a refresh would jump back down to it.
  if (window.location.hash) {
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search)
  }
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
}

// Sticky bar, visible from the start: a shade darker than the hero with a hairline
// edge so it reads as a bar even over the chocolate. It compacts once you scroll.
// Solid, not glass: it passes over cover art further down, and glass over imagery
// muddies it.
// The mark is the fox with its live collar (paw medallion), from the RexxPlus frame in Figma.
//
// "Get the app" only appears when none of the page's own App Store buttons (marked
// data-app-store-cta) is on screen, so there's one main action in view at a time.
export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [ctaOnScreen, setCtaOnScreen] = useState(true)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll("[data-app-store-cta]"))
    if (!targets.length) return
    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target)
        else visible.delete(e.target)
      }
      setCtaOnScreen(visible.size > 0)
    })
    targets.forEach((t) => observer.observe(t))
    return () => observer.disconnect()
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b border-rexx-cream/10 bg-[#1a0c06] transition-shadow duration-300 ${
        scrolled ? "shadow-[0_10px_30px_-18px_rgba(0,0,0,0.8)]" : ""
      }`}
    >
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between px-6 transition-[height] duration-300 ${
          scrolled ? "h-16" : "h-20"
        }`}
      >
        <Link href="/" onClick={scrollToTop} className="group flex items-center gap-3" aria-label="Rexx home">
          <RexxMark
            className={`origin-bottom transition-[height,transform] duration-300 group-hover:-rotate-6 ${
              scrolled ? "h-11" : "h-14"
            }`}
          />
          <span className="font-display text-2xl font-extrabold tracking-[-0.02em] text-white">Rexx</span>
        </Link>

        <nav className="flex items-center gap-6">
          <a
            href="#how-its-built"
            className="hidden text-sm font-medium text-rexx-cream/75 transition-colors hover:text-white sm:inline"
          >
            How it&rsquo;s built
          </a>
          <AnimatePresence>
            {!ctaOnScreen && (
              <motion.a
                key="get-app"
                href={APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: -6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 420, damping: 26 }}
                className="rounded-full bg-rexx-orange px-4 py-2 text-sm font-bold text-rexx-chocolate transition-colors hover:bg-rexx-fox focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Get the app
              </motion.a>
            )}
          </AnimatePresence>
        </nav>
      </div>
    </header>
  )
}
