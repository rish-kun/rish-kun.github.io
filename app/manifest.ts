import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { THEME_COLOR } from "@/lib/theme";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.firstName,
    description: site.description,
    start_url: "/",
    display: "browser",
    // The site was designed dark first; this is --bg in app/globals.css.
    background_color: THEME_COLOR.dark,
    theme_color: THEME_COLOR.dark,
    icons: [{ src: "/img/rishit-avatar.jpg", sizes: "224x224", type: "image/jpeg" }],
  };
}
