"use client"

import { useState } from "react"
import { TweetEmbed } from "./TweetEmbed"
import type { QuestDetail as QuestDetailData } from "@/data/portfolio"

/* An image that removes itself rather than showing a broken-file icon, so the
   gallery can reference artwork that has not been dropped into /public yet. */
function OptionalImage({ src, alt }: { src: string; alt: string }) {
  const [broken, setBroken] = useState(false)
  if (broken) return null

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setBroken(true)}
      className="aspect-[3/4] w-full rounded-lg border border-gray-200 object-cover"
    />
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-400">
      {children}
    </h4>
  )
}

export function QuestDetail({ detail }: { detail: QuestDetailData }) {
  const stats = detail.stats ?? []
  const sponsors = detail.sponsors ?? []
  const gallery = detail.gallery ?? []
  const tweets = detail.tweets ?? []

  return (
    <div className="border-t border-gray-200 bg-gradient-to-b from-gray-50/80 to-white px-6 py-6">
      {/* Dateline */}
      <div className="mb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-sm font-semibold text-[#b3122b]">{detail.kicker}</span>
        <span className="text-xs text-gray-400">{detail.date}</span>
      </div>

      {/* The story */}
      <div className="space-y-4">
        {detail.story.map((paragraph, i) => (
          <p key={i} className="text-[15px] leading-relaxed text-gray-700">
            {paragraph}
          </p>
        ))}
      </div>

      {stats.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-gray-200 bg-white px-3 py-3 text-center"
            >
              <div className="text-xl font-semibold text-gray-900">{stat.value}</div>
              <div className="mt-0.5 text-[11px] uppercase tracking-wide text-gray-500">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      )}

      {sponsors.length > 0 && (
        <div className="mt-7">
          <SectionLabel>Who ended up on the uniform</SectionLabel>
          <div className="flex flex-wrap items-center gap-3">
            {sponsors.map((sponsor) => {
              const chip = sponsor.logo ? (
                <img
                  src={sponsor.logo}
                  alt={sponsor.name}
                  className="h-6 w-auto object-contain"
                />
              ) : (
                <span className="text-sm font-medium text-gray-700">{sponsor.name}</span>
              )

              return sponsor.url ? (
                <a
                  key={sponsor.name}
                  href={sponsor.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center rounded-md border border-gray-200 bg-white px-3 py-2 transition-colors hover:border-gray-300 hover:bg-gray-50"
                >
                  {chip}
                </a>
              ) : (
                <span
                  key={sponsor.name}
                  className="flex items-center rounded-md border border-gray-200 bg-white px-3 py-2"
                >
                  {chip}
                </span>
              )
            })}
          </div>
        </div>
      )}

      {gallery.length > 0 && (
        <div
          className={`mt-7 grid grid-cols-1 gap-3 ${
            gallery.length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"
          }`}
        >
          {gallery.map((shot) => (
            <OptionalImage key={shot.src} src={shot.src} alt={shot.alt} />
          ))}
        </div>
      )}

      {tweets.length > 0 && (
        <div className="mt-7">
          <SectionLabel>How it travelled</SectionLabel>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {tweets.map((tweet) => (
              <TweetEmbed
                key={tweet.id}
                id={tweet.id}
                handle={tweet.handle}
                url={tweet.url}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
