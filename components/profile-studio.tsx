'use client'

import * as React from 'react'
import Link from 'next/link'
import { ArrowLeftIcon, CheckIcon, CrownIcon, ImageUpIcon, LoaderCircleIcon, LockKeyholeIcon, SparklesIcon } from 'lucide-react'
import { ANIMAL_PRESETS, MemberAvatar, type AnimalPreset, type AvatarType } from '@/components/member-avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { createClient } from '@/lib/supabase/client'

type Profile = { full_name: string; role_title: string | null; bio: string | null; avatar_type: AvatarType; avatar_value: string; is_giant: boolean; is_locked: boolean }

type NavigationProfile = { fullName: string; avatarType: AvatarType; avatarValue: string; isGiant: boolean }

function notifyNavigation(profile: NavigationProfile) {
  window.dispatchEvent(new CustomEvent('itsib:member-profile-updated', { detail: profile }))
}

function cropSquareJpeg(file: File) {
  return new Promise<Blob>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 400
      canvas.height = 400
      const context = canvas.getContext('2d')
      if (!context) {
        URL.revokeObjectURL(objectUrl)
        reject(new Error('Could not prepare this image.'))
        return
      }
      const crop = Math.min(image.naturalWidth, image.naturalHeight)
      const left = (image.naturalWidth - crop) / 2
      const top = (image.naturalHeight - crop) / 2
      context.drawImage(image, left, top, crop, crop, 0, 0, 400, 400)
      URL.revokeObjectURL(objectUrl)
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not compress this image.')), 'image/jpeg', 0.85)
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Could not read this image.'))
    }
    image.src = objectUrl
  })
}

