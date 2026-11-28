import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { CANVAS } from "@/lib/theme";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.firstName,
    description: site.description,
    start_url: "/",
    display: "browser",
    // The desk behind the sheet, the same colour the layout gives the browser chrome.
    background_color: CANVAS.light,
    theme_color: CANVAS.light,
    icons: [{ src: "/img/rishit-avatar.jpg", sizes: "224x224", type: "image/jpeg" }],
  };
}
