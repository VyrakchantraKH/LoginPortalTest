import { UserManager, WebStorageStateStore, type User } from 'oidc-client-ts'
import { zitadelConfig } from '@/config'

let userManager: UserManager | null = null

function getUserManager(): UserManager {
  if (!zitadelConfig.isConfigured) {
    throw new Error('Zitadel is not configured. Set VITE_ZITADEL_ISSUER and VITE_ZITADEL_CLIENT_ID in .env')
  }
  if (!userManager) {
    userManager = new UserManager({
      authority: zitadelConfig.issuer,
      client_id: zitadelConfig.clientId,
      redirect_uri: zitadelConfig.redirectUri,
      response_type: 'code',
      scope: 'openid profile email',
      post_logout_redirect_uri: window.location.origin,
      userStore: new WebStorageStateStore({ store: window.sessionStorage }),
      automaticSilentRenew: false,
    })
  }
  return userManager
}

const RETURN_TO_KEY = 'homelab_return_to'

export function saveReturnTo(url: string | null): void {
  if (url) sessionStorage.setItem(RETURN_TO_KEY, url)
  else sessionStorage.removeItem(RETURN_TO_KEY)
}

export function consumeReturnTo(): string | null {
  const raw = sessionStorage.getItem(RETURN_TO_KEY)
  sessionStorage.removeItem(RETURN_TO_KEY)
  return raw
}

export async function signIn(): Promise<void> {
  const returnTo = getReturnToFromQuery()
  saveReturnTo(returnTo)
  await getUserManager().signinRedirect()
}

export async function handleCallback(): Promise<User> {
  return getUserManager().signinRedirectCallback()
}

export async function getUser(): Promise<User | null> {
  if (!zitadelConfig.isConfigured) return null
  return getUserManager().getUser()
}

export async function signOut(): Promise<void> {
  if (!zitadelConfig.isConfigured) return
  await getUserManager().signoutRedirect()
}

/** Redirect to an app with the Zitadel access token in the hash callback route. */
export function redirectToApp(appBaseUrl: string, accessToken: string, returnPath = '/#/auth/callback'): void {
  const base = appBaseUrl.replace(/\/$/, '')
  const separator = returnPath.includes('?') ? '&' : '?'
  const target = `${base}${returnPath}${separator}access_token=${encodeURIComponent(accessToken)}`
  window.location.href = target
}

export function getReturnToFromQuery(): string | null {
  const params = new URLSearchParams(window.location.search)
  const raw = params.get('returnTo')
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    return url.toString().replace(/\/$/, '')
  } catch {
    return null
  }
}
