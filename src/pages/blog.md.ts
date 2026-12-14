import type { APIContext } from "astro";
import { markdownResponse, renderPageMarkdown } from "@/lib/agent-markdown";

export const prerender = true;

export async function GET({ url }: APIContext): Promise<Response> {
  return markdownResponse(await renderPageMarkdown("blog", url.origin), {
    base: url.origin,
    canonicalPath: "/blog",
  });
}
