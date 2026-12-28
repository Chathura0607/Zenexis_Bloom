"use client";

import React, { useMemo, useState } from "react";
import { BookshopOrder, OrderStatus } from "@/lib/types";
import { Check, ClipboardList, Download, MessageCircle, Plus, Search, Trash2 } from "lucide-react";

interface OrderTrackerScreenProps {
  orders: BookshopOrder[];
  brandName: string;
  onSaveOrder: (order: BookshopOrder) => void;
  onDeleteOrder: (id: string) => void;
}

const STATUS_FLOW: OrderStatus[] = ["pending", "printing", "ready", "delivered"];

const STATUS_META: Record<OrderStatus, { label: string; cls: string }> = {
  pending: { label: "Pending", cls: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300" },
  printing: { label: "Printing", cls: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300" },
  ready: { label: "Ready!", cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300" },
  delivered: { label: "Delivered", cls: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300" },
};

function formatWaNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 10) return `94${digits.slice(1)}`;
  if (digits.startsWith("94")) return digits;
  return digits;
}

export function OrderTrackerScreen({
  orders,
  brandName,
  onSaveOrder,
  onDeleteOrder,
}: OrderTrackerScreenProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [item, setItem] = useState("");
  const [qty, setQty] = useState(1);
  const [amount, setAmount] = useState(500);
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [paid, setPaid] = useState(false);

  const stats = useMemo(() => {
    const active = orders.filter((o) => o.status !== "delivered").length;
    const ready = orders.filter((o) => o.status === "ready").length;
    const unpaidTotal = orders.filter((o) => !o.paid).reduce((s, o) => s + (o.amount || 0), 0);
    const collectedTotal = orders.filter((o) => o.paid).reduce((s, o) => s + (o.amount || 0), 0);
    return { active, ready, unpaidTotal, collectedTotal };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      const statusOk =
        statusFilter === "all"
          ? true
          : statusFilter === "unpaid"
          ? !o.paid
          : o.status === statusFilter;
      const qOk =
        !q ||
        o.customerName.toLowerCase().includes(q) ||
        o.orderNo.toLowerCase().includes(q) ||
        o.item.toLowerCase().includes(q) ||
        o.phone.includes(q);
      return statusOk && qOk;
    });
  }, [orders, query, statusFilter]);

  const addOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !item.trim()) return;
    const now = Date.now();
    const orderNo = `ORD-${String(orders.length + 1).padStart(3, "0")}`;
    onSaveOrder({
      id: `ord-${now}`,
      orderNo,
      customerName: customerName.trim(),
      phone: phone.trim(),
      item: item.trim(),
      qty: Math.max(1, qty),
      amount: Math.max(0, amount),
      paid,
      status: "pending",
      dueDate,
      notes: notes.trim(),
      createdAt: now,
      updatedAt: now,
    });
    setCustomerName("");
    setPhone("");
    setItem("");
    setQty(1);
    setAmount(500);
    setNotes("");
    setPaid(false);
  };

  const advanceStatus = (order: BookshopOrder) => {
    const idx = STATUS_FLOW.indexOf(order.status);
    const next = STATUS_FLOW[(idx + 1) % STATUS_FLOW.length];
    onSaveOrder({ ...order, status: next, updatedAt: Date.now() });
  };

  const exportCsv = () => {
    const header = "OrderNo,Customer,Phone,Item,Qty,AmountRs,Paid,Status,DueDate,Notes";
    const rows = orders.map((o) =>
      [
        o.orderNo,
        `"${o.customerName.replaceAll('"', '""')}"`,
        o.phone,
        `"${o.item.replaceAll('"', '""')}"`,
        o.qty,
        o.amount,
        o.paid ? "Yes" : "No",
        o.status,
        o.dueDate,
        `"${(o.notes || "").replaceAll('"', '""')}"`,
      ].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--brand)]">
            LOCAL PRIVATE QUEUE · BACKED UP WITH STUDIO DATA
          </p>
          <h1 className="text-xl font-extrabold mt-0.5 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[var(--primary-blue)]" /> Customer Orders &amp; Print Queue
          </h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Track bookshop jobs, payments, and notify customers on WhatsApp when their order is ready.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          disabled={orders.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--line-blue)] text-xs font-bold cursor-pointer disabled:opacity-40"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4">
          <p className="text-[11px] text-[var(--muted)] font-semibold">Active Jobs</p>
          <p className="text-2xl font-extrabold mt-0.5">{stats.active}</p>
        </div>
        <div className="rounded-2xl bg-[var(--surface)] border border-emerald-200 dark:border-emerald-900 p-4">
          <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">Ready for Pickup</p>
          <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-0.5">{stats.ready}</p>
        </div>
        <div className="rounded-2xl bg-[var(--surface)] border border-amber-200 dark:border-amber-900 p-4">
          <p className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold">Unpaid Balance</p>
          <p className="text-2xl font-extrabold text-amber-700 dark:text-amber-400 mt-0.5">
            Rs. {stats.unpaidTotal.toLocaleString("en-LK")}
          </p>
        </div>
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4">
          <p className="text-[11px] text-[var(--muted)] font-semibold">Collected Revenue</p>
          <p className="text-2xl font-extrabold text-[var(--primary-blue)] mt-0.5">
            Rs. {stats.collectedTotal.toLocaleString("en-LK")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* New Order Form */}
        <form
          onSubmit={addOrder}
          className="xl:col-span-4 rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-5 space-y-3 text-xs"
        >
          <h2 className="text-sm font-extrabold flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-[var(--brand)]" /> New Print Order
          </h2>
          <div>
            <label className="block font-semibold mb-1">Customer Name *</label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g., Nimal Perera"
              className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">WhatsApp / Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="077 123 4567"
              className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Job / Item Description *</label>
            <input
              type="text"
              required
              value={item}
              onChange={(e) => setItem(e.target.value)}
              placeholder="e.g., 2 Name Sticker A4 sheets + CV print"
              className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-semibold mb-1">Qty</label>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value) || 1)}
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Amount (Rs.)</label>
              <input
                type="number"
                min={0}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-3"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 items-end">
            <div>
              <label className="block font-semibold mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-9 rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] px-2"
              />
            </div>
            <label className="inline-flex items-center gap-2 h-9 font-semibold cursor-pointer">
              <input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} />
              Paid in advance
            </label>
          </div>
          <div>
            <label className="block font-semibold mb-1">Notes (Optional)</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Glossy sticker paper / laminate..."
              className="w-full rounded-xl border border-[var(--line-blue)] bg-[var(--surface-input)] p-2.5"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[var(--primary-blue)] text-white font-bold cursor-pointer"
          >
            Add Order to Queue
          </button>
        </form>

        {/* Queue Table / Cards */}
        <div className="xl:col-span-8 space-y-3">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search customer, order #, item..."
                className="w-full h-8 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] pl-8 pr-3 text-xs"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {(["all", "pending", "printing", "ready", "delivered", "unpaid"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize cursor-pointer ${
                    statusFilter === st ? "bg-[var(--brand)] text-white" : "bg-[var(--surface-input)] text-[var(--muted)]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl bg-[var(--surface)] border border-dashed border-[var(--line-blue)] p-10 text-center text-xs text-[var(--muted)]">
              No orders in this view. Add a print job on the left to start tracking!
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((o) => {
                const sm = STATUS_META[o.status];
                const waDigits = formatWaNumber(o.phone);
                const waMsg = encodeURIComponent(
                  `Hello ${o.customerName}, your order ${o.orderNo} (${o.item}) at ${brandName} is READY for pickup! Total: Rs. ${o.amount.toLocaleString("en-LK")}${o.paid ? " (PAID)" : ""}. Thank you!`
                );
                return (
                  <div
                    key={o.id}
                    className="rounded-2xl bg-[var(--surface)] border border-[var(--line-blue)] p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1 min-w-[200px] flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-[var(--muted)]">{o.orderNo}</span>
                        <span className="text-sm font-extrabold">{o.customerName}</span>
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${sm.cls}`}>
                          {sm.label}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            o.paid
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                              : "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                          }`}
                        >
                          {o.paid ? "PAID" : "UNPAID"}
                        </span>
                      </div>
                      <p className="font-semibold text-[var(--ink)]">
                        {o.item} × {o.qty} — <span className="text-[var(--primary-blue)] font-extrabold">Rs. {o.amount.toLocaleString("en-LK")}</span>
                      </p>
                      <p className="text-[11px] text-[var(--muted)]">
                        {o.phone || "No phone"} · Due: {o.dueDate}
                        {o.notes ? ` · ${o.notes}` : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => advanceStatus(o)}
                        className="px-2.5 py-1.5 rounded-lg border border-[var(--line-blue)] bg-[var(--surface-input)] font-bold cursor-pointer hover:border-[var(--primary-blue)]"
                      >
                        Next Status →
                      </button>
                      <button
                        type="button"
                        onClick={() => onSaveOrder({ ...o, paid: !o.paid, updatedAt: Date.now() })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--line-blue)] font-bold cursor-pointer"
                      >
                        <Check className="w-3 h-3" /> {o.paid ? "Mark Unpaid" : "Mark Paid"}
                      </button>
                      {waDigits && (
                        <a
                          href={`https://wa.me/${waDigits}?text=${waMsg}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Notify
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteOrder(o.id)}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 cursor-pointer"
                        title="Delete order"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
