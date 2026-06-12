const issuer = (import.meta.env.VITE_ZITADEL_ISSUER || '').trim().replace(/\/$/, '')
const clientId = (import.meta.env.VITE_ZITADEL_CLIENT_ID || '').trim()
const redirectUri =
  (import.meta.env.VITE_ZITADEL_REDIRECT_URI || '').trim() ||
  `${window.location.origin}/callback`
const ticketsUrl = (import.meta.env.VITE_TICKETS_URL || 'http://localhost:5173').replace(/\/$/, '')

export const zitadelConfig = {
  issuer,
  clientId,
  redirectUri,
  ticketsUrl,
  isConfigured: Boolean(issuer && clientId),
}
