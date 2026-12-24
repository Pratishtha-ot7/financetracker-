import type { Metadata } from "next";
import Nav from "@/components/Nav";
import "@fontsource/alegreya/400.css";
import "@fontsource/alegreya/500.css";
import "@fontsource/alegreya/700.css";
import "@fontsource/alegreya-sans/400.css";
import "@fontsource/alegreya-sans/700.css";
import "./globals.css";

// The app has no name yet, on purpose.
export const metadata: Metadata = { title: "Money and savings" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="book">
          <Nav />
          {children}
        </div>
      </body>
    </html>
  );
}
