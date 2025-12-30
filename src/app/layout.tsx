import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Plinko Game - Drop & Win!",
  description: "A fun physics-based Plinko game built with Next.js and Matter.js. Drop chips through pegs and land in multiplier slots to win!",
  keywords: ["plinko", "game", "casino", "physics", "matter.js", "next.js"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
