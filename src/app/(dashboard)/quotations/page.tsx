"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatRupiah } from "@/lib/utils";
import { Trash2, Eye, RefreshCw } from "lucide-react";

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Semua");

  const fetchQuotations = async () => {
    setLoading(true);
    const res = await fetch("/api/quotations");
    const data = await res.json();
    setQuotations(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchQuotations(); }, []);

  const filteredQuotations = filter === "Semua"
    ? quotations
    : quotations.filter(q => q.status === filter.toUpperCase());

  const statusOptions = ["DRAFT", "SENT", "ACCEPTED", "REJECTED"];
  const statusBadgeClass: Record<string, string> = {
    DRAFT: "bg-slate-100 text-slate-700",
    SENT: "bg-blue-100 text-blue-700",
    ACCEPTED: "bg-emerald-100 text-emerald-700",
    REJECTED: "bg-red-100 text-red-700",
  };
  const statusLabel: Record<string, string> = {
    DRAFT: "Draft", SENT: "Terkirim", ACCEPTED: "Diterima", REJECTED: "Ditolak",
  };

  const handleDelete = async (id: string, number: string) => {
    if (!confirm(`Hapus Penawaran ${number}? Tindakan ini tidak bisa dibatalkan.`)) return;
    const res = await fetch(`/api/quotations/${id}`, { method: "DELETE" });
    if (res.ok) {
      setQuotations(prev => prev.filter(q => q.id !== id));
    } else {
      alert("Gagal menghapus penawaran.");
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    const res = await fetch(`/api/quotations/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      const updated = await res.json();
      setQuotations(prev => prev.map(q => q.id === id ? { ...q, status: updated.status } : q));
    } else {
      alert("Gagal mengubah status penawaran.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-2xs">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">Surat Penawaran</h1>
          <p className="text-xs text-slate-500">Daftar SPH proyek yang diajukan ke klien.</p>
        </div>
        <Link href="/quotations/new" className="inline-flex items-center rounded-lg bg-emerald-600 px-3.5 py-1.5 text-[13px] font-semibold text-white hover:bg-emerald-700 shadow-2xs">
          + Buat Penawaran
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
          <option value="Accepted">Diterima</option>
          <option value="Rejected">Ditolak</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div tabIndex={0} role="region" aria-label="Daftar Penawaran" className="overflow-x-auto overscroll-x-contain">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead className="sticky top-0 z-10 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-3 py-2.5 whitespace-nowrap">Nomor</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Proyek</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Klien</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Total</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Tanggal</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-500">Memuat data...</td></tr>
              ) : filteredQuotations.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-500">Tidak ada data penawaran.</td></tr>
              ) : (
                filteredQuotations.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 font-semibold text-slate-900 whitespace-nowrap tabular-nums">{q.number}</td>
                    <td className="px-3 py-2.5 text-slate-700 max-w-[200px] truncate" title={q.project?.name || '-'}>{q.project?.name || '-'}</td>
                    <td className="px-3 py-2.5 text-slate-700 max-w-[200px] truncate" title={q.client?.name || '-'}>{q.client?.name || '-'}</td>
                    <td className="px-3 py-2.5 text-right font-medium text-slate-900 tabular-nums whitespace-nowrap">{formatRupiah(q.total)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <select
                        value={q.status}
                        onChange={(e) => handleStatusChange(q.id, e.target.value)}
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold border-0 outline-none cursor-pointer ${statusBadgeClass[q.status] || 'bg-slate-100 text-slate-700'}`}
                      >
                        {statusOptions.map(s => (
                          <option key={s} value={s}>{statusLabel[s] || s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap">{new Date(q.createdAt).toLocaleDateString('id-ID')}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/quotations/${q.id}`}>
                          <button className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">
                            <Eye className="h-3 w-3" /> Detail
                          </button>
                        </Link>
                        <button
                          onClick={() => handleDelete(q.id, q.number)}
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
