"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Database,
  Layout,
  Mail,
  Crosshair,
} from "lucide-react";

const navItems = [
  { href: "/scrape", label: "Scrape Leads", icon: Crosshair },
  { href: "/leads", label: "Leads", icon: Database },
  { href: "/pipeline", label: "Pipeline", icon: Layout },
  { href: "/sequences", label: "Sequences", icon: Mail },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-white border-r border-gray-200 flex flex-col z-10">
      <div className="p-4 border-b border-gray-200">
        <Link href="/" className="flex items-center gap-2">
          <Search className="h-6 w-6 text-blue-600" />
          <span className="text-lg font-bold text-gray-900">ApolloClone</span>
        </Link>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-200 text-xs text-gray-400">
        ApolloClone v0.1
      </div>
    </aside>
  );
}
