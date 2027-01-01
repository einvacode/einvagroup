import Link from 'next/link';
import { prisma } from '@/lib/db';
import { CompanyLogo } from '@/components/company-logo';

export const dynamic = 'force-dynamic';

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let company: { name: string; tagline: string | null; logo: string | null } = {
    name: 'PT EINVA INTI DATA',
    tagline: 'Enterprise Project & Finance Portal',
    logo: null,
  };

  try {
    const fromDb = await prisma.companyProfile.findFirst({
      select: { name: true, tagline: true, logo: true },
    });
    if (fromDb) {
      company = {
        name: fromDb.name || company.name,
        tagline: fromDb.tagline || company.tagline,
        logo: fromDb.logo && fromDb.logo.length > 1 ? fromDb.logo : null,
      };
    }
  } catch {
    // Fallback to defaults if DB is unavailable
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/40 to-slate-100 p-4">
      <Link href="/" className="mb-6 flex items-center gap-3 group">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl">
          <CompanyLogo
            src={company.logo}
            name={company.name}
            variant="light"
            className="h-full w-full object-contain"
            fallbackClassName="h-full w-full text-sm rounded-xl"
          />
        </div>
        <div>
          <p className="text-base font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition">
            {company.name}
          </p>
          <p className="text-[11px] font-medium text-slate-500">
            Enterprise Project &amp; Finance Portal
          </p>
        </div>
      </Link>
      {children}
    </div>
  );
}
