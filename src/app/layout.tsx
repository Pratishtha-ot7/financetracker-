import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

// The app has no name yet, on purpose.
export const metadata: Metadata = { title: "Money and savings" };

const links = ["dashboard", "transactions", "savings", "settings", "login"];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav>
          {links.map((l) => (
            <Link key={l} href={`/${l}`}>{l[0].toUpperCase() + l.slice(1)}</Link>
          ))}
        </nav>
        {/* flowing water: the feng shui symbol for moving money */}
        <svg className="water" viewBox="0 0 400 28" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 10 Q50 0 100 10 T200 10 T300 10 T400 10" fill="none" stroke="#105666" strokeWidth="2" />
          <path d="M0 20 Q50 10 100 20 T200 20 T300 20 T400 20" fill="none" stroke="#839958" strokeWidth="2" />
        </svg>
        {children}
      </body>
    </html>
  );
}
