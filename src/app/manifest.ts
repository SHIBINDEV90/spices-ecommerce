import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "SpiceWizz - Premium Indian Spices",
    short_name: "SpiceWizz",
    description:
      "Discover and shop premium quality Indian spices from SpiceWizz with Same Day Quick Commerce delivery.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#24452f",
    categories: ["shopping", "food"],
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    screenshots: [
      {
        src: "/screenshots/desktop-home.png",
        sizes: "1280x720",
        type: "image/png",
        form_factor: "wide",
        label: "SpiceWizz Desktop Storefront - Premium Indian Spices",
      },
      {
        src: "/screenshots/mobile-home.png",
        sizes: "540x960",
        type: "image/png",
        form_factor: "narrow",
        label: "SpiceWizz Mobile Storefront - Same Day Quick Commerce",
      },
    ] as any,
    shortcuts: [
      {
        name: "Quick Spices (35 km)",
        short_name: "Quick",
        description: "Same Day hyperlocal spice delivery in Wayanad",
        url: "/quick",
        icons: [
          {
            src: "/icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
      {
        name: "Shop All Spices",
        short_name: "Shop",
        description: "Browse authentic Malabar Coast spices",
        url: "/products",
        icons: [
          {
            src: "/icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
      {
        name: "Track Order",
        short_name: "Track",
        description: "Track your SpiceWizz order status",
        url: "/track-order",
        icons: [
          {
            src: "/icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
    ],
  };
}

