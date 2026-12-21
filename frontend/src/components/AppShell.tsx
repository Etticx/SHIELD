"use client";

// =============================================================================
// SHIELD — AppShell
// Gates the app: login page → splash → dashboard.
//
// States:
//   not logged in              → landing page (iframe), or LoginPage on /?login
//   logged in + splashPending  → SplashScreen (over the dashboard)
//   logged in + splash done    → Navbar + dashboard (children)
//
// On refresh while logged in: splashPending is false (in-memory, not persisted)
// so the dashboard shows immediately with no splash.
// =============================================================================

import { useAuth } from "@/lib/auth";
import SplashScreen from "@/components/SplashScreen";
import LoginPage from "@/components/LoginPage";
import Navbar from "@/components/Navbar";
import { useEffect, type ReactNode } from "react";

export default function AppShell({ children }: { children: ReactNode }) {
  const { isLoggedIn, splashPending } = useAuth();

  // AuthProvider renders nothing until hydrated, so window is always defined here.
  const wantsLogin = new URLSearchParams(window.location.search).has("login");

  // Drop ?login once signed in, so logging out lands on the landing page again.
  useEffect(() => {
    if (!isLoggedIn || !wantsLogin) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("login");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  }, [isLoggedIn, wantsLogin]);

  // ---- Not logged in → landing page; its "Log in" button links to /?login ----
  if (!isLoggedIn) {
    if (wantsLogin) return <LoginPage />;
    // Static page in public/landing keeps its own CSS and canvas script out of the app's styles.
    return (
      <iframe
        src="/landing/index.html"
        title="SHIELD"
        className="fixed inset-0 w-full h-full border-0"
      />
    );
  }

  // ---- Logged in + splash needs to play ----
  // Render the dashboard underneath so it's ready the moment splash fades.
  if (splashPending) {
    return (
      <>
        <SplashScreen />
        {/* Dashboard pre-rendered beneath the splash */}
        <Navbar />
        <div className="pt-16">{children}</div>
      </>
    );
  }

  // ---- Logged in + no splash ----
  return (
    <>
      <Navbar />
      <div className="pt-16">{children}</div>
    </>
  );
}
