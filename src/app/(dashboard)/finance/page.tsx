'use client'

import { useEffect, useState } from 'react'
import { ArrowUpRight, CreditCard, Loader2, TrendingUp } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatRupiah } from '@/lib/utils'

type FinanceSummary = {
  totalRevenue: number
  totalOutstanding: number
  totalExpenses: number
  netProfit: number
  monthlyData: any[]
  revenueByType: any[]
  invoiceStatus: any[]
  projectFinances: any[]
}

const COLORS = ['#2563eb', '#16a34a', '#d97706', '#9333ea', '#dc2626', '#4b5563']

export default function FinanceDashboardPage() {
  const [summary, setSummary] = useState<FinanceSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSummary()
  }, [])

  const fetchSummary = async () => {
    try {
      const res = await fetch('/api/finance/summary')
      if (res.ok) {
        const data = await res.json()
        setSummary(data)
      }
    } catch (error) {
      console.error('Failed to fetch finance summary', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading || !summary) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-2xs">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">Dashboard Keuangan</h1>
          <p className="text-xs text-slate-500">Ringkasan arus kas, piutang, pengeluaran, dan profitabilitas proyek.</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
          <TrendingUp className="h-3.5 w-3.5" />
          Realtime
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Pendapatan', value: formatRupiah(summary.totalRevenue), tone: 'emerald', icon: ArrowUpRight },
          { label: 'Piutang (Belum Dibayar)', value: formatRupiah(summary.totalOutstanding), tone: 'amber', icon: CreditCard },
          { label: 'Total Pengeluaran', value: formatRupiah(summary.totalExpenses), tone: 'rose', icon: TrendingUp },
          { label: 'Laba Bersih', value: formatRupiah(summary.netProfit), tone: 'blue', icon: ArrowUpRight },
        ].map(({ label, value, tone, icon: Icon }) => (
          <Card key={label} className="rounded-xl border border-slate-200 shadow-2xs min-w-0">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-500 truncate">{label}</p>
                  <p className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 tabular-nums truncate" title={value}>{value}</p>
                </div>
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  tone === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                  tone === 'amber' ? 'bg-amber-50 text-amber-600' :
                  tone === 'rose' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                }`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="rounded-xl border border-slate-200 shadow-2xs min-w-0">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-semibold">Pendapatan vs Pengeluaran Bulanan</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis tickFormatter={(value) => `Rp ${value / 1000000}M`} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Tooltip formatter={(value: number) => formatRupiah(value)} contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="income" name="Pendapatan" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name="Pengeluaran" fill="#ef4444" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="rounded-xl border border-slate-200 shadow-2xs min-w-0">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-sm font-semibold">Pendapatan per Tipe Proyek</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={summary.revenueByType} cx="50%" cy="50%" outerRadius={70} fill="#8884d8" dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {summary.revenueByType.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatRupiah(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-slate-200 shadow-2xs min-w-0">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-sm font-semibold">Status Invoice</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={summary.invoiceStatus} cx="50%" cy="50%" innerRadius={48} outerRadius={70} fill="#8884d8" paddingAngle={4} dataKey="value" nameKey="name">
                      {summary.invoiceStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `${value} Invoice`} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <CardHeader className="p-4 pb-3 border-b border-slate-100">
          <CardTitle className="text-sm font-semibold">Keuangan per Proyek</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div tabIndex={0} role="region" aria-label="Keuangan per Proyek" className="overflow-x-auto overscroll-x-contain">
            <table className="w-full text-left text-[13px]">
              <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 whitespace-nowrap">Nama Proyek</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Tipe</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">Nilai Kontrak</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">Dibayar</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">Sisa</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">Pengeluaran</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">Laba</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {summary.projectFinances.map((project: any) => (
                  <tr key={project.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-medium text-slate-900 max-w-[220px] truncate" title={project.name}>{project.name}</td>
                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{project.type}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-slate-700">{formatRupiah(project.contractValue)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-emerald-600">{formatRupiah(project.paid)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-amber-600">{formatRupiah(project.remaining)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-rose-600">{formatRupiah(project.expense)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap font-semibold text-blue-600">{formatRupiah(project.profit)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${project.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : project.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                        {project.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
