import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { CANVAS, DEFAULT_THEME } from "@/lib/theme";

export const dynamic = "force-static";

/** The splash and browser-chrome colour: the default theme's canvas. */
const canvas = DEFAULT_THEME === "light" ? CANVAS.light : CANVAS.dark;

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.firstName,
    description: site.description,
    start_url: "/",
    display: "browser",
    background_color: canvas,
    theme_color: canvas,
    icons: [{ src: "/img/rishit-avatar.jpg", sizes: "224x224", type: "image/jpeg" }],
  };
}
