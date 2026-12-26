import { getAuthSession } from "@/lib/auth";
import { fetchPublicUrl } from "@/lib/safe-fetch";

export async function GET(req: Request) {
  const session = await getAuthSession();
  if (!session) return new Response("Unauthorized", { status: 401 });

  const href = new URL(req.url).searchParams.get("url");
  if (!href) return new Response("Invalid Link", { status: 400 });

  try {
    const res = await fetchPublicUrl(href);
    const html = (await res.text()).slice(0, 500_000);

    const match = (pattern: RegExp) => html.match(pattern)?.[1] ?? "";

    return Response.json({
      success: 1,
      meta: {
        title: match(/<title[^>]*>([^<]*)<\/title>/i),
        description: match(/<meta name="description" content="([^"]*)"/i),
        image: { url: match(/<meta property="og:image" content="([^"]*)"/i) },
      },
    });
  } catch {
    // Editor.js reads `success` to show its own "couldn't fetch the link" message.
    return Response.json({ success: 0 }, { status: 400 });
  }
}
