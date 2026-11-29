import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.firstName,
    description: site.description,
    start_url: "/",
    display: "browser",
    background_color: "#faf9f6",
    theme_color: "#faf9f6",
    icons: [{ src: "/img/rishit-avatar.jpg", sizes: "224x224", type: "image/jpeg" }],
  };
}
