import { NextResponse } from "next/server";

interface UnsplashPhoto {
  urls?: {
    regular?: string;
    small?: string;
  };
  user?: {
    name?: string;
    links?: {
      html?: string;
    };
  };
}

interface UnsplashSearchResponse {
  results?: UnsplashPhoto[];
}

function appendAttributionParams(rawUrl: string): string {
  try {
    const url = new URL(rawUrl);
    url.searchParams.set("utm_source", "wanderai");
    url.searchParams.set("utm_medium", "referral");
    return url.toString();
  } catch {
    const separator = rawUrl.includes("?") ? "&" : "?";
    return `${rawUrl}${separator}utm_source=wanderai&utm_medium=referral`;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query")?.trim();
  const accessKey = process.env.UNSPLASH_ACCESS_KEY;

  if (!query || !accessKey) {
    return NextResponse.json({ url: null }, { status: 200 });
  }

  try {
    const endpoint = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=4&orientation=landscape`;
    const response = await fetch(endpoint, {
      headers: {
        Authorization: `Client-ID ${accessKey}`,
        "Accept-Version": "v1",
      },
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return NextResponse.json({ url: null }, { status: 200 });
    }

    const data = (await response.json()) as UnsplashSearchResponse;
    const photo = data.results?.find(
      (item) => item.urls?.regular && item.urls?.small,
    );

    if (!photo?.urls?.regular) {
      return NextResponse.json({ url: null }, { status: 200 });
    }

    const photographer = photo.user?.name ?? "Unsplash Photographer";
    const photographerUrl = photo.user?.links?.html
      ? appendAttributionParams(photo.user.links.html)
      : "https://unsplash.com/?utm_source=wanderai&utm_medium=referral";

    return NextResponse.json(
      {
        url: photo.urls.regular,
        thumb: photo.urls.small ?? photo.urls.regular,
        photographer,
        photographerUrl,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Unsplash photo lookup failed:", error);
    return NextResponse.json({ url: null }, { status: 200 });
  }
}
