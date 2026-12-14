// Written App Store reviews for Rexx, from Apple's public customer-reviews feed
// (no key needed). Fetched on the server and cached for a day, so new reviews
// show up on their own without a redeploy.

export type AppReview = {
  title: string
  body: string
  author: string
  rating: number
  date: string // ISO date
}

const FEED_URL =
  "https://itunes.apple.com/us/rss/customerreviews/page=1/id=6751042420/sortby=mostrecent/json"

// Shown if the feed is down or returns nothing, so the section is never empty.
const FALLBACK: AppReview[] = [
  {
    title: "Great app",
    body: "I absolutely love this app. It's become my go-to place for keeping track of everything I want to read and watch. Being able to save books, movies, and TV shows all in one spot makes life so much easier, especially when I come across recommendations and don't want to forget them.",
    author: "Chicken927",
    rating: 5,
    date: "2026-04-19",
  },
  {
    title: "Such an awesome app!",
    body: "I've been using Rexx and it's quickly become one of my favorite apps. It's such a simple but powerful idea, having one place to store all the books, movies, and shows you want to remember. No more forgetting titles or scrambling to recall that one great recommendation.",
    author: "Titanleeking",
    rating: 5,
    date: "2026-04-19",
  },
  {
    title: "Start remembering and organizing",
    body: "Rexx is a fantastic app that allows you to save and categorize all your recommendations. It also lets you customize and build your own categories. It's intuitive and very easy to navigate.",
    author: "Izzygeraci",
    rating: 5,
    date: "2026-02-20",
  },
]

type FeedEntry = {
  "im:rating"?: { label: string }
  author?: { name?: { label: string } }
  title?: { label: string }
  content?: { label: string }
  updated?: { label: string }
}

export async function getAppStoreReviews(): Promise<AppReview[]> {
  try {
    const res = await fetch(FEED_URL, { next: { revalidate: 60 * 60 * 24 } })
    if (!res.ok) return FALLBACK
    const data = await res.json()
    const raw = data?.feed?.entry
    // The feed returns a single object, not an array, when there's only one review.
    const entries: FeedEntry[] = Array.isArray(raw) ? raw : raw ? [raw] : []
    const reviews = entries
      .map((e) => ({
        title: e.title?.label?.trim() ?? "",
        body: e.content?.label?.trim() ?? "",
        author: e.author?.name?.label?.trim() ?? "",
        rating: Number(e["im:rating"]?.label ?? 0),
        date: (e.updated?.label ?? "").slice(0, 10),
      }))
      .filter((r) => r.body && r.author)
    return reviews.length ? reviews : FALLBACK
  } catch {
    return FALLBACK
  }
}
