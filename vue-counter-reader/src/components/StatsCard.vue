<script setup>
defineProps({
  eventsTotal: { type: Number, default: 0 },
  eventsThisMinute: { type: Number, default: 0 },
  avgInterval: { type: String, default: 'n/a' },
  uptime: { type: String, default: '—' },
})
</script>

<template>
  <div class="card">
    <p class="card-label">Statistics</p>
    <div class="grid">
      <div class="metric">
        <span class="metric-value">{{ eventsTotal }}</span>
        <span class="metric-label">Events total</span>
      </div>
      <div class="metric">
        <span class="metric-value">{{ eventsThisMinute }}</span>
        <span class="metric-label">This minute</span>
      </div>
      <div class="metric">
        <span class="metric-value">{{ avgInterval }}</span>
        <span class="metric-label">Avg interval</span>
      </div>
      <div class="metric">
        <span class="metric-value">{{ uptime }}</span>
        <span class="metric-label">Uptime</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card {
  background: var(--color-surface);
  border: 0.5px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 20px;
  min-height: 140px;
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

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 8px;
  flex: 1;
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.metric-value {
  font-family: 'DM Mono', monospace;
  font-size: 22px;
  font-weight: 400;
  color: var(--color-text);
  line-height: 1;
}

.metric-label {
  font-size: 11px;
  color: var(--color-text-muted);
}
</style>
