export interface SiteStatus {
  id: number;
  title: string;
  try_items: string[];
  contact_label: string;
  contact_email: string;
  error_code: string;
  is_maintenance: boolean;
  updated_at?: string;
}

export const DEFAULT_STATUS: SiteStatus = {
  id: 1,
  title: "Updating to Festinger 2.0",
  try_items: ["Checking back at a later time", "Verifying your access privileges"],
  contact_label: "Contacting the system administrator",
  contact_email: "admin@example.com",
  error_code: "ERR_WEBSITE_UNDER_CONSTRUCTION",
  is_maintenance: true,
};

export const API_URL = import.meta.env.VITE_API_URL || "";
export const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.DEV ? "http://localhost:4000" : "");
