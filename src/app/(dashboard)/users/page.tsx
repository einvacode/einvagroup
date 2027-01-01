"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

type UserRole = "ADMIN" | "MANAGER" | "STAFF";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

type UserForm = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
};

const emptyForm: UserForm = {
  id: "",
  name: "",
  email: "",
  password: "",
  role: "STAFF",
};

export default function UsersPage() {
  const { data: session, status } = useSession();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const isAdmin = session?.user?.role === "ADMIN";

  useEffect(() => {
    if (status !== "authenticated" || !isAdmin) {
      return;
    }

    const loadUsers = async () => {
      try {
        const res = await fetch("/api/users");
        if (!res.ok) throw new Error("Failed to fetch users");
        const data = await res.json();
        setUsers(Array.isArray(data) ? (data as UserRow[]) : []);
      } catch (error) {
        console.error(error);
      }
    };

    void loadUsers();
  }, [status, isAdmin]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);

    try {
      const isEdit = Boolean(form.id);
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch("/api/users", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || "Gagal menyimpan user");
      }

      setForm(emptyForm);
      const refreshRes = await fetch("/api/users");
      if (refreshRes.ok) {
        const data = await refreshRes.json();
        setUsers(Array.isArray(data) ? (data as UserRow[]) : []);
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : "Gagal menyimpan user");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (user: UserRow) => {
    setForm({
      id: user.id,
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus pengguna ini?")) return;

    try {
      const res = await fetch(`/api/users?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus user");
      const refreshRes = await fetch("/api/users");
      if (refreshRes.ok) {
        const data = await refreshRes.json();
        setUsers(Array.isArray(data) ? (data as UserRow[]) : []);
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : "Gagal menghapus user");
    }
  };

  if (status === "unauthenticated") {
    return <div className="text-sm text-slate-500">Memuat akses...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
        <h2 className="text-xl font-bold">Akses Terbatas</h2>
        <p className="mt-2 text-sm">Hanya Administrator yang dapat mengelola pengguna.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-2xs">
        <h1 className="text-lg font-bold tracking-tight text-slate-900">Pengguna</h1>
        <p className="text-xs text-slate-500">Kelola akun login dan hak akses tim internal.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <h2 className="text-sm font-semibold text-slate-900">{form.id ? "Edit Pengguna" : "Tambah Pengguna"}</h2>
          <form onSubmit={handleSubmit} className="mt-3.5 space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Nama</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] outline-none transition focus:border-blue-500"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Email</span>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] outline-none transition focus:border-blue-500"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Password {form.id ? "(opsional)" : ""}</span>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] outline-none transition focus:border-blue-500"
                placeholder={form.id ? "Kosongkan jika tidak diganti" : "Minimal 6 karakter"}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Role</span>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] outline-none transition focus:border-blue-500"
              >
                <option value="ADMIN">Admin</option>
                <option value="MANAGER">Manager</option>
                <option value="STAFF">Staff</option>
              </select>
            </label>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : form.id ? "Update User" : "Tambah User"}
              </button>

              {form.id && (
                <button
                  type="button"
                  onClick={() => setForm(emptyForm)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs min-w-0">
          <h2 className="text-sm font-semibold text-slate-900">Daftar Pengguna</h2>

          {users.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">Belum ada pengguna.</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {users.map((user) => (
                <div key={user.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    <span className="mt-1 inline-block rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">{user.role}</span>
                  </div>

                  <div className="flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(user)}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(user.id)}
                      className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-100"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
