import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { TheWhy } from "@/components/the-why"
import { SharePrivate } from "@/components/share-private"
import { Reviews } from "@/components/reviews"
import { OriginStory } from "@/components/origin-story"
import { BuilderChapter } from "@/components/builder-chapter"
import { FinalCTA } from "@/components/final-cta"
import { Footer } from "@/components/footer"
import { getAppStoreReviews } from "@/lib/reviews"

export default async function Home() {
  // Fetched on the server; cached for a day (see lib/reviews.ts).
  const reviews = await getAppStoreReviews()

  return (
    <main className="relative min-h-screen">
      <Navbar />
      <Hero />
      <TheWhy />
      <SharePrivate />
      <Reviews reviews={reviews} />
      <OriginStory />
      <BuilderChapter />
      <FinalCTA />
      <Footer />
    </main>
  )
}
