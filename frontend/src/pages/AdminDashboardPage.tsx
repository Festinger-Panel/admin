import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  LogOut,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { API_URL, type SiteStatus } from "@/types/status";

interface AdminDashboardPageProps {
  status: SiteStatus;
  connected: boolean;
  onStatusSaved: (next: SiteStatus) => void;
  onLogout: () => void;
  onNavigateHome: () => void;
}

export function AdminDashboardPage({
  status,
  connected,
  onStatusSaved,
  onLogout,
  onNavigateHome,
}: AdminDashboardPageProps) {
  const [title, setTitle] = useState(status.title);
  const [tryItems, setTryItems] = useState<string[]>(status.try_items);
  const [contactLabel, setContactLabel] = useState(status.contact_label);
  const [contactEmail, setContactEmail] = useState(status.contact_email);
  const [errorCode, setErrorCode] = useState(status.error_code);
  const [isMaintenance, setIsMaintenance] = useState(status.is_maintenance);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleTryItemChange = (index: number, value: string) => {
    setTryItems((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const handleAddTryItem = () => {
    setTryItems((prev) => [...prev, ""]);
  };

  const handleRemoveTryItem = (index: number) => {
    setTryItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const cleanedTryItems = tryItems
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    try {
      const res = await fetch(`${API_URL}/api/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          try_items: cleanedTryItems,
          contact_label: contactLabel.trim(),
          contact_email: contactEmail.trim(),
          error_code: errorCode.trim(),
          is_maintenance: isMaintenance,
        }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(body?.error || `Request failed (${res.status})`);
      }

      const updated = (await res.json()) as SiteStatus;
      onStatusSaved(updated);
      setFeedback({
        type: "success",
        message: "Site status updated and broadcast to connected visitors.",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update site status.";
      setFeedback({ type: "error", message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#FAFAFA] px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
          <div className="flex items-center gap-3">
            <svg
              className="h-9 w-9 shrink-0"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="24" cy="24" r="23" fill="#F0B81B" />
              <rect x="21.5" y="11" width="5" height="16" rx="2.5" fill="#FFFFFF" />
              <circle cx="24" cy="34" r="2.75" fill="#FFFFFF" />
            </svg>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-[#BF2530] sm:text-xl">
                  Festinger 2.0 Admin
                </h1>
                <Badge
                  variant="outline"
                  className={
                    connected
                      ? "border-[#F0B81B]/50 bg-[#F0B81B]/10 text-[11px] font-medium text-[#B34333]"
                      : "border-[#E5E5E5] text-[11px] font-medium text-[#888888]"
                  }
                >
                  {connected ? "Live Socket" : "Offline"}
                </Badge>
              </div>
              <p className="text-xs text-[#C64842]">
                Manage maintenance status and public notice details
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-3 text-xs font-semibold text-[#B34333] transition-colors hover:bg-[#F5F5F5] cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Public Page
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#BF2530]/25 bg-white px-3 text-xs font-semibold text-[#BF2530] transition-colors hover:bg-[#BF2530]/5 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        <Card className="border-[#E5E5E5] bg-white shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-bold text-[#BF2530]">
              Site Status Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {feedback && (
                <div
                  role="status"
                  className={
                    feedback.type === "success"
                      ? "flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
                      : "flex items-center gap-2 rounded-lg border border-[#BF2530]/25 bg-[#BF2530]/5 px-3.5 py-2.5 text-xs font-medium text-[#BF2530]"
                  }
                >
                  {feedback.type === "success" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-[#BF2530]" />
                  )}
                  <span>{feedback.message}</span>
                </div>
              )}

              <div className="flex items-center justify-between rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-[#B34333]">
                    Maintenance Mode
                  </p>
                  <p className="text-xs text-[#C64842]">
                    Toggle whether the site is currently flagged as under maintenance
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isMaintenance}
                  onClick={() => setIsMaintenance((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    isMaintenance ? "bg-[#F0B81B]" : "bg-[#D4D4D4]"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      isMaintenance ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="status-title"
                    className="block text-xs font-semibold tracking-wide text-[#B34333] uppercase"
                  >
                    Headline Title
                  </label>
                  <input
                    id="status-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 text-sm text-[#333333] focus:border-[#F0B81B] focus:ring-2 focus:ring-[#F0B81B]/25 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="status-error-code"
                    className="block text-xs font-semibold tracking-wide text-[#B34333] uppercase"
                  >
                    Error Code
                  </label>
                  <input
                    id="status-error-code"
                    type="text"
                    required
                    value={errorCode}
                    onChange={(e) => setErrorCode(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 font-mono text-xs text-[#333333] focus:border-[#F0B81B] focus:ring-2 focus:ring-[#F0B81B]/25 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="status-contact-label"
                    className="block text-xs font-semibold tracking-wide text-[#B34333] uppercase"
                  >
                    Contact Link Label
                  </label>
                  <input
                    id="status-contact-label"
                    type="text"
                    required
                    value={contactLabel}
                    onChange={(e) => setContactLabel(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 text-sm text-[#333333] focus:border-[#F0B81B] focus:ring-2 focus:ring-[#F0B81B]/25 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="status-contact-email"
                    className="block text-xs font-semibold tracking-wide text-[#B34333] uppercase"
                  >
                    Contact Email
                  </label>
                  <input
                    id="status-contact-email"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 text-sm text-[#333333] focus:border-[#F0B81B] focus:ring-2 focus:ring-[#F0B81B]/25 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wide text-[#B34333] uppercase">
                    &ldquo;Try&rdquo; Checklist Items
                  </span>
                  <button
                    type="button"
                    onClick={handleAddTryItem}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#C54A43] transition-colors hover:bg-[#F0B81B]/15 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Item
                  </button>
                </div>

                <div className="space-y-2">
                  {tryItems.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => handleTryItemChange(index, e.target.value)}
                        placeholder={`Suggestion ${index + 1}`}
                        className="h-9 flex-1 rounded-lg border border-[#E5E5E5] bg-white px-3 text-sm text-[#333333] focus:border-[#F0B81B] focus:ring-2 focus:ring-[#F0B81B]/25 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveTryItem(index)}
                        aria-label={`Remove item ${index + 1}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E5E5] text-[#C64842] transition-colors hover:border-[#BF2530]/40 hover:bg-[#BF2530]/5 hover:text-[#BF2530] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#E5E5E5] pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#BF2530] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#A81E28] disabled:opacity-60 cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
