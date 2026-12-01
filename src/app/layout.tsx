import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://monsoon-shrine-3d-i2ai3rcgj-devtechedge1.vercel.app"),
  title: "MONSOON SHRINE · An imagined architectural sanctuary in the Western Ghats",
  description:
    "An original, fully procedural interactive 3D architectural diorama: a fictional monsoon-wet temple in a lush Konkan landscape. No external 3D assets.",
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }] },
  openGraph: {
    title: "MONSOON SHRINE",
    description: "An imagined architectural sanctuary in the Western Ghats.",
    type: "website",
    images: ["/opengraph-image"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#2a241d",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
