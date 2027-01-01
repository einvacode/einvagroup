'use client';

import { useState, useEffect } from 'react';

interface CompanyLogoProps {
  src: string | null;
  name: string;
  className?: string;
  fallbackClassName?: string;
  variant?: 'light' | 'dark' | 'bare';
}

function normalizeLogoSrc(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length < 2) return null;
  if (trimmed.startsWith('/uploads/')) {
    return `/api/uploads/${trimmed.slice('/uploads/'.length)}`;
  }
  return trimmed;
}

export function CompanyLogo({
  src,
  name,
  className,
  fallbackClassName,
  variant = 'bare',
}: CompanyLogoProps) {
  const primarySrc = normalizeLogoSrc(src);
  const [attempt, setAttempt] = useState<'primary' | 'original' | 'error'>(
    primarySrc ? 'primary' : 'error'
  );

  useEffect(() => {
    setAttempt(primarySrc ? 'primary' : 'error');
  }, [primarySrc, src]);

  const currentSrc =
    attempt === 'primary'
      ? primarySrc
      : attempt === 'original' && src && src.trim() !== primarySrc
      ? src.trim()
      : null;

  const wrapperClass =
    variant === 'dark'
      ? 'flex h-full w-full items-center justify-center overflow-hidden rounded-[inherit] bg-white p-1 ring-1 ring-white/20 shadow-sm'
      : variant === 'light'
      ? 'flex h-full w-full items-center justify-center overflow-hidden rounded-[inherit] bg-white border border-slate-200/80 p-0.5 shadow-2xs'
      : 'flex h-full w-full items-center justify-center overflow-hidden';

  if (currentSrc && attempt !== 'error') {
    const imgEl = (
      <img
        src={currentSrc}
        alt={`Logo ${name}`}
        loading="eager"
        decoding="async"
        className={className || 'h-full w-full object-contain'}
        onError={() => {
          if (attempt === 'primary' && src && src.trim() !== primarySrc) {
            setAttempt('original');
          } else {
            setAttempt('error');
          }
        }}
      />
    );

    return variant === 'bare' ? imgEl : <div className={wrapperClass}>{imgEl}</div>;
  }

  const derivedBrand =
    (name || 'Einva')
      .replace(/^(PT|CV|UD|PERUSAHAAN|COMPANY)\s+/i, '')
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 3)
      .toUpperCase() || 'E';

  return (
    <div
      className={[
        'flex items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs select-none',
        'leading-none text-blue-700',
        fallbackClassName || className || 'h-full w-full',
      ].join(' ')}
      aria-label={`Logo ${name || 'Perusahaan'}`}
    >
      <div className="flex flex-col items-center justify-center">
        <span className="text-[7px] font-bold tracking-[0.22em] uppercase text-slate-500">PT</span>
        <span className="mt-0.5 text-[11px] font-black tracking-[-0.06em] uppercase text-blue-700">
          {derivedBrand}
        </span>
      </div>
    </div>
  );
}
