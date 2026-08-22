"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Briefcase,
  Building2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Applications", href: "/applications", icon: Briefcase },
  { name: "Roles", href: "/roles", icon: Briefcase },
  { name: "Companies", href: "/companies", icon: Building2 },
  { name: "Communications", href: "/communications", icon: MessageSquare },
];

function getInitials(name?: string) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AuthNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { user, isLoading, logout } = useAuth();

  // Don't show navbar on login page
  if (pathname === "/login") {
    return null;
  }

  // Don't render navbar while auth is loading to prevent flash
  if (isLoading) {
    return (
      <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-2.5 font-semibold text-base tracking-tight">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg shadow-xs">
              <Briefcase className="w-4 h-4" />
            </div>
            <span>JobTrack</span>
          </div>
          <ThemeToggle />
        </div>
      </header>
    );
  }

  const userInitials = getInitials(user?.name);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4 sm:px-6 lg:px-10">
        
        {/* Brand + Desktop Nav */}
        <div className="flex items-center gap-8">
          <Link 
            href="/" 
            className="flex items-center gap-2.5 font-semibold text-base tracking-tight shrink-0 transition-opacity hover:opacity-90"
          >
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg shadow-xs">
              <Briefcase className="w-4 h-4" />
            </div>
            <span className="font-bold">JobTrack</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.href === "/" 
                ? pathname === "/" 
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-secondary text-foreground font-semibold shadow-2xs" 
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  <Icon className={cn("w-3.5 h-3.5", isActive ? "text-primary" : "text-muted-foreground")} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Side Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />

          {/* User Account Dropdown Menu (Desktop) */}
          {user && (
            <div className="hidden sm:block">
              <DropdownMenu>
                <DropdownMenuTrigger
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs border border-primary/20 hover:bg-primary/20 transition-colors shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                  aria-label="User account menu"
                >
                  {userInitials}
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" sideOffset={6} className="w-56 p-1.5 shadow-md">
                  <div className="px-2.5 py-2">
                    <p className="text-xs font-semibold text-foreground truncate">{user.name}</p>
                    {user.email && (
                      <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => router.push("/")}
                    className="cursor-pointer text-xs flex items-center gap-2"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 text-muted-foreground" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push("/applications")}
                    className="cursor-pointer text-xs flex items-center gap-2"
                  >
                    <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
                    Tracked Applications
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={logout}
                    variant="destructive"
                    className="cursor-pointer text-xs flex items-center gap-2 text-destructive focus:bg-destructive/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <Button
            variant="ghost"
            size="icon-sm"
            className="md:hidden shrink-0"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle Menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isOpen && (
        <div className="md:hidden border-t border-border/60 bg-background/95 backdrop-blur px-4 sm:px-6 py-3 space-y-1 animate-in fade-in duration-150">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.href === "/" 
              ? pathname === "/" 
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-secondary text-foreground font-semibold" 
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                <Icon className="w-4 h-4" />
                {item.name}
              </Link>
            );
          })}
          {user && (
            <>
              <div className="border-t border-border/60 my-2" />
              <div className="flex items-center gap-3 px-3 py-2 text-sm">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs border border-primary/20 shrink-0">
                  {userInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-xs text-foreground truncate">{user.name}</p>
                  {user.email && <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>}
                </div>
              </div>
              <button
                onClick={() => { setIsOpen(false); logout(); }}
                className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors w-full text-left cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
