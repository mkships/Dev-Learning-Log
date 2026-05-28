import { Link, useLocation } from "wouter";
import { BookOpen, Home, PlusSquare, Search, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: Home },
    { href: "/entries", label: "Entries", icon: BookOpen },
    { href: "/new", label: "New Entry", icon: PlusSquare },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      <nav className="w-full md:w-64 border-b md:border-b-0 md:border-r border-border bg-card/50 backdrop-blur-sm md:flex-shrink-0 flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-2 font-mono text-xl font-bold text-primary tracking-tight">
            <span className="text-muted-foreground">&gt;</span> devlog_
          </div>
          <p className="text-xs text-muted-foreground mt-2 font-mono">Personal Knowledge Tracker</p>
        </div>
        
        <div className="flex-1 px-4 pb-4 overflow-y-auto">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    location === item.href || (item.href !== "/" && location.startsWith(item.href))
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
