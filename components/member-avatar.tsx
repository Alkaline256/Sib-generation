'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

export const ANIMAL_PRESETS = ['lion', 'eagle', 'cheetah', 'elephant', 'gorilla', 'zebra', 'owl', 'wolf'] as const
export type AnimalPreset = (typeof ANIMAL_PRESETS)[number]
export type AvatarType = 'preset' | 'upload'

const PRESET_STYLES: Record<AnimalPreset, string> = {
  lion: 'from-amber-300 via-amber-700 to-orange-950 text-amber-50',
  eagle: 'from-sky-300 via-slate-600 to-indigo-950 text-sky-50',
  cheetah: 'from-yellow-200 via-orange-600 to-stone-950 text-yellow-50',
  elephant: 'from-slate-300 via-slate-600 to-blue-950 text-slate-50',
  gorilla: 'from-stone-300 via-stone-700 to-zinc-950 text-stone-50',
  zebra: 'from-zinc-100 via-zinc-500 to-zinc-950 text-white',
  owl: 'from-amber-200 via-emerald-800 to-slate-950 text-amber-50',
  wolf: 'from-slate-200 via-slate-600 to-slate-950 text-slate-50',
}

const SIZE_STYLES = {
  sm: { frame: 'size-8', art: 'size-5', text: 'text-[10px]', crown: 'size-3.5' },
  md: { frame: 'size-12', art: 'size-7', text: 'text-sm', crown: 'size-4' },
  lg: { frame: 'size-20', art: 'size-12', text: 'text-xl', crown: 'size-5' },
  xl: { frame: 'size-28 sm:size-32', art: 'size-16 sm:size-[4.5rem]', text: 'text-3xl', crown: 'size-6' },
} as const

function initialsFor(name: string) {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'M'
}

function AnimalEmblem({ animal, className }: { animal: AnimalPreset; className: string }) {
  const shared = { className, viewBox: '0 0 48 48', fill: 'none', 'aria-hidden': true as const }
  switch (animal) {
    case 'lion':
      return <svg {...shared}><path d="M24 3 31 7l8-1 2 8 5 6-4 8 1 8-8 3-5 6-7-3-8 3-4-7-7-4 2-8-3-7 6-6 2-8 8 1 7-3Z" fill="currentColor" opacity=".36"/><path d="M15 17 18 13h12l3 4 2 9-4 9H17l-4-9 2-9Z" fill="currentColor"/><path d="M18 24h.1M30 24h.1M20 30c2 2 6 2 8 0" stroke="#7c2d12" strokeWidth="2.4" strokeLinecap="round"/><path d="m22 27 2-1 2 1-2 2-2-2Z" fill="#7c2d12"/></svg>
    case 'eagle':
      return <svg {...shared}><path d="m5 15 13 3 6-9 6 9 13-3-9 12-10 13-10-13-9-12Z" fill="currentColor" opacity=".9"/><path d="m23 21 7-3-3 9-3 4-3-4-3-9 5 3Z" fill="#78350f"/><path d="m24 30 5 2-5 6-5-6 5-2Z" fill="#fbbf24"/><circle cx="21" cy="22" r="1.3" fill="#0b0d10"/><circle cx="27" cy="22" r="1.3" fill="#0b0d10"/></svg>
    case 'cheetah':
      return <svg {...shared}><path d="m13 11 8 3h6l8-3 2 11-3 12-10 7-10-7-3-12 2-11Z" fill="currentColor"/><path d="m13 11-5-5 1 12M35 11l5-5-1 12" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/><path d="M17 21h.1M31 21h.1M24 25v4m-5 3c3 2 7 2 10 0" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round"/><circle cx="14" cy="23" r="1.1" fill="#422006"/><circle cx="34" cy="23" r="1.1" fill="#422006"/><circle cx="18" cy="14" r="1" fill="#422006"/><circle cx="30" cy="14" r="1" fill="#422006"/></svg>
    case 'elephant':
      return <svg {...shared}><path d="M11 15 7 11v18l8 2 4 8h10l4-8 8-2V11l-4 4-4-5H15l-4 5Z" fill="currentColor" opacity=".92"/><path d="M20 25c-1 7 2 11 5 11s5-3 4-7l-2-5" stroke="#334155" strokeWidth="4" strokeLinecap="round"/><path d="M18 22h.1M30 22h.1" stroke="#0b0d10" strokeWidth="3" strokeLinecap="round"/><path d="M17 13 12 19M31 13l5 6" stroke="#fff" strokeOpacity=".35" strokeWidth="2"/></svg>
    case 'gorilla':
      return <svg {...shared}><path d="M11 15 8 10l8 2 8-4 8 4 8-2-3 8 2 8-5 10H14L9 26l2-11Z" fill="currentColor"/><path d="M13 20c4-3 18-3 22 0l-2 7-5 2-4-2-4 2-5-2-2-7Z" fill="#292524"/><path d="M18 22h.1M30 22h.1" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round"/><path d="M19 29c3 2 7 2 10 0" stroke="#d6d3d1" strokeWidth="2" strokeLinecap="round"/></svg>
    case 'zebra':
      return <svg {...shared}><path d="m15 10 9 3 9-3 4 10-3 14-10 7-10-7-3-14 4-10Z" fill="currentColor"/><path d="m17 14 4 5-4 3 4 3-3 4M31 14l-4 5 4 3-4 3 3 4M21 15l3 3 3-3" stroke="#18181b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M19 25h.1M29 25h.1M21 32c2 1 4 1 6 0" stroke="#18181b" strokeWidth="2" strokeLinecap="round"/></svg>
    case 'owl':
      return <svg {...shared}><path d="m10 13 5-8 9 6 9-6 5 8-2 21-12 9-12-9-2-21Z" fill="currentColor"/><circle cx="18" cy="23" r="7" fill="#fef3c7"/><circle cx="30" cy="23" r="7" fill="#fef3c7"/><circle cx="18" cy="23" r="2.7" fill="#0b0d10"/><circle cx="30" cy="23" r="2.7" fill="#0b0d10"/><path d="m24 27-3 5h6l-3-5Z" fill="#f59e0b"/><path d="m14 36 3-3m17 3-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
    case 'wolf':
      return <svg {...shared}><path d="m9 7 11 6h8l11-6-3 15-4 13-8 8-8-8-4-13L9 7Z" fill="currentColor"/><path d="m16 19 5 2-4 3-3-2 2-3ZM32 19l-5 2 4 3 3-2-2-3Z" fill="#0b0d10"/><path d="m21 29 3-2 3 2-3 3-3-3Z" fill="#f59e0b"/><path d="M19 35c3 2 7 2 10 0" stroke="#0b0d10" strokeWidth="2" strokeLinecap="round"/></svg>
  }
}

