<script setup>
import { ref } from 'vue'
import { BASE_URL } from '../config.js'

const emit = defineEmits(['error'])
const loading = ref(false)

async function increment() {
  loading.value = true
  try {
    await fetch(`${BASE_URL}/api/counter/increment`, { method: 'POST' })
  } catch {
    emit('error', 'Failed to increment — is the backend running?')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="card">
    <p class="card-label">Writer</p>
    <div class="content">
      <button class="btn" :disabled="loading" @click="increment">
        <span v-if="loading" class="spinner" />
        <span v-else>＋ Increment counter</span>
      </button>
      <span class="hint">POST /api/counter/increment</span>
    </div>
  </div>
</template>

<style scoped>
.card {
  background: var(--color-surface);
  border: 0.5px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card-label {
  margin: 0;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.content {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.btn {
  font-family: 'DM Sans', sans-serif;
  font-size: 15px;
  font-weight: 500;
  padding: 10px 24px;
  border: none;
  border-radius: var(--radius-md);
  background: var(--color-text);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 180px;
  height: 42px;
  transition: opacity 0.15s;
}
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.btn:not(:disabled):hover {
  opacity: 0.85;
}

.hint {
  font-family: 'DM Mono', monospace;
  font-size: 12px;
  color: var(--color-text-muted);
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
