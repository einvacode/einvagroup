'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus, Building2, Mail, Phone, MapPin, Pencil, Trash2, Search, Users, BriefcaseBusiness, MapPinned } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const emptyForm = {
  name: '',
  company: '',
  email: '',
  phone: '',
  address: '',
};

export default function ClientsPage() {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const fetchClients = async () => {
    try {
      const res = await fetch('/api/clients');
      const data = await res.json();
      setClients(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch clients', error);
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const stats = useMemo(() => {
    const citySet = new Set(clients.map((client) => client.address).filter(Boolean).map((item) => item.toString().trim()));
    const withCompany = clients.filter((client) => client.company && client.company.trim()).length;
    return {
      total: clients.length,
      company: withCompany,
      cities: citySet.size,
    };
  }, [clients]);

  const filteredClients = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return clients;

    return clients.filter((client) =>
      [client.name, client.company, client.email, client.phone, client.address]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [clients, search]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const openCreateModal = () => {
    resetForm();
    setOpen(true);
  };

  const openEditModal = (client: any) => {
    setEditingId(client.id);
    setForm({
      name: client.name || '',
      company: client.company || '',
      email: client.email || '',
      phone: client.phone || '',
      address: client.address || '',
    });
    setOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return;

    setSaving(true);
    try {
      const payload = editingId ? { id: editingId, ...form } : form;
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch('/api/clients', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error('Failed to save client');
      }

      const data = await res.json();
      if (editingId) {
        setClients((prev) => prev.map((client) => (client.id === editingId ? data : client)));
      } else {
        setClients((prev) => [data, ...prev]);
      }

      resetForm();
      setOpen(false);
    } catch (error) {
      console.error('Error saving client', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Hapus data klien ini?');
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/clients?id=${id}`, { method: 'DELETE' });
      if (!res.ok) {
        throw new Error('Failed to delete client');
      }

      setClients((prev) => prev.filter((client) => client.id !== id));
    } catch (error) {
      console.error('Error deleting client', error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-2xs">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">Data Klien</h1>
          <p className="text-xs text-slate-500">Kelola informasi kontak dan perusahaan klien Anda.</p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, email, kota..."
              className="pl-8"
            />
          </div>

          <Dialog open={open} onOpenChange={(value) => { setOpen(value); if (!value) resetForm(); }}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700" onClick={openCreateModal}>
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                Tambah Klien
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>{editingId ? 'Edit Klien' : 'Tambah Klien Baru'}</DialogTitle>
              </DialogHeader>

              <div className="space-y-3 pt-1">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Nama Klien *</label>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Contoh: Budi Santoso" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Perusahaan</label>
                  <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Contoh: PT. Maju Bersama" />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Email</label>
                    <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="nama@perusahaan.com" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Telepon</label>
                    <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="08xxxxxxxxx" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Alamat</label>
                  <Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Alamat klien lengkap" rows={3} />
                </div>

                <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={handleSubmit} disabled={saving || !form.name.trim()}>
                  {saving ? 'Menyimpan...' : editingId ? 'Update Klien' : 'Simpan Klien'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="rounded-xl shadow-2xs">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-slate-500">Total Klien</p>
                <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">{stats.total}</p>
              </div>
              <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                <Users className="h-4 w-4" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl shadow-2xs">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-slate-500">Dengan Perusahaan</p>
                <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">{stats.company}</p>
              </div>
              <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
                <BriefcaseBusiness className="h-4 w-4" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl shadow-2xs">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-slate-500">Kota Terkait</p>
                <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">{stats.cities}</p>
              </div>
              <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                <MapPinned className="h-4 w-4" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-xl shadow-2xs overflow-hidden">
        <CardContent className="p-0">
          <div tabIndex={0} role="region" aria-label="Daftar Klien" className="overflow-x-auto overscroll-x-contain">
            <table className="min-w-full border-collapse text-[13px]">
              <thead className="sticky top-0 z-10 bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-3.5 py-2.5 whitespace-nowrap">Nama</th>
                  <th className="px-3.5 py-2.5 whitespace-nowrap">Perusahaan</th>
                  <th className="px-3.5 py-2.5 whitespace-nowrap">Kontak</th>
                  <th className="px-3.5 py-2.5 whitespace-nowrap">Alamat</th>
                  <th className="px-3.5 py-2.5 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-xs text-slate-500">Memuat data klien...</td>
                  </tr>
                ) : filteredClients.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-xs text-slate-500">Belum ada data klien yang sesuai pencarian.</td>
                  </tr>
                ) : (
                  filteredClients.map((client) => (
                    <tr key={client.id} className="hover:bg-slate-50/80">
                      <td className="px-3.5 py-2.5 align-middle">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
                            {String(client.name || 'K').charAt(0).toUpperCase()}
                          </div>
                          <p className="font-semibold text-slate-900 max-w-[180px] truncate" title={client.name}>{client.name}</p>
                        </div>
                      </td>

                      <td className="px-3.5 py-2.5 align-middle text-slate-600 max-w-[180px]">
                        {client.company ? (
                          <div className="flex items-center gap-1.5 min-w-0">
                            <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate" title={client.company}>{client.company}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>

                      <td className="px-3.5 py-2.5 align-middle text-slate-600 text-xs">
                        <div className="space-y-0.5">
                          {client.email ? (
                            <div className="flex items-center gap-1.5 whitespace-nowrap">
                              <Mail className="h-3 w-3 shrink-0 text-slate-400" />
                              <span>{client.email}</span>
                            </div>
                          ) : null}
                          {client.phone ? (
                            <div className="flex items-center gap-1.5 whitespace-nowrap">
                              <Phone className="h-3 w-3 shrink-0 text-slate-400" />
                              <span>{client.phone}</span>
                            </div>
                          ) : null}
                        </div>
                      </td>

                      <td className="px-3.5 py-2.5 align-middle text-slate-600 text-xs max-w-[220px]">
                        {client.address ? (
                          <div className="flex items-center gap-1.5 min-w-0">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate" title={client.address}>{client.address}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>

                      <td className="px-3.5 py-2.5 align-middle whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(client)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(client.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-600 transition hover:bg-red-100"
                          >
                            <Trash2 className="h-3 w-3" />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
