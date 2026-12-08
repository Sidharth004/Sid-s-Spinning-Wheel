"use client"

import { useEffect, useState } from "react"

/* A tweet, rendered by us from X's public syndication data (fetched through
   /api/tweet/[id], which proxies it server-side).

   This used to use the official widgets.js, which is a third-party script plus
   an iframe per tweet. Privacy extensions and strict browser settings block it
   routinely, and when they do it fails silently -- the embeds just never
   arrive. Rendering the data ourselves means same-origin requests only, no
   third-party script, no iframes, and a card that matches the panel it sits
   in. The fallback link is still here for a deleted or protected tweet. */

type Media = {
  url: string
  type: string
  width: number
  height: number
  link: string
}

type Tweet = {
  id: string
  text: string
  createdAt: string | null
  likes: number
  mediaLink: string | null
  author: { name: string; handle: string; avatar: string | null; verified: boolean }
  media: Media[]
}

export function TweetEmbed({
  id,
  handle,
  url,
}: {
  id: string
  handle: string
  url: string
}) {
  const [tweet, setTweet] = useState<Tweet | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    setTweet(null)
    setFailed(false)

    fetch(`/api/tweet/${id}`)
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status))
        return response.json()
      })
      .then((data: Tweet) => {
        if (!cancelled) setTweet(data)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  if (failed) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-gray-300 hover:bg-gray-50"
      >
        <span>
          <span className="block text-sm font-medium text-gray-900">@{handle}</span>
          <span className="block text-xs text-gray-500">
            Couldn&apos;t load this post &mdash; open it on X
          </span>
        </span>
        <span aria-hidden className="text-gray-400">
          &rarr;
        </span>
      </a>
    )
  }

  if (!tweet) return <TweetSkeleton />

  // X appends a t.co link for attached media; it is noise in the body.
  const body = tweet.mediaLink
    ? tweet.text.replace(tweet.mediaLink, "").trimEnd()
    : tweet.text

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-gray-300 hover:bg-gray-50/70"
    >
      <div className="mb-3 flex items-center gap-3">
        {tweet.author.avatar && (
          <img
            src={tweet.author.avatar.replace("_normal", "_400x400")}
            alt=""
            width={40}
            height={40}
            loading="lazy"
            className="h-10 w-10 shrink-0 rounded-full bg-gray-100 object-cover"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <span className="truncate text-sm font-semibold text-gray-900">
              {tweet.author.name}
            </span>
            {tweet.author.verified && <VerifiedBadge />}
          </div>
          <span className="block truncate text-xs text-gray-500">
            @{tweet.author.handle}
          </span>
        </div>
        <XMark />
      </div>

      <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-gray-800">
        {linkify(body)}
      </p>

      {tweet.media.length > 0 && <MediaGrid media={tweet.media} />}

      <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-2.5 text-[11px] text-gray-500">
        {tweet.createdAt && <span>{formatDate(tweet.createdAt)}</span>}
        {tweet.likes > 0 && (
          <>
            <span aria-hidden>&middot;</span>
            <span>{tweet.likes.toLocaleString()} likes</span>
          </>
        )}
        <span className="ml-auto font-medium text-gray-700">View on X &rarr;</span>
      </div>
    </a>
  )
}

/* --------------------------------------------------------------------- */

function MediaGrid({ media }: { media: Media[] }) {
  const single = media.length === 1
  const shot = media[0]
  // Keep a tall portrait photo from eating the whole card.
  const ratio = single && shot.width && shot.height ? shot.width / shot.height : 1

  return (
    <div
      className={`mt-3 grid gap-1.5 overflow-hidden rounded-lg ${
        single ? "grid-cols-1" : "grid-cols-2"
      }`}
    >
      {media.slice(0, 4).map((item) => (
        <div
          key={item.url}
          className="relative overflow-hidden rounded-md bg-gray-100"
          style={{ aspectRatio: single ? Math.max(ratio, 0.75) : 1 }}
        >
          <img
            src={`${item.url}?name=medium`}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover"
          />
          {item.type !== "photo" && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/25">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90">
                <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-gray-900">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

function VerifiedBadge() {
  return (
    <svg viewBox="0 0 22 22" aria-label="Verified" className="h-4 w-4 shrink-0 fill-[#1d9bf0]">
      <path d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z" />
    </svg>
  )
}

function XMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 shrink-0 fill-gray-400">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function TweetSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div className="mb-3 flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-gray-200" />
        <div className="space-y-2">
          <div className="h-3 w-24 rounded bg-gray-200" />
          <div className="h-3 w-16 rounded bg-gray-200" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 w-full rounded bg-gray-200" />
        <div className="h-3 w-4/5 rounded bg-gray-200" />
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------- */

function formatDate(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

/* Turns links, @mentions and #hashtags into styled spans. Everything is built
   as React nodes, never as HTML, so tweet text can never inject markup. */
const TOKEN = /(https?:\/\/\S+|@\w{1,15}|#\w+)/g

function linkify(text: string) {
  return text.split(TOKEN).map((part, index) => {
    if (!part) return null
    if (TOKEN.test(part)) {
      TOKEN.lastIndex = 0
      return (
        <span key={index} className="text-[#1d9bf0]">
          {part.startsWith("http") ? part.replace(/^https?:\/\//, "") : part}
        </span>
      )
    }
    return <span key={index}>{part}</span>
  })
}
