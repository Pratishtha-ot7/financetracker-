"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [["dashboard", "Home"], ["savings", "Savings"], ["transactions", "Transactions"], ["settings", "Settings"], ["login", "Log in"]];

export default function Nav() {
  const path = usePathname();
  return (
    <nav>
      {/* three coins on a thread, a feng shui wealth symbol */}
      <svg width="40" height="112" viewBox="0 0 40 112" aria-hidden="true">
        <path d="M20 0V112" stroke="#d3968c" strokeWidth="2" />
        {[22, 56, 90].map((y) => (
          <g key={y}>
            <circle cx="20" cy={y} r="15" fill="#839958" />
            <rect x="15" y={y - 5} width="10" height="10" fill="#0a3323" />
            <path d={`M20 ${y - 15}V${y - 5}`} stroke="#d3968c" strokeWidth="2" />
          </g>
        ))}
      </svg>
      {links.map(([href, label]) => (
        <Link key={href} href={`/${href}`} aria-current={path === `/${href}` ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
