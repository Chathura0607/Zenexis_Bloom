"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BrandConfig } from "@/lib/types";
import { DEFAULT_BRAND_CONFIG } from "@/lib/accounts";
import {
  Activity,
  ArrowLeft,
  ArrowRightLeft,
  CalendarPlus,
  Check,
  Copy,
  Download,
  KeyRound,
  Loader2,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";

interface LicenseItem {
  id: string;
  customer_name: string;
  shop_name: string;
  phone: string;
  whatsapp: string;
  email: string;
  device_id: string;
  plan: "lifetime" | "yearly" | "monthly" | "trial";
  status: "active" | "revoked" | "expired";
  activation_code: string;
  issued_at: string;
  expires_at: string | null;
  activated_at: string | null;
  last_seen_at: string | null;
  activation_count: number;
  last_ip: string;
  last_user_agent: string;
  notes: string;
  created_at: string;
}

interface Stats {
  total: number;
  active: number;
  activatedDevices: number;
  pendingActivation: number;
  revoked: number;
  expired: number;
}

interface AuditLogItem {
  id: number;
  license_id: string | null;
  device_id: string;
  event_type: string;
  detail: string;
  ip: string;
  user_agent: string;
  created_at: string;
  customer_name?: string | null;
  shop_name?: string | null;
}

function formatDateTime(val: string | null | undefined): string {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatShortBrowser(ua: string): string {
  if (!ua || ua === "unknown") return "";
  if (ua.includes("Edg/")) return "Edge";
  if (ua.includes("Chrome/")) return "Chrome";
  if (ua.includes("Firefox/")) return "Firefox";
  if (ua.includes("Safari/")) return "Safari";
  return ua.slice(0, 22);
}

function buildWhatsAppMessage(brandName: string, lic: LicenseItem): string {
  const siteUrl = typeof window !== "undefined" ? window.location.origin : "";
  const planText = lic.plan === "lifetime" ? "Lifetime" : `${lic.plan} (${lic.expires_at ? lic.expires_at.slice(0, 10) : ""})`;
  return [
    `✅ *${brandName} Activation Code*`,
    ``,
    `Hi ${lic.customer_name}${lic.shop_name ? ` (${lic.shop_name})` : ""},`,
    `ඔබගේ ${brandName} ${planText} ගිණුම සක්‍රිය කිරීමට පහත කේතය භාවිතා කරන්න.`,
    ``,
    `*Device ID:* ${lic.device_id}`,
    ``,
    `*Activation Code:*`,
    lic.activation_code,
    ``,
    `1. ${siteUrl || "App"} විවෘත කරන්න.`,
    `2. ඉහත Activation Code එක Paste කර *Activate* ඔබන්න.`,
  ].join("\n");
}

function StatusBadge({ lic }: { lic: LicenseItem }) {
  if (lic.status === "revoked") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
        Revoked
      </span>
    );
  }
  if (lic.status === "expired") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
        Expired
      </span>
    );
  }
  if (!lic.activated_at) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/15 text-sky-400 border border-sky-500/30">
        Pending
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
      Active
    </span>
  );
}

