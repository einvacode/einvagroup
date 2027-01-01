"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatRupiah } from "@/lib/utils";
import { Trash2, Eye, RefreshCw } from "lucide-react";

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Semua");

  const fetchInvoices = async () => {
    setLoading(true);
    const res = await fetch("/api/invoices");
    const data = await res.json();
    setInvoices(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchInvoices(); }, []);

  const filteredInvoices = filter === "Semua"
    ? invoices
    : invoices.filter(inv => inv.status === filter.toUpperCase());

  const statusOptions = ["DRAFT", "SENT", "PARTIAL", "PAID", "OVERDUE"];
  const statusBadgeClass: Record<string, string> = {
    DRAFT: "bg-slate-100 text-slate-700",
    SENT: "bg-blue-100 text-blue-700",
    PARTIAL: "bg-amber-100 text-amber-700",
    PAID: "bg-emerald-100 text-emerald-700",
    OVERDUE: "bg-red-100 text-red-700",
  };
  const statusLabel: Record<string, string> = {
    DRAFT: "Draft", SENT: "Terkirim", PARTIAL: "Sebagian", PAID: "Lunas", OVERDUE: "Jatuh Tempo",
  };

  const handleDelete = async (id: string, number: string) => {
    if (!confirm(`Hapus Invoice ${number}? Tindakan ini tidak bisa dibatalkan.`)) return;
    const res = await fetch(`/api/invoices/${id}`, { method: "DELETE" });
    if (res.ok) {
      setInvoices(prev => prev.filter(inv => inv.id !== id));
    } else {
      alert("Gagal menghapus invoice. Mungkin ada pembayaran yang terkait.");
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    const res = await fetch(`/api/invoices/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      const updated = await res.json();
      setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, status: updated.status } : inv));
    } else {
      alert("Gagal mengubah status invoice.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-2xs">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">Invoice</h1>
          <p className="text-xs text-slate-500">Daftar tagihan, status pembayaran, dan jatuh tempo.</p>
        </div>
        <Link href="/invoices/new" className="inline-flex items-center rounded-lg bg-blue-600 px-3.5 py-1.5 text-[13px] font-semibold text-white hover:bg-blue-700 shadow-2xs">
          + Buat Invoice
        </Link>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
        <select
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[13px] text-slate-700 outline-none focus:border-blue-500"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="Semua">Semua Status</option>
          <option value="Draft">Draft</option>
          <option value="Sent">Terkirim</option>
          <option value="Partial">Dibayar Sebagian</option>
          <option value="Paid">Lunas</option>
          <option value="Overdue">Jatuh Tempo</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div tabIndex={0} role="region" aria-label="Daftar Invoice" className="overflow-x-auto overscroll-x-contain">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead className="sticky top-0 z-10 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-3 py-2.5 whitespace-nowrap">Nomor</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Proyek</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Klien</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Total</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Dibayar</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Sisa</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Jatuh Tempo</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={9} className="px-4 py-10 text-center text-xs text-slate-500">Memuat data...</td></tr>
              ) : filteredInvoices.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-10 text-center text-xs text-slate-500">Tidak ada data invoice.</td></tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 font-semibold text-slate-900 whitespace-nowrap tabular-nums">{inv.number}</td>
                    <td className="px-3 py-2.5 text-slate-700 max-w-[160px] truncate" title={inv.project?.name || '-'}>{inv.project?.name || '-'}</td>
                    <td className="px-3 py-2.5 text-slate-700 max-w-[160px] truncate" title={inv.client?.name || '-'}>{inv.client?.name || '-'}</td>
                    <td className="px-3 py-2.5 text-right font-medium text-slate-900 tabular-nums whitespace-nowrap">{formatRupiah(inv.total)}</td>
                    <td className="px-3 py-2.5 text-right text-emerald-600 tabular-nums whitespace-nowrap">{formatRupiah(inv.paidAmount || 0)}</td>
                    <td className="px-3 py-2.5 text-right text-rose-600 tabular-nums whitespace-nowrap">{formatRupiah(inv.total - (inv.paidAmount || 0))}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <select
                        value={inv.status}
                        onChange={(e) => handleStatusChange(inv.id, e.target.value)}
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold border-0 outline-none cursor-pointer ${statusBadgeClass[inv.status] || 'bg-slate-100 text-slate-700'}`}
                      >
                        {statusOptions.map(s => (
                          <option key={s} value={s}>{statusLabel[s] || s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap">{new Date(inv.dueDate).toLocaleDateString('id-ID')}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/invoices/${inv.id}`}>
                          <button className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">
                            <Eye className="h-3 w-3" /> Detail
                          </button>
                        </Link>
                        <button
                          onClick={() => handleDelete(inv.id, inv.number)}
                          className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="h-3 w-3" /> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
