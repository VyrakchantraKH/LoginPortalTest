<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { handleCallback, redirectToApp, consumeReturnTo } from '@/services/auth'
import { zitadelConfig } from '@/config'

const router = useRouter()
const error = ref('')
const status = ref('Completing sign-in…')

onMounted(async () => {
  try {
    const user = await handleCallback()
    const token = user.access_token
    if (!token) throw new Error('No access token received from Zitadel')

    const returnTo = consumeReturnTo()
    if (returnTo) {
      status.value = 'Redirecting to app…'
      redirectToApp(returnTo, token)
      return
    }

    router.replace('/')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Sign-in callback failed'
    status.value = ''
  }
})
</script>

<template>
  <div class="page">
    <div class="card">
      <h1>Homelab Login</h1>
      <p v-if="status" class="muted">{{ status }}</p>
      <p v-if="error" class="error">{{ error }}</p>
      <router-link v-if="error" to="/">Back to home</router-link>
      <p v-if="!zitadelConfig.isConfigured" class="hint">Zitadel is not configured.</p>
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
  margin: 0 0 1rem;
  font-size: 1.25rem;
}

.muted {
  color: #94a3b8;
}

.error {
  color: #fecaca;
  background: #450a0a;
  padding: 0.75rem;
  border-radius: 8px;
}

.hint {
  color: #94a3b8;
  font-size: 0.85rem;
}
</style>