export function ProfileStudio({ userId, initialProfile }: { userId: string; initialProfile: Profile }) {
  const [fullName, setFullName] = React.useState(initialProfile.full_name)
  const [roleTitle, setRoleTitle] = React.useState(initialProfile.role_title ?? '')
  const [bio, setBio] = React.useState((initialProfile.bio ?? '').slice(0, 240))
  const [avatarType, setAvatarType] = React.useState<AvatarType>(initialProfile.avatar_type)
  const [avatarValue, setAvatarValue] = React.useState(initialProfile.avatar_value)
  const [saving, setSaving] = React.useState(false)
  const [uploading, setUploading] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{ message: string; error: boolean } | null>(null)
  const fileInput = React.useRef<HTMLInputElement>(null)
  const locked = initialProfile.is_locked

  async function setPreset(animal: AnimalPreset) {
    if (locked || uploading) return
    const previous = { avatarType, avatarValue }
    setAvatarType('preset')
    setAvatarValue(animal)
    setFeedback(null)
    const { error } = await createClient().from('profiles').update({ avatar_type: 'preset', avatar_value: animal, updated_at: new Date().toISOString() }).eq('id', userId).select('id').single()
    if (error) {
      setAvatarType(previous.avatarType)
      setAvatarValue(previous.avatarValue)
      setFeedback({ message: 'Could not update your avatar. Please try again.', error: true })
    } else {
      notifyNavigation({ fullName: fullName.trim() || initialProfile.full_name, avatarType: 'preset', avatarValue: animal, isGiant: initialProfile.is_giant })
      setFeedback({ message: `${animal[0].toUpperCase()}${animal.slice(1)} avatar saved.`, error: false })
    }
  }

  async function uploadAvatar(file: File) {
    if (locked) return
    if (!file.type.startsWith('image/')) {
      setFeedback({ message: 'Choose an image file to upload.', error: true })
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setFeedback({ message: 'Choose an image smaller than 10 MB.', error: true })
      return
    }
    setUploading(true)
    setFeedback(null)
    try {
      const image = await cropSquareJpeg(file)
      const client = createClient()
      const path = `${userId}/avatar.jpg`
      const { error: uploadError } = await client.storage.from('Avatars').upload(path, image, { contentType: 'image/jpeg', cacheControl: '3600', upsert: true })
      if (uploadError) throw uploadError
      const publicUrl = `${client.storage.from('Avatars').getPublicUrl(path).data.publicUrl}?t=${Date.now()}`
      const { error: profileError } = await client.from('profiles').update({ avatar_type: 'upload', avatar_value: publicUrl, updated_at: new Date().toISOString() }).eq('id', userId).select('id').single()
      if (profileError) throw profileError
      setAvatarType('upload')
      setAvatarValue(publicUrl)
      notifyNavigation({ fullName: fullName.trim() || initialProfile.full_name, avatarType: 'upload', avatarValue: publicUrl, isGiant: initialProfile.is_giant })
      setFeedback({ message: 'Your gallery photo is saved.', error: false })
    } catch {
      setFeedback({ message: 'Photo upload failed. Check your connection and try again.', error: true })
    } finally {
      setUploading(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (locked) return
    const cleanName = fullName.trim()
    if (!cleanName || cleanName.length > 120) {
      setFeedback({ message: 'Enter a full name between 1 and 120 characters.', error: true })
      return
    }
    setSaving(true)
    setFeedback(null)
    const { error } = await createClient().from('profiles').update({
      full_name: cleanName,
      role_title: roleTitle.trim() || null,
      bio: bio.trim() || null,
      updated_at: new Date().toISOString(),
    }).eq('id', userId).select('id').single()
    setSaving(false)
    if (error) {
      setFeedback({ message: 'Could not save your profile. Please try again.', error: true })
    } else {
      setFullName(cleanName)
      notifyNavigation({ fullName: cleanName, avatarType, avatarValue, isGiant: initialProfile.is_giant })
      setFeedback({ message: 'Profile saved successfully.', error: false })
    }
  }

  return <main className="mx-auto min-h-screen w-full max-w-6xl px-4 pb-20 pt-24 sm:px-6 sm:pt-28 lg:px-8">
    <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"><ArrowLeftIcon className="size-4" />Back to your dashboard</Link>
    <header className="mt-5 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6 sm:pb-8">
      <div><p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">Member space / identity</p><h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Profile studio</h1><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Shape how the Siblinghood sees your story, your work, and the animal that represents you.</p></div>
      {initialProfile.is_giant && <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-200"><CrownIcon className="size-4" />Giant</span>}
    </header>
    {locked && <section role="status" className="mt-6 rounded-2xl border border-amber-400/35 bg-gradient-to-r from-amber-500/10 via-card to-card p-5 sm:p-6"><div className="flex items-start gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300"><LockKeyholeIcon className="size-5" /></span><div><h2 className="font-display text-lg font-semibold text-amber-100">Locked Giant Tribute Profile</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">This profile is curated and locked by the Founder to preserve the Giant&apos;s official tribute. You can view the profile, but its details and avatar cannot be edited.</p></div></div></section>}
    <section aria-label="Live profile preview" className="relative mt-7 overflow-hidden rounded-3xl border border-amber-300/15 bg-[radial-gradient(ellipse_at_82%_0%,rgba(245,158,11,.16),transparent_44%),linear-gradient(135deg,rgba(255,255,255,.045),transparent_65%)] p-5 sm:p-8">
      <div className="absolute -right-16 -top-24 size-64 rounded-full border border-amber-300/10" aria-hidden="true" /><div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left"><MemberAvatar avatarType={avatarType} avatarValue={avatarValue} fullName={fullName} size="xl" isGiant={initialProfile.is_giant} /><div className="min-w-0"><p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-300">Live member card</p><h2 className="mt-2 break-words font-display text-2xl font-semibold sm:text-3xl">{fullName || 'Your name'}</h2><p className="mt-1 text-sm font-medium text-primary">{roleTitle || 'Track / Role Title'}</p><p className="mt-3 max-w-2xl whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{bio || 'Your story will appear here as you write it.'}</p></div></div>
    </section>
    <div className="mt-7 grid gap-6 lg:grid-cols-[.9fr_1.1fr]">
      <section className="rounded-2xl border border-border bg-card/55 p-5 sm:p-6" aria-labelledby="avatar-heading">
        <div><p className="font-mono text-[10px] uppercase tracking-[0.17em] text-primary">Your mark</p><h2 id="avatar-heading" className="mt-1 font-display text-xl font-semibold">Avatar customizer</h2></div>
        <input ref={fileInput} type="file" accept="image/*" className="sr-only" aria-label="Upload avatar from gallery" disabled={locked || uploading} onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) void uploadAvatar(file) }} />
        <Button type="button" variant="outline" disabled={locked || uploading} onClick={() => fileInput.current?.click()} className="mt-5 w-full justify-center"><ImageUpIcon data-icon="inline-start" />{uploading ? 'Preparing photo…' : 'Upload from Gallery'}</Button>
        <div className="mt-7"><h3 className="font-display text-sm font-semibold">Choose Siblinghood Animal</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">Eight emblems. One shared spirit.</p><div className="mt-4 grid grid-cols-4 gap-2.5 sm:gap-3">{ANIMAL_PRESETS.map((animal) => <button key={animal} type="button" aria-pressed={avatarType === 'preset' && avatarValue === animal} aria-label={`Choose ${animal} avatar`} disabled={locked || uploading} onClick={() => void setPreset(animal)} className={`group flex min-h-[5.2rem] flex-col items-center justify-center gap-2 rounded-xl border px-1 py-2 text-[10px] capitalize transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 ${avatarType === 'preset' && avatarValue === animal ? 'border-amber-300/70 bg-amber-400/10 shadow-[0_0_22px_-10px_rgba(245,158,11,.8)]' : 'border-border bg-background/60 hover:border-amber-300/40 hover:bg-muted/70'}`}><MemberAvatar avatarType="preset" avatarValue={animal} fullName={fullName} size="md" /><span className={avatarType === 'preset' && avatarValue === animal ? 'font-semibold text-amber-200' : 'text-muted-foreground'}>{animal}</span></button>)}</div></div>
        {feedback && <p role={feedback.error ? 'alert' : 'status'} aria-live="polite" className={`mt-4 text-sm ${feedback.error ? 'text-destructive' : 'text-emerald-300'}`}>{feedback.message}</p>}
      </section>
      <section className="rounded-2xl border border-border bg-card/55 p-5 sm:p-6" aria-labelledby="details-heading">
        <div><p className="font-mono text-[10px] uppercase tracking-[0.17em] text-primary">Member details</p><h2 id="details-heading" className="mt-1 font-display text-xl font-semibold">Your profile</h2></div>
        <form onSubmit={saveProfile} className="mt-5 flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm font-medium">Full Name<Input value={fullName} onChange={(event) => setFullName(event.target.value)} maxLength={120} required disabled={locked || saving} autoComplete="name" /></label>
          <label className="flex flex-col gap-2 text-sm font-medium">Track / Role Title<Input value={roleTitle} onChange={(event) => setRoleTitle(event.target.value)} maxLength={120} placeholder="e.g. Product Designer, Data Engineer" disabled={locked || saving} /></label>
          <label className="flex flex-col gap-2 text-sm font-medium">Bio <span className="font-normal text-muted-foreground">{bio.length}/240</span><Textarea value={bio} onChange={(event) => setBio(event.target.value)} maxLength={240} rows={5} placeholder="Share what you are building and what you hope to learn." disabled={locked || saving} className="resize-y" /></label>
          <Button type="submit" disabled={locked || saving || uploading} className="mt-1 w-full sm:w-auto sm:self-start">{saving ? <LoaderCircleIcon data-icon="inline-start" className="animate-spin" /> : <CheckIcon data-icon="inline-start" />}{saving ? 'Saving…' : 'Save Profile'}</Button>
        </form>
      </section>
    </div>
    <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-muted-foreground"><SparklesIcon className="size-3.5 text-primary" />Your profile is part of a community built on contribution and care.</p>
  </main>
}
