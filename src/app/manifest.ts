import type { MetadataRoute } from "next";
import {
  OG_SITE,
  SITE_DESCRIPTION,
  THEME_COLOR,
} from "@/app/_constants/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: OG_SITE.siteName,
    short_name: OG_SITE.siteName,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: THEME_COLOR,
    theme_color: THEME_COLOR,
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