export function AdminDashboard() {
  const [authState, setAuthState] = useState<"checking" | "unauth" | "auth">("checking");
  const [adminUser, setAdminUser] = useState("");
  const [loginUser, setLoginUser] = useState("admin");
  const [loginPass, setLoginPass] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  const [tab, setTab] = useState<"licenses" | "logs" | "settings">("licenses");
  const [licenses, setLicenses] = useState<LicenseItem[]>([]);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    active: 0,
    activatedDevices: 0,
    pendingActivation: 0,
    revoked: 0,
    expired: 0,
  });
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [brand, setBrand] = useState<BrandConfig>(DEFAULT_BRAND_CONFIG);
  const [loadingData, setLoadingData] = useState(false);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [copiedId, setCopiedId] = useState("");
  const [planPrices, setPlanPrices] = useState<{ lifetime: number; yearly: number; monthly: number }>(() => {
    if (typeof window === "undefined") return { lifetime: 750, yearly: 600, monthly: 300 };
    try {
      const saved = localStorage.getItem("zb_admin_plan_prices");
      if (saved) return { lifetime: 750, yearly: 600, monthly: 300, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return { lifetime: 750, yearly: 600, monthly: 300 };
  });

  const updatePlanPrice = (plan: "lifetime" | "yearly" | "monthly", value: number) => {
    const next = { ...planPrices, [plan]: Math.max(0, Number(value) || 0) };
    setPlanPrices(next);
    try {
      localStorage.setItem("zb_admin_plan_prices", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const isExpiringSoon = (lic: LicenseItem) => {
    if (lic.status !== "active" || !lic.expires_at) return false;
    const msLeft = new Date(lic.expires_at).getTime() - Date.now();
    return msLeft > 0 && msLeft <= 7 * 24 * 60 * 60 * 1000;
  };

  const revStats = licenses.reduce(
    (acc, lic) => {
      if (lic.plan === "lifetime") acc.lifetime++;
      else if (lic.plan === "yearly") acc.yearly++;
      else if (lic.plan === "monthly") acc.monthly++;
      if (isExpiringSoon(lic)) acc.expiringSoon++;
      if (lic.status !== "revoked" && lic.plan !== "trial") {
        acc.revenue += planPrices[lic.plan] || 0;
      }
      return acc;
    },
    { lifetime: 0, yearly: 0, monthly: 0, expiringSoon: 0, revenue: 0 }
  );

  const displayedLicenses =
    statusFilter === "expiring7" ? licenses.filter(isExpiringSoon) : licenses;

  // Create License Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [formName, setFormName] = useState("");
  const [formShop, setFormShop] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formDeviceId, setFormDeviceId] = useState("");
  const [formPlan, setFormPlan] = useState<"lifetime" | "yearly" | "monthly" | "trial">("lifetime");
  const [formNotes, setFormNotes] = useState("");
  const [formBusy, setFormBusy] = useState(false);
  const [issuedModalLic, setIssuedModalLic] = useState<LicenseItem | null>(null);

  // Transfer Device Modal
  const [transferLic, setTransferLic] = useState<LicenseItem | null>(null);
  const [transferDeviceId, setTransferDeviceId] = useState("");

  // Extend / Change Plan Modal
  const [extendLic, setExtendLic] = useState<LicenseItem | null>(null);
  const [extendPlan, setExtendPlan] = useState<"lifetime" | "yearly" | "monthly" | "trial">("yearly");

  const [savingSettings, setSavingSettings] = useState(false);

  const flash = (type: "ok" | "err", text: string) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 3500);
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedId(key);
    setTimeout(() => setCopiedId(""), 1600);
  };

  const loadLicenses = useCallback(async () => {
    setLoadingData(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (statusFilter !== "all" && statusFilter !== "expiring7") params.set("status", statusFilter);
      const res = await fetch(`/api/admin/licenses?${params.toString()}`);
      if (res.status === 401) {
        setAuthState("unauth");
        return;
      }
      const data = (await res.json()) as { licenses?: LicenseItem[]; stats?: Stats; error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to load licenses");
      setLicenses(data.licenses || []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "Failed to load licenses");
    } finally {
      setLoadingData(false);
    }
  }, [search, statusFilter]);

  const loadLogs = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/logs");
      if (!res.ok) return;
      const data = (await res.json()) as { logs?: AuditLogItem[] };
      setLogs(data.logs || []);
    } catch {
      // ignore
    }
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/settings");
      if (!res.ok) return;
      const data = (await res.json()) as { brand?: BrandConfig };
      if (data.brand) setBrand(data.brand);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/me")
      .then(async (r) => {
        if (!r.ok) {
          setAuthState("unauth");
          return;
        }
        const d = (await r.json()) as { username?: string };
        setAdminUser(d.username || "admin");
        setAuthState("auth");
      })
      .catch(() => setAuthState("unauth"));
  }, []);

  useEffect(() => {
    if (authState !== "auth") return;
    loadLicenses();
    loadLogs();
    loadSettings();
  }, [authState, loadLicenses, loadLogs, loadSettings]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginErr("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUser, password: loginPass }),
      });
      const data = (await res.json()) as { ok?: boolean; username?: string; error?: string };
      if (!res.ok || !data.ok) {
        setLoginErr(data.error || "Invalid credentials");
        return;
      }
      setAdminUser(data.username || loginUser);
      setLoginPass("");
      setAuthState("auth");
    } catch {
      setLoginErr("Network error. Please try again.");
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthState("unauth");
  };

  const handleCreateLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormBusy(true);
    try {
      const res = await fetch("/api/admin/licenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formName,
          shopName: formShop,
          phone: formPhone,
          whatsapp: formPhone,
          email: formEmail,
          deviceId: formDeviceId,
          plan: formPlan,
          notes: formNotes,
        }),
      });
      const data = (await res.json()) as { license?: LicenseItem; error?: string };
      if (!res.ok || !data.license) {
        flash("err", data.error || "Failed to generate activation code");
        return;
      }
      setCreateOpen(false);
      setFormName("");
      setFormShop("");
      setFormPhone("");
      setFormEmail("");
      setFormDeviceId("");
      setFormPlan("lifetime");
      setFormNotes("");
      setIssuedModalLic(data.license);
      flash("ok", `Activation code generated for ${data.license.customer_name}`);
      await loadLicenses();
      await loadLogs();
    } catch {
      flash("err", "Network error while creating license");
    } finally {
      setFormBusy(false);
    }
  };

  const handleAction = async (id: string, body: Record<string, unknown>, successMsg: string) => {
    try {
      const res = await fetch(`/api/admin/licenses/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { license?: LicenseItem; error?: string };
      if (!res.ok) {
        flash("err", data.error || "Action failed");
        return null;
      }
      flash("ok", successMsg);
      await loadLicenses();
      await loadLogs();
      return data.license || null;
    } catch {
      flash("err", "Network error");
      return null;
    }
  };

  const handleDelete = async (lic: LicenseItem) => {
    if (!confirm(`Delete license for ${lic.customer_name} (${lic.device_id})? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/licenses/${lic.id}`, { method: "DELETE" });
      if (!res.ok) {
        flash("err", "Failed to delete license");
        return;
      }
      flash("ok", `Deleted license for ${lic.customer_name}`);
      await loadLicenses();
      await loadLogs();
    } catch {
      flash("err", "Network error");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(brand),
      });
      const data = (await res.json()) as { brand?: BrandConfig; error?: string };
      if (!res.ok || !data.brand) {
        flash("err", data.error || "Failed to save settings");
        return;
      }
      setBrand(data.brand);
      flash("ok", "Global settings saved to database!");
      await loadLogs();
    } catch {
      flash("err", "Network error while saving settings");
    } finally {
      setSavingSettings(false);
    }
  };

  if (authState === "checking") {
    return (
      <div className="min-h-screen bg-[#0c1524] text-slate-200 flex items-center justify-center gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-blue-400" /> Loading Admin Console...
      </div>
    );
  }

  if (authState === "unauth") {
    return (
      <div className="min-h-screen bg-[#0c1524] text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-2xl border border-[#243652] bg-[#132138] p-6 shadow-2xl">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Zenexis Bloom</p>
              <h1 className="text-lg font-extrabold">Admin Console</h1>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Admin Username</label>
              <input
                type="text"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                required
                autoComplete="username"
                className="w-full h-10 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Admin Password</label>
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full h-10 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
            {loginErr && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-3 py-2 text-xs text-rose-300">
                {loginErr}
              </div>
            )}
            <button
              type="submit"
              disabled={loginBusy}
              className="w-full h-10 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {loginBusy && <Loader2 className="w-4 h-4 animate-spin" />}
              Sign In to Admin
            </button>
          </form>

          <Link href="/" className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Studio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0c1524] text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-[#203049] bg-[#101c2f]/95 backdrop-blur-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold leading-tight">{brand.brandName} · License Admin</h1>
              <p className="text-[11px] text-slate-400">Signed in as {adminUser}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2c4163] text-xs font-semibold text-slate-200 hover:bg-[#192a45]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Open Studio
            </Link>
            <button
              type="button"
              onClick={() => {
                loadLicenses();
                loadLogs();
              }}
              className="p-2 rounded-lg border border-[#2c4163] hover:bg-[#192a45] text-slate-300 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Toast Banner */}
        {banner && (
          <div
            className={`rounded-xl px-4 py-3 text-xs font-semibold border ${
              banner.type === "ok"
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                : "bg-rose-500/15 border-rose-500/30 text-rose-300"
            }`}
          >
            {banner.text}
          </div>
        )}

        {/* KPI Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: "Total Customers", val: stats.total, color: "text-white" },
            { label: "Active Devices", val: stats.activatedDevices, color: "text-emerald-400" },
            { label: "Pending Paste", val: stats.pendingActivation, color: "text-sky-400" },
            { label: "Revoked", val: stats.revoked, color: "text-rose-400" },
            { label: "Expired", val: stats.expired, color: "text-amber-400" },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border border-[#203049] bg-[#122036] p-4">
              <p className="text-[11px] font-medium text-slate-400">{k.label}</p>
              <p className={`text-2xl font-extrabold mt-1 ${k.color}`}>{k.val}</p>
            </div>
          ))}
        </div>

        {/* Revenue & Plan Breakdown Strip */}
        <div className="rounded-2xl border border-[#203049] bg-[#101c30] p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div>
              <p className="text-[10.5px] uppercase tracking-wider text-slate-400 font-bold">Est. Revenue (Active/Issued)</p>
              <p className="text-xl font-extrabold text-emerald-400 mt-0.5">
                Rs. {revStats.revenue.toLocaleString("en-LK")}
              </p>
            </div>
            <div className="h-8 w-px bg-[#243652] hidden sm:block" />
            <div className="flex flex-wrap gap-3">
              {(
                [
                  ["lifetime", "Lifetime", revStats.lifetime],
                  ["yearly", "Yearly", revStats.yearly],
                  ["monthly", "Monthly", revStats.monthly],
                ] as const
              ).map(([plan, label, count]) => (
                <div key={plan} className="px-3 py-1.5 rounded-xl bg-[#162742] border border-[#243652]">
                  <p className="text-[10px] text-slate-400 font-bold">{label}: <span className="text-white">{count}</span></p>
                  <label className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                    Rs.
                    <input
                      type="number"
                      min={0}
                      value={planPrices[plan]}
                      onChange={(e) => updatePlanPrice(plan, Number(e.target.value))}
                      className="w-16 rounded bg-[#0d1624] border border-[#2c4163] px-1 text-emerald-300 font-mono text-[10.5px]"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === "expiring7" ? "all" : "expiring7")}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
              statusFilter === "expiring7"
                ? "bg-amber-500 text-slate-950 border-amber-400"
                : revStats.expiringSoon > 0
                  ? "bg-amber-500/15 text-amber-300 border-amber-500/40 hover:bg-amber-500/25"
                  : "bg-[#162742] text-slate-300 border-[#243652]"
            }`}
          >
            Expiring ≤7d: {revStats.expiringSoon}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-xl bg-[#122036] border border-[#203049]">
            {[
              { id: "licenses", label: "Customers & Licenses", icon: Users },
              { id: "logs", label: "Activity Logs", icon: Activity },
              { id: "settings", label: "App Settings", icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as "licenses" | "logs" | "settings")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    tab === item.id ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {tab === "licenses" && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const header = ["Customer", "Shop", "Phone", "Device ID", "Plan", "Status", "Issued", "Expires", "Activations"];
                  const rows = licenses.map((l) => [
                    l.customer_name,
                    l.shop_name,
                    l.phone || l.whatsapp,
                    l.device_id,
                    l.plan,
                    l.status,
                    l.issued_at,
                    l.expires_at || "Lifetime",
                    String(l.activation_count),
                  ]);
                  const csv = [header, ...rows]
                    .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
                    .join("\n");
                  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `zenexis-customers-${new Date().toISOString().slice(0, 10)}.csv`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#2c4163] bg-[#192a45] hover:bg-[#22375a] text-slate-200 text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Issue New Activation Code
              </button>
            </div>
          )}
        </div>

        {/* TAB: LICENSES */}
        {tab === "licenses" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <div className="flex-1 min-w-[220px] relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search customer, shop, phone, or Device ID..."
                  className="w-full h-10 rounded-xl border border-[#243652] bg-[#122036] pl-9 pr-3 text-xs outline-none focus:border-blue-500"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 rounded-xl border border-[#243652] bg-[#122036] px-3 text-xs font-semibold outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="expiring7">Expiring in 7 Days</option>
                <option value="pending">Pending Activation</option>
                <option value="revoked">Revoked</option>
                <option value="expired">Expired</option>
              </select>
            </div>

            <div className="rounded-2xl border border-[#203049] bg-[#122036] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#203049] text-[11px] uppercase tracking-wider text-slate-400 bg-[#0f1a2c]">
                  <tr>
                    <th className="px-4 py-3">Customer / Shop</th>
                    <th className="px-4 py-3">Device ID</th>
                    <th className="px-4 py-3">Plan / Expiry</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Monitoring</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1b2b44]">
                  {displayedLicenses.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                        {loadingData
                          ? "Loading customer licenses..."
                          : "No licenses found matching your filter."}
                      </td>
                    </tr>
                  ) : (
                    displayedLicenses.map((lic) => {
                      const waNum = (lic.whatsapp || lic.phone || "").replace(/[^0-9]/g, "");
                      const waHref = waNum
                        ? `https://wa.me/${waNum}?text=${encodeURIComponent(buildWhatsAppMessage(brand.brandName, lic))}`
                        : "";
                      const expText = lic.expires_at ? lic.expires_at.slice(0, 10) : "";
                      const renewMsg = `Hello ${lic.customer_name}${lic.shop_name ? ` (${lic.shop_name})` : ""}, your ${brand.brandName} ${lic.plan.toUpperCase()} license${expText ? ` expires on ${expText}` : " is due for renewal"}. To continue uninterrupted printing & PDF access, reply here or call ${brand.phone}. Thank you!`;
                      const renewHref =
                        waNum && lic.plan !== "lifetime"
                          ? `https://wa.me/${waNum}?text=${encodeURIComponent(renewMsg)}`
                          : "";
                      return (
                        <tr key={lic.id} className="hover:bg-[#172842]/70 align-top">
                          <td className="px-4 py-3.5">
                            <p className="font-bold text-white">{lic.customer_name}</p>
                            {lic.shop_name && <p className="text-[11px] text-emerald-400">{lic.shop_name}</p>}
                            {lic.phone && <p className="text-[11px] text-slate-400 mt-0.5">{lic.phone}</p>}
                            {lic.notes && <p className="text-[10.5px] text-slate-500 mt-1 max-w-[200px]">{lic.notes}</p>}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-1.5">
                              <code className="text-[11px] text-sky-300 font-mono break-all max-w-[210px]">
                                {lic.device_id}
                              </code>
                              <button
                                type="button"
                                onClick={() => copyText(lic.device_id, `did-${lic.id}`)}
                                className="p-1 rounded hover:bg-[#23395a] text-slate-400 hover:text-white cursor-pointer shrink-0"
                                title="Copy Device ID"
                              >
                                {copiedId === `did-${lic.id}` ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="uppercase font-bold text-[11px] text-slate-200">{lic.plan}</span>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {lic.expires_at ? `Exp: ${lic.expires_at.slice(0, 10)}` : "Lifetime"}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusBadge lic={lic} />
                          </td>
                          <td className="px-4 py-3.5 text-[11px] text-slate-400 space-y-0.5">
                            <p>Seen: {formatDateTime(lic.last_seen_at)}</p>
                            <p>Activations: {lic.activation_count}</p>
                            {(lic.last_ip || lic.last_user_agent) && (
                              <p className="text-slate-500">
                                {lic.last_ip} {formatShortBrowser(lic.last_user_agent) && `· ${formatShortBrowser(lic.last_user_agent)}`}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-wrap justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => copyText(lic.activation_code, `code-${lic.id}`)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1d3252] hover:bg-[#254068] text-[11px] font-semibold cursor-pointer"
                                title="Copy Activation Code"
                              >
                                {copiedId === `code-${lic.id}` ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                                Code
                              </button>
                              {waHref && (
                                <a
                                  href={waHref}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/85 hover:bg-emerald-600 text-white text-[11px] font-semibold"
                                  title="Send Code via WhatsApp"
                                >
                                  <MessageCircle className="w-3 h-3" /> WhatsApp
                                </a>
                              )}
                              {renewHref && (
                                <a
                                  href={renewHref}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/85 hover:bg-amber-500 text-slate-950 text-[11px] font-bold"
                                  title="Send Renewal Reminder via WhatsApp"
                                >
                                  <MessageCircle className="w-3 h-3" /> Renew
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setTransferLic(lic);
                                  setTransferDeviceId("");
                                }}
                                className="p-1.5 rounded-lg bg-[#1d3252] hover:bg-[#254068] text-slate-300 cursor-pointer"
                                title="Transfer / Reset Device ID"
                              >
                                <ArrowRightLeft className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setExtendLic(lic);
                                  setExtendPlan(lic.plan);
                                }}
                                className="p-1.5 rounded-lg bg-[#1d3252] hover:bg-[#254068] text-slate-300 cursor-pointer"
                                title="Extend / Change Plan"
                              >
                                <CalendarPlus className="w-3.5 h-3.5" />
                              </button>
                              {lic.status === "revoked" ? (
                                <button
                                  type="button"
                                  onClick={() => handleAction(lic.id, { action: "reactivate" }, `Reactivated ${lic.customer_name}`)}
                                  className="p-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-400 cursor-pointer"
                                  title="Reactivate License"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm(`Revoke access for ${lic.customer_name}? They will be locked out remotely.`)) {
                                      handleAction(lic.id, { action: "revoke" }, `Revoked ${lic.customer_name}`);
                                    }
                                  }}
                                  className="p-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 text-amber-400 cursor-pointer"
                                  title="Revoke License"
                                >
                                  <ShieldAlert className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDelete(lic)}
                                className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-400 cursor-pointer"
                                title="Delete License"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: AUDIT LOGS */}
        {tab === "logs" && (
          <div className="rounded-2xl border border-[#203049] bg-[#122036] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#203049] text-[11px] uppercase tracking-wider text-slate-400 bg-[#0f1a2c]">
                <tr>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Customer / Device</th>
                  <th className="px-4 py-3">Detail</th>
                  <th className="px-4 py-3">IP / Browser</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1b2b44]">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                      No activity logged yet.
                    </td>
                  </tr>
                ) : (
                  logs.map((l) => (
                    <tr key={l.id} className="hover:bg-[#172842]/50">
                      <td className="px-4 py-2.5 text-slate-400 whitespace-nowrap">{formatDateTime(l.created_at)}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                            l.event_type.includes("fail") || l.event_type.includes("revoke") || l.event_type.includes("expired")
                              ? "bg-rose-500/15 text-rose-300"
                              : l.event_type.includes("ok") || l.event_type.includes("issue")
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-sky-500/15 text-sky-300"
                          }`}
                        >
                          {l.event_type}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        {l.customer_name && <p className="font-semibold text-white">{l.customer_name}</p>}
                        {l.device_id && <p className="font-mono text-[10.5px] text-slate-400">{l.device_id}</p>}
                      </td>
                      <td className="px-4 py-2.5 text-slate-300 max-w-xs">{l.detail}</td>
                      <td className="px-4 py-2.5 text-[11px] text-slate-400 whitespace-nowrap">
                        {l.ip} {formatShortBrowser(l.user_agent) && `· ${formatShortBrowser(l.user_agent)}`}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB: SETTINGS */}
        {tab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-2xl rounded-2xl border border-[#203049] bg-[#122036] p-6 space-y-4 text-xs"
          >
            <h2 className="text-sm font-bold text-white">Global Brand, Pricing & Trial Settings</h2>
            <p className="text-slate-400">Stored in Neon Postgres and synced live to all customer screens.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-slate-300 mb-1">Brand Name</label>
                <input
                  type="text"
                  value={brand.brandName}
                  onChange={(e) => setBrand({ ...brand, brandName: e.target.value })}
                  className="w-full h-9 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Tagline</label>
                <input
                  type="text"
                  value={brand.tagline}
                  onChange={(e) => setBrand({ ...brand, tagline: e.target.value })}
                  className="w-full h-9 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Support Phone</label>
                <input
                  type="text"
                  value={brand.phone}
                  onChange={(e) => setBrand({ ...brand, phone: e.target.value })}
                  placeholder="071 112 0945"
                  className="w-full h-9 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">WhatsApp Number (digits only)</label>
                <input
                  type="text"
                  value={brand.whatsapp}
                  onChange={(e) => setBrand({ ...brand, whatsapp: e.target.value })}
                  placeholder="94711120945"
                  className="w-full h-9 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Support Email</label>
                <input
                  type="email"
                  value={brand.email}
                  onChange={(e) => setBrand({ ...brand, email: e.target.value })}
                  className="w-full h-9 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Promo Price (Rs.)</label>
                <input
                  type="number"
                  value={brand.promoPrice}
                  onChange={(e) => setBrand({ ...brand, promoPrice: Number(e.target.value) || 0 })}
                  className="w-full h-9 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 outline-none"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={brand.enableTrialMode}
                onChange={(e) => setBrand({ ...brand, enableTrialMode: e.target.checked })}
                className="accent-emerald-500"
              />
              <span className="font-semibold text-slate-200">
                Allow &quot;Try Free Demo&quot; button on the Activation screen
              </span>
            </label>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer disabled:opacity-50"
              >
                {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Settings
              </button>
            </div>
          </form>
        )}
      </main>

      {/* Modal: Issue New License */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#2c4163] bg-[#132138] p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="absolute right-4 top-4 p-1 rounded-lg hover:bg-[#1e3252] text-slate-400 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="text-lg font-extrabold">Issue Paid Customer License</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Generates an Ed25519 cryptographically signed activation code locked to the customer&apos;s Device ID.
            </p>

            <form onSubmit={handleCreateLicense} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Kasun Perera"
                    className="w-full h-9 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Bookshop / Shop Name</label>
                  <input
                    type="text"
                    value={formShop}
                    onChange={(e) => setFormShop(e.target.value)}
                    placeholder="e.g. Sarasavi Bookshop"
                    className="w-full h-9 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">WhatsApp / Phone</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="94711120945"
                    className="w-full h-9 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Plan</label>
                  <select
                    value={formPlan}
                    onChange={(e) => setFormPlan(e.target.value as "lifetime" | "yearly" | "monthly" | "trial")}
                    className="w-full h-9 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 outline-none"
                  >
                    <option value="lifetime">Lifetime (Full Pro)</option>
                    <option value="yearly">Yearly (365 days)</option>
                    <option value="monthly">Monthly (30 days)</option>
                    <option value="trial">Extended Trial (7 days)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Customer Device ID *</label>
                <input
                  type="text"
                  required
                  value={formDeviceId}
                  onChange={(e) => setFormDeviceId(e.target.value)}
                  placeholder="ZB-5b8dba517e3b8c8bea68663c7b50bec0"
                  className="w-full h-10 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 font-mono text-sky-300 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Notes (payment ref, district, etc.)</label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. Bank transfer Rs. 750 - Gampaha"
                  className="w-full h-9 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#2c4163] text-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formBusy}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {formBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                  Generate Signed Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Newly Issued Activation Code */}
      {issuedModalLic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-emerald-500/40 bg-[#132138] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Code Ready!</p>
                <h3 className="text-lg font-extrabold">{issuedModalLic.customer_name}</h3>
                <p className="text-xs font-mono text-sky-300 mt-0.5">{issuedModalLic.device_id}</p>
              </div>
              <button
                type="button"
                onClick={() => setIssuedModalLic(null)}
                className="p-1 rounded-lg hover:bg-[#1e3252] text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <textarea
              readOnly
              rows={5}
              value={issuedModalLic.activation_code}
              className="w-full rounded-xl border border-[#2c4163] bg-[#0b1320] p-3 font-mono text-[11.5px] text-emerald-300 outline-none"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyText(issuedModalLic.activation_code, "modal-code")}
                className="flex-1 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {copiedId === "modal-code" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedId === "modal-code" ? "Copied Code!" : "Copy Activation Code"}
              </button>
              {(issuedModalLic.whatsapp || issuedModalLic.phone) && (
                <a
                  href={`https://wa.me/${(issuedModalLic.whatsapp || issuedModalLic.phone).replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                    buildWhatsAppMessage(brand.brandName, issuedModalLic)
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" /> Send on WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Transfer Device ID */}
      {transferLic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#2c4163] bg-[#132138] p-6 shadow-2xl space-y-3 text-xs">
            <h3 className="text-base font-extrabold">Transfer Device ID — {transferLic.customer_name}</h3>
            <p className="text-slate-400">
              Old device (<code className="text-slate-200">{transferLic.device_id}</code>) will be locked out and a new
              activation code will be signed for the new Device ID.
            </p>
            <input
              type="text"
              value={transferDeviceId}
              onChange={(e) => setTransferDeviceId(e.target.value)}
              placeholder="New Device ID (ZB-...)"
              className="w-full h-10 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 font-mono text-sky-300 outline-none"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTransferLic(null)}
                className="px-4 py-2 rounded-xl border border-[#2c4163] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const updated = await handleAction(
                    transferLic.id,
                    { action: "transfer", newDeviceId: transferDeviceId },
                    `Transferred license to ${transferDeviceId}`
                  );
                  if (updated) {
                    setTransferLic(null);
                    setIssuedModalLic(updated);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold cursor-pointer"
              >
                Transfer &amp; Reissue Code
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Extend / Change Plan */}
      {extendLic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#2c4163] bg-[#132138] p-6 shadow-2xl space-y-3 text-xs">
            <h3 className="text-base font-extrabold">Update Plan / Renew — {extendLic.customer_name}</h3>
            <p className="text-slate-400">Select the new plan to extend expiry and reissue the signed code.</p>
            <select
              value={extendPlan}
              onChange={(e) => setExtendPlan(e.target.value as "lifetime" | "yearly" | "monthly" | "trial")}
              className="w-full h-10 rounded-xl border border-[#2c4163] bg-[#0d1624] px-3 outline-none"
            >
              <option value="lifetime">Lifetime (No expiry)</option>
              <option value="yearly">Yearly (+365 days from now)</option>
              <option value="monthly">Monthly (+30 days from now)</option>
              <option value="trial">Trial (+7 days from now)</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setExtendLic(null)}
                className="px-4 py-2 rounded-xl border border-[#2c4163] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const updated = await handleAction(
                    extendLic.id,
                    { action: "extend", plan: extendPlan },
                    `Updated ${extendLic.customer_name} to ${extendPlan}`
                  );
                  if (updated) {
                    setExtendLic(null);
                    setIssuedModalLic(updated);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
              >
                Update &amp; Reissue Code
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
