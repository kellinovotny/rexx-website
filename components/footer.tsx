"use client"

import { motion } from "framer-motion"
import Link from "next/link"

export function Footer() {
  return (
    <footer className="py-12 px-6 border-t border-border">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row items-center justify-between gap-6"
        >
          {/* Links */}
          <nav className="flex items-center gap-8 text-sm">
            <Link
              href="/privacy"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Terms
            </Link>
            <a
              href="mailto:feedback@therexxapp.com"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Contact
            </a>
          </nav>

          {/* Copyright */}
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Rexx. Designed and built by{" "}
            <a
              href="https://builds.kellinovotny.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-rexx-ink underline decoration-border underline-offset-4 hover:decoration-rexx-ink"
            >
              Kelli Novotny
            </a>
            .
          </p>
        </motion.div>
      </div>
    </footer>
  )
}
