import { GITHUB_USER, parseContributions } from "@/lib/github-contributions";

const CACHE_SECONDS = 3600;

// GitHub sends no CORS headers for this page, so the browser cannot fetch it itself.
export async function GET() {
  try {
    const res = await fetch(`https://github.com/users/${GITHUB_USER}/contributions`, {
      next: { revalidate: CACHE_SECONDS },
    });
    const days = res.ok ? parseContributions(await res.text()) : [];
    if (days.length > 0) {
      return Response.json(days, {
        headers: { "Cache-Control": `public, max-age=0, s-maxage=${CACHE_SECONDS}` },
      });
    }
  } catch {
    /* GitHub unreachable */
  }
  return Response.json({ detail: "Contributions unavailable" }, { status: 502 });
}
