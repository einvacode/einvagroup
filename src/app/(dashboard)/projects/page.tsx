"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, Plus, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

function ProjectsListContent() {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("Semua");
  const [type, setType] = useState("Semua");
  const [search, setSearch] = useState(urlSearch);

  useEffect(() => {
    setSearch(urlSearch);
  }, [urlSearch]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status !== "Semua") params.append("status", status);
      if (type !== "Semua") params.append("type", type);
      if (search) params.append("search", search);

      const res = await fetch(`/api/projects?${params.toString()}`);
      const data = await res.json();
      if (Array.isArray(data)) setProjects(data);
    } catch (error) {
      console.error("Error fetching projects", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [status, type, search]);

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus proyek ini?")) return;

    try {
      await fetch(`/api/projects/${id}`, { method: "DELETE" });
      fetchProjects();
    } catch (error) {
      console.error("Error deleting project", error);
    }
  };

  const statusColors: Record<string, string> = {
    PLANNING: "bg-slate-100 text-slate-700",
    IN_PROGRESS: "bg-blue-100 text-blue-800",
    ON_HOLD: "bg-amber-100 text-amber-800",
    COMPLETED: "bg-emerald-100 text-emerald-800",
    CANCELLED: "bg-red-100 text-red-800",
  };

  const statusLabels: Record<string, string> = {
    PLANNING: "Perencanaan",
    IN_PROGRESS: "Berjalan",
    ON_HOLD: "Ditahan",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
  };

  const typeColors: Record<string, string> = {
    CCTV: "bg-violet-100 text-violet-800",
    JARINGAN: "bg-indigo-100 text-indigo-800",
    LISTRIK: "bg-orange-100 text-orange-800",
    LAINNYA: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-2xs">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">Kelola Proyek</h1>
          <p className="text-xs text-slate-500">Daftar seluruh proyek pekerjaan, progress, dan statusnya.</p>
        </div>
        <Link href="/projects/new">
          <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700">
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Tambah Proyek
          </Button>
        </Link>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama proyek, klien, atau tipe..."
              className="pl-8"
            />
          </div>

          <div className="w-full sm:w-44">
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Semua">Semua Status</SelectItem>
                <SelectItem value="PLANNING">Perencanaan</SelectItem>
                <SelectItem value="IN_PROGRESS">Berjalan</SelectItem>
                <SelectItem value="ON_HOLD">Ditahan</SelectItem>
                <SelectItem value="COMPLETED">Selesai</SelectItem>
                <SelectItem value="CANCELLED">Dibatalkan</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-full sm:w-40">
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="Tipe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Semua">Semua Tipe</SelectItem>
                <SelectItem value="CCTV">CCTV</SelectItem>
                <SelectItem value="JARINGAN">Jaringan</SelectItem>
                <SelectItem value="LISTRIK">Listrik</SelectItem>
                <SelectItem value="LAINNYA">Lainnya</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div tabIndex={0} role="region" aria-label="Daftar Proyek" className="overflow-x-auto overscroll-x-contain">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-slate-50">
              <TableRow className="hover:bg-slate-50">
                <TableHead>Nama Proyek</TableHead>
                <TableHead>Klien</TableHead>
                <TableHead>Tipe</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Tanggal Mulai</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-2 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-7 w-14 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : projects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-xs text-slate-500">
                    Tidak ada proyek ditemukan.
                  </TableCell>
                </TableRow>
              ) : (
                projects.map((project) => (
                  <TableRow key={project.id} className="hover:bg-slate-50/70">
                    <TableCell className="max-w-[240px]">
                      <Link href={`/projects/${project.id}`} className="block truncate font-semibold text-slate-900 transition-colors hover:text-blue-600" title={project.name}>
                        {project.name}
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-[180px] truncate text-slate-700" title={project.client?.name || "-"}>{project.client?.name || "-"}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Badge className={`${typeColors[(project.type || "").toUpperCase()] || "bg-slate-100 text-slate-700"} border-0 text-[11px]`}>
                        {project.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Progress value={project.progress || 0} className="h-1.5 w-16" />
                        <span className="text-xs tabular-nums text-slate-500">{project.progress || 0}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {(() => {
                        const statusKey = (project.status || "").toUpperCase().replace(/\s+/g, "_");
                        return (
                          <Badge className={`${statusColors[statusKey] || "bg-slate-100 text-slate-700"} border-0 text-[11px]`}>
                            {statusLabels[statusKey] || project.status}
                          </Badge>
                        );
                      })()}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-slate-600">
                      {project.startDate ? new Date(project.startDate).toLocaleDateString("id-ID") : "-"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right">
                      <div className="flex justify-end gap-1">
                        <Link href={`/projects/${project.id}`} title="Lihat Detail">
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-blue-600 hover:bg-blue-50">
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="icon" title="Hapus Proyek" className="h-7 w-7 text-red-600 hover:bg-red-50" onClick={() => handleDelete(project.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<div className="p-4 text-xs text-slate-500">Memuat daftar proyek...</div>}>
      <ProjectsListContent />
    </Suspense>
  );
}
