import { ImageResponse } from 'next/og';
import { prisma } from '@/lib/db';
import path, { join } from 'path';
import { existsSync, readFileSync } from 'fs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

const ICON_CONTENT_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

export default async function Icon() {
  let name = 'E';
  
  try {
    const company = await prisma.companyProfile.findFirst({ select: { name: true, logo: true } });
    
    if (company?.name) {
      name = company.name.charAt(0).toUpperCase();
    }

    if (company?.logo) {
      const normalized = company.logo.startsWith('/api/uploads/')
        ? company.logo.slice('/api/uploads/'.length)
        : company.logo.startsWith('/uploads/')
        ? company.logo.slice('/uploads/'.length)
        : company.logo.replace(/^\/+/, '');
      const safeName = path.basename(normalized);
      const filePath = company.logo.includes('/uploads/')
        ? join(process.cwd(), 'public', 'uploads', safeName)
        : join(process.cwd(), 'public', normalized);

      if (existsSync(filePath)) {
        const fileBuffer = readFileSync(filePath);
        const ext = path.extname(filePath).toLowerCase();
        return new Response(fileBuffer, {
          headers: {
            'Content-Type': ICON_CONTENT_TYPES[ext] || 'image/png',
            'Cache-Control': 'public, max-age=3600'
          }
        });
      }
    }
  } catch {
    // Ignore DB/FS errors
  }

  // Fallback to letter
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 22,
          background: '#4f46e5',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          borderRadius: '20%',
          fontWeight: 900,
          fontFamily: 'sans-serif'
        }}
      >
        {name}
      </div>
    ),
    { ...size }
  );
}
