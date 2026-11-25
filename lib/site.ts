export const ACTIVE_CHAPTERS = [
  'Nigeria',
  'Kenya',
  'Ghana',
  'Rwanda',
  'Zambia',
  'Senegal',
  'Tanzania',
  'Uganda',
  'Cameroon',
  'Ethiopia',
] as const

/**
 * Single source of truth for the Itsib Africa community invite.
 *
 * Replace this with the full invite URL from Discord
 * (Server Settings -> Invites, e.g. "https://discord.gg/abc123xy").
 */
export const DISCORD_INVITE_URL = 'https://discord.gg'

export const DISCORD_LINK_PROPS = {
  href: DISCORD_INVITE_URL,
  target: '_blank',
  rel: 'noopener noreferrer',
} as const
