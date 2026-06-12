<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { zitadelConfig } from '@/config'
import { getUser, signIn, signOut, redirectToApp, getReturnToFromQuery, saveReturnTo } from '@/services/auth'

const loading = ref(true)
const userName = ref('')
const accessToken = ref('')
const error = ref('')
const returnTo = ref<string | null>(null)

onMounted(async () => {
  returnTo.value = getReturnToFromQuery()
  if (returnTo.value) saveReturnTo(returnTo.value)
  if (!zitadelConfig.isConfigured) {
    loading.value = false
    error.value = 'Set VITE_ZITADEL_ISSUER and VITE_ZITADEL_CLIENT_ID in .env'
    return
  }
  try {
    const user = await getUser()
    if (user && !user.expired && user.access_token) {
      userName.value = user.profile.name || user.profile.email || 'Signed in'
      accessToken.value = user.access_token
      if (returnTo.value) {
        redirectToApp(returnTo.value, user.access_token)
        return
      }
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to load session'
  } finally {
    loading.value = false
  }
})

async function handleSignIn() {
  error.value = ''
  try {
    await signIn()
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Sign-in failed'
  }
}

async function handleSignOut() {
  await signOut()
}

function openTickets() {
  if (!accessToken.value) return
  redirectToApp(zitadelConfig.ticketsUrl, accessToken.value)
}
</script>

<template>
  <div class="page">
    <div class="card">
      <h1>Homelab Login</h1>
      <p class="subtitle">Sign in once with Zitadel, then open your apps.</p>

      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="loading" class="muted">Loading…</p>

      <template v-else-if="accessToken">
        <p class="welcome">Welcome, {{ userName }}</p>
        <div class="apps">
          <button type="button" class="app-btn" @click="openTickets">
            <span class="app-title">eTickets</span>
            <span class="app-desc">OCM support ticket admin</span>
          </button>
        </div>
        <button type="button" class="link-btn" @click="handleSignOut">Sign out</button>
      </template>

      <template v-else>
        <button type="button" class="primary" :disabled="!zitadelConfig.isConfigured" @click="handleSignIn">
          Sign in with Zitadel
        </button>
        <p v-if="!zitadelConfig.isConfigured" class="hint">
          Copy <code>.env.example</code> to <code>.env</code> and add your Zitadel Client ID.
        </p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
}

.card {
  width: 100%;
  max-width: 420px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 2rem;
}

h1 {
  margin: 0 0 0.5rem;
  font-size: 1.5rem;
}

.subtitle {
  margin: 0 0 1.5rem;
  color: #94a3b8;
  font-size: 0.95rem;
}

.welcome {
  margin: 0 0 1rem;
  font-weight: 600;
}

.primary {
  width: 100%;
  padding: 0.85rem 1rem;
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-weight: 600;
}

.primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.apps {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.app-btn {
  text-align: left;
  padding: 1rem;
  background: #0f172a;
  border: 1px solid #475569;
  border-radius: 8px;
  color: inherit;
}

.app-btn:hover {
  border-color: #38bdf8;
}

.app-title {
  display: block;
  font-weight: 600;
}

.app-desc {
  display: block;
  font-size: 0.85rem;
  color: #94a3b8;
  margin-top: 0.25rem;
}

.link-btn {
  background: none;
  border: none;
  color: #94a3b8;
  padding: 0;
  text-decoration: underline;
}

.error {
  background: #450a0a;
  color: #fecaca;
  padding: 0.75rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.hint,
.muted {
  color: #94a3b8;
  font-size: 0.85rem;
  margin-top: 1rem;
}

code {
  background: #0f172a;
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
}
</style>
