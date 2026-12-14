"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import { QRCodeSVG } from "qrcode.react"
import { APP_STORE_URL } from "@/lib/links"
import { RexxPlusScene } from "@/components/rexx-mascot"

export function FinalCTA() {
  return (
    <section className="bg-rexx-brown px-6 py-24 lg:py-28" aria-labelledby="cta-title">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        // One centred column with the fox at the top, rising into view above the headline.
        className="relative mx-auto max-w-3xl overflow-hidden rounded-[32px] bg-rexx-chocolate text-center shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] ring-1 ring-white/5"
      >
        {/* overflow-hidden on this strip is the line the fox rises from. */}
        <div className="flex justify-center overflow-hidden pt-10 lg:pt-12">
          <RexxPlusScene className="w-[88px] lg:w-[104px]" />
        </div>
        <div className="px-8 pt-5 pb-14 lg:px-16 lg:pb-16">
          <h2
            id="cta-title"
            className="font-display text-4xl font-extrabold tracking-[-0.02em] text-white text-balance md:text-5xl"
          >
            {/* Orange marks the recommendation itself, same as Emma and The Pitt in the hero. */}
            Save <span className="text-rexx-orange">the next one</span>.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-lg text-rexx-cream/75">
            Someone&rsquo;s going to tell you about something good this week. Free to start, no account, no ads.
          </p>

          <div className="mt-9 flex items-center justify-center gap-6">
            <a
              data-app-store-cta
              href={APP_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-[10px] transition duration-200 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rexx-orange"
            >
              <Image src="/app-store-badge.svg" alt="Download Rexx on the App Store" width={180} height={60} className="h-14 w-auto" />
            </a>
            <div className="hidden items-center gap-4 lg:flex">
              <div className="h-12 w-px bg-white/15" />
              <div className="flex items-center gap-3 text-left">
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
        </div>

      </motion.div>
    </section>
  )
}
