"use client";

// =============================================================================
// SHIELD — LoginPage Component
// Narrow centred sign-in form under a ruled header.
// =============================================================================

import { useState, useCallback } from "react";
import { useAuth } from "@/lib/auth";
import DitherForest from "@/components/DitherForest";
import Modal from "@/components/Modal";

const FOCUS = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-brand-charcoal";
const LINK = `text-brand-charcoal underline underline-offset-4 hover:decoration-2 ${FOCUS}`;
const INPUT = `w-full bg-white border border-[#8A857D] aria-[invalid=true]:border-risk-critical px-3 py-2.5 text-base text-brand-charcoal ${FOCUS}`;

// ---------------------------------------------------------------------------
// Help Modal
// ---------------------------------------------------------------------------
function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Account help" onClose={onClose}>

        <div>
          <p className="font-bold text-brand-charcoal mb-1">New access request</p>
          <p className="text-sm text-brand-muted leading-relaxed">
            For system access, please refer to your superior{" "}
            <span className="font-bold text-brand-charcoal">(Manager and above)</span> to
            submit an access request on your behalf.
          </p>
        </div>

        <div className="h-px bg-brand-border" />

        <div>
          <p className="font-bold text-brand-charcoal mb-1">Forgotten password</p>
          <p className="text-sm text-brand-muted leading-relaxed">
            If you have forgotten your password, please{" "}
            <button
              type="button"
              className={LINK}
              onClick={() => alert("Password reset flow coming soon.")}
            >
              click here to reset your password
            </button>
            . You will be asked to verify your registered email address.
          </p>
        </div>

        <div className="h-px bg-brand-border" />

        <p className="text-sm text-brand-muted">
          JuneBank IT Support &nbsp;·&nbsp; Internal Use Only
        </p>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// LoginPage
// ---------------------------------------------------------------------------
export default function LoginPage() {
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      if (!username.trim() || !password) {
        setError("Please enter your username and password.");
        return;
      }
      setLoading(true);
      try {
        await login(username.trim(), password);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Login failed.");
      } finally {
        setLoading(false);
      }
    },
    [username, password, login]
  );

  return (
    // The Tailwind font names do not match the ones next/font registers, so Lato is set by variable here.
    <div className="flex min-h-screen flex-col bg-brand-cream text-brand-charcoal [font-family:var(--font-lato),system-ui,sans-serif]">
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}

      <header className="flex flex-wrap items-center gap-x-7 gap-y-1 border-b border-brand-border px-5 py-4 sm:px-10">
        <span className="text-xl font-bold [font-family:var(--font-ubuntu),system-ui,sans-serif]">SHIELD</span>
        <span className="text-brand-muted">JuneBank internal systems</span>
        <a href="/" className={`sm:ml-auto ${LINK}`}>Back to home</a>
      </header>

      <main className="m-auto w-full max-w-[420px] px-5 py-11">
        <h1 className="mb-7 text-[2.125rem] font-medium leading-tight tracking-tight">Analyst sign-in</h1>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-5">
            <label htmlFor="username" className="mb-1 block font-bold">Username</label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? "login-error" : undefined}
              className={INPUT}
            />
          </div>

          <div className="mb-5">
            <div className="mb-1 flex items-baseline justify-between">
              <label htmlFor="password" className="font-bold">Password</label>
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className={`text-sm ${LINK}`}
                aria-label={showPw ? "Hide password" : "Show password"}
              >
                {showPw ? "Hide" : "Show"}
              </button>
            </div>
            <input
              id="password"
              type={showPw ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? "login-error" : undefined}
              className={INPUT}
            />
          </div>

          {error && (
            <p id="login-error" role="alert" className="mb-5 font-bold text-risk-critical">{error}</p>
          )}

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="submit"
              disabled={loading}
              className={`bg-brand-yellow px-6 py-3 font-bold hover:bg-brand-yellowHover
                          disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS}`}
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
            <button type="button" onClick={() => setShowHelp(true)} className={LINK}>
              Need help signing in?
            </button>
          </div>
        </form>

        <p className="mt-16 text-sm text-brand-muted">
          Academic prototype. Do not enter real company data.
        </p>
      </main>

      {/* In flow below the form so it never sits behind text; it shrinks, then hides, when the window is short. */}
      <DitherForest className="block h-[min(18vh,calc(100vh-570px))] w-full shrink-0 sm:h-[min(28vh,calc(100vh-540px))] [@media(max-height:640px)]:hidden" />
    </div>
  );
}
