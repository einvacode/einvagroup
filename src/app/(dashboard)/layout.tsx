'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  Bell,
  CalendarDays,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ReceiptText,
  Search,
  Settings,
  UserCog,
  Users,
  Wallet,
} from 'lucide-react';
import { SystemUpdateModal } from '@/components/system-update-modal';
import { CompanyLogo } from '@/components/company-logo';

const navGroups = [
  {
    label: 'Utama',
    items: [{ name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'CRM & Penjualan',
    items: [
      { name: 'Klien', href: '/clients', icon: Users },
      { name: 'Penawaran', href: '/quotations', icon: FileText },
    ],
  },
  {
    label: 'Operasional',
    items: [
      { name: 'Proyek', href: '/projects', icon: FolderKanban },
      { name: 'Jadwal', href: '/schedules', icon: CalendarDays },
    ],
  },
  {
    label: 'Keuangan',
    items: [
      { name: 'Invoice', href: '/invoices', icon: ReceiptText },
      { name: 'Keuangan', href: '/finance', icon: Wallet },
    ],
  },
  {
    label: 'Administrasi & CMS',
    items: [
      { name: 'Pengguna', href: '/users', icon: UserCog, adminOnly: true },
      { name: 'Pengaturan & Web', href: '/settings', icon: Settings },
    ],
  },
];

const allNavItems = navGroups.flatMap((g) => g.items);

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [companyProfile, setCompanyProfile] = useState<any>(null);
  const [headerSearch, setHeaderSearch] = useState('');

  const userRole = (session?.user?.role || 'STAFF').toUpperCase();
  const isAdmin = userRole === 'ADMIN';

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/company');
        if (!res.ok) return;
        const data = await res.json();
        setCompanyProfile(data);
      } catch (error) {
        console.error('Failed to fetch company profile', error);
      }
    };

    fetchProfile();

    const handleProfileUpdate = () => {
      fetchProfile();
    };

    window.addEventListener('profile-updated', handleProfileUpdate);
    return () => {
      window.removeEventListener('profile-updated', handleProfileUpdate);
    };
  }, []);

  const currentPageName =
    allNavItems.find((item) => pathname === item.href || pathname?.startsWith(`${item.href}/`))?.name ||
    'Dashboard';

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = headerSearch.trim();
    router.push(q ? `/projects?search=${encodeURIComponent(q)}` : '/projects');
  };

  return (
    <div className="min-h-dvh bg-slate-100 text-slate-900 flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 border-r border-slate-800 bg-slate-950 text-slate-100 shadow-xl transition-transform duration-200 ease-in-out lg:static lg:flex-shrink-0 flex flex-col ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-800 px-4">
          <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg">
              <CompanyLogo
                src={companyProfile?.logo || null}
                name={companyProfile?.name || 'Sistem'}
                variant="dark"
                className="h-full w-full object-contain"
                fallbackClassName="h-full w-full text-xs leading-none rounded-lg"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] font-bold tracking-wide text-white truncate">
                {companyProfile?.name || 'PT EINVA INTI DATA'}
              </span>
              <span className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                ERP &amp; CMS Portal
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto overscroll-contain px-3 py-2 space-y-3">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter((item) => !('adminOnly' in item && item.adminOnly) || isAdmin);
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.label}>
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);

                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                          isActive
                            ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-sm shadow-blue-500/20'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-3">
          <div className="mb-2.5 flex items-center gap-2.5 rounded-lg bg-slate-900/80 p-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-xs font-semibold text-white">
              {session?.user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-xs font-semibold text-white">
                  {session?.user?.name || 'Admin'}
                </p>
                <span className="shrink-0 rounded bg-blue-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-blue-300">
                  {userRole}
                </span>
              </div>
              <p className="truncate text-[11px] text-slate-400">
                {session?.user?.email || 'admin@einva.id'}
              </p>
            </div>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-200 transition-colors hover:bg-red-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
          <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-2 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 lg:hidden"
                aria-label="Buka menu navigasi"
              >
                <Menu className="h-4 w-4" />
              </button>
              <h1 className="truncate text-base font-bold tracking-tight text-slate-900">
                {currentPageName}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <form
                onSubmit={handleGlobalSearch}
                className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 h-9 text-slate-500 md:flex focus-within:border-blue-500 focus-within:bg-white transition"
              >
                <Search className="h-3.5 w-3.5 shrink-0" />
                <input
                  type="search"
                  value={headerSearch}
                  onChange={(e) => setHeaderSearch(e.target.value)}
                  placeholder="Cari proyek..."
                  aria-label="Cari proyek"
                  className="w-44 border-0 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
                />
              </form>

              <Link
                href="/projects/new"
                className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Proyek</span>
              </Link>

              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                title="Buka Web Portal Publik"
              >
                <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                <span>Web Portal</span>
              </a>

              <button
                type="button"
                aria-label="Notifikasi"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 sm:p-5 lg:p-6">
          <div className="mx-auto w-full max-w-[1440px] min-w-0">{children}</div>
        </div>
      </main>

      <SystemUpdateModal isOpen={updateModalOpen} onClose={() => setUpdateModalOpen(false)} />
    </div>
  );
}
