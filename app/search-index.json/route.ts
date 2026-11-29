import { buildSearchIndex } from "@/lib/search";

export const dynamic = "force-static";

/** The ⌘K index, written to out/search-index.json at build. */
export function GET() {
  return Response.json(buildSearchIndex());
}
