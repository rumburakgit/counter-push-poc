<script setup>
defineProps({
  status: { type: String, required: true },
})

const labels = {
  connected: 'connected · SSE',
  connecting: 'connecting...',
  error: 'reconnecting...',
}
</script>

<template>
  <div class="pill" :class="status">
    <span class="dot" />
    <span class="label">{{ labels[status] ?? status }}</span>
  </div>
</template>

<style scoped>
.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.connected {
  background: var(--color-green-bg);
  color: var(--color-green-text);
}
.connected .dot {
  background: var(--color-green);
  animation: pulse-green 2s ease-in-out infinite;
}

.connecting {
  background: var(--color-yellow-bg);
  color: var(--color-yellow-text);
}
.connecting .dot {
  background: #ca8a04;
  animation: pulse-yellow 1.2s ease-in-out infinite;
}

.error {
  background: var(--color-red-bg);
  color: var(--color-red-text);
}
.error .dot {
  background: #dc2626;
  animation: pulse-red 0.8s ease-in-out infinite;
}

@keyframes pulse-green {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(0.8); }
}
@keyframes pulse-yellow {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.85); }
}
@keyframes pulse-red {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.85); }
}
</style>
