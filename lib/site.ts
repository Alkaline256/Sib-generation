/**
 * Single source of truth for the Itsib Africa community invite.
 *
 * Replace this with the full invite URL from Discord
 * (Server Settings -> Invites, e.g. "https://discord.gg/abc123xy").
 * Every "Join the Sib" / "Apply as Talent" CTA reads from here.
 */
export const DISCORD_INVITE_URL = 'https://discord.gg'

/** Props shared by every CTA that opens the Discord invite. */
export const DISCORD_LINK_PROPS = {
  href: DISCORD_INVITE_URL,
  target: '_blank',
  rel: 'noopener noreferrer',
} as const
