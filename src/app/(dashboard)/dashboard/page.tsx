'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  BriefcaseBusiness,
  CircleDollarSign,
  FolderKanban,
  Plus,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#64748b'];

const formatRupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then((res) => {
        if (!res.ok) throw new Error('Gagal mengambil data dashboard');
        return res.json();
      })
      .then((data) => {
        setStats(data);
      })
      .catch((err) => {
        console.error('Error fetching dashboard stats:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const activeProjects = stats?.activeProjectsCount ?? 0;
  const completedProjects = stats?.completedProjectsCount ?? 0;
  const totalRevenue = stats?.totalRevenue ?? 0;
  const totalUnpaid = stats?.totalUnpaidAmount ?? 0;
  const unpaidCount = stats?.unpaidInvoicesCount ?? 0;
  const monthlyRevenue = stats?.monthlyRevenue ?? [];
  const projectDistribution = stats?.projectDistribution ?? [];
  const recentProjects = stats?.recentProjects ?? [];
  const activities = stats?.activities ?? [];

  return (
    <div className="space-y-4">
      {/* Header Ringkasan */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-4 text-white shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-lg font-bold tracking-tight">Ringkasan Operasional</h1>
            <p className="mt-0.5 text-xs text-slate-400">Data operasional, keuangan, dan proyek aktif secara realtime.</p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs">
              <span className="text-slate-300">Proyek aktif</span>
              <span className="font-bold tabular-nums text-white">
                {loading ? '...' : activeProjects}
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs">
              <span className="text-emerald-200">Selesai</span>
              <span className="font-bold tabular-nums text-emerald-200">
                {loading ? '...' : completedProjects}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid 4 Kartu Metrik */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: 'Total Proyek Aktif',
            value: loading ? '...' : `${activeProjects}`,
            sub: activeProjects > 0 ? `${activeProjects} sedang dikerjakan` : 'Belum ada proyek berjalan',
            tone: 'blue',
            icon: FolderKanban,
          },
          {
            title: 'Total Pendapatan Masuk',
            value: loading ? '...' : formatRupiah(totalRevenue),
            sub: totalRevenue > 0 ? 'Dari pembayaran invoice klien' : 'Belum ada pemasukan tercatat',
            tone: 'emerald',
            icon: CircleDollarSign,
          },
          {
            title: 'Invoice Belum Dibayar',
            value: loading ? '...' : formatRupiah(totalUnpaid),
            sub: unpaidCount > 0 ? `${unpaidCount} invoice tertunda` : 'Semua invoice lunas',
            tone: 'amber',
            icon: BriefcaseBusiness,
          },
          {
            title: 'Proyek Telah Selesai',
            value: loading ? '...' : `${completedProjects}`,
            sub: completedProjects > 0 ? 'Pengerjaan selesai 100%' : 'Belum ada proyek selesai',
            tone: 'violet',
            icon: BadgeCheck,
          },
        ].map(({ title, value, sub, tone, icon: Icon }) => (
          <div key={title} className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-500 truncate">{title}</p>
                <p className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 tabular-nums truncate" title={value}>{value}</p>
              </div>
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  tone === 'blue'
                    ? 'bg-blue-50 text-blue-600'
                    : tone === 'emerald'
                    ? 'bg-emerald-50 text-emerald-600'
                    : tone === 'amber'
                    ? 'bg-amber-50 text-amber-600'
                    : 'bg-violet-50 text-violet-600'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 truncate">
              <ArrowUpRight className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Grid Grafik */}
      <div className="grid gap-4 xl:grid-cols-2">
        {/* Grafik Pendapatan */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs min-w-0">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900">Pendapatan Bulanan</h3>
              <p className="text-[11px] text-slate-500">Arus kas pemasukan per bulan</p>
            </div>
            <div className="flex shrink-0 items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
              <TrendingUp className="h-3 w-3" />
              Realtime
            </div>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyRevenue} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  tickFormatter={(value) => (value >= 1000000 ? `Rp ${value / 1000000}Jt` : `Rp ${value}`)}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 8px 20px rgba(15,23,42,0.08)', fontSize: '12px' }}
                  formatter={(value: any) => [formatRupiah(Number(value) || 0), 'Pendapatan']}
                />
                <Bar dataKey="total" fill="#2563eb" radius={[6, 6, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribusi Proyek */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs min-w-0">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900">Distribusi Bidang Proyek</h3>
              <p className="text-[11px] text-slate-500">Berdasarkan spesialisasi layanan</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <BarChart3 className="h-3.5 w-3.5" />
              Tipe Layanan
            </div>
          </div>
          <div className="h-60 w-full flex items-center justify-center">
            {projectDistribution.every((p: any) => p.count === 0) ? (
              <div className="text-center p-4 text-slate-400">
                <FolderKanban className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                <p className="text-xs font-semibold text-slate-600">Belum Ada Proyek</p>
                <p className="text-[11px] text-slate-400 mt-1">Diagram akan muncul saat Anda menambahkan proyek baru.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={projectDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={76} paddingAngle={4} dataKey="value">
                    {projectDistribution.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any, name: any, item: any) => [`${item.payload.count || 0} Proyek (${value}%)`, name]} />
                  <Legend verticalAlign="bottom" height={28} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Grid Tabel Proyek & Aktivitas */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)]">
        {/* Proyek Terbaru */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs min-w-0">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900">Proyek Terbaru</h3>
              <p className="text-[11px] text-slate-500">Daftar pengerjaan proyek mutakhir</p>
            </div>
            <Link href="/projects" className="shrink-0 text-xs font-semibold text-blue-600 hover:text-blue-700 transition">
              Lihat semua &rarr;
            </Link>
          </div>

          <div tabIndex={0} role="region" aria-label="Proyek Terbaru" className="overflow-x-auto overscroll-x-contain">
            {recentProjects.length === 0 ? (
              <div className="text-center py-10 px-4">
                <FolderKanban className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                <p className="text-xs font-semibold text-slate-700">Belum Ada Data Proyek</p>
                <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
                  Database Anda saat ini bersih. Anda dapat membuat proyek kerja baru untuk klien Anda sekarang.
                </p>
                <Link
                  href="/projects/new"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Proyek Baru
                </Link>
              </div>
            ) : (
              <table className="w-full border-collapse text-left text-[13px]">
                <thead className="sticky top-0 z-10 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-3.5 py-2.5 whitespace-nowrap">Proyek</th>
                    <th className="px-3.5 py-2.5 whitespace-nowrap">Klien</th>
                    <th className="px-3.5 py-2.5 whitespace-nowrap">Progress</th>
                    <th className="px-3.5 py-2.5 whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentProjects.map((project: any) => (
                    <tr key={project.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-3.5 py-2.5 max-w-[220px]">
                        <Link href={`/projects/${project.id}`} className="block truncate font-semibold text-slate-900 hover:text-blue-600 transition" title={project.name}>
                          {project.name}
                        </Link>
                        <div className="text-[11px] text-slate-500 whitespace-nowrap">
                          {project.type} • {project.date}
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-700 max-w-[160px] truncate" title={project.client}>{project.client}</td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={`h-full rounded-full ${
                                project.progress === 100 ? 'bg-emerald-500' : project.progress > 0 ? 'bg-blue-500' : 'bg-slate-400'
                              }`}
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium tabular-nums text-slate-600">{project.progress}%</span>
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            project.status === 'Selesai'
                              ? 'bg-emerald-100 text-emerald-800'
                              : project.status === 'Berjalan'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {project.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Aktivitas Terkini */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs min-w-0">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900">Aktivitas Terkini</h3>
              <p className="text-[11px] text-slate-500">Riwayat transaksi & pekerjaan</p>
            </div>
            <TrendingUp className="h-4 w-4 shrink-0 text-slate-400" />
          </div>

          <div className="space-y-2.5">
            {activities.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <CircleDollarSign className="h-7 w-7 mx-auto text-slate-300 mb-2" />
                <p className="text-xs font-semibold text-slate-600">Belum Ada Aktivitas</p>
                <p className="text-[11px] text-slate-400 mt-1">Aktivitas pembayaran dan progress proyek akan muncul di sini.</p>
              </div>
            ) : (
              activities.map((item: any, idx: number) => (
                <div key={idx} className="flex gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs ${
                      item.tone === 'emerald'
                        ? 'bg-emerald-100 text-emerald-600'
                        : item.tone === 'blue'
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-violet-100 text-violet-600'
                    }`}
                  >
                    {item.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-slate-900 text-xs">{item.title}</div>
                    <div className="mt-0.5 text-[11px] text-slate-600">{item.desc}</div>
                    <div className="mt-1 text-[10px] uppercase font-semibold tracking-wider text-slate-400">{item.time}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
