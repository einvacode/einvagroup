"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Plus, Calendar, MapPin, Building2, Wallet, CheckCircle, Clock } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    name: "",
    amount: 0,
    category: "MATERIAL",
    date: new Date().toISOString().slice(0, 10),
    note: "",
  });
  const [savingExpense, setSavingExpense] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [progressDialogOpen, setProgressDialogOpen] = useState(false);
  const [progressForm, setProgressForm] = useState({ percentage: 0, note: "" });
  const [editForm, setEditForm] = useState<any>({});
  const [savingProgress, setSavingProgress] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);


  const fetchProject = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}`);
      if (!res.ok) throw new Error("Not found");
      const data = await res.json();
      setProject(data);
    } catch (error) {
      console.error(error);
      router.push("/projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) fetchProject();
  }, [projectId, router]);


  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editForm.name,
          location: editForm.location,
          budget: Number(editForm.budget || 0),
          status: editForm.status,
          type: editForm.type,
          startDate: editForm.startDate,
          endDate: editForm.endDate,
        }),
      });
      if (!res.ok) throw new Error("Gagal menyimpan");
      setEditDialogOpen(false);
      await fetchProject();
    } catch (error) {
      alert("Gagal mengupdate proyek");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleProgressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProgress(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          percentage: Number(progressForm.percentage),
          note: progressForm.note,
        }),
      });
      if (!res.ok) throw new Error("Gagal menyimpan progress");
      setProgressDialogOpen(false);
      setProgressForm({ percentage: 0, note: "" });
      await fetchProject();
    } catch (error) {
      alert("Gagal mengupdate progress");
    } finally {
      setSavingProgress(false);
    }
  };

  const openEditDialog = () => {
    setEditForm({
      name: project.name || "",
      location: project.location || "",
      budget: project.budget || 0,
      status: (project.status || "PLANNING").toUpperCase(),
      type: (project.type || "CCTV").toUpperCase(),
      startDate: project.startDate ? new Date(project.startDate).toISOString().slice(0, 10) : "",
      endDate: project.endDate ? new Date(project.endDate).toISOString().slice(0, 10) : "",
    });
    setEditDialogOpen(true);
  };

  const handleScheduleStatusChange = async (scheduleId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/schedules/${scheduleId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Gagal mengubah status jadwal");
      await fetchProject();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Gagal mengubah status jadwal");
    }
  };

  const handleExpenseSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!projectId) return;

    setSavingExpense(true);
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          ...expenseForm,
          amount: Number(expenseForm.amount || 0),
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData?.error || "Gagal menyimpan pengeluaran");
      }

      setExpenseForm({
        name: "",
        amount: 0,
        category: "MATERIAL",
        date: new Date().toISOString().slice(0, 10),
        note: "",
      });
      setExpenseDialogOpen(false);
      await fetchProject();
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : "Gagal menyimpan pengeluaran");
    } finally {
      setSavingExpense(false);
    }
  };

  if (loading) {
    return <div className="space-y-6 animate-pulse p-4">
      <div className="h-8 bg-gray-200 rounded w-1/4"></div>
      <div className="h-64 bg-gray-200 rounded w-full"></div>
    </div>;
  }

  if (!project) return null;

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val || 0);

  const totalExpenses = project.expenses?.reduce((acc: number, curr: any) => acc + curr.amount, 0) || 0;
  
  const totalInvoices = project.invoices?.reduce((acc: number, curr: any) => acc + Number(curr.total || 0), 0) || 0;
  const totalPaid = project.invoices?.reduce((acc: number, curr: any) => acc + Number(curr.paidAmount || 0), 0) || 0;
  const profit = totalPaid - totalExpenses;

  const projectStatusLabels: Record<string, string> = {
    PLANNING: "Perencanaan",
    IN_PROGRESS: "Berjalan",
    ON_HOLD: "Ditahan",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
  };
  const projectStatusColors: Record<string, string> = {
    PLANNING: "bg-slate-100 text-slate-700 hover:bg-slate-100",
    IN_PROGRESS: "bg-blue-100 text-blue-800 hover:bg-blue-100",
    ON_HOLD: "bg-amber-100 text-amber-800 hover:bg-amber-100",
    COMPLETED: "bg-emerald-100 text-emerald-800 hover:bg-emerald-100",
    CANCELLED: "bg-red-100 text-red-800 hover:bg-red-100",
  };
  const quotationStatusLabels: Record<string, string> = {
    DRAFT: "Draft",
    SENT: "Terkirim",
    ACCEPTED: "Diterima",
    REJECTED: "Ditolak",
  };
  const quotationStatusColors: Record<string, string> = {
    DRAFT: "bg-slate-100 text-slate-700",
    SENT: "bg-blue-100 text-blue-700",
    ACCEPTED: "bg-emerald-100 text-emerald-700",
    REJECTED: "bg-red-100 text-red-700",
  };
  const invoiceStatusLabels: Record<string, string> = {
    DRAFT: "Draft",
    SENT: "Terkirim",
    PARTIAL: "Sebagian",
    PAID: "Lunas",
    OVERDUE: "Jatuh Tempo",
  };
  const invoiceStatusColors: Record<string, string> = {
    DRAFT: "bg-slate-100 text-slate-700",
    SENT: "bg-blue-100 text-blue-700",
    PARTIAL: "bg-amber-100 text-amber-700",
    PAID: "bg-emerald-100 text-emerald-700",
    OVERDUE: "bg-red-100 text-red-700",
  };
  const scheduleStatusColors: Record<string, string> = {
    PENDING: "bg-slate-100 text-slate-700",
    IN_PROGRESS: "bg-blue-100 text-blue-700",
    COMPLETED: "bg-emerald-100 text-emerald-700",
  };
  const normalizedProjectStatus = (project.status || "").toUpperCase();

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/projects">
            <Button variant="ghost" size="icon" className="shrink-0">
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-lg sm:text-xl font-bold text-slate-900">{project.name}</h1>
            <p className="text-slate-500 text-xs mt-0.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1"><Building2 className="h-3.5 w-3.5" /> {project.client?.name}</span>
              {project.location && <><span className="mx-0.5">•</span><span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {project.location}</span></>}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={openEditDialog}>Edit Proyek</Button>
          <Badge className={`${projectStatusColors[normalizedProjectStatus] || "bg-slate-100 text-slate-700"} border-0 text-[11px]`}>
            {projectStatusLabels[normalizedProjectStatus] || project.status}
          </Badge>
          <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100 border-0 text-[11px]">{project.type}</Badge>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid grid-cols-5 bg-white border shadow-2xs h-9 p-0.5">
          <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
          <TabsTrigger value="dokumen" className="text-xs">Dokumen</TabsTrigger>
          <TabsTrigger value="jadwal" className="text-xs">Jadwal</TabsTrigger>
          <TabsTrigger value="progress" className="text-xs">Progress</TabsTrigger>
          <TabsTrigger value="keuangan" className="text-xs">Keuangan</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 mt-4">
          <Card className="rounded-xl shadow-2xs">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Status Proyek</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-medium text-slate-600">Progress Keseluruhan</span>
                  <span className="text-xl font-bold tabular-nums text-blue-600">{project.progress}%</span>
                </div>
                <Progress value={project.progress} className="h-2.5" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 text-xs">
                  <div>
                    <span className="text-slate-500 flex items-center gap-1"><Calendar className="h-3.5 w-3.5"/> Mulai</span>
                    <p className="font-semibold text-slate-900 mt-0.5">{project.startDate ? format(new Date(project.startDate), 'dd MMMM yyyy', { locale: id }) : "-"}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 flex items-center gap-1"><CheckCircle className="h-3.5 w-3.5"/> Target Selesai</span>
                    <p className="font-semibold text-slate-900 mt-0.5">{project.endDate ? format(new Date(project.endDate), 'dd MMMM yyyy', { locale: id }) : "-"}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 flex items-center gap-1"><Wallet className="h-3.5 w-3.5"/> Anggaran</span>
                    <p className="font-semibold tabular-nums text-slate-900 mt-0.5">{formatCurrency(project.budget)}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Card className="rounded-xl shadow-2xs">
              <CardHeader className="pb-1.5">
                <div className="flex justify-between items-center gap-2">
                  <CardTitle className="text-xs font-medium text-slate-500">Total Penawaran</CardTitle>
                  <Link href={`/quotations/new?projectId=${project.id}`}>
                    <Button size="sm" variant="outline" className="h-7 px-2 text-xs border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                      <Plus className="h-3 w-3 mr-1" /> Buat
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold tabular-nums">{project.quotations?.length || 0} Dokumen</div>
              </CardContent>
            </Card>
            <Card className="rounded-xl shadow-2xs">
              <CardHeader className="pb-1.5">
                <div className="flex justify-between items-center gap-2">
                  <CardTitle className="text-xs font-medium text-slate-500">Total Invoice</CardTitle>
                  <Link href={`/invoices/new?projectId=${project.id}`}>
                    <Button size="sm" variant="outline" className="h-7 px-2 text-xs border-blue-200 text-blue-600 hover:bg-blue-50">
                      <Plus className="h-3 w-3 mr-1" /> Buat
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold tabular-nums">{formatCurrency(totalInvoices)}</div>
                <p className="text-xs text-slate-500 mt-0.5">{project.invoices?.length || 0} Invoice</p>
              </CardContent>
            </Card>
            <Card className="rounded-xl shadow-2xs">
              <CardHeader className="pb-1.5">
                <CardTitle className="text-xs font-medium text-slate-500">Total Dibayar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold tabular-nums text-emerald-600">{formatCurrency(totalPaid)}</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="dokumen" className="mt-4 space-y-4">
          <Card className="rounded-xl shadow-2xs overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <CardTitle className="text-sm font-semibold">Surat Penawaran (SPH)</CardTitle>
                <CardDescription>Daftar penawaran harga untuk proyek ini.</CardDescription>
              </div>
              <Link href={`/quotations/new?projectId=${project.id}`}>
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="h-3.5 w-3.5 mr-1.5" /> Buat Penawaran
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {project.quotations && project.quotations.length > 0 ? (
                <div tabIndex={0} role="region" aria-label="Surat Penawaran Proyek" className="overflow-x-auto overscroll-x-contain">
                  <table className="w-full text-[13px] text-left">
                    <thead className="border-b bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-3 py-2.5 whitespace-nowrap">Nomor</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">Tanggal</th>
                        <th className="px-3 py-2.5 text-right whitespace-nowrap">Total</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
                        <th className="px-3 py-2.5 text-right whitespace-nowrap">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {project.quotations.map((q: any) => (
                        <tr key={q.id} className="hover:bg-slate-50">
                          <td className="px-3 py-2.5 font-medium whitespace-nowrap tabular-nums">{q.number}</td>
                          <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap">
                            {format(new Date(q.createdAt), "dd MMM yyyy", { locale: id })}
                          </td>
                          <td className="px-3 py-2.5 text-right font-medium tabular-nums whitespace-nowrap">{formatCurrency(q.total)}</td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${quotationStatusColors[q.status] || "bg-slate-100 text-slate-700"}`}>
                              {quotationStatusLabels[q.status] || q.status}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap">
                            <Link href={`/quotations/${q.id}`}>
                              <Button size="sm" variant="outline">Detail</Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="p-4 text-xs text-slate-500">Belum ada surat penawaran untuk proyek ini.</p>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-xl shadow-2xs overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <CardTitle className="text-sm font-semibold">Invoice</CardTitle>
                <CardDescription>Daftar tagihan dan status pembayaran proyek ini.</CardDescription>
              </div>
              <Link href={`/invoices/new?projectId=${project.id}`}>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-3.5 w-3.5 mr-1.5" /> Buat Invoice
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {project.invoices && project.invoices.length > 0 ? (
                <div tabIndex={0} role="region" aria-label="Invoice Proyek" className="overflow-x-auto overscroll-x-contain">
                  <table className="w-full text-[13px] text-left">
                    <thead className="border-b bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-3 py-2.5 whitespace-nowrap">Nomor</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">Jatuh Tempo</th>
                        <th className="px-3 py-2.5 text-right whitespace-nowrap">Total</th>
                        <th className="px-3 py-2.5 text-right whitespace-nowrap">Dibayar</th>
                        <th className="px-3 py-2.5 text-right whitespace-nowrap">Sisa</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
                        <th className="px-3 py-2.5 text-right whitespace-nowrap">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {project.invoices.map((inv: any) => (
                        <tr key={inv.id} className="hover:bg-slate-50">
                          <td className="px-3 py-2.5 font-medium whitespace-nowrap tabular-nums">{inv.number}</td>
                          <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap">
                            {inv.dueDate ? format(new Date(inv.dueDate), "dd MMM yyyy", { locale: id }) : "-"}
                          </td>
                          <td className="px-3 py-2.5 text-right font-medium tabular-nums whitespace-nowrap">{formatCurrency(inv.total)}</td>
                          <td className="px-3 py-2.5 text-right text-emerald-600 tabular-nums whitespace-nowrap">{formatCurrency(inv.paidAmount || 0)}</td>
                          <td className="px-3 py-2.5 text-right text-rose-600 tabular-nums whitespace-nowrap">{formatCurrency(Math.max(0, Number(inv.total || 0) - Number(inv.paidAmount || 0)))}</td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${invoiceStatusColors[inv.status] || "bg-slate-100 text-slate-700"}`}>
                              {invoiceStatusLabels[inv.status] || inv.status}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap">
                            <Link href={`/invoices/${inv.id}`}>
                              <Button size="sm" variant="outline">Detail</Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="p-4 text-xs text-slate-500">Belum ada invoice untuk proyek ini.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="jadwal" className="mt-4">
          <Card className="rounded-xl shadow-2xs overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <CardTitle className="text-sm font-semibold">Jadwal Pekerjaan</CardTitle>
                <CardDescription>Daftar tugas dan jadwal pengerjaan proyek.</CardDescription>
              </div>
              <Link href={`/schedules/new?projectId=${project.id}`}>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700"><Plus className="h-3.5 w-3.5 mr-1.5" /> Tambah Jadwal</Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {project.schedules && project.schedules.length > 0 ? (
                <div tabIndex={0} role="region" aria-label="Jadwal Proyek" className="overflow-x-auto overscroll-x-contain">
                  <table className="w-full text-[13px] text-left">
                    <thead className="border-b bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-3 py-2.5 whitespace-nowrap">Nama Tugas</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">PIC</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">Mulai</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">Selesai</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {project.schedules.map((s: any) => (
                        <tr key={s.id} className="hover:bg-slate-50">
                          <td className="px-3 py-2.5">
                            <p className="font-medium text-slate-900">{s.name}</p>
                            {s.notes && <p className="text-xs text-slate-500">{s.notes}</p>}
                          </td>
                          <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{s.assignee?.name || "-"}</td>
                          <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap">{format(new Date(s.startDate), "dd MMM yyyy", { locale: id })}</td>
                          <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap">{format(new Date(s.endDate), "dd MMM yyyy", { locale: id })}</td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <select
                              value={s.status}
                              onChange={(e) => handleScheduleStatusChange(s.id, e.target.value)}
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold border-0 outline-none cursor-pointer ${scheduleStatusColors[s.status] || "bg-slate-100 text-slate-700"}`}
                            >
                              <option value="PENDING">Menunggu</option>
                              <option value="IN_PROGRESS">Proses</option>
                              <option value="COMPLETED">Selesai</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="p-4 text-xs text-slate-500">Belum ada jadwal untuk proyek ini.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress" className="mt-4">
          <Card className="rounded-xl shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Update Progress</CardTitle>
                <CardDescription>Timeline pengerjaan proyek.</CardDescription>
              </div>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => { setProgressForm({ percentage: project.progress || 0, note: "" }); setProgressDialogOpen(true); }}><Plus className="h-3.5 w-3.5 mr-1.5" /> Update Progress</Button>
            </CardHeader>
            <CardContent>
              {project.progressUpdates?.length > 0 ? (
                <div className="space-y-3">
                  {project.progressUpdates.map((update: any) => (
                    <div key={update.id} className="border-l-2 border-blue-500 pl-3.5 py-1.5">
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-0.5">
                        <Clock className="h-3 w-3" />
                        <span>{format(new Date(update.createdAt), "dd MMM yyyy HH:mm", { locale: id })}</span>
                        <span className="font-semibold tabular-nums text-blue-600 ml-1">{update.percentage}%</span>
                      </div>
                      <p className="text-[13px] text-slate-800">{update.note || "Tidak ada catatan."}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">Belum ada pembaruan progress.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="keuangan" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Card className="rounded-xl bg-emerald-50 border-emerald-200 shadow-2xs">
              <CardHeader className="pb-1.5">
                <CardTitle className="text-xs font-medium text-emerald-800">Pemasukan (Dibayar)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold tabular-nums text-emerald-700">{formatCurrency(totalPaid)}</div>
              </CardContent>
            </Card>
            <Card className="rounded-xl bg-red-50 border-red-200 shadow-2xs">
              <CardHeader className="pb-1.5">
                <CardTitle className="text-xs font-medium text-red-800">Pengeluaran</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold tabular-nums text-red-700">{formatCurrency(totalExpenses)}</div>
              </CardContent>
            </Card>
            <Card className={`rounded-xl shadow-2xs ${profit >= 0 ? "bg-blue-50 border-blue-200" : "bg-orange-50 border-orange-200"}`}>
              <CardHeader className="pb-1.5">
                <CardTitle className={`text-xs font-medium ${profit >= 0 ? 'text-blue-800' : 'text-orange-800'}`}>Profit / Margin</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-xl font-bold tabular-nums ${profit >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>{formatCurrency(profit)}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Daftar Pengeluaran</CardTitle>
              </div>
              <Button
               size="sm"
               variant="outline"
               onClick={() => setExpenseDialogOpen(true)}
              >
               <Plus className="h-4 w-4 mr-2" /> Tambah Pengeluaran
              </Button>
            </CardHeader>
            <CardContent>
               {project.expenses && project.expenses.length > 0 ? (
                 <div className="space-y-4">
                   {project.expenses.map((exp: any) => (
                     <div key={exp.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-md border">
                       <div>
                         <p className="font-medium">{exp.name}</p>
                         <p className="text-xs text-gray-500">{format(new Date(exp.date), 'dd MMM yyyy', { locale: id })} • {exp.category}</p>
                         {exp.note && <p className="text-xs text-gray-500 mt-1">{exp.note}</p>}
                       </div>
                       <div className="font-bold text-red-600">
                         -{formatCurrency(exp.amount)}
                       </div>
                     </div>
                   ))}
                 </div>
               ) : (
                 <p className="text-sm text-gray-500">Belum ada catatan pengeluaran.</p>
               )}
            </CardContent>
          </Card>

          {expenseDialogOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
              <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
               <div className="mb-4 flex items-center justify-between">
                 <h2 className="text-lg font-semibold text-slate-900">Tambah Pengeluaran Proyek</h2>
                 <button type="button" className="text-slate-500 hover:text-slate-700" onClick={() => setExpenseDialogOpen(false)}>✕</button>
               </div>

               <form onSubmit={handleExpenseSubmit} className="space-y-4">
                 <div>
                   <label className="mb-1 block text-sm font-medium">Nama pengeluaran</label>
                   <input
                     required
                     value={expenseForm.name}
                     onChange={(e) => setExpenseForm({ ...expenseForm, name: e.target.value })}
                     className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                     placeholder="Contoh: Pembelian material, transport, honor"
                   />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="mb-1 block text-sm font-medium">Jumlah</label>
                     <input
                       required
                       type="number"
                       min="0"
                       value={expenseForm.amount}
                       onChange={(e) => setExpenseForm({ ...expenseForm, amount: Number(e.target.value) })}
                       className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                     />
                   </div>

                   <div>
                     <label className="mb-1 block text-sm font-medium">Kategori</label>
                     <select
                       value={expenseForm.category}
                       onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                       className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                     >
                       <option value="MATERIAL">Material</option>
                       <option value="LABOR">Tenaga Kerja</option>
                       <option value="TRANSPORT">Transport</option>
                       <option value="OTHER">Lainnya</option>
                     </select>
                   </div>
                 </div>

                 <div>
                   <label className="mb-1 block text-sm font-medium">Tanggal</label>
                   <input
                     required
                     type="date"
                     value={expenseForm.date}
                     onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                     className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                   />
                 </div>

                 <div>
                   <label className="mb-1 block text-sm font-medium">Catatan / keterangan</label>
                   <textarea
                     rows={3}
                     value={expenseForm.note}
                     onChange={(e) => setExpenseForm({ ...expenseForm, note: e.target.value })}
                     className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                     placeholder="Opsional"
                   />
                 </div>

                 <div className="flex justify-end gap-3 pt-2">
                   <button type="button" onClick={() => setExpenseDialogOpen(false)} className="rounded-md border border-slate-200 px-4 py-2 text-sm">Batal</button>
                   <button type="submit" disabled={savingExpense} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
                     {savingExpense ? "Menyimpan..." : "Simpan Pengeluaran"}
                   </button>
                 </div>
               </form>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit Proyek</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-name">Nama Proyek</Label>
              <Input
                id="edit-name"
                required
                value={editForm.name || ""}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-status">Status</Label>
                <select
                  id="edit-status"
                  value={editForm.status || "PLANNING"}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="PLANNING">Perencanaan</option>
                  <option value="IN_PROGRESS">Berjalan</option>
                  <option value="ON_HOLD">Ditahan</option>
                  <option value="COMPLETED">Selesai</option>
                  <option value="CANCELLED">Dibatalkan</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-type">Tipe Pekerjaan</Label>
                <select
                  id="edit-type"
                  value={editForm.type || "CCTV"}
                  onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="CCTV">CCTV</option>
                  <option value="JARINGAN">Jaringan</option>
                  <option value="LISTRIK">Listrik</option>
                  <option value="LAINNYA">Lainnya</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-location">Lokasi</Label>
                <Input
                  id="edit-location"
                  value={editForm.location || ""}
                  onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-budget">Anggaran (Rp)</Label>
                <Input
                  id="edit-budget"
                  type="number"
                  min={0}
                  value={editForm.budget ?? 0}
                  onChange={(e) => setEditForm({ ...editForm, budget: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-startDate">Tanggal Mulai</Label>
                <Input
                  id="edit-startDate"
                  type="date"
                  value={editForm.startDate || ""}
                  onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-endDate">Target Selesai</Label>
                <Input
                  id="edit-endDate"
                  type="date"
                  value={editForm.endDate || ""}
                  onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditDialogOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={savingEdit}>
                {savingEdit ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={progressDialogOpen} onOpenChange={setProgressDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Progress Proyek</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleProgressSubmit} className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="progress-percentage">Persentase (%)</Label>
                <span className="text-sm font-bold text-blue-600">{progressForm.percentage}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={progressForm.percentage}
                onChange={(e) => setProgressForm({ ...progressForm, percentage: Number(e.target.value) })}
                className="w-full"
              />
              <Input
                id="progress-percentage"
                type="number"
                min={0}
                max={100}
                required
                value={progressForm.percentage}
                onChange={(e) => setProgressForm({ ...progressForm, percentage: Number(e.target.value) })}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="progress-note">Catatan Pengerjaan</Label>
              <Textarea
                id="progress-note"
                rows={3}
                placeholder="Contoh: Pemasangan titik kamera lantai 2 selesai"
                value={progressForm.note}
                onChange={(e) => setProgressForm({ ...progressForm, note: e.target.value })}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setProgressDialogOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={savingProgress}>
                {savingProgress ? "Menyimpan..." : "Simpan Progress"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
