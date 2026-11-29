import { useCallback, useEffect, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AdminDashboardPage } from "@/pages/AdminDashboardPage";
import { AdminLoginPage } from "@/pages/AdminLoginPage";
import {
  API_URL,
  DEFAULT_STATUS,
  SOCKET_URL,
  type SiteStatus,
} from "@/types/status";

const AUTH_STORAGE_KEY = "festinger_admin_auth";

function readInitialAuth(): boolean {
  try {
    return (
      sessionStorage.getItem(AUTH_STORAGE_KEY) === "true" ||
      localStorage.getItem(AUTH_STORAGE_KEY) === "true"
    );
  } catch {
    return false;
  }
}

function isAdminPath(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export function App() {
  const [status, setStatus] = useState<SiteStatus>(DEFAULT_STATUS);
  const [connected, setConnected] = useState(false);
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [isAuthenticated, setIsAuthenticated] = useState(readInitialAuth);

  const navigate = useCallback((to: string) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, "", to);
      setPathname(to);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    let active = true;

    fetch(`${API_URL}/api/status`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SiteStatus | null) => {
        if (active && data) {
          setStatus(data);
        }
      })
      .catch(() => {
        // Keep default fallback state when backend is offline
      });

    const socket: Socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
    });

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    socket.on("status:update", (next: SiteStatus) => {
      if (active && next) {
        setStatus(next);
      }
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, []);

  const handleLoginSuccess = (remember: boolean) => {
    try {
      sessionStorage.setItem(AUTH_STORAGE_KEY, "true");
      if (remember) {
        localStorage.setItem(AUTH_STORAGE_KEY, "true");
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage failures in restricted contexts
    }
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage failures
    }
    setIsAuthenticated(false);
  };

  if (isAdminPath(pathname)) {
    if (!isAuthenticated) {
      return (
        <AdminLoginPage
          onLoginSuccess={handleLoginSuccess}
          onNavigateHome={() => navigate("/")}
        />
      );
    }

    return (
      <AdminDashboardPage
        key={status.updated_at ?? "default"}
        status={status}
        connected={connected}
        onStatusSaved={setStatus}
        onLogout={handleLogout}
        onNavigateHome={() => navigate("/")}
      />
    );
  }

  const firstTryItem = status.try_items[0];
  const remainingTryItems = status.try_items.slice(1);

  return (
    <main className="flex min-h-dvh w-full items-center justify-center px-4 py-6 sm:px-8 sm:py-12">
      <Card className="w-full max-w-[480px] border-0 bg-transparent shadow-none">
        <CardContent className="p-0 text-left">
          <svg
            className="mb-4 h-10 w-10 sm:mb-6 sm:h-12 sm:w-12"
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Status alert icon"
          >
            <circle cx="24" cy="24" r="23" fill="#F0B81B" />
            <rect x="21.5" y="11" width="5" height="16" rx="2.5" fill="#FFFFFF" />
            <circle cx="24" cy="34" r="2.75" fill="#FFFFFF" />
          </svg>

          <h1 className="mb-3.5 text-[1.25rem] leading-[1.35] font-bold tracking-[-0.015em] text-[#BF2530] sm:mb-5 sm:text-[1.5rem]">
            {status.title}
          </h1>

          <p className="mb-2.5 text-[0.875rem] font-semibold text-[#C54A43] sm:text-[0.9375rem]">
            Try:
          </p>

          <ul className="mb-6 list-disc pl-5.5 marker:text-[#F0B81B] sm:mb-8">
            {firstTryItem && (
              <li className="text-[0.875rem] leading-[1.7] font-medium break-words text-[#C64842] sm:text-[0.9375rem]">
                {firstTryItem}
              </li>
            )}
            <li className="text-[0.875rem] leading-[1.7] font-medium break-words text-[#C64842] sm:text-[0.9375rem]">
              <a
                href={`mailto:${status.contact_email}`}
                className="font-semibold text-[#F0B81B] underline underline-offset-[3px] transition-colors hover:text-[#E9B449]"
              >
                {status.contact_label}
              </a>
            </li>
            {remainingTryItems.map((item) => (
              <li
                key={item}
                className="text-[0.875rem] leading-[1.7] font-medium break-words text-[#C64842] sm:text-[0.9375rem]"
              >
                {item}
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <span className="select-none text-[0.6875rem] font-semibold tracking-[0.04em] text-[#C64B44] uppercase sm:text-[0.75rem]">
              {status.error_code}
            </span>
            {connected && (
              <Badge
                variant="outline"
                className="border-[#F0B81B]/40 text-[10px] font-medium text-[#C54A43]"
              >
                Live
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

export default App;