function Crown({ className }: { className: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true"><path d="m3 8 4 3 5-6 5 6 4-3-2 10H5L3 8Z" fill="currentColor"/><path d="M6 21h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
}

export function MemberAvatar({ avatarType, avatarValue, fullName, isGiant = false, size }: { avatarType: AvatarType; avatarValue: string; fullName: string; isGiant?: boolean; size: 'sm' | 'md' | 'lg' | 'xl' }) {
  const [imageFailed, setImageFailed] = React.useState(false)
  const sizeStyle = SIZE_STYLES[size]
  const preset = (ANIMAL_PRESETS as readonly string[]).includes(avatarValue) ? avatarValue as AnimalPreset : 'lion'
  let safeImage = ''
  if (avatarType === 'upload' && !imageFailed) {
    try {
      const parsed = new URL(avatarValue)
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') safeImage = parsed.href
    } catch {
      safeImage = ''
    }
  }
  const showUpload = avatarType === 'upload' && Boolean(safeImage)
  const fallback = initialsFor(fullName)

  return <span className={cn('relative inline-flex shrink-0 items-center justify-center rounded-full', sizeStyle.frame, isGiant && 'ring-2 ring-amber-400 ring-offset-[3px] ring-offset-background outline outline-1 outline-offset-[7px] outline-amber-300/70')}>
    {showUpload ? <img key={safeImage} src={safeImage} alt={`${fullName} avatar`} onError={() => setImageFailed(true)} className="size-full rounded-full object-cover" /> : avatarType === 'upload' ? <span role="img" aria-label={`${fullName} initials`} className={cn('flex size-full items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-900 font-display font-bold text-white', sizeStyle.text)}>{fallback}</span> : <span role="img" aria-label={`${fullName} ${preset} avatar`} className={cn('flex size-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-br shadow-inner', PRESET_STYLES[preset])}><AnimalEmblem animal={preset} className={sizeStyle.art} /></span>}
    {isGiant && <span className="absolute -right-1 -top-1 flex size-7 items-center justify-center rounded-full border border-amber-200/70 bg-[#0B0D10] text-amber-300 shadow-[0_0_20px_-4px_rgba(245,158,11,.9)]" aria-label="Giant member"><Crown className={sizeStyle.crown} /></span>}
  </span>
}
