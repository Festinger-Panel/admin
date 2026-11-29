import { useState, type FormEvent } from "react";
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AdminLoginPageProps {
  onLoginSuccess: (remember: boolean) => void;
  onNavigateHome: () => void;
}

const ADMIN_USER = import.meta.env.VITE_ADMIN_USER || "admin";
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || "admin123";

export function AdminLoginPage({
  onLoginSuccess,
  onNavigateHome,
}: AdminLoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const normalizedUser = username.trim().toLowerCase();
    const expectedUser = ADMIN_USER.trim().toLowerCase();
    const isValidUser =
      normalizedUser === expectedUser || normalizedUser === "admin@example.com";

    if (isValidUser && password === ADMIN_PASSWORD) {
      onLoginSuccess(rememberMe);
    } else {
      setError("Invalid username or password. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh w-full flex-col items-center justify-center bg-[#FAFAFA] px-4 py-8 sm:px-6">
      <div className="w-full max-w-[420px]">
        <button
          type="button"
          onClick={onNavigateHome}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#C54A43] transition-colors hover:text-[#BF2530] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to status page
        </button>

        <Card className="border-[#E5E5E5] bg-white shadow-sm">
          <CardHeader className="space-y-3 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F0B81B]/15 text-[#F0B81B]">
                <ShieldCheck className="h-6 w-6 text-[#E9B449]" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold tracking-tight text-[#BF2530]">
                  Admin Login
                </CardTitle>
                <p className="mt-0.5 text-xs font-medium text-[#C64842]">
                  Festinger 2.0 Control Panel
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#BF2530]/25 bg-[#BF2530]/5 px-3.5 py-2.5 text-xs font-medium text-[#BF2530]"
                >
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-username"
                  className="block text-xs font-semibold tracking-wide text-[#B34333] uppercase"
                >
                  Username or Email
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#C64B44]/70" />
                  <input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    className="h-10 w-full rounded-lg border border-[#E5E5E5] bg-white pr-3 pl-9 text-sm text-[#333333] placeholder:text-[#999999] focus:border-[#F0B81B] focus:ring-2 focus:ring-[#F0B81B]/25 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold tracking-wide text-[#B34333] uppercase"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#C64B44]/70" />
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-lg border border-[#E5E5E5] bg-white pr-10 pl-9 text-sm text-[#333333] placeholder:text-[#999999] focus:border-[#F0B81B] focus:ring-2 focus:ring-[#F0B81B]/25 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#C64B44]/70 hover:text-[#BF2530] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#C64842] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#E5E5E5] accent-[#F0B81B]"
                />
                Keep me signed in on this device
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="flex h-10 w-full items-center justify-center rounded-lg bg-[#BF2530] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#A81E28] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
