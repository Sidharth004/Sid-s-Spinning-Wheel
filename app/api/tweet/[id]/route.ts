import { NextResponse } from "next/server"

/* Server-side proxy for X's public syndication endpoint.

   The official widgets.js embed is a third-party script plus an iframe per
   tweet, which privacy extensions and strict browser settings routinely block
   outright -- and when they do, the embed fails silently and leaves a hole in
   the page. This route fetches the same public data X's own embeds use, from
   the server, and hands the client a trimmed payload to render itself. Same
   origin, no third-party script, nothing for a blocker to catch.

   cdn.syndication.twimg.com restricts CORS to platform.twitter.com, so this
   cannot be called from the browser directly -- hence the proxy. */

const SYNDICATION = "https://cdn.syndication.twimg.com/tweet-result"

/* X derives this from the id. It is not enforced, but send a well-formed one. */
function syndicationToken(id: string) {
  return ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, "") || "a"
}

type Media = {
  url: string
  type: string
  width: number
  height: number
  link: string
}

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params

  // Never interpolate an unvalidated path segment into an outbound URL.
  if (!/^\d{1,25}$/.test(id)) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 })
  }

  const url = `${SYNDICATION}?id=${id}&lang=en&token=${syndicationToken(id)}`

  try {
    const response = await fetch(url, {
      headers: {
        // A generic client name: never identify the site owner to X.
        "User-Agent": "Mozilla/5.0 (compatible; tweet-embed/1.0)",
        Accept: "application/json",
      },
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: `upstream ${response.status}` },
        { status: response.status === 404 ? 404 : 502 }
      )
    }

    const data = await response.json()
    if (data?.__typename !== "Tweet") {
      return NextResponse.json({ error: "unavailable" }, { status: 404 })
    }

    const media: Media[] = (data.mediaDetails ?? [])
      .filter((item: any) => item?.media_url_https)
      .map((item: any) => ({
        url: item.media_url_https,
        type: item.type ?? "photo",
        width: item.original_info?.width ?? 0,
        height: item.original_info?.height ?? 0,
        link: item.expanded_url ?? `https://x.com/i/status/${id}`,
      }))

    return NextResponse.json(
      {
        id: data.id_str ?? id,
        text: data.text ?? "",
        createdAt: data.created_at ?? null,
        likes: data.favorite_count ?? 0,
        // The t.co link X appends for attached media; stripped from the body.
        mediaLink: data.entities?.media?.[0]?.url ?? null,
        author: {
          name: data.user?.name ?? "",
          handle: data.user?.screen_name ?? "",
          avatar: data.user?.profile_image_url_https ?? null,
          verified: Boolean(data.user?.is_blue_verified || data.user?.verified),
        },
        media,
      },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
    )
  } catch {
    return NextResponse.json({ error: "fetch failed" }, { status: 502 })
  }
}
